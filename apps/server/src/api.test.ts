import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { closeContext, createContext, type AppContext } from "./context";
import { seedDemo } from "./seed";

let ctx: AppContext;
let app: ReturnType<typeof createApp>;
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "projagent-api-"));
  const config = {
    ...loadConfig({}),
    dataDir: dir,
    meetscribeUrl: null,
    meetscribeToken: null,
    telegramBotToken: null,
    telegramChatId: null,
  };
  ctx = createContext({ config, silent: true });
  app = createApp(ctx);
});

afterEach(() => {
  closeContext(ctx);
  rmSync(dir, { recursive: true, force: true });
});

async function jsonRequest(
  method: string,
  pathname: string,
  body?: unknown,
): Promise<Response> {
  return app.request(`http://localhost${pathname}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("API: projects, vector, commitments, artifacts", () => {
  it("creates, lists, updates and archives a project; returns 404/400 errors", async () => {
    const create = await jsonRequest("POST", "/api/v1/projects", {
      name: "API project",
      description: "Desc",
    });
    expect(create.status).toBe(201);
    const project = (await create.json()) as { id: string; name: string };
    expect(project.name).toBe("API project");

    const list = await jsonRequest("GET", "/api/v1/projects");
    expect(list.status).toBe(200);
    expect(((await list.json()) as unknown[]).length).toBe(1);

    const patch = await jsonRequest("PATCH", `/api/v1/projects/${project.id}`, {
      name: "Renamed",
    });
    expect(patch.status).toBe(200);
    expect(((await patch.json()) as { name: string }).name).toBe("Renamed");

    const vector = await jsonRequest("GET", `/api/v1/projects/${project.id}/vector`);
    expect(vector.status).toBe(200);
    expect(((await vector.json()) as { version: number }).version).toBe(1);

    const archive = await jsonRequest("POST", `/api/v1/projects/${project.id}/archive`);
    expect(archive.status).toBe(200);
    expect(((await archive.json()) as { status: string }).status).toBe("archived");

    const missing = await jsonRequest("GET", "/api/v1/projects/does-not-exist");
    expect(missing.status).toBe(404);
    const missingBody = (await missing.json()) as { error: { code: string } };
    expect(missingBody.error.code).toBe("not_found");

    const invalid = await jsonRequest("POST", "/api/v1/projects", { name: "" });
    expect(invalid.status).toBe(400);
    const invalidBody = (await invalid.json()) as { error: { code: string } };
    expect(invalidBody.error.code).toBe("validation_error");
  });

  it("exposes seeded project data: events, commitments, artifacts, skills", async () => {
    const seeded = seedDemo(ctx);
    const vector = await jsonRequest("GET", `/api/v1/projects/${seeded.project_id}/vector`);
    expect(vector.status).toBe(200);
    const commitments = await jsonRequest(
      "GET",
      `/api/v1/projects/${seeded.project_id}/commitments`,
    );
    expect(commitments.status).toBe(200);
    expect(((await commitments.json()) as unknown[]).length).toBe(2);
    const artifacts = await jsonRequest(
      "GET",
      `/api/v1/projects/${seeded.project_id}/artifacts`,
    );
    expect(((await artifacts.json()) as unknown[]).length).toBe(1);
    const skills = await jsonRequest("GET", "/api/v1/skills");
    const skillList = (await skills.json()) as Array<{ id: string }>;
    expect(skillList.map((s) => s.id)).toContain("meeting-minutes");
    expect(skillList.map((s) => s.id)).toContain("project-vector");

    const event = await jsonRequest("POST", `/api/v1/projects/${seeded.project_id}/events`, {
      type: "note",
      source_refs: [{ quote: "manual note" }],
      payload: { text: "A manual note" },
      created_by: "human",
      status: "confirmed",
    });
    expect(event.status).toBe(201);
  });
});

describe("API: ingestion, inbox, chat SSE, settings", () => {
  it("ingests an inbox transcript and assigns it to a project", async () => {
    const created = await jsonRequest("POST", "/api/v1/projects", { name: "Inbox target" });
    const project = (await created.json()) as { id: string };
    const ingest = await jsonRequest("POST", "/api/v1/inbox/transcript", {
      title: "Phone call notes",
      transcript_text: "[00:00:05] Speaker 1: We agreed to send the proposal tomorrow.",
    });
    expect(ingest.status).toBe(201);
    const ingestBody = (await ingest.json()) as { meeting: { id: string } };
    const inbox = await jsonRequest("GET", "/api/v1/inbox");
    const inboxBody = (await inbox.json()) as { meetings: unknown[] };
    expect(inboxBody.meetings.length).toBe(1);

    const assign = await jsonRequest(
      "POST",
      `/api/v1/meetings/${ingestBody.meeting.id}/assign`,
      { project_id: project.id },
    );
    expect(assign.status).toBe(200);
    expect(((await assign.json()) as { project_id: string }).project_id).toBe(project.id);

    const detail = await jsonRequest("GET", `/api/v1/meetings/${ingestBody.meeting.id}`);
    expect(detail.status).toBe(200);
  });

  it("streams chat responses over SSE with citations", async () => {
    const seeded = seedDemo(ctx);
    const sessionRes = await jsonRequest(
      "POST",
      `/api/v1/projects/${seeded.project_id}/chat-sessions`,
      {},
    );
    expect(sessionRes.status).toBe(201);
    const session = (await sessionRes.json()) as { id: string };
    const response = await jsonRequest(
      "POST",
      `/api/v1/chat-sessions/${session.id}/messages`,
      { content: "What did we decide about the launch?" },
    );
    expect(response.status).toBe(200);
    const text = await response.text();
    expect(text).toContain("event: user");
    expect(text).toContain("event: delta");
    expect(text).toContain("event: done");
    expect(text).toContain("[ev:");
    const messages = await jsonRequest(
      "GET",
      `/api/v1/chat-sessions/${session.id}/messages`,
    );
    const list = (await messages.json()) as Array<{ role: string; citations: unknown[] }>;
    expect(list.length).toBe(2);
    expect(list[1]?.citations.length).toBeGreaterThan(0);
  });

  it("saves providers, tests the mock provider, sends in-app test notification", async () => {
    const workspace = await jsonRequest("GET", "/api/v1/workspace");
    expect(workspace.status).toBe(200);
    const save = await jsonRequest("POST", "/api/v1/settings/providers", {
      name: "Mock",
      preset: "mock",
      chat_model: "mock-1",
      extraction_model: "mock-1",
    });
    expect(save.status).toBe(201);
    const provider = (await save.json()) as { id: string };
    const providers = await jsonRequest("GET", "/api/v1/settings/providers");
    const body = (await providers.json()) as {
      providers: unknown[];
      roles: unknown[];
      presets: Record<string, unknown>;
    };
    expect(body.providers.length).toBe(1);
    expect(body.roles.length).toBe(2);
    expect(body.presets.mock).toBeDefined();

    const test = await jsonRequest(
      "POST",
      `/api/v1/settings/providers/${provider.id}/test`,
    );
    expect(test.status).toBe(200);
    expect(((await test.json()) as { ok: boolean }).ok).toBe(true);

    const notif = await jsonRequest("POST", "/api/v1/notifications/test", {
      channel: "in_app",
    });
    expect(notif.status).toBe(201);
    expect(((await notif.json()) as { status: string }).status).toBe("sent");
    const listNotif = await jsonRequest("GET", "/api/v1/notifications");
    expect(((await listNotif.json()) as unknown[]).length).toBe(1);
  });
});
