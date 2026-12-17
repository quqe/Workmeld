import type { Template } from "@projagent/shared";
import { desc, eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { templates } from "../db/schema";
import { newId, nowIso } from "../lib/ids";

type TemplateRow = typeof templates.$inferSelect;

function mapTemplate(row: TemplateRow): Template {
  return {
    id: row.id,
    scope: row.scope as Template["scope"],
    project_id: row.project_id ?? null,
    skill_id: row.skill_id,
    name: row.name,
    body: row.body,
    is_default: Boolean(row.is_default),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export const DEFAULT_MEETING_MINUTES_TEMPLATE = `# Meeting Minutes — {{meeting.title}}

- **Date:** {{meeting.date}}
- **Status:** Draft

## Summary
{{summary}}

## Decisions
{{decisions}}

## Commitments
{{commitments}}

## Risks and blockers
{{risks}}

## Open questions
{{questions}}

## Next steps
{{next_steps}}
`;

export function listTemplates(ctx: AppContext, skillId?: string): Template[] {
  const rows = skillId
    ? ctx.db
        .select()
        .from(templates)
        .where(eq(templates.skill_id, skillId))
        .orderBy(desc(templates.updated_at))
        .all()
    : ctx.db.select().from(templates).orderBy(desc(templates.updated_at)).all();
  return rows.map(mapTemplate);
}

export function ensureDefaultTemplates(ctx: AppContext): void {
  const existing = ctx.db
    .select()
    .from(templates)
    .where(eq(templates.skill_id, "meeting-minutes"))
    .all();
  if (existing.length) return;
  const now = nowIso();
  ctx.db
    .insert(templates)
    .values({
      id: newId(),
      scope: "workspace",
      project_id: null,
      skill_id: "meeting-minutes",
      name: "Default meeting minutes",
      body: DEFAULT_MEETING_MINUTES_TEMPLATE,
      is_default: 1,
      created_at: now,
      updated_at: now,
    })
    .run();
}
