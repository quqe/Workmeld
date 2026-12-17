import type { MeetingDetail, TranscriptSegment } from "@projagent/shared";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { createContext, closeContext, type AppContext } from "./context";
import { createArtifact } from "./services/artifacts";
import { createChatSession } from "./services/chat";
import { createEvent } from "./services/events";
import { ingestTranscript } from "./services/meetings";
import { findOrCreatePersonByName } from "./services/people";
import {
  createProject,
  findActiveProjectByName,
} from "./services/projects";
import { saveProvider } from "./services/providers";
import { ensureDefaultTemplates } from "./services/templates";
import { rebuildProjectVector } from "./services/vector";

function dayOffset(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function refFor(meeting: MeetingDetail, seg: TranscriptSegment) {
  return {
    source_id: meeting.sources[0]?.id ?? null,
    meeting_id: meeting.id,
    segment_id: seg.id,
    start_ms: seg.start_ms,
    end_ms: seg.end_ms,
    quote: seg.text,
  };
}

export interface SeedResult {
  project_id: string;
  meeting_id: string;
  vector_version: number;
}

export function seedDemo(ctx: AppContext): SeedResult {
  ensureDefaultTemplates(ctx);
  const existing = findActiveProjectByName(ctx, "Alpha launch");
  if (existing) {
    const vector = rebuildProjectVector(ctx, existing.id, [], { actor: "system" });
    return {
      project_id: existing.id,
      meeting_id: "",
      vector_version: vector.version,
    };
  }

  saveProvider(ctx, {
    name: "Mock (demo)",
    preset: "mock",
    chat_model: "mock-1",
    extraction_model: "mock-1",
  });

  const project = createProject(ctx, {
    name: "Alpha launch",
    description:
      "Launch the ProjAgent pilot with the first cohort by the end of the quarter.",
    timezone: "UTC",
  });

  const now = new Date().toISOString();
  const transcript = [
    "[00:00:10] Anna: Good morning everyone. Let's review the alpha launch status.",
    "[00:00:40] Ivan: Engineering is ready. The vendor contract is still the main blocker.",
    "[00:01:15] Anna: We will launch the pilot with the first cohort next Monday.",
    "[00:01:50] Ivan: I will prepare the onboarding guide by Thursday.",
    "[00:02:30] Anna: I'll send the updated budget to Ivan by Friday.",
    "[00:03:05] Ivan: The vendor delay risk could block the launch if the contract slips.",
    "[00:03:40] Anna: Open question: do we need legal review before the pilot?",
  ].join("\n");

  const ingested = ingestTranscript(ctx, {
    project_id: project.id,
    title: "Weekly sync — Alpha launch",
    occurred_at: now,
    language: "en",
    consent_confirmed: true,
    transcript_text: transcript,
  });
  const meeting = ingested.meeting;
  const segs = meeting.segments;
  const seg = (i: number) => segs[Math.min(i, segs.length - 1)]!;

  const meetingRef = () => ({
    source_id: meeting.sources[0]?.id ?? null,
    meeting_id: meeting.id,
  });

  const anna = findOrCreatePersonByName(ctx, "Anna");
  const ivan = findOrCreatePersonByName(ctx, "Ivan");

  const eventIds: string[] = [];
  const add = (
    type: Parameters<typeof createEvent>[1]["type"],
    payload: Record<string, unknown>,
    options: {
      status?: "proposed" | "confirmed";
      confidence?: "high" | "medium" | "low";
      segmentIndex?: number;
      noQuote?: boolean;
    } = {},
  ) => {
    const sourceRefs =
      options.segmentIndex !== undefined
        ? [refFor(meeting, seg(options.segmentIndex))]
        : [meetingRef()];
    const event = createEvent(ctx, {
      project_id: project.id,
      scope: "project",
      type,
      occurred_at: now,
      source_refs: sourceRefs,
      payload,
      confidence: options.confidence ?? "high",
      status: options.status ?? "confirmed",
      extracted_by: { skill: "seed-demo", version: "0.1.0" },
      created_by: "human",
    });
    eventIds.push(event.id);
    return event;
  };

  add(
    "note",
    {
      text: "Project goal captured during kickoff",
      goal:
        "Launch the ProjAgent pilot with the first cohort by the end of the quarter.",
      success_criteria: [
        "First cohort onboarded and active",
        "Pilot feedback collected and reviewed",
        "Go/no-go decision for the wider rollout",
      ],
    },
    { confidence: "high" },
  );

  add(
    "decision",
    {
      statement: "Launch the pilot with the first cohort next Monday",
      title: "Pilot launch scope",
      rationale: "Engineering is ready; vendor contract remains the main blocker.",
      decided_by: ["Anna"],
      decided_at: now,
    },
    { segmentIndex: 2 },
  );

  const c1 = add(
    "commitment",
    {
      text: "Prepare the onboarding guide",
      owner_label: "Ivan",
      owner_person_id: ivan?.id ?? null,
      due_date: dayOffset(2),
      due_date_text: "by Thursday",
    },
    { segmentIndex: 3 },
  );
  const c2 = add(
    "commitment",
    {
      text: "Send the updated budget to Ivan",
      owner_label: "Anna",
      owner_person_id: anna?.id ?? null,
      due_date: dayOffset(-1),
      due_date_text: "by Friday",
    },
    { segmentIndex: 4 },
  );
  add(
    "risk",
    {
      text: "Vendor contract delay could block the launch",
      severity: "high",
      owner_label: "Anna",
    },
    { segmentIndex: 5 },
  );
  add(
    "question",
    {
      text: "Do we need legal review before the pilot?",
    },
    { segmentIndex: 6, status: "proposed", confidence: "medium" },
  );
  add(
    "update",
    {
      text: "Engineering is ready; the vendor contract is the main blocker.",
    },
    { segmentIndex: 1 },
  );
  add(
    "focus_change",
    { item: "Alpha pilot launch", bucket: "now" },
    { segmentIndex: 2 },
  );
  add(
    "focus_change",
    { item: "Vendor contract resolution", bucket: "now" },
    { segmentIndex: 5 },
  );
  add(
    "focus_change",
    { item: "Onboarding guide and first cohort training", bucket: "next" },
    { segmentIndex: 3 },
  );
  add(
    "focus_change",
    { item: "Beta onboarding revamp", bucket: "later" },
    { noQuote: true, confidence: "medium" },
  );
  add(
    "focus_change",
    { item: "Mobile app", bucket: "not_now" },
    { noQuote: true, confidence: "medium" },
  );
  add(
    "milestone",
    { title: "Pilot launch", target_date: dayOffset(7), status: "planned" },
    { segmentIndex: 2 },
  );
  add(
    "person_role",
    { name: "Anna", role: "Project Manager", responsibility: "Overall delivery" },
    { noQuote: true },
  );
  add(
    "person_role",
    { name: "Ivan", role: "Engineer", responsibility: "Engineering readiness" },
    { noQuote: true },
  );
  add(
    "meeting_summary",
    {
      summary:
        "The team reviewed alpha launch readiness, confirmed the pilot launch for next Monday, and discussed the vendor contract risk.",
      topics: ["Alpha launch readiness", "Budget", "Vendor risk"],
    },
    { noQuote: true },
  );

  // Update the two commitments' statuses to represent an active ledger.
  ctx.sqlite
    .query("UPDATE commitments SET status = 'open', confirmed_at = ? WHERE event_id IN (?, ?)")
    .run(now, c1.id, c2.id);

  const snapshot = rebuildProjectVector(ctx, project.id, eventIds, {
    actor: "human",
  });

  const minutesContent = [
    "# Meeting Minutes — Weekly sync — Alpha launch",
    "",
    `- **Date:** ${now}`,
    "- **Status:** Draft",
    "",
    "## Summary",
    "The team confirmed the pilot launch with the first cohort next Monday. Engineering is ready; the vendor contract remains the main blocker.",
    "",
    "## Decisions",
    `- Launch the pilot with the first cohort next Monday [ev:${eventIds[1]}]`,
    "",
    "## Commitments",
    `- Prepare the onboarding guide — owner: Ivan · due: ${dayOffset(2)} (to confirm)`,
    `- Send the updated budget to Ivan — owner: Anna · due: ${dayOffset(-1)} (overdue)`,
    "",
    "## Risks and blockers",
    "- Vendor contract delay could block the launch (severity: high)",
    "",
    "## Open questions",
    "- Do we need legal review before the pilot? (to confirm)",
    "",
  ].join("\n");

  createArtifact(ctx, {
    project_id: project.id,
    type: "meeting_minutes",
    title: "Meeting minutes — Weekly sync — Alpha launch",
    content: minutesContent,
    format: "md",
    status: "draft",
    source_refs: [meetingRef()],
  });

  createChatSession(ctx, project.id, "Alpha launch — chat");

  return {
    project_id: project.id,
    meeting_id: meeting.id,
    vector_version: snapshot.version,
  };
}

if (import.meta.main) {
  const config = loadConfig();
  const ctx = createContext({ config });
  try {
    const result = seedDemo(ctx);
    console.log(
      JSON.stringify(
        {
          ok: true,
          data_dir: config.dataDir,
          ...result,
        },
        null,
        2,
      ),
    );
  } finally {
    closeContext(ctx);
  }
}

export { createApp };
