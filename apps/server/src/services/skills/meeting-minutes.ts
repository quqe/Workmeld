import { z } from "zod";
import type { MeetingDetail, SourceRef, TranscriptSegment } from "@projagent/shared";
import { nowIso } from "../../lib/ids";
import { createArtifact } from "../artifacts";
import { createEvent } from "../events";
import { createMeetingWithTranscript, getMeetingDetail, parseTranscriptText, updateMeeting } from "../meetings";
import { findOrCreatePersonByName } from "../people";
import { generateStructured } from "../providers";
import { rebuildProjectVector } from "../vector";
import type { SkillDefinition } from "./types";

const BucketSchema = z.enum(["now", "next", "later", "not_now"]);

const ExtractionSchema = z.object({
  summary: z.string(),
  topics: z.array(z.string()),
  decisions: z.array(
    z.object({
      statement: z.string(),
      rationale: z.string().nullable(),
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  commitments: z.array(
    z.object({
      text: z.string(),
      owner_label: z.string().nullable(),
      due_date: z.string().nullable(),
      due_date_text: z.string().nullable(),
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  risks: z.array(
    z.object({
      text: z.string(),
      severity: z.string().nullable(),
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  questions: z.array(
    z.object({
      text: z.string(),
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  updates: z.array(
    z.object({
      text: z.string(),
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  focus_changes: z.array(
    z.object({
      item: z.string(),
      bucket: BucketSchema,
      quote: z.string(),
      segment_id: z.string().nullable(),
    }),
  ),
  participants: z.array(
    z.object({
      name: z.string(),
      role: z.string().nullable(),
    }),
  ),
});

type Extraction = z.infer<typeof ExtractionSchema>;

const SKILL_ID = "meeting-minutes";
const SKILL_VERSION = "0.1.0";

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function findSegment(
  segments: TranscriptSegment[],
  item: { quote: string; segment_id?: string | null },
): TranscriptSegment | null {
  if (item.segment_id) {
    const byId = segments.find((s) => s.id === item.segment_id);
    if (byId) return byId;
  }
  const quote = normalizeForMatch(item.quote);
  if (!quote) return null;
  for (const seg of segments) {
    const hay = normalizeForMatch(seg.text);
    if (!hay) continue;
    if (hay.includes(quote) || (quote.length > 15 && quote.includes(hay))) {
      return seg;
    }
  }
  return null;
}

function sourceRefFor(meeting: MeetingDetail, seg: TranscriptSegment, quote: string): SourceRef {
  const sourceId = meeting.sources[0]?.id ?? null;
  return {
    source_id: sourceId,
    meeting_id: meeting.id,
    segment_id: seg.id,
    start_ms: seg.start_ms,
    end_ms: seg.end_ms,
    quote,
  };
}

function meetingSourceRef(meeting: MeetingDetail): SourceRef {
  return {
    source_id: meeting.sources[0]?.id ?? null,
    meeting_id: meeting.id,
  };
}

function isDateOnly(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function buildPrompt(meeting: MeetingDetail, title: string, occurredAt: string): string {
  const lines = meeting.segments.map(
    (seg) =>
      `[seg:${seg.id}] [${seg.start_ms}ms] ${seg.speaker_label ?? "Speaker"}: ${seg.text}`,
  );
  return [
    `Meeting title: ${title}`,
    `Meeting date (UTC): ${occurredAt}`,
    "",
    "Transcript segments (each line starts with its segment id):",
    ...lines,
  ].join("\n");
}

function mockExtraction(meeting: MeetingDetail, title: string): Extraction {
  const segs = meeting.segments;
  const pick = (i: number) => segs[Math.min(i, segs.length - 1)]!;
  const s0 = pick(0);
  const s1 = pick(1);
  const s2 = pick(2);
  return {
    summary: `Mock summary of "${title}" based on ${segs.length} transcript segment(s).`,
    topics: ["Alpha launch", "Next steps"],
    decisions: [
      {
        statement: "Proceed with the current launch plan",
        rationale: null,
        quote: s1.text,
        segment_id: s1.id,
      },
    ],
    commitments: [
      {
        text: "Follow up on the agreed action items",
        owner_label: "Anna",
        due_date: null,
        due_date_text: "Friday",
        quote: s2.text,
        segment_id: s2.id,
      },
    ],
    risks: [
      {
        text: "Timeline risk: open items may block the launch",
        severity: "medium",
        quote: (segs[Math.min(3, segs.length - 1)] ?? s0).text,
        segment_id: (segs[Math.min(3, segs.length - 1)] ?? s0).id,
      },
    ],
    questions: [
      {
        text: "Confirm remaining open questions with stakeholders",
        quote: (segs[segs.length - 1] ?? s0).text,
        segment_id: (segs[segs.length - 1] ?? s0).id,
      },
    ],
    updates: [],
    focus_changes: [],
    participants: [{ name: "Anna", role: "Project Manager" }],
  };
}

function renderMinutes(
  title: string,
  occurredAt: string,
  extraction: Extraction,
  created: {
    decisions: Array<{ text: string; eventId: string }>;
    commitments: Array<{ text: string; owner: string | null; due: string | null; eventId: string }>;
    risks: Array<{ text: string; eventId: string }>;
    questions: Array<{ text: string; eventId: string }>;
    updates: Array<{ text: string; eventId: string }>;
    focus: Array<{ text: string; eventId: string }>;
    summaryEventId: string | null;
  },
): string {
  const lines: string[] = [];
  lines.push(`# Meeting Minutes — ${title}`);
  lines.push("");
  lines.push(`- **Date:** ${occurredAt}`);
  lines.push(`- **Status:** Draft`);
  lines.push("");
  lines.push("## Summary");
  lines.push(extraction.summary.trim() || "_(no summary)_");
  lines.push("");
  if (extraction.topics.length) {
    lines.push(`**Topics:** ${extraction.topics.join(", ")}`);
    lines.push("");
  }
  lines.push("## Decisions");
  if (!created.decisions.length) lines.push("_None captured._");
  for (const d of created.decisions) {
    lines.push(`- ${d.text} [ev:${d.eventId}] (to confirm)`);
  }
  lines.push("");
  lines.push("## Commitments");
  if (!created.commitments.length) lines.push("_None captured._");
  for (const c of created.commitments) {
    const meta = [
      c.owner ? `owner: ${c.owner}` : "owner: (to confirm)",
      c.due ? `due: ${c.due}` : "due: (to confirm)",
    ].join(" · ");
    lines.push(`- ${c.text} — ${meta} [ev:${c.eventId}] (to confirm)`);
  }
  lines.push("");
  lines.push("## Risks and blockers");
  if (!created.risks.length) lines.push("_None captured._");
  for (const r of created.risks) lines.push(`- ${r.text} [ev:${r.eventId}] (to confirm)`);
  lines.push("");
  lines.push("## Open questions");
  if (!created.questions.length) lines.push("_None captured._");
  for (const q of created.questions) {
    lines.push(`- ${q.text} [ev:${q.eventId}] (to confirm)`);
  }
  lines.push("");
  if (created.updates.length) {
    lines.push("## Updates");
    for (const u of created.updates) lines.push(`- ${u.text} [ev:${u.eventId}]`);
    lines.push("");
  }
  if (created.focus.length) {
    lines.push("## Focus changes");
    for (const f of created.focus) lines.push(`- ${f.text} [ev:${f.eventId}]`);
    lines.push("");
  }
  lines.push("## Next steps");
  lines.push("- Review and confirm the proposed items marked (to confirm).");
  lines.push("- Use the commitments ledger to track owners and due dates.");
  lines.push("");
  if (created.summaryEventId) {
    lines.push(`_Source: meeting transcript [ev:${created.summaryEventId}]_`);
  }
  return lines.join("\n");
}

export const meetingMinutesSkill: SkillDefinition = {
  info: {
    id: SKILL_ID,
    name: "Meeting Minutes",
    version: SKILL_VERSION,
    description:
      "Turns a meeting transcript into draft minutes and extracts proposed decisions, commitments, risks, questions, updates and focus changes with citations.",
    permissions: ["read_memory", "write_events", "render_artifact"],
    triggers_allowed: ["manual", "chat", "after_meeting"],
    has_evals: true,
  },
  async run(runCtx, inputs) {
    const { ctx, projectId, runId } = runCtx;
    const meetingIdInput =
      typeof inputs.meeting_id === "string" ? inputs.meeting_id : undefined;
    let meeting: MeetingDetail | null = null;
    if (meetingIdInput) {
      meeting = getMeetingDetail(ctx, meetingIdInput);
      if (!meeting) throw new Error(`Meeting not found: ${meetingIdInput}`);
      if (meeting.project_id && meeting.project_id !== projectId) {
        throw new Error("Meeting belongs to a different project");
      }
      if (!meeting.project_id) {
        ctx.sqlite
          .query("UPDATE meetings SET project_id = ? WHERE id = ?")
          .run(projectId, meeting.id);
        ctx.sqlite
          .query("UPDATE sources SET project_id = ? WHERE meeting_id = ?")
          .run(projectId, meeting.id);
        meeting = getMeetingDetail(ctx, meeting.id)!;
      }
    } else {
      const transcriptText =
        typeof inputs.transcript_text === "string" ? inputs.transcript_text : "";
      if (!transcriptText.trim()) {
        throw new Error("meeting-minutes requires meeting_id or transcript_text");
      }
      const title =
        typeof inputs.title === "string" && inputs.title.trim()
          ? inputs.title.trim()
          : "Untitled meeting";
      const segments = parseTranscriptText(transcriptText);
      if (!segments.length) throw new Error("Transcript is empty");
      const created = createMeetingWithTranscript(ctx, {
        project_id: projectId,
        title,
        started_at: typeof inputs.occurred_at === "string" ? inputs.occurred_at : null,
        language: typeof inputs.language === "string" ? inputs.language : null,
        segments,
        transcript_text: transcriptText,
        origin: "skill:meeting-minutes",
        source_kind: "transcript",
        consent_confirmed: true,
        initial_status: "transcribed",
      });
      meeting = getMeetingDetail(ctx, created.meeting.id)!;
    }

    if (!meeting.segments.length) {
      throw new Error("Meeting has no transcript segments");
    }
    const title = meeting.title;
    const occurredAt = meeting.started_at ?? nowIso();

    const mock = meeting.segments.length
      ? mockExtraction(meeting, title)
      : {
          summary: "",
          topics: [],
          decisions: [],
          commitments: [],
          risks: [],
          questions: [],
          updates: [],
          focus_changes: [],
          participants: [],
        };

    const { object: extraction, modelLabel } = await generateStructured(ctx, {
      schema: ExtractionSchema,
      system: [
        "You extract structured meeting minutes from a meeting transcript.",
        "Use ONLY facts stated in the transcript. Do not invent owners, dates, decisions or reasons.",
        "Every extracted item must include a verbatim quote from a single transcript segment and the segment id.",
        "If a field (owner, due date, rationale, severity) is not stated, return null for it.",
        "due_date must be YYYY-MM-DD only if explicitly stated or unambiguously derivable; otherwise null and keep the original phrase in due_date_text.",
        "focus_changes should only be filled if the speakers explicitly reprioritize something into Now/Next/Later/Not now.",
        "Write the summary and item texts in the language of the transcript.",
      ].join("\n"),
      prompt: buildPrompt(meeting, title, occurredAt),
      mockValue: mock,
    });

    const created = {
      decisions: [] as Array<{ text: string; eventId: string }>,
      commitments: [] as Array<{ text: string; owner: string | null; due: string | null; eventId: string }>,
      risks: [] as Array<{ text: string; eventId: string }>,
      questions: [] as Array<{ text: string; eventId: string }>,
      updates: [] as Array<{ text: string; eventId: string }>,
      focus: [] as Array<{ text: string; eventId: string }>,
      summaryEventId: null as string | null,
    };
    const eventIds: string[] = [];
    const dropped: string[] = [];
    const extractedBy = { skill: SKILL_ID, version: SKILL_VERSION, model: modelLabel };

    const decide = (item: { quote: string; segment_id?: string | null }) => {
      const seg = findSegment(meeting!.segments, item);
      return seg;
    };

    for (const d of extraction.decisions) {
      const seg = decide(d);
      if (!seg) {
        dropped.push(`decision: ${d.statement}`);
        continue;
      }
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "decision",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, d.quote)],
        payload: {
          statement: d.statement,
          title: d.statement.slice(0, 120),
          rationale: d.rationale ?? null,
          decided_by: [],
          decided_at: occurredAt,
        },
        confidence: "high",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.decisions.push({ text: d.statement, eventId: ev.id });
    }
    for (const c of extraction.commitments) {
      const seg = decide(c);
      if (!seg) {
        dropped.push(`commitment: ${c.text}`);
        continue;
      }
      const dueDate = isDateOnly(c.due_date) ? c.due_date : null;
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "commitment",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, c.quote)],
        payload: {
          text: c.text,
          owner_label: c.owner_label?.trim() || null,
          due_date: dueDate,
          due_date_text: c.due_date_text?.trim() || null,
        },
        confidence: c.owner_label && (dueDate || c.due_date_text) ? "high" : "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.commitments.push({
        text: c.text,
        owner: c.owner_label?.trim() || null,
        due: dueDate ?? c.due_date_text?.trim() ?? null,
        eventId: ev.id,
      });
    }
    for (const r of extraction.risks) {
      const seg = decide(r);
      if (!seg) {
        dropped.push(`risk: ${r.text}`);
        continue;
      }
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "risk",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, r.quote)],
        payload: { text: r.text, severity: r.severity?.trim() || null },
        confidence: "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.risks.push({ text: r.text, eventId: ev.id });
    }
    for (const q of extraction.questions) {
      const seg = decide(q);
      if (!seg) {
        dropped.push(`question: ${q.text}`);
        continue;
      }
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "question",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, q.quote)],
        payload: { text: q.text },
        confidence: "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.questions.push({ text: q.text, eventId: ev.id });
    }
    for (const u of extraction.updates) {
      const seg = decide(u);
      if (!seg) {
        dropped.push(`update: ${u.text}`);
        continue;
      }
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "update",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, u.quote)],
        payload: { text: u.text },
        confidence: "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.updates.push({ text: u.text, eventId: ev.id });
    }
    for (const f of extraction.focus_changes) {
      const seg = decide(f);
      if (!seg) {
        dropped.push(`focus: ${f.item}`);
        continue;
      }
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "focus_change",
        occurred_at: occurredAt,
        source_refs: [sourceRefFor(meeting, seg, f.quote)],
        payload: { item: f.item, bucket: f.bucket },
        confidence: "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
      created.focus.push({ text: `${f.item} → ${f.bucket}`, eventId: ev.id });
    }
    for (const p of extraction.participants) {
      if (!p.name?.trim()) continue;
      findOrCreatePersonByName(ctx, p.name);
      const ev = createEvent(ctx, {
        project_id: projectId,
        scope: "project",
        type: "person_role",
        occurred_at: occurredAt,
        source_refs: [meetingSourceRef(meeting)],
        payload: {
          name: p.name.trim(),
          role: (p.role ?? "participant").trim(),
          responsibility: "",
        },
        confidence: "medium",
        status: "proposed",
        extracted_by: extractedBy,
        created_by: "skill",
      });
      eventIds.push(ev.id);
    }

    const summaryEv = createEvent(ctx, {
      project_id: projectId,
      scope: "project",
      type: "meeting_summary",
      occurred_at: occurredAt,
      source_refs: [meetingSourceRef(meeting)],
      payload: {
        summary: extraction.summary,
        topics: extraction.topics,
      },
      confidence: "high",
      status: "proposed",
      extracted_by: extractedBy,
      created_by: "skill",
    });
    eventIds.push(summaryEv.id);
    created.summaryEventId = summaryEv.id;

    const minutesContent = renderMinutes(title, occurredAt, extraction, created);
    const artifact = createArtifact(ctx, {
      project_id: projectId,
      type: "meeting_minutes",
      title: `Meeting minutes — ${title}`,
      content: minutesContent,
      format: "md",
      status: "draft",
      source_refs: [meetingSourceRef(meeting)],
      skill_run_id: runId,
    });

    const now = nowIso();
    updateMeeting(ctx, meeting.id, {
      status: "needs_review",
      ready_at: now,
      progress: null,
      error: null,
    });

    const snapshot = rebuildProjectVector(ctx, projectId, eventIds, {
      actor: "skill",
      actor_ref: SKILL_ID,
    });

    return {
      status: "needs_review",
      outputs: {
        artifact_id: artifact.id,
        meeting_id: meeting.id,
        event_ids: eventIds,
        snapshot_id: snapshot.id,
        snapshot_version: snapshot.version,
        dropped_items: dropped,
        counts: {
          decisions: created.decisions.length,
          commitments: created.commitments.length,
          risks: created.risks.length,
          questions: created.questions.length,
          updates: created.updates.length,
          focus_changes: created.focus.length,
        },
      },
      citations_count: eventIds.length,
      model_usage: { model: modelLabel, provider: "configured" },
    };
  },
};
