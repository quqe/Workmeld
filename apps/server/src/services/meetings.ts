import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  IngestTranscriptInputSchema,
  type IngestTranscriptInput,
  type Meeting,
  type MeetingDetail,
  type MeetingParticipant,
  type Source,
  type TranscriptSegment,
  type TranscriptSegmentInput,
} from "@projagent/shared";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { AppContext } from "../context";
import {
  mapMeeting,
  mapMeetingParticipant,
  mapSource,
  mapTranscriptSegment,
} from "../db/mappers";
import {
  meetingParticipants,
  meetings,
  sources,
  transcriptSegments,
} from "../db/schema";
import { newId, nowIso, sha256Hex } from "../lib/ids";
import { toJson } from "../lib/json";
import { recordAudit } from "./audit";
import { requireProject } from "./projects";

export function parseTimestampToMs(value: string): number {
  const parts = value.trim().split(":");
  if (parts.length === 2) {
    return Math.max(0, Math.round(Number(parts[0]) * 60_000 + Number(parts[1]) * 1000));
  }
  if (parts.length === 3) {
    return Math.max(
      0,
      Math.round(
        Number(parts[0]) * 3_600_000 + Number(parts[1]) * 60_000 + Number(parts[2]) * 1000,
      ),
    );
  }
  return 0;
}

export function formatMs(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function renderTranscriptMarkdown(
  title: string,
  segments: TranscriptSegmentInput[],
): string {
  const lines = [`# Transcript — ${title}`, ""];
  for (const seg of segments) {
    const speaker = seg.speaker_label ? `${seg.speaker_label}: ` : "";
    lines.push(`[${formatMs(seg.start_ms)}] ${speaker}${seg.text.trim()}`);
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * Parses transcript markdown/text into segments. Supports lines like:
 *   [00:01:12] Speaker 1: text
 *   [01:12] Speaker 1: text
 *   Speaker 1: text
 * Plain text without timestamps becomes one segment per non-empty line.
 */
export function parseTranscriptText(
  text: string,
  options: { defaultSpeaker?: string | null } = {},
): TranscriptSegmentInput[] {
  const rawLines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const lines: TranscriptSegmentInput[] = [];
  const tsRe = /^\[(\d{1,2}(?::\d{2}){1,2})\]\s*(.*)$/;
  for (const rawLine of rawLines) {
    if (
      rawLine.startsWith("#") ||
      rawLine.startsWith("<!--") ||
      /^[-*]\s+\*\*/.test(rawLine)
    ) {
      continue;
    }
    const tsMatch = rawLine.match(tsRe);
    let tsText: string | null = null;
    let rest = rawLine;
    if (tsMatch) {
      tsText = tsMatch[1]!;
      rest = tsMatch[2]!.trim();
    }
    if (!rest) continue;
    let speaker: string | null = options.defaultSpeaker ?? null;
    let body = rest;
    const colonIdx = rest.indexOf(":");
    if (colonIdx > 0 && colonIdx <= 60) {
      const maybeSpeaker = rest.slice(0, colonIdx).trim();
      const maybeBody = rest.slice(colonIdx + 1).trim();
      if (maybeSpeaker && maybeBody) {
        speaker = maybeSpeaker;
        body = maybeBody;
      }
    }
    lines.push({
      speaker_label: speaker,
      start_ms: tsText ? parseTimestampToMs(tsText) : lines.length * 5000,
      end_ms: 0,
      text: body,
    });
  }

  for (let i = 0; i < lines.length; i++) {
    const current = lines[i]!;
    const next = lines[i + 1];
    if (next && next.start_ms > current.start_ms) {
      current.end_ms = next.start_ms;
    } else {
      current.end_ms = current.start_ms + 4000;
    }
  }
  return lines;
}

export interface CreateMeetingParams {
  project_id: string | null;
  title: string;
  started_at?: string | null;
  ended_at?: string | null;
  language?: string | null;
  segments: TranscriptSegmentInput[];
  transcript_text?: string;
  origin: string;
  source_kind?: Source["kind"];
  source_name?: string;
  sensitivity?: Source["sensitivity"];
  consent_confirmed?: boolean;
  initial_status?: Meeting["status"];
  idempotency_key?: string;
}

export interface CreateMeetingResult {
  meeting: Meeting;
  source: Source;
  segments: TranscriptSegment[];
  duplicate: boolean;
}

export function createMeetingWithTranscript(
  ctx: AppContext,
  params: CreateMeetingParams,
): CreateMeetingResult {
  const transcriptMarkdown = renderTranscriptMarkdown(params.title, params.segments);
  const contentForHash = params.transcript_text ?? transcriptMarkdown;
  const hash = sha256Hex(params.idempotency_key ?? contentForHash);

  const existingSource = ctx.db
    .select()
    .from(sources)
    .where(eq(sources.sha256, hash))
    .get();
  if (existingSource?.meeting_id) {
    const meetingRow = ctx.db
      .select()
      .from(meetings)
      .where(eq(meetings.id, existingSource.meeting_id))
      .get();
    if (meetingRow) {
      return {
        meeting: mapMeeting(meetingRow),
        source: mapSource(existingSource),
        segments: [],
        duplicate: true,
      };
    }
  }

  const now = nowIso();
  const meetingId = newId();
  const sourceId = newId();
  const startedAt = params.started_at ?? now;
  const consentAt = params.consent_confirmed === false ? null : now;
  const status = params.initial_status ?? "transcribed";

  const meetingRow = {
    id: meetingId,
    project_id: params.project_id,
    title: params.title,
    started_at: startedAt,
    ended_at: params.ended_at ?? null,
    language: params.language ?? null,
    status,
    progress: null,
    error: null,
    consent_confirmed_at: consentAt,
    consent_confirmed_by: consentAt ? "user" : null,
    created_at: now,
    updated_at: now,
    ready_at: null,
  };
  ctx.db.insert(meetings).values(meetingRow).run();

  const folder = params.project_id ?? "inbox";
  const relativeSourcePath = path.join(
    "projects",
    folder,
    "raw",
    "transcripts",
    `${meetingId}.md`,
  );
  const absoluteSourcePath = path.join(ctx.paths.dataDir, relativeSourcePath);
  mkdirSync(path.dirname(absoluteSourcePath), { recursive: true });
  writeFileSync(absoluteSourcePath, transcriptMarkdown, "utf8");

  const sourceRow = {
    id: sourceId,
    project_id: params.project_id,
    meeting_id: meetingId,
    kind: params.source_kind ?? "transcript",
    origin: params.origin,
    original_name: params.source_name ?? `${params.title}.md`,
    mime_type: "text/markdown",
    size: Buffer.byteLength(transcriptMarkdown, "utf8"),
    sha256: hash,
    storage_path: relativeSourcePath,
    sensitivity: params.sensitivity ?? "normal",
    consent_confirmed_at: consentAt,
    created_at: now,
  };
  ctx.db.insert(sources).values(sourceRow).run();

  const segmentRows: TranscriptSegment[] = [];
  params.segments.forEach((seg, index) => {
    const id = newId();
    const row = {
      id,
      meeting_id: meetingId,
      source_id: sourceId,
      seq: index,
      speaker_label: seg.speaker_label ?? null,
      person_id: null,
      start_ms: seg.start_ms,
      end_ms: seg.end_ms > seg.start_ms ? seg.end_ms : seg.start_ms + 4000,
      text: seg.text,
    };
    ctx.db.insert(transcriptSegments).values(row).run();
    ctx.sqlite
      .query("INSERT INTO segments_fts (segment_id, meeting_id, text) VALUES (?, ?, ?)")
      .run(id, meetingId, seg.text);
    segmentRows.push(row as TranscriptSegment);
  });

  // Register speaker labels as meeting participants.
  const speakers = [
    ...new Set(
      params.segments
        .map((s) => s.speaker_label?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ];
  for (const speaker of speakers) {
    ctx.db
      .insert(meetingParticipants)
      .values({
        id: newId(),
        meeting_id: meetingId,
        person_id: null,
        speaker_label: speaker,
        display_name: speaker,
      })
      .run();
  }

  recordAudit(ctx, {
    actor: "human",
    action: "meeting.ingested",
    entity_refs: [meetingId, sourceId],
    summary: `Meeting ingested: ${params.title}`,
    metadata: {
      segments: segmentRows.length,
      project_id: params.project_id,
      origin: params.origin,
    },
  });

  return {
    meeting: mapMeeting(meetingRow as typeof meetings.$inferSelect),
    source: mapSource(sourceRow as typeof sources.$inferSelect),
    segments: segmentRows,
    duplicate: false,
  };
}

export function ingestTranscript(
  ctx: AppContext,
  rawInput: IngestTranscriptInput,
): { meeting: MeetingDetail; duplicate: boolean } {
  const input = IngestTranscriptInputSchema.parse(rawInput);
  let segments = input.segments ?? [];
  if (!segments.length) {
    segments = parseTranscriptText(input.transcript_text ?? "");
  }
  if (!segments.length) {
    throw new Error("Transcript is empty: provide transcript_text or segments");
  }
  if (input.project_id) ensureProjectExists(ctx, input.project_id);
  const result = createMeetingWithTranscript(ctx, {
    project_id: input.project_id ?? null,
    title: input.title,
    started_at: input.occurred_at ?? null,
    language: input.language ?? null,
    segments,
    transcript_text: input.transcript_text,
    origin: "paste",
    source_kind: "transcript",
    source_name: input.source_name,
    sensitivity: input.sensitivity,
    consent_confirmed: input.consent_confirmed,
  });
  return {
    meeting: getMeetingDetail(ctx, result.meeting.id)!,
    duplicate: result.duplicate,
  };
}

function ensureProjectExists(ctx: AppContext, projectId: string): void {
  requireProject(ctx, projectId);
}

export function getMeeting(ctx: AppContext, meetingId: string): Meeting | null {
  const row = ctx.db.select().from(meetings).where(eq(meetings.id, meetingId)).get();
  return row ? mapMeeting(row) : null;
}

export function getMeetingDetail(ctx: AppContext, meetingId: string): MeetingDetail | null {
  const meeting = getMeeting(ctx, meetingId);
  if (!meeting) return null;
  const participants = ctx.db
    .select()
    .from(meetingParticipants)
    .where(eq(meetingParticipants.meeting_id, meetingId))
    .all()
    .map(mapMeetingParticipant);
  const segments = ctx.db
    .select()
    .from(transcriptSegments)
    .where(eq(transcriptSegments.meeting_id, meetingId))
    .orderBy(transcriptSegments.seq)
    .all()
    .map(mapTranscriptSegment);
  const sourceRows = ctx.db
    .select()
    .from(sources)
    .where(eq(sources.meeting_id, meetingId))
    .all()
    .map(mapSource);
  return {
    ...meeting,
    participants,
    segments,
    sources: sourceRows,
  };
}

export function listMeetings(ctx: AppContext, projectId?: string | null): Meeting[] {
  const rows = projectId
    ? ctx.db
        .select()
        .from(meetings)
        .where(eq(meetings.project_id, projectId))
        .orderBy(desc(meetings.created_at))
        .all()
    : ctx.db.select().from(meetings).orderBy(desc(meetings.created_at)).all();
  return rows.map(mapMeeting);
}

export function listInbox(ctx: AppContext): { meetings: Meeting[]; sources: Source[] } {
  const meetingRows = ctx.db
    .select()
    .from(meetings)
    .where(isNull(meetings.project_id))
    .orderBy(desc(meetings.created_at))
    .all()
    .map(mapMeeting);
  const sourceRows = ctx.db
    .select()
    .from(sources)
    .where(and(isNull(sources.project_id), isNull(sources.meeting_id)))
    .orderBy(desc(sources.created_at))
    .all()
    .map(mapSource);
  return { meetings: meetingRows, sources: sourceRows };
}

export function assignMeetingToProject(
  ctx: AppContext,
  meetingId: string,
  projectId: string,
): MeetingDetail {
  requireProject(ctx, projectId);
  const meeting = getMeeting(ctx, meetingId);
  if (!meeting) throw new Error(`Meeting not found: ${meetingId}`);
  const now = nowIso();
  ctx.db
    .update(meetings)
    .set({ project_id: projectId, updated_at: now })
    .where(eq(meetings.id, meetingId))
    .run();
  ctx.db
    .update(sources)
    .set({ project_id: projectId })
    .where(eq(sources.meeting_id, meetingId))
    .run();
  recordAudit(ctx, {
    actor: "human",
    action: "meeting.assigned",
    entity_refs: [meetingId, projectId],
    summary: `Meeting assigned to project`,
  });
  return getMeetingDetail(ctx, meetingId)!;
}

export function updateMeeting(
  ctx: AppContext,
  meetingId: string,
  patch: Partial<{
    status: Meeting["status"];
    progress: string | null;
    error: string | null;
    ready_at: string | null;
  }>,
): Meeting {
  const existing = getMeeting(ctx, meetingId);
  if (!existing) throw new Error(`Meeting not found: ${meetingId}`);
  const now = nowIso();
  ctx.db
    .update(meetings)
    .set({ ...patch, updated_at: now })
    .where(eq(meetings.id, meetingId))
    .run();
  return getMeeting(ctx, meetingId)!;
}

export function updateParticipant(
  ctx: AppContext,
  participantId: string,
  patch: Partial<Pick<MeetingParticipant, "person_id" | "display_name">>,
): MeetingParticipant {
  const existing = ctx.db
    .select()
    .from(meetingParticipants)
    .where(eq(meetingParticipants.id, participantId))
    .get();
  if (!existing) throw new Error(`Participant not found: ${participantId}`);
  ctx.db
    .update(meetingParticipants)
    .set({
      ...(patch.person_id !== undefined ? { person_id: patch.person_id } : {}),
      ...(patch.display_name !== undefined ? { display_name: patch.display_name } : {}),
    })
    .where(eq(meetingParticipants.id, participantId))
    .run();
  const updated = ctx.db
    .select()
    .from(meetingParticipants)
    .where(eq(meetingParticipants.id, participantId))
    .get();
  return mapMeetingParticipant(updated!);
}

export { toJson };
