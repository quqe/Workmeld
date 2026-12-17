import {
  CommitmentPayloadSchema,
  CreateEventInputSchema,
  DecisionPayloadSchema,
  RiskPayloadSchema,
  UpdateCommitmentInputSchema,
  type Commitment,
  type CreateEventInput,
  type MemoryEvent,
} from "@projagent/shared";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import type { AppContext } from "../context";
import {
  mapCommitment,
  mapEvent,
} from "../db/mappers";
import {
  commitments,
  decisions,
  events,
  riskItems,
} from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { parseJson, toJson } from "../lib/json";
import { recordAudit } from "./audit";
import { rebuildProjectVector } from "./vector";

function eventSearchText(event: {
  type: string;
  payload: Record<string, unknown>;
  source_refs: unknown[];
}): string {
  const parts: string[] = [event.type];
  const walk = (value: unknown): void => {
    if (typeof value === "string") {
      if (value.trim()) parts.push(value);
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === "object") {
      Object.values(value as Record<string, unknown>).forEach(walk);
    }
  };
  walk(event.payload);
  walk(event.source_refs);
  return parts.join(" ");
}

function indexEvent(ctx: AppContext, event: MemoryEvent): void {
  ctx.sqlite.query("DELETE FROM events_fts WHERE event_id = ?").run(event.id);
  ctx.sqlite
    .query(
      "INSERT INTO events_fts (event_id, project_id, type, text) VALUES (?, ?, ?, ?)",
    )
    .run(event.id, event.project_id, event.type, eventSearchText(event));
}

function insertProjections(ctx: AppContext, event: MemoryEvent, now: string): void {
  if (event.type === "commitment") {
    const parsed = CommitmentPayloadSchema.safeParse(event.payload);
    if (!parsed.success) return;
    const p = parsed.data;
    const proposed = event.status === "proposed";
    ctx.db
      .insert(commitments)
      .values({
        id: newId(),
        project_id: event.project_id,
        event_id: event.id,
        text: p.text,
        owner_person_id: p.owner_person_id ?? null,
        owner_label: p.owner_label ?? null,
        owed_to_person_id: p.owed_to_person_id ?? null,
        due_date: p.due_date ?? null,
        due_date_text: p.due_date_text ?? null,
        status: proposed ? "proposed" : "open",
        source_refs: toJson(event.source_refs),
        confidence: event.confidence,
        completed_at: null,
        confirmed_at: proposed ? null : now,
        created_at: now,
        updated_at: now,
      })
      .run();
    return;
  }
  if (event.type === "decision") {
    const parsed = DecisionPayloadSchema.safeParse(event.payload);
    if (!parsed.success) return;
    const p = parsed.data;
    const proposed = event.status === "proposed";
    ctx.db
      .insert(decisions)
      .values({
        id: newId(),
        project_id: event.project_id,
        event_id: event.id,
        title: p.title ?? p.statement.slice(0, 120),
        statement: p.statement,
        rationale: p.rationale ?? null,
        decided_by: toJson(p.decided_by ?? []),
        decided_at: p.decided_at ?? event.occurred_at,
        status: proposed ? "proposed" : "active",
        source_refs: toJson(event.source_refs),
        created_at: now,
        updated_at: now,
      })
      .run();
    return;
  }
  if (
    event.type === "risk" ||
    event.type === "issue" ||
    event.type === "dependency" ||
    event.type === "question"
  ) {
    const parsed = RiskPayloadSchema.safeParse(event.payload);
    if (!parsed.success) return;
    const p = parsed.data;
    const proposed = event.status === "proposed";
    ctx.db
      .insert(riskItems)
      .values({
        id: newId(),
        project_id: event.project_id,
        event_id: event.id,
        kind: event.type,
        text: p.text,
        owner_person_id: null,
        owner_label: p.owner_label ?? null,
        severity: p.severity ?? null,
        status: proposed ? "proposed" : "open",
        source_refs: toJson(event.source_refs),
        created_at: now,
        updated_at: now,
      })
      .run();
  }
}

export interface CreateEventOptions {
  rebuildVector?: boolean;
}

export function createEvent(ctx: AppContext, rawInput: CreateEventInput): MemoryEvent {
  const input = CreateEventInputSchema.parse(rawInput);
  const now = nowIso();
  const occurred = input.occurred_at ?? now;
  const row = {
    id: newId(),
    project_id: input.project_id,
    scope: input.scope,
    type: input.type,
    occurred_at: occurred,
    recorded_at: now,
    source_refs: toJson(input.source_refs),
    payload: toJson(input.payload),
    confidence: input.confidence,
    status: input.status,
    extracted_by: input.extracted_by ? toJson(input.extracted_by) : null,
    supersedes_id: input.supersedes_id ?? null,
    created_by: input.created_by,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(events).values(row).run();
  const event: MemoryEvent = {
    ...row,
    scope: row.scope as MemoryEvent["scope"],
    type: row.type as MemoryEvent["type"],
    source_refs: input.source_refs,
    payload: input.payload,
    confidence: input.confidence,
    status: input.status,
    extracted_by: input.extracted_by ?? null,
    created_by: input.created_by,
  };
  indexEvent(ctx, event);
  insertProjections(ctx, event, now);
  return event;
}

export function getEvent(ctx: AppContext, eventId: string): MemoryEvent | null {
  const row = ctx.db.select().from(events).where(eq(events.id, eventId)).get();
  return row ? mapEvent(row) : null;
}

export interface ListEventsOptions {
  status?: MemoryEvent["status"];
  type?: MemoryEvent["type"];
  limit?: number;
}

export function listEvents(
  ctx: AppContext,
  projectId: string,
  options: ListEventsOptions = {},
): MemoryEvent[] {
  const conditions = [eq(events.project_id, projectId)];
  if (options.status) conditions.push(eq(events.status, options.status));
  if (options.type) conditions.push(eq(events.type, options.type));
  const rows = ctx.db
    .select()
    .from(events)
    .where(and(...conditions))
    .orderBy(desc(events.recorded_at), desc(events.occurred_at))
    .limit(Math.min(Math.max(options.limit ?? 100, 1), 500))
    .all();
  return rows.map(mapEvent);
}

function sanitizeFtsQuery(query: string): string | null {
  const tokens = (query.match(/[\p{L}\p{N}_]+/gu) ?? [])
    .map((token) => token.trim())
    .filter((token) => token.length >= 2)
    .slice(0, 12);
  if (!tokens.length) return null;
  return tokens.map((token) => `"${token.replaceAll('"', '""')}"`).join(" OR ");
}

export function searchEvents(
  ctx: AppContext,
  projectId: string,
  query: string,
  limit = 8,
): MemoryEvent[] {
  const ftsQuery = sanitizeFtsQuery(query);
  if (!ftsQuery) return [];
  try {
    const matches = ctx.sqlite
      .query<{ event_id: string }, [string, string, number]>(
        "SELECT event_id FROM events_fts WHERE events_fts MATCH ? AND project_id = ? LIMIT ?",
      )
      .all(ftsQuery, projectId, Math.min(Math.max(limit * 3, 1), 60));
    const ids = matches.map((m) => m.event_id);
    if (!ids.length) return [];
    const rows = ctx.db
      .select()
      .from(events)
      .where(
        and(
          inArray(events.id, ids),
          eq(events.project_id, projectId),
          eq(events.scope, "project"),
          ne(events.status, "superseded"),
        ),
      )
      .all();
    const byId = new Map(rows.map((row) => [row.id, mapEvent(row)]));
    return ids
      .map((id) => byId.get(id))
      .filter((event): event is MemoryEvent => Boolean(event))
      .slice(0, limit);
  } catch (error) {
    ctx.logger.warn("FTS search failed, falling back to recent events", {
      error: (error as Error).message,
    });
    return listEvents(ctx, projectId, { limit }).slice(0, limit);
  }
}

export function updateEventStatus(
  ctx: AppContext,
  eventId: string,
  status: MemoryEvent["status"],
  options: { actor?: "human" | "skill" | "system"; rebuildVector?: boolean } = {},
): MemoryEvent {
  const existing = getEvent(ctx, eventId);
  if (!existing) throw new Error(`Event not found: ${eventId}`);
  const now = nowIso();
  ctx.db
    .update(events)
    .set({ status, updated_at: now })
    .where(eq(events.id, eventId))
    .run();

  if (status === "confirmed") {
    if (existing.type === "commitment") {
      ctx.db
        .update(commitments)
        .set({ status: "open", confirmed_at: now, updated_at: now })
        .where(and(eq(commitments.event_id, eventId), eq(commitments.status, "proposed")))
        .run();
    } else if (existing.type === "decision") {
      ctx.db
        .update(decisions)
        .set({ status: "active", updated_at: now })
        .where(and(eq(decisions.event_id, eventId), eq(decisions.status, "proposed")))
        .run();
    } else if (
      existing.type === "risk" ||
      existing.type === "issue" ||
      existing.type === "dependency" ||
      existing.type === "question"
    ) {
      ctx.db
        .update(riskItems)
        .set({ status: "open", updated_at: now })
        .where(and(eq(riskItems.event_id, eventId), eq(riskItems.status, "proposed")))
        .run();
    }
  } else if (status === "superseded") {
    ctx.db
      .update(commitments)
      .set({ status: "cancelled", updated_at: now })
      .where(eq(commitments.event_id, eventId))
      .run();
    ctx.db
      .update(decisions)
      .set({ status: "superseded", updated_at: now })
      .where(eq(decisions.event_id, eventId))
      .run();
    ctx.db
      .update(riskItems)
      .set({ status: "closed", updated_at: now })
      .where(eq(riskItems.event_id, eventId))
      .run();
  }

  recordAudit(ctx, {
    actor: options.actor ?? "human",
    action: "event.status_changed",
    entity_refs: [eventId],
    summary: `Event ${existing.type} marked ${status}`,
    metadata: { from: existing.status, to: status },
  });

  const updated = getEvent(ctx, eventId)!;
  if (options.rebuildVector !== false) {
    rebuildProjectVector(ctx, existing.project_id, [eventId], {
      actor: options.actor ?? "human",
    });
  }
  return updated;
}

export function updateEventPayload(
  ctx: AppContext,
  eventId: string,
  payloadPatch: Record<string, unknown>,
): MemoryEvent {
  const existing = getEvent(ctx, eventId);
  if (!existing) throw new Error(`Event not found: ${eventId}`);
  const now = nowIso();
  const payload = { ...existing.payload, ...payloadPatch };
  ctx.db
    .update(events)
    .set({ payload: toJson(payload), updated_at: now })
    .where(eq(events.id, eventId))
    .run();

  // Sync projections
  if (existing.type === "commitment") {
    const p = CommitmentPayloadSchema.partial().parse(payload);
    const patch: Partial<typeof commitments.$inferInsert> = { updated_at: now };
    if (p.text !== undefined) patch.text = p.text;
    if (p.owner_label !== undefined) patch.owner_label = p.owner_label;
    if (p.due_date !== undefined) patch.due_date = p.due_date;
    if (p.due_date_text !== undefined) patch.due_date_text = p.due_date_text;
    ctx.db.update(commitments).set(patch).where(eq(commitments.event_id, eventId)).run();
  } else if (existing.type === "decision") {
    const p = DecisionPayloadSchema.partial().parse(payload);
    const patch: Partial<typeof decisions.$inferInsert> = { updated_at: now };
    if (p.statement !== undefined) patch.statement = p.statement;
    if (p.title !== undefined) patch.title = p.title ?? null;
    if (p.rationale !== undefined) patch.rationale = p.rationale ?? null;
    ctx.db.update(decisions).set(patch).where(eq(decisions.event_id, eventId)).run();
  } else if (
    existing.type === "risk" ||
    existing.type === "issue" ||
    existing.type === "dependency" ||
    existing.type === "question"
  ) {
    const p = RiskPayloadSchema.partial().parse(payload);
    const patch: Partial<typeof riskItems.$inferInsert> = { updated_at: now };
    if (p.text !== undefined) patch.text = p.text;
    if (p.owner_label !== undefined) patch.owner_label = p.owner_label ?? null;
    if (p.severity !== undefined) patch.severity = p.severity ?? null;
    ctx.db.update(riskItems).set(patch).where(eq(riskItems.event_id, eventId)).run();
  }

  const updated = getEvent(ctx, eventId)!;
  indexEvent(ctx, updated);
  recordAudit(ctx, {
    actor: "human",
    action: "event.payload_updated",
    entity_refs: [eventId],
    summary: `Event ${existing.type} corrected`,
    metadata: { fields: Object.keys(payloadPatch) },
  });
  rebuildProjectVector(ctx, existing.project_id, [eventId], { actor: "human" });
  return updated;
}

// ---------------------------------------------------------------------------
// Commitments
// ---------------------------------------------------------------------------

export interface ListCommitmentsOptions {
  status?: Commitment["status"];
  owner?: string;
}

export function listCommitments(
  ctx: AppContext,
  projectId: string,
  options: ListCommitmentsOptions = {},
): Commitment[] {
  const conditions = [eq(commitments.project_id, projectId)];
  if (options.status) conditions.push(eq(commitments.status, options.status));
  const rows = ctx.db
    .select()
    .from(commitments)
    .where(and(...conditions))
    .orderBy(commitments.due_date, desc(commitments.created_at))
    .all()
    .map(mapCommitment);
  if (options.owner) {
    const needle = options.owner.toLowerCase();
    return rows.filter((c) =>
      (c.owner_label ?? c.owner_person_id ?? "").toLowerCase().includes(needle),
    );
  }
  return rows;
}

export function getCommitment(ctx: AppContext, commitmentId: string): Commitment | null {
  const row = ctx.db.select().from(commitments).where(eq(commitments.id, commitmentId)).get();
  return row ? mapCommitment(row) : null;
}

export function updateCommitment(
  ctx: AppContext,
  commitmentId: string,
  rawInput: unknown,
): Commitment {
  const input = UpdateCommitmentInputSchema.parse(rawInput);
  const existing = getCommitment(ctx, commitmentId);
  if (!existing) throw new Error(`Commitment not found: ${commitmentId}`);
  const now = nowIso();
  const patch: Partial<typeof commitments.$inferInsert> = { updated_at: now };
  if (input.status !== undefined) {
    patch.status = input.status;
    if (input.status === "done") patch.completed_at = now;
    if (input.status === "proposed" || input.status === "open") {
      patch.completed_at = null;
      patch.confirmed_at = existing.confirmed_at ?? now;
    }
  }
  if (input.due_date !== undefined) patch.due_date = input.due_date;
  if (input.owner_label !== undefined) patch.owner_label = input.owner_label;
  ctx.db.update(commitments).set(patch).where(eq(commitments.id, commitmentId)).run();
  recordAudit(ctx, {
    actor: "human",
    action: "commitment.updated",
    entity_refs: [commitmentId],
    summary: `Commitment updated${input.status ? ` → ${input.status}` : ""}`,
    metadata: input as Record<string, unknown>,
  });
  rebuildProjectVector(ctx, existing.project_id, [existing.event_id], { actor: "human" });
  return getCommitment(ctx, commitmentId)!;
}

export { parseJson };
