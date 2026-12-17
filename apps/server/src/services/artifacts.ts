import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Artifact, SourceRef } from "@projagent/shared";
import { and, desc, eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapArtifact } from "../db/mappers";
import { artifacts } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { toJson } from "../lib/json";
import { ensureProjectDirs, projectArtifactRelativePath } from "../workspace";

export interface CreateArtifactInput {
  project_id: string;
  type: Artifact["type"];
  title: string;
  content: string;
  format?: Artifact["format"];
  status?: Artifact["status"];
  source_refs?: SourceRef[];
  skill_run_id?: string | null;
  template_id?: string | null;
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "artifact";
}

export function createArtifact(ctx: AppContext, input: CreateArtifactInput): Artifact {
  const now = nowIso();
  const id = newId();
  const format = input.format ?? "md";
  const status = input.status ?? "draft";
  ensureProjectDirs(ctx.paths, input.project_id);
  const fileName = `${now.slice(0, 10)}-${slugify(input.title)}-v1.${format === "md" ? "md" : format}`;
  const relativePath = projectArtifactRelativePath(input.project_id, input.type, fileName);
  const absolutePath = path.join(ctx.paths.dataDir, relativePath);
  mkdirSync(path.dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, input.content, "utf8");

  const row = {
    id,
    project_id: input.project_id,
    type: input.type,
    template_id: input.template_id ?? null,
    format,
    title: input.title,
    content: input.content,
    status,
    source_refs: toJson(input.source_refs ?? []),
    skill_run_id: input.skill_run_id ?? null,
    version: 1,
    file_path: relativePath,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(artifacts).values(row).run();
  return mapArtifact(row as typeof artifacts.$inferSelect);
}

export function listArtifacts(
  ctx: AppContext,
  projectId: string,
  options: { type?: Artifact["type"]; limit?: number } = {},
): Artifact[] {
  const conditions = [eq(artifacts.project_id, projectId)];
  if (options.type) conditions.push(eq(artifacts.type, options.type));
  const rows = ctx.db
    .select()
    .from(artifacts)
    .where(and(...conditions))
    .orderBy(desc(artifacts.created_at))
    .limit(Math.min(Math.max(options.limit ?? 50, 1), 200))
    .all();
  return rows.map(mapArtifact);
}

export function getArtifact(ctx: AppContext, artifactId: string): Artifact | null {
  const row = ctx.db.select().from(artifacts).where(eq(artifacts.id, artifactId)).get();
  return row ? mapArtifact(row) : null;
}

export function updateArtifactStatus(
  ctx: AppContext,
  artifactId: string,
  status: Artifact["status"],
): Artifact {
  const existing = getArtifact(ctx, artifactId);
  if (!existing) throw new Error(`Artifact not found: ${artifactId}`);
  const now = nowIso();
  ctx.db
    .update(artifacts)
    .set({ status, updated_at: now })
    .where(eq(artifacts.id, artifactId))
    .run();
  return getArtifact(ctx, artifactId)!;
}
