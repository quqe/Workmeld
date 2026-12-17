import type { SkillInfo, SkillRun } from "@projagent/shared";
import { eq } from "drizzle-orm";
import type { AppContext } from "../../context";
import { mapSkillRun } from "../../db/mappers";
import { skillRuns } from "../../db/schema";
import { newId, nowIso } from "../../lib/ids";
import { toJson } from "../../lib/json";
import { recordAudit } from "../audit";
import { requireProject } from "../projects";
import { meetingMinutesSkill } from "./meeting-minutes";
import { projectVectorSkill } from "./project-vector";
import type { SkillDefinition } from "./types";

const BUILTIN_SKILLS: SkillDefinition[] = [projectVectorSkill, meetingMinutesSkill];

const REGISTRY = new Map<string, SkillDefinition>(
  BUILTIN_SKILLS.map((skill) => [skill.info.id, skill]),
);

export function listSkillDefinitions(): SkillInfo[] {
  return [...REGISTRY.values()].map((skill) => skill.info);
}

export function getSkillDefinition(skillId: string): SkillDefinition | null {
  return REGISTRY.get(skillId) ?? null;
}

export interface RunSkillOptions {
  project_id: string;
  inputs?: Record<string, unknown>;
  trigger?: string;
}

export interface RunSkillResult {
  run: SkillRun;
  outputs: Record<string, unknown>;
}

function getSkillRun(ctx: AppContext, runId: string): SkillRun | null {
  const row = ctx.db.select().from(skillRuns).where(eq(skillRuns.id, runId)).get();
  return row ? mapSkillRun(row) : null;
}

export async function runSkill(
  ctx: AppContext,
  skillId: string,
  options: RunSkillOptions,
): Promise<RunSkillResult> {
  const skill = getSkillDefinition(skillId);
  if (!skill) throw new Error(`Unknown skill: ${skillId}`);
  requireProject(ctx, options.project_id);
  const runId = newId();
  const startedAt = nowIso();
  const trigger = options.trigger ?? "manual";
  const inputs = options.inputs ?? {};
  const row = {
    id: runId,
    skill_id: skill.info.id,
    skill_version: skill.info.version,
    project_id: options.project_id,
    trigger,
    inputs: toJson(inputs),
    outputs: toJson({}),
    status: "running",
    error: null,
    model_usage: null,
    started_at: startedAt,
    finished_at: null,
    citations_count: 0,
  };
  ctx.db.insert(skillRuns).values(row).run();
  try {
    const result = await skill.run(
      { ctx, runId, projectId: options.project_id, trigger },
      inputs,
    );
    const finishedAt = nowIso();
    ctx.db
      .update(skillRuns)
      .set({
        status: result.status,
        outputs: toJson(result.outputs),
        model_usage: result.model_usage ? toJson(result.model_usage) : null,
        citations_count: result.citations_count,
        finished_at: finishedAt,
      })
      .where(eq(skillRuns.id, runId))
      .run();
    recordAudit(ctx, {
      actor: "skill",
      actor_ref: `${skill.info.id}@${skill.info.version}`,
      action: "skill.run_completed",
      entity_refs: [runId, options.project_id],
      summary: `Skill ${skill.info.id} finished (${result.status})`,
      metadata: { trigger, citations: result.citations_count },
    });
    return { run: getSkillRun(ctx, runId)!, outputs: result.outputs };
  } catch (error) {
    const message = (error as Error).message || "Skill run failed";
    ctx.db
      .update(skillRuns)
      .set({
        status: "failed",
        error: message,
        finished_at: nowIso(),
      })
      .where(eq(skillRuns.id, runId))
      .run();
    recordAudit(ctx, {
      actor: "skill",
      actor_ref: `${skill.info.id}@${skill.info.version}`,
      action: "skill.run_failed",
      entity_refs: [runId, options.project_id],
      summary: `Skill ${skill.info.id} failed: ${message}`,
      metadata: { trigger },
    });
    throw error;
  }
}

export function listSkillRuns(
  ctx: AppContext,
  projectId?: string,
  limit = 50,
): SkillRun[] {
  const rows = projectId
    ? ctx.db
        .select()
        .from(skillRuns)
        .where(eq(skillRuns.project_id, projectId))
        .orderBy(skillRuns.started_at)
        .limit(limit)
        .all()
    : ctx.db.select().from(skillRuns).orderBy(skillRuns.started_at).limit(limit).all();
  return rows.map(mapSkillRun).reverse();
}
