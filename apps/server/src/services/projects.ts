import type {
  CreateProjectInput,
  Project,
  UpdateProjectInput,
} from "@projagent/shared";
import { and, desc, eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapProject } from "../db/mappers";
import { projects } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { ensureProjectDirs } from "../workspace";
import { recordAudit } from "./audit";
import { rebuildProjectVector } from "./vector";

export function createProject(ctx: AppContext, input: CreateProjectInput): Project {
  const now = nowIso();
  const row = {
    id: newId(),
    name: input.name.trim(),
    description: input.description?.trim() ?? "",
    status: "active",
    timezone: input.timezone ?? "UTC",
    color: input.color ?? null,
    created_at: now,
    updated_at: now,
    archived_at: null,
  };
  ctx.db.insert(projects).values(row).run();
  ensureProjectDirs(ctx.paths, row.id);
  recordAudit(ctx, {
    actor: "human",
    action: "project.created",
    entity_refs: [row.id],
    summary: `Project created: ${row.name}`,
  });
  // Create the initial (empty) Project Vector snapshot (v1).
  rebuildProjectVector(ctx, row.id, [], { actor: "human" });
  return mapProject(row as typeof projects.$inferSelect);
}

export function listProjects(ctx: AppContext, includeArchived = false): Project[] {
  const rows = includeArchived
    ? ctx.db.select().from(projects).orderBy(desc(projects.created_at)).all()
    : ctx.db
        .select()
        .from(projects)
        .where(eq(projects.status, "active"))
        .orderBy(desc(projects.created_at))
        .all();
  return rows.map(mapProject);
}

export function getProject(ctx: AppContext, projectId: string): Project | null {
  const row = ctx.db.select().from(projects).where(eq(projects.id, projectId)).get();
  return row ? mapProject(row) : null;
}

export function requireProject(ctx: AppContext, projectId: string): Project {
  const project = getProject(ctx, projectId);
  if (!project) throw new Error(`Project not found: ${projectId}`);
  return project;
}

export function updateProject(
  ctx: AppContext,
  projectId: string,
  input: UpdateProjectInput,
): Project {
  const existing = requireProject(ctx, projectId);
  const now = nowIso();
  const patch: Partial<typeof projects.$inferInsert> = { updated_at: now };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.description !== undefined) patch.description = input.description.trim();
  if (input.timezone !== undefined) patch.timezone = input.timezone;
  if (input.color !== undefined) patch.color = input.color;
  if (input.status !== undefined) {
    patch.status = input.status;
    patch.archived_at = input.status === "archived" ? now : null;
  }
  ctx.db.update(projects).set(patch).where(eq(projects.id, projectId)).run();
  const updated = requireProject(ctx, projectId);
  recordAudit(ctx, {
    actor: "human",
    action: "project.updated",
    entity_refs: [projectId],
    summary: `Project updated: ${updated.name}`,
  });
  return { ...updated, created_at: existing.created_at };
}

export function archiveProject(ctx: AppContext, projectId: string): Project {
  requireProject(ctx, projectId);
  const now = nowIso();
  ctx.db
    .update(projects)
    .set({ status: "archived", archived_at: now, updated_at: now })
    .where(eq(projects.id, projectId))
    .run();
  recordAudit(ctx, {
    actor: "human",
    action: "project.archived",
    entity_refs: [projectId],
    summary: "Project archived",
  });
  return requireProject(ctx, projectId);
}

export function findActiveProjectByName(ctx: AppContext, name: string): Project | null {
  const row = ctx.db
    .select()
    .from(projects)
    .where(and(eq(projects.name, name), eq(projects.status, "active")))
    .get();
  return row ? mapProject(row) : null;
}
