import type { SkillInfo } from "@projagent/shared";
import type { AppContext } from "../../context";

export interface SkillRunContext {
  ctx: AppContext;
  runId: string;
  projectId: string;
  trigger: string;
}

export interface SkillResult {
  status: "succeeded" | "needs_review";
  outputs: Record<string, unknown>;
  citations_count: number;
  model_usage?: Record<string, unknown> | null;
}

export interface SkillDefinition {
  info: SkillInfo;
  run: (runCtx: SkillRunContext, inputs: Record<string, unknown>) => Promise<SkillResult>;
}
