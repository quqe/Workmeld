import {
  ImportMeetScribeInputSchema,
  IngestTranscriptInputSchema,
} from "@projagent/shared";
import type { Hono } from "hono";
import { z } from "zod";
import type { AppContext } from "../context";
import { notFound, parseJsonBody } from "../http/errors";
import {
  assignMeetingToProject,
  getMeetingDetail,
  ingestTranscript,
  listInbox,
  listMeetings,
} from "../services/meetings";
import { importMeetScribeMeeting } from "../services/meetscribe";
import { requireProject } from "../services/projects";

const AssignMeetingSchema = z.object({
  project_id: z.string().min(1),
});

export function registerMeetingRoutes(app: Hono, ctx: AppContext): void {
  app.get("/api/v1/projects/:id/meetings", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    return c.json(listMeetings(ctx, id));
  });

  app.post("/api/v1/projects/:id/ingest/transcript", async (c) => {
    const projectId = c.req.param("id");
    requireProject(ctx, projectId);
    const body = await c.req.json();
    const input = IngestTranscriptInputSchema.parse({
      ...(body as Record<string, unknown>),
      project_id: projectId,
    });
    const result = ingestTranscript(ctx, input);
    return c.json(result, result.duplicate ? 200 : 201);
  });

  app.post("/api/v1/inbox/transcript", async (c) => {
    const body = await c.req.json();
    const input = IngestTranscriptInputSchema.parse({
      ...(body as Record<string, unknown>),
      project_id: null,
    });
    const result = ingestTranscript(ctx, input);
    return c.json(result, result.duplicate ? 200 : 201);
  });

  app.post("/api/v1/projects/:id/import/meetscribe", async (c) => {
    const projectId = c.req.param("id");
    requireProject(ctx, projectId);
    const body = await c.req.json();
    const input = ImportMeetScribeInputSchema.parse({
      ...(body as Record<string, unknown>),
      project_id: projectId,
    });
    const result = await importMeetScribeMeeting(ctx, input);
    return c.json(result, result.duplicate ? 200 : 201);
  });

  app.get("/api/v1/meetings/:id", (c) => {
    const meeting = getMeetingDetail(ctx, c.req.param("id"));
    if (!meeting) throw notFound("Meeting");
    return c.json(meeting);
  });

  app.get("/api/v1/inbox", (c) => c.json(listInbox(ctx)));

  app.post("/api/v1/meetings/:id/assign", async (c) => {
    const input = await parseJsonBody(c, AssignMeetingSchema);
    return c.json(assignMeetingToProject(ctx, c.req.param("id"), input.project_id));
  });
}
