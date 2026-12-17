import type { AuditEntry } from "@projagent/shared";
import { desc } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapAuditEntry } from "../db/mappers";
import { auditEntries } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { toJson } from "../lib/json";

export interface AuditInput {
  actor: "human" | "skill" | "system";
  actor_ref?: string | null;
  action: string;
  entity_refs?: string[];
  summary: string;
  metadata?: Record<string, unknown> | null;
}

export function recordAudit(ctx: AppContext, input: AuditInput): AuditEntry {
  const row = {
    id: newId(),
    timestamp: nowIso(),
    actor: input.actor,
    actor_ref: input.actor_ref ?? null,
    action: input.action,
    entity_refs: toJson(input.entity_refs ?? []),
    summary: input.summary,
    metadata: input.metadata ? toJson(input.metadata) : null,
  };
  ctx.db.insert(auditEntries).values(row).run();
  return mapAuditEntry(row as typeof auditEntries.$inferSelect);
}

export function listAudit(ctx: AppContext, limit = 100): AuditEntry[] {
  const rows = ctx.db
    .select()
    .from(auditEntries)
    .orderBy(desc(auditEntries.timestamp))
    .limit(Math.min(Math.max(limit, 1), 500))
    .all();
  return rows.map(mapAuditEntry);
}
