import type { SkillDefinition } from "./types";
import { rebuildProjectVector } from "../vector";

export const projectVectorSkill: SkillDefinition = {
  info: {
    id: "project-vector",
    name: "Project Vector",
    version: "0.1.0",
    description:
      "Rebuilds the living Project Vector snapshot from project memory events and renders it as Markdown.",
    permissions: ["read_memory", "render_artifact"],
    triggers_allowed: ["manual", "after_meeting", "event"],
    has_evals: true,
  },
  async run(runCtx, inputs) {
    const triggerIds = Array.isArray(inputs.trigger_event_ids)
      ? (inputs.trigger_event_ids as unknown[]).map(String)
      : [];
    const snapshot = rebuildProjectVector(
      runCtx.ctx,
      runCtx.projectId,
      triggerIds,
      { actor: "skill", actor_ref: "project-vector" },
    );
    return {
      status: "succeeded",
      outputs: {
        snapshot_id: snapshot.id,
        version: snapshot.version,
        markdown_path: `projects/${runCtx.projectId}/views/project-vector.md`,
        event_count: snapshot.trigger_event_ids.length,
      },
      citations_count: snapshot.trigger_event_ids.length,
      model_usage: null,
    };
  },
};
