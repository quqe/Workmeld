import { RunSkillInputSchema } from "@projagent/shared";
import type { Hono } from "hono";
import type { AppContext } from "../context";
import { notFound, parseJsonBody, parseOptionalInt } from "../http/errors";
import {
  getSkillDefinition,
  listSkillDefinitions,
  listSkillRuns,
  runSkill,
} from "../services/skills/registry";

export function registerSkillRoutes(app: Hono, ctx: AppContext): void {
  app.get("/api/v1/skills", (c) => c.json(listSkillDefinitions()));

  app.post("/api/v1/skills/:id/run", async (c) => {
    const skillId = c.req.param("id");
    if (!getSkillDefinition(skillId)) throw notFound("Skill");
    const input = await parseJsonBody(c, RunSkillInputSchema);
    const result = await runSkill(ctx, skillId, {
      project_id: input.project_id,
      inputs: input.inputs,
      trigger: "manual",
    });
    return c.json(result, 201);
  });

  app.get("/api/v1/skill-runs", (c) => {
    const projectId = c.req.query("project_id") || undefined;
    return c.json(
      listSkillRuns(ctx, projectId, parseOptionalInt(c.req.query("limit"), 50)),
    );
  });
}
