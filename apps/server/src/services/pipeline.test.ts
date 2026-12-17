import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadConfig } from "../config";
import { closeContext, createContext, type AppContext } from "../context";
import { seedDemo } from "../seed";
import { createArtifact, getArtifact, listArtifacts } from "./artifacts";
import { listAudit } from "./audit";
import {
  createChatSession,
  listChatMessages,
  streamChatTurn,
} from "./chat";
import {
  listCommitments,
  listEvents,
  searchEvents,
  updateCommitment,
  updateEventStatus,
} from "./events";
import {
  assignMeetingToProject,
  ingestTranscript,
  listInbox,
  listMeetings,
} from "./meetings";
import { importMeetScribeMeeting } from "./meetscribe";
import { listNotifications } from "./notifications";
import { findOrCreatePersonByName } from "./people";
import { createProject, getProject } from "./projects";
import { saveProvider, testProvider } from "./providers";
import { enqueueJob, runDueJobs } from "./scheduler";
import { runSkill } from "./skills/registry";
import { ensureDefaultTemplates } from "./templates";
import { getCurrentVector, listVectorSnapshots } from "./vector";
import fixture from "./__fixtures__/meetscribe-meeting.json";

let ctx: AppContext;
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "projagent-pipeline-"));
  const config = {
    ...loadConfig({}),
    dataDir: dir,
    meetscribeUrl: null,
    meetscribeToken: null,
    telegramBotToken: null,
    telegramChatId: null,
  };
  ctx = createContext({ config, silent: true });
});

afterEach(() => {
  closeContext(ctx);
  rmSync(dir, { recursive: true, force: true });
});

describe("seed + project vector + chat", () => {
  it("seeds a demo project with a populated Project Vector", () => {
    const seeded = seedDemo(ctx);
    const project = getProject(ctx, seeded.project_id);
    expect(project?.name).toBe("Alpha launch");
    const vector = getCurrentVector(ctx, seeded.project_id);
    expect(vector.version).toBeGreaterThanOrEqual(1);
    expect(vector.structured.goal).toContain("Launch the ProjAgent pilot");
    expect(vector.structured.success_criteria.length).toBe(3);
    expect(vector.structured.decisions.length).toBeGreaterThanOrEqual(1);
    expect(vector.structured.commitments.length).toBeGreaterThanOrEqual(2);
    expect(vector.structured.focus.now.length).toBeGreaterThanOrEqual(1);
    expect(vector.structured.focus.not_now.length).toBe(1);
    expect(vector.markdown).toContain("## Focus");
    expect(listVectorSnapshots(ctx, seeded.project_id).length).toBeGreaterThanOrEqual(2);
    const vectorPath = path.join(
      dir,
      "projects",
      seeded.project_id,
      "views",
      "project-vector.md",
    );
    expect(existsSync(vectorPath)).toBe(true);
  });

  it("answers project chat with citations using the mock provider", async () => {
    const seeded = seedDemo(ctx);
    const session = createChatSession(ctx, seeded.project_id);
    const events: Array<{ type: string; [key: string]: unknown }> = [];
    for await (const event of streamChatTurn(
      ctx,
      session.id,
      "What did we decide about the launch?",
    )) {
      events.push(event as { type: string });
    }
    expect(events[0]?.type).toBe("user");
    expect(events.some((e) => e.type === "delta")).toBe(true);
    const done = events.find((e) => e.type === "done") as {
      type: string;
      message: { content: string; citations: unknown[] };
    };
    expect(done).toBeDefined();
    expect(done.message.content).toContain("[ev:");
    expect(done.message.citations.length).toBeGreaterThan(0);
    const messages = listChatMessages(ctx, session.id);
    expect(messages.length).toBe(2);
    expect(messages[1]?.citations.length).toBeGreaterThan(0);
    const hits = searchEvents(ctx, seeded.project_id, "launch", 5);
    expect(hits.length).toBeGreaterThan(0);
  });

  it("confirms events and updates commitments/vector consistently", () => {
    const seeded = seedDemo(ctx);
    const proposedQuestion = listEvents(ctx, seeded.project_id, {
      status: "proposed",
      type: "question",
    })[0];
    expect(proposedQuestion).toBeDefined();
    const confirmed = updateEventStatus(ctx, proposedQuestion!.id, "confirmed");
    expect(confirmed.status).toBe("confirmed");
    const vector = getCurrentVector(ctx, seeded.project_id);
    expect(
      vector.structured.needs_confirmation.some((i) => i.event_id === proposedQuestion!.id),
    ).toBe(false);

    const commitments = listCommitments(ctx, seeded.project_id);
    expect(commitments.length).toBeGreaterThanOrEqual(2);
    const target = commitments[0]!;
    const updated = updateCommitment(ctx, target.id, { status: "done" });
    expect(updated.status).toBe("done");
    const vectorAfter = getCurrentVector(ctx, seeded.project_id);
    expect(vectorAfter.structured.commitments.some((c) => c.id === target.id)).toBe(false);
    expect(listAudit(ctx).length).toBeGreaterThan(0);
  });
});

describe("ingestion and inbox", () => {
  it("is idempotent by content and supports inbox assignment", () => {
    const input = {
      title: "Inbox sync",
      transcript_text: "[00:00:10] Speaker 1: Hello team, let's start.\n[00:00:30] Speaker 2: Ready.",
    };
    const first = ingestTranscript(ctx, input);
    expect(first.duplicate).toBe(false);
    expect(first.meeting.project_id).toBeNull();
    expect(first.meeting.segments.length).toBe(2);
    expect(listInbox(ctx).meetings.length).toBe(1);

    const second = ingestTranscript(ctx, input);
    expect(second.duplicate).toBe(true);
    expect(second.meeting.id).toBe(first.meeting.id);

    const project = createProject(ctx, { name: "P1" });
    const assigned = assignMeetingToProject(ctx, first.meeting.id, project.id);
    expect(assigned.project_id).toBe(project.id);
    expect(listInbox(ctx).meetings.length).toBe(0);
    expect(listMeetings(ctx, project.id).length).toBe(1);
  });

  it("imports a meet-scribe fixture, maps analysis to proposed events, and is idempotent", async () => {
    const project = createProject(ctx, { name: "Imported project" });
    const first = await importMeetScribeMeeting(
      ctx,
      { project_id: project.id, meeting_id: "ms-demo-001", consent_confirmed: true },
      { fixture },
    );
    expect(first.duplicate).toBe(false);
    expect(first.events_created).toBeGreaterThanOrEqual(6);
    expect(first.meeting.title).toBe("Weekly sync — Alpha launch");
    expect(first.meeting.segments.length).toBe(7);
    expect(first.meeting.status).toBe("needs_review");
    expect(existsSync(path.join(dir, "projects", project.id, "raw", "transcripts"))).toBe(true);

    const events = listEvents(ctx, project.id, { limit: 100 });
    const types = new Set(events.map((e) => e.type));
    expect(types.has("decision")).toBe(true);
    expect(types.has("commitment")).toBe(true);
    expect(types.has("risk")).toBe(true);
    expect(types.has("question")).toBe(true);
    expect(types.has("person_role")).toBe(true);
    expect(types.has("meeting_summary")).toBe(true);

    const commitmentEvents = events.filter((e) => e.type === "commitment");
    expect(commitmentEvents.length).toBe(2);
    const onboarding = commitmentEvents.find((e) =>
      e.source_refs[0]?.quote?.includes("onboarding guide"),
    );
    expect(onboarding).toBeDefined();
    expect(onboarding!.source_refs[0]?.segment_id).toBeTruthy();

    const vector = getCurrentVector(ctx, project.id);
    expect(vector.structured.decisions.length).toBe(1);
    expect(vector.structured.commitments.length).toBe(2);
    expect(vector.structured.risks.length).toBe(1);
    expect(vector.structured.open_questions.length).toBe(1);

    const second = await importMeetScribeMeeting(
      ctx,
      { project_id: project.id, meeting_id: "ms-demo-001", consent_confirmed: true },
      { fixture },
    );
    expect(second.duplicate).toBe(true);
    expect(second.events_created).toBe(0);
    expect(listMeetings(ctx, project.id).length).toBe(1);
  });
});

describe("skills", () => {
  it("runs meeting-minutes with the mock provider and renders minutes + events", async () => {
    saveProvider(ctx, {
      name: "Mock",
      preset: "mock",
      chat_model: "mock-1",
      extraction_model: "mock-1",
    });
    const project = createProject(ctx, { name: "Skill project" });
    ensureDefaultTemplates(ctx);
    const transcript = [
      "[00:00:10] Speaker 1: Welcome to the weekly sync.",
      "[00:00:35] Speaker 2: We decided to ship the beta on Friday.",
      "[00:01:00] Speaker 1: I will send the report by Friday.",
      "[00:01:30] Speaker 2: The budget approval is still a risk.",
    ].join("\n");
    const result = await runSkill(ctx, "meeting-minutes", {
      project_id: project.id,
      inputs: { title: "Weekly sync", transcript_text: transcript },
      trigger: "manual",
    });
    expect(result.run.status).toBe("needs_review");
    expect(result.outputs.artifact_id).toBeTruthy();
    expect(Array.isArray(result.outputs.event_ids)).toBe(true);
    expect((result.outputs.event_ids as string[]).length).toBeGreaterThanOrEqual(4);
    const events = listEvents(ctx, project.id, { limit: 50 });
    expect(events.every((e) => e.status === "proposed")).toBe(true);
    expect(events.some((e) => e.type === "decision")).toBe(true);
    expect(events.some((e) => e.type === "commitment")).toBe(true);
    const vector = getCurrentVector(ctx, project.id);
    expect(vector.structured.needs_confirmation.length).toBeGreaterThan(0);

    const artifactId = result.outputs.artifact_id as string;
    const artifact = getArtifact(ctx, artifactId);
    expect(artifact?.content).toContain("# Meeting Minutes — Weekly sync");
    expect(artifact?.content).toContain("[ev:");
    expect(artifact?.file_path).toBeTruthy();
    expect(existsSync(path.join(dir, artifact!.file_path!))).toBe(true);
  });

  it("runs the deterministic project-vector skill", async () => {
    const project = createProject(ctx, { name: "Vector skill" });
    findOrCreatePersonByName(ctx, "Anna");
    const result = await runSkill(ctx, "project-vector", {
      project_id: project.id,
      trigger: "manual",
    });
    expect(result.run.status).toBe("succeeded");
    expect(result.outputs.snapshot_id).toBeTruthy();
    expect(Number(result.outputs.version)).toBeGreaterThanOrEqual(2);
  });
});

describe("providers", () => {
  it("saves the mock provider, resolves roles and passes the connection test", async () => {
    saveProvider(ctx, {
      name: "Mock",
      preset: "mock",
      chat_model: "mock-1",
      extraction_model: "mock-1",
    });
    const result = await testProvider(ctx, undefined);
    expect(result.ok).toBe(true);
    expect(result.message).toContain("Mock provider");
  });
});

describe("scheduler and notifications", () => {
  it("runs due commitment_check and morning_brief jobs", async () => {
    const seeded = seedDemo(ctx);
    enqueueJob(ctx, {
      type: "commitment_check",
      project_id: seeded.project_id,
      run_at: new Date().toISOString(),
    });
    const firstRun = await runDueJobs(ctx);
    expect(firstRun.processed).toBe(1);
    expect(firstRun.succeeded).toBe(1);
    const commitments = listCommitments(ctx, seeded.project_id);
    expect(commitments.some((c) => c.status === "overdue")).toBe(true);
    const notifications = listNotifications(ctx);
    expect(notifications.some((n) => n.kind === "reminder")).toBe(true);

    enqueueJob(ctx, {
      type: "morning_brief",
      project_id: seeded.project_id,
      run_at: new Date().toISOString(),
    });
    const secondRun = await runDueJobs(ctx);
    expect(secondRun.succeeded).toBe(1);
    expect(
      listArtifacts(ctx, seeded.project_id, { type: "morning_brief" }).length,
    ).toBe(1);
    expect(listNotifications(ctx).some((n) => n.kind === "brief")).toBe(true);
  });

  it("creates artifacts and audit entries", () => {
    const project = createProject(ctx, { name: "Audit project" });
    createArtifact(ctx, {
      project_id: project.id,
      type: "meeting_minutes",
      title: "Test minutes",
      content: "# Test",
    });
    expect(listAudit(ctx).length).toBeGreaterThan(0);
  });
});
