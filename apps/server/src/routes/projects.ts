import {
  ArtifactStatusSchema,
  CreateEventInputSchema,
  CreateProjectInputSchema,
  EventStatusSchema,
  EventTypeSchema,
  UpdateCommitmentInputSchema,
  UpdateProjectInputSchema,
} from "@projagent/shared";
import type { Hono } from "hono";
import { z } from "zod";
import type { AppContext } from "../context";
import { notFound, parseJsonBody, parseOptionalInt } from "../http/errors";
import { updateArtifactStatus, getArtifact, listArtifacts } from "../services/artifacts";
import { recordAudit } from "../services/audit";
import {
  createEvent,
  getEvent,
  listCommitments,
  listEvents,
  updateCommitment,
  updateEventPayload,
  updateEventStatus,
} from "../services/events";
import { listPeople } from "../services/people";
import {
  archiveProject,
  createProject,
  getProject,
  listProjects,
  requireProject,
  updateProject,
} from "../services/projects";
import { runSkill } from "../services/skills/registry";
import { listTemplates } from "../services/templates";
import {
  getCurrentVector,
  listVectorSnapshots,
  rebuildProjectVector,
} from "../services/vector";

const EventCorrectionSchema = z.object({
  status: EventStatusSchema.optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

const ArtifactPatchSchema = z.object({
  status: ArtifactStatusSchema,
});

export function registerProjectRoutes(app: Hono, ctx: AppContext): void {
  app.get("/api/v1/projects", (c) => {
    const includeArchived = c.req.query("include_archived") === "1";
    return c.json(listProjects(ctx, includeArchived));
  });

  app.post("/api/v1/projects", async (c) => {
    const input = await parseJsonBody(c, CreateProjectInputSchema);
    const project = createProject(ctx, input);
    return c.json(project, 201);
  });

  app.get("/api/v1/projects/:id", (c) => {
    const project = getProject(ctx, c.req.param("id"));
    if (!project) throw notFound("Project");
    return c.json(project);
  });

  app.patch("/api/v1/projects/:id", async (c) => {
    const id = c.req.param("id");
    if (!getProject(ctx, id)) throw notFound("Project");
    const input = await parseJsonBody(c, UpdateProjectInputSchema);
    return c.json(updateProject(ctx, id, input));
  });

  app.post("/api/v1/projects/:id/archive", (c) => {
    const id = c.req.param("id");
    if (!getProject(ctx, id)) throw notFound("Project");
    return c.json(archiveProject(ctx, id));
  });

  // --- Project Vector -------------------------------------------------------

  app.get("/api/v1/projects/:id/vector", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    return c.json(getCurrentVector(ctx, id));
  });

  app.get("/api/v1/projects/:id/vector/snapshots", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    return c.json(listVectorSnapshots(ctx, id));
  });

  app.post("/api/v1/projects/:id/vector/rebuild", async (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    await runSkill(ctx, "project-vector", {
      project_id: id,
      trigger: "manual",
    });
    return c.json(getCurrentVector(ctx, id));
  });

  // --- Memory events --------------------------------------------------------

  app.get("/api/v1/projects/:id/events", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    const statusRaw = c.req.query("status");
    const typeRaw = c.req.query("type");
    const statusParsed = statusRaw ? EventStatusSchema.safeParse(statusRaw) : null;
    const typeParsed = typeRaw ? EventTypeSchema.safeParse(typeRaw) : null;
    return c.json(
      listEvents(ctx, id, {
        status: statusParsed?.success ? statusParsed.data : undefined,
        type: typeParsed?.success ? typeParsed.data : undefined,
        limit: parseOptionalInt(c.req.query("limit"), 100),
      }),
    );
  });

  app.post("/api/v1/projects/:id/events", async (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    const body = await c.req.json().catch(() => {
      throw new Error("Invalid JSON");
    });
    const input = CreateEventInputSchema.parse({ ...(body as object), project_id: id });
    const event = createEvent(ctx, input);
    recordAudit(ctx, {
      actor: "human",
      action: "event.created",
      entity_refs: [event.id, id],
      summary: `Event created: ${event.type}`,
    });
    rebuildProjectVector(ctx, id, [event.id], { actor: "human" });
    return c.json(event, 201);
  });

  app.patch("/api/v1/events/:id", async (c) => {
    const eventId = c.req.param("id");
    const input = await parseJsonBody(c, EventCorrectionSchema);
    let event = null as Awaited<ReturnType<typeof updateEventStatus>> | null;
    if (input.payload) {
      event = updateEventPayload(ctx, eventId, input.payload);
    }
    if (input.status) {
      event = updateEventStatus(ctx, eventId, input.status);
    }
    if (!event) {
      const existing = getEvent(ctx, eventId);
      if (!existing) throw notFound("Event");
      return c.json(existing);
    }
    return c.json(event);
  });

  app.post("/api/v1/events/:id/confirm", (c) => {
    return c.json(updateEventStatus(ctx, c.req.param("id"), "confirmed"));
  });

  app.post("/api/v1/events/:id/supersede", (c) => {
    return c.json(updateEventStatus(ctx, c.req.param("id"), "superseded"));
  });

  // --- Commitments ----------------------------------------------------------

  app.get("/api/v1/projects/:id/commitments", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    const statusRaw = c.req.query("status");
    return c.json(
      listCommitments(ctx, id, {
        status: statusRaw ? (statusRaw as never) : undefined,
        owner: c.req.query("owner"),
      }),
    );
  });

  app.patch("/api/v1/commitments/:id", async (c) => {
    const input = UpdateCommitmentInputSchema.parse(await c.req.json());
    return c.json(updateCommitment(ctx, c.req.param("id"), input));
  });

  // --- Artifacts ------------------------------------------------------------

  app.get("/api/v1/projects/:id/artifacts", (c) => {
    const id = c.req.param("id");
    requireProject(ctx, id);
    return c.json(
      listArtifacts(ctx, id, {
        type: c.req.query("type") as never,
        limit: parseOptionalInt(c.req.query("limit"), 50),
      }),
    );
  });

  app.get("/api/v1/artifacts/:id", (c) => {
    const artifact = getArtifact(ctx, c.req.param("id"));
    if (!artifact) throw notFound("Artifact");
    return c.json(artifact);
  });

  app.patch("/api/v1/artifacts/:id", async (c) => {
    const input = await parseJsonBody(c, ArtifactPatchSchema);
    return c.json(updateArtifactStatus(ctx, c.req.param("id"), input.status));
  });

  // --- People and templates -------------------------------------------------

  app.get("/api/v1/people", (c) => c.json(listPeople(ctx)));

  app.get("/api/v1/projects/:id/people", (c) => {
    requireProject(ctx, c.req.param("id"));
    return c.json(listPeople(ctx));
  });

  app.get("/api/v1/templates", (c) => {
    return c.json(listTemplates(ctx, c.req.query("skill_id")));
  });
}
