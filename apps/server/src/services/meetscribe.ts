import type { ImportMeetScribeInputSchema } from "@projagent/shared";
import type { z } from "zod";
import type { AppContext } from "../context";
import { mapTranscriptSegment } from "../db/mappers";
import { transcriptSegments } from "../db/schema";
import { eq } from "drizzle-orm";
import { nowIso, sha256Hex } from "../lib/ids";
import { recordAudit } from "./audit";
import { createEvent } from "./events";
import {
  createMeetingWithTranscript,
  getMeetingDetail,
  parseTranscriptText,
  updateMeeting,
  type CreateMeetingParams,
} from "./meetings";
import { findOrCreatePersonByName } from "./people";
import { rebuildProjectVector } from "./vector";

export type ImportMeetScribeInput = z.infer<typeof ImportMeetScribeInputSchema>;

interface MeetScribeAnalysisItem {
  text?: string;
  task?: string;
  quote?: string;
  timestamp?: string;
  speaker?: string;
  owner?: string;
  deadline?: string;
  severity?: string;
  quote_verified?: boolean;
  [key: string]: unknown;
}

interface MeetScribeAnalysis {
  meeting_type_guess?: string;
  topics?: string[];
  participants?: Array<{ name?: string; role?: string }>;
  decisions?: MeetScribeAnalysisItem[];
  action_items?: MeetScribeAnalysisItem[];
  risks?: MeetScribeAnalysisItem[];
  open_questions?: MeetScribeAnalysisItem[];
}

export interface MeetScribeMeeting {
  id: string;
  title?: string;
  status?: string;
  language?: string | null;
  created_at?: string;
  started_at?: string | null;
  duration_sec?: number | null;
  transcript_md?: string | null;
  summary_md?: string | null;
  analysis?: MeetScribeAnalysis | null;
  [key: string]: unknown;
}

export interface ImportMeetScribeOptions {
  fetchImpl?: typeof fetch;
  fixture?: MeetScribeMeeting;
}

export async function fetchMeetScribeMeeting(
  ctx: AppContext,
  meetingId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MeetScribeMeeting> {
  const base = ctx.config.meetscribeUrl;
  if (!base) {
    throw new Error("MEETSCRIBE_URL is not configured");
  }
  const url = `${base}/api/meetings/${encodeURIComponent(meetingId)}`;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (ctx.config.meetscribeToken) {
    headers.Authorization = `Bearer ${ctx.config.meetscribeToken}`;
  }
  const response = await fetchImpl(url, { headers });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `meet-scribe request failed (${response.status}): ${body.slice(0, 200)}`,
    );
  }
  return (await response.json()) as MeetScribeMeeting;
}

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function findSegmentForQuote(
  segments: Array<{ id: string; text: string; start_ms: number; end_ms: number }>,
  quote: string | undefined,
): { id: string; text: string; start_ms: number; end_ms: number } | null {
  if (!quote) return null;
  const needle = normalizeForMatch(quote);
  if (!needle) return null;
  for (const seg of segments) {
    const hay = normalizeForMatch(seg.text);
    if (!hay) continue;
    if (hay.includes(needle) || (needle.length > 15 && needle.includes(hay))) {
      return seg;
    }
  }
  return null;
}

export async function importMeetScribeMeeting(
  ctx: AppContext,
  rawInput: ImportMeetScribeInput,
  options: ImportMeetScribeOptions = {},
): Promise<{
  meeting: NonNullable<ReturnType<typeof getMeetingDetail>>;
  duplicate: boolean;
  events_created: number;
  snapshot_version: number | null;
}> {
  const input = rawInput;
  const remote =
    options.fixture ??
    (await fetchMeetScribeMeeting(ctx, input.meeting_id, options.fetchImpl));
  const transcriptMd = (remote.transcript_md ?? "").trim();
  if (!transcriptMd) {
    throw new Error(
      `meet-scribe meeting ${input.meeting_id} has no transcript yet (status: ${remote.status ?? "unknown"})`,
    );
  }
  const title = input.title?.trim() || remote.title?.trim() || `Meeting ${input.meeting_id}`;
  const segments = parseTranscriptText(transcriptMd);
  if (!segments.length) {
    throw new Error("Transcript from meet-scribe is empty or could not be parsed");
  }

  const created = createMeetingWithTranscript(ctx, {
    project_id: input.project_id,
    title,
    started_at: remote.started_at ?? remote.created_at ?? null,
    language: remote.language ?? null,
    segments,
    transcript_text: transcriptMd,
    origin: `meet-scribe:${remote.id}`,
    source_kind: "transcript",
    source_name: `meet-scribe-${remote.id}.md`,
    consent_confirmed: input.consent_confirmed,
    idempotency_key: `meetscribe:${remote.id}\n${transcriptMd}`,
  });

  if (created.duplicate) {
    return {
      meeting: getMeetingDetail(ctx, created.meeting.id)!,
      duplicate: true,
      events_created: 0,
      snapshot_version: null,
    };
  }

  const meetingId = created.meeting.id;
  const sourceId = created.source.id;
  const occurredAt = created.meeting.started_at ?? nowIso();
  const segmentRows = ctx.db
    .select()
    .from(transcriptSegments)
    .where(eq(transcriptSegments.meeting_id, meetingId))
    .orderBy(transcriptSegments.seq)
    .all()
    .map(mapTranscriptSegment);

  const eventIds: string[] = [];
  const createCandidate = (
    type: "decision" | "commitment" | "risk" | "question" | "person_role" | "meeting_summary",
    payload: Record<string, unknown>,
    item?: MeetScribeAnalysisItem,
    confidence?: "high" | "medium" | "low",
  ) => {
    const quote = item?.quote?.trim() || undefined;
    const seg = findSegmentForQuote(segmentRows, quote);
    const sourceRef = {
      source_id: sourceId,
      meeting_id: meetingId,
      ...(seg
        ? {
            segment_id: seg.id,
            start_ms: seg.start_ms,
            end_ms: seg.end_ms,
          }
        : {}),
      ...(quote ? { quote } : {}),
    };
    const event = createEvent(ctx, {
      project_id: input.project_id,
      scope: "project",
      type,
      occurred_at: occurredAt,
      source_refs: [sourceRef],
      payload,
      confidence:
        confidence ??
        (item?.quote_verified === true ? "high" : item?.quote ? "medium" : "low"),
      status: "proposed",
      extracted_by: { skill: "meet-scribe-import", version: "0.1.0" },
      created_by: "skill",
    });
    eventIds.push(event.id);
  };

  const analysis: MeetScribeAnalysis = remote.analysis ?? {};
  for (const d of analysis.decisions ?? []) {
    const statement = (
      typeof d.text === "string" && d.text
        ? d.text
        : typeof d.statement === "string"
          ? d.statement
          : ""
    ).trim();
    if (!statement) continue;
    createCandidate(
      "decision",
      {
        statement,
        title: statement.slice(0, 120),
        rationale: typeof d.rationale === "string" ? d.rationale : null,
        decided_by: [],
        decided_at: occurredAt,
      },
      d,
    );
  }
  for (const a of analysis.action_items ?? []) {
    const text = (a.task ?? a.text ?? "").trim();
    if (!text) continue;
    createCandidate(
      "commitment",
      {
        text,
        owner_label: typeof a.owner === "string" && a.owner.trim() ? a.owner.trim() : null,
        due_date: null,
        due_date_text:
          typeof a.deadline === "string" && a.deadline.trim() ? a.deadline.trim() : null,
      },
      a,
    );
  }
  for (const r of analysis.risks ?? []) {
    const text = (r.text ?? "").trim();
    if (!text) continue;
    createCandidate(
      "risk",
      {
        text,
        severity:
          typeof r.severity === "string" && r.severity.trim() ? r.severity.trim() : null,
      },
      r,
    );
  }
  for (const q of analysis.open_questions ?? []) {
    const text = (q.text ?? "").trim();
    if (!text) continue;
    createCandidate("question", { text }, q);
  }
  for (const p of analysis.participants ?? []) {
    const name = (p.name ?? "").trim();
    if (!name) continue;
    findOrCreatePersonByName(ctx, name);
    createCandidate(
      "person_role",
      { name, role: (p.role ?? "participant").trim(), responsibility: "" },
      undefined,
      "medium",
    );
  }
  if (remote.summary_md || (analysis.topics && analysis.topics.length)) {
    createCandidate(
      "meeting_summary",
      {
        summary: remote.summary_md ?? "",
        topics: analysis.topics ?? [],
        meeting_type: analysis.meeting_type_guess ?? null,
      },
      undefined,
      "high",
    );
  }

  const now = nowIso();
  updateMeeting(ctx, meetingId, {
    status: eventIds.length > 0 ? "needs_review" : "ready",
    ready_at: now,
    progress: null,
  });

  let snapshotVersion: number | null = null;
  if (eventIds.length > 0) {
    const snapshot = rebuildProjectVector(ctx, input.project_id, eventIds, {
      actor: "skill",
      actor_ref: "meet-scribe-import",
    });
    snapshotVersion = snapshot.version;
  }

  recordAudit(ctx, {
    actor: "skill",
    actor_ref: "meet-scribe-import",
    action: "meeting.imported_from_meetscribe",
    entity_refs: [meetingId, input.project_id],
    summary: `Meeting imported from meet-scribe: ${title}`,
    metadata: { remote_id: remote.id, events_created: eventIds.length },
  });

  return {
    meeting: getMeetingDetail(ctx, meetingId)!,
    duplicate: false,
    events_created: eventIds.length,
    snapshot_version: snapshotVersion,
  };
}

export { sha256Hex };
