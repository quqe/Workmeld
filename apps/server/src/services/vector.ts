import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  Project,
  ProjectVectorData,
  SourceRef,
  VectorItem,
  VectorSnapshot,
} from "@projagent/shared";
import { and, desc, eq, inArray, max, ne } from "drizzle-orm";
import type { AppContext } from "../context";
import {
  mapCommitment,
  mapDecision,
  mapEvent,
  mapRiskItem,
  mapVectorSnapshot,
} from "../db/mappers";
import {
  commitments,
  decisions,
  events,
  projects,
  riskItems,
  vectorSnapshots,
} from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { recordAudit } from "./audit";

export const EMPTY_VECTOR: ProjectVectorData = {
  goal: "",
  success_criteria: [],
  phase: null,
  milestones: [],
  focus: { now: [], next: [], later: [], not_now: [] },
  decisions: [],
  commitments: [],
  people: [],
  risks: [],
  open_questions: [],
  changes_since_last_meeting: [],
  needs_confirmation: [],
};

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function itemFromEvent(
  event: ReturnType<typeof mapEvent>,
  text: string,
  extra: Partial<VectorItem> = {},
): VectorItem {
  return {
    id: event.id,
    text,
    event_id: event.id,
    source_refs: event.source_refs,
    needs_confirmation: event.status === "proposed",
    ...extra,
  };
}

function changeLine(event: ReturnType<typeof mapEvent>): string | null {
  const p = event.payload;
  switch (event.type) {
    case "decision":
      return `Decision: ${str(p.statement) || str(p.title)}`;
    case "commitment":
      return `Commitment: ${str(p.text)}`;
    case "risk":
    case "issue":
    case "dependency":
      return `${event.type[0]!.toUpperCase()}${event.type.slice(1)}: ${str(p.text)}`;
    case "question":
      return `Open question: ${str(p.text)}`;
    case "update":
      return `Update: ${str(p.text)}`;
    case "focus_change":
      return `Focus: ${str(p.item)} → ${str(p.bucket)}`;
    case "milestone":
      return `Milestone: ${str(p.title)}${p.target_date ? ` (${str(p.target_date)})` : ""}`;
    case "person_role":
      return `Role: ${str(p.name)} — ${str(p.role)}`;
    default:
      return null;
  }
}

export function buildVectorData(
  ctx: AppContext,
  project: Project,
  triggerEventIds: string[] = [],
): { data: ProjectVectorData; eventIds: string[] } {
  const eventRows = ctx.db
    .select()
    .from(events)
    .where(
      and(
        eq(events.project_id, project.id),
        eq(events.scope, "project"),
        ne(events.status, "superseded"),
      ),
    )
    .orderBy(events.occurred_at, events.recorded_at)
    .all()
    .map(mapEvent);

  const eventById = new Map(eventRows.map((e) => [e.id, e]));
  const activeEventIds = new Set(eventRows.map((e) => e.id));

  const commitmentRows = ctx.db
    .select()
    .from(commitments)
    .where(eq(commitments.project_id, project.id))
    .orderBy(commitments.created_at)
    .all()
    .map(mapCommitment)
    .filter((c) => c.event_id && activeEventIds.has(c.event_id));

  const decisionRows = ctx.db
    .select()
    .from(decisions)
    .where(eq(decisions.project_id, project.id))
    .orderBy(decisions.created_at)
    .all()
    .map(mapDecision)
    .filter((d) => d.event_id && activeEventIds.has(d.event_id));

  const riskRows = ctx.db
    .select()
    .from(riskItems)
    .where(eq(riskItems.project_id, project.id))
    .orderBy(riskItems.created_at)
    .all()
    .map(mapRiskItem)
    .filter((r) => r.event_id && activeEventIds.has(r.event_id));

  const today = new Date().toISOString().slice(0, 10);

  // Goal and success criteria
  const goalEvents = eventRows.filter(
    (e) => e.type === "note" && typeof e.payload.goal === "string",
  );
  const latestGoal = goalEvents.length ? goalEvents[goalEvents.length - 1] : null;
  const goal =
    (latestGoal && str(latestGoal.payload.goal)) || project.description.trim() || project.name;
  const successCriteria = Array.isArray(latestGoal?.payload.success_criteria)
    ? (latestGoal!.payload.success_criteria as unknown[]).map((v) => String(v)).filter(Boolean)
    : [];

  // Milestones
  const milestones: VectorItem[] = eventRows
    .filter((e) => e.type === "milestone")
    .map((e) => {
      const title = str(e.payload.title) || "Milestone";
      const target = str(e.payload.target_date);
      return itemFromEvent(e, title, {
        due_date: target || null,
        meta: { status: e.payload.status ?? null },
      });
    });

  // Focus buckets from explicit focus_change events (latest wins per item)
  const focusMap = new Map<string, { bucket: keyof ProjectVectorData["focus"]; item: VectorItem }>();
  const validBuckets = new Set(["now", "next", "later", "not_now"]);
  for (const e of eventRows) {
    if (e.type !== "focus_change") continue;
    const itemText = str(e.payload.item).trim();
    const bucket = str(e.payload.bucket).trim();
    if (!itemText || !validBuckets.has(bucket)) continue;
    const key = itemText.toLowerCase();
    focusMap.set(key, {
      bucket: bucket as keyof ProjectVectorData["focus"],
      item: itemFromEvent(e, itemText, { meta: { bucket } }),
    });
  }
  const focus: ProjectVectorData["focus"] = { now: [], next: [], later: [], not_now: [] };
  for (const { bucket, item } of focusMap.values()) {
    focus[bucket].push(item);
  }

  // Commitments
  const openCommitments = commitmentRows.filter(
    (c) => c.status !== "done" && c.status !== "cancelled",
  );
  const commitmentItems: VectorItem[] = openCommitments.map((c) => {
    const event = eventById.get(c.event_id);
    const owner = c.owner_label ?? c.owner_person_id ?? null;
    return {
      id: c.id,
      text: c.text,
      event_id: c.event_id,
      owner,
      due_date: c.due_date,
      source_refs: c.source_refs,
      needs_confirmation:
        event?.status === "proposed" || (!owner && !c.due_date) || c.status === "proposed",
      meta: {
        status: c.status,
        due_date_text: c.due_date_text,
        overdue: Boolean(c.due_date && c.due_date < today && c.status !== "done"),
      },
    };
  });

  // Fallback focus if no explicit focus items exist
  if (focus.now.length + focus.next.length + focus.later.length + focus.not_now.length === 0) {
    focus.now = commitmentItems.filter((c) => c.meta?.overdue || c.needs_confirmation).slice(0, 8);
  }

  const decisionItems: VectorItem[] = decisionRows
    .filter((d) => d.status !== "superseded")
    .map((d) => {
      const event = eventById.get(d.event_id);
      return {
        id: d.id,
        text: d.statement,
        event_id: d.event_id,
        source_refs: d.source_refs,
        needs_confirmation: d.status === "proposed" || event?.status === "proposed",
        meta: {
          title: d.title,
          rationale: d.rationale,
          decided_by: d.decided_by,
          decided_at: d.decided_at,
          status: d.status,
        },
      };
    });

  const peopleItems: VectorItem[] = eventRows
    .filter((e) => e.type === "person_role")
    .map((e) => {
      const name = str(e.payload.name) || "Unknown";
      const role = str(e.payload.role);
      const responsibility = str(e.payload.responsibility);
      return itemFromEvent(e, `${name} — ${role}${responsibility ? `: ${responsibility}` : ""}`, {
        owner: name,
        meta: { name, role, responsibility },
      });
    });

  const riskKinds = new Set(["risk", "issue", "dependency"]);
  const riskVectorItems: VectorItem[] = riskRows
    .filter((r) => riskKinds.has(r.kind) && r.status !== "closed")
    .map((r) => {
      const event = eventById.get(r.event_id);
      return {
        id: r.id,
        text: r.text,
        event_id: r.event_id,
        owner: r.owner_label ?? r.owner_person_id ?? null,
        source_refs: r.source_refs,
        needs_confirmation: r.status === "proposed" || event?.status === "proposed",
        meta: { kind: r.kind, severity: r.severity, status: r.status },
      };
    });

  const questionItems: VectorItem[] = riskRows
    .filter((r) => r.kind === "question" && r.status !== "closed")
    .map((r) => {
      const event = eventById.get(r.event_id);
      return {
        id: r.id,
        text: r.text,
        event_id: r.event_id,
        source_refs: r.source_refs,
        needs_confirmation: r.status === "proposed" || event?.status === "proposed",
        meta: { status: r.status },
      };
    });

  // Needs confirmation: proposed items plus commitments missing owner/due date
  const needsMap = new Map<string, VectorItem>();
  for (const item of [
    ...decisionItems,
    ...riskVectorItems,
    ...questionItems,
    ...commitmentItems,
  ]) {
    if (item.needs_confirmation) needsMap.set(item.id, item);
  }
  for (const e of eventRows) {
    if (e.status === "proposed" && e.type === "update") {
      const text = str(e.payload.text);
      if (text) needsMap.set(e.id, itemFromEvent(e, text));
    }
  }

  const changes = eventRows
    .filter((e) => e.type !== "meeting_summary" && e.type !== "note")
    .slice()
    .sort((a, b) => (a.recorded_at < b.recorded_at ? 1 : -1))
    .map(changeLine)
    .filter((line): line is string => Boolean(line))
    .slice(0, 10);

  const data: ProjectVectorData = {
    goal,
    success_criteria: successCriteria,
    phase: null,
    milestones,
    focus,
    decisions: decisionItems,
    commitments: commitmentItems,
    people: peopleItems,
    risks: riskVectorItems,
    open_questions: questionItems,
    changes_since_last_meeting: changes,
    needs_confirmation: [...needsMap.values()],
  };

  const eventIds =
    triggerEventIds.length > 0
      ? triggerEventIds
      : eventRows.filter((e) => e.recorded_at).map((e) => e.id);
  return { data, eventIds };
}

export function renderVectorMarkdown(
  project: Project,
  version: number,
  data: ProjectVectorData,
  createdAt: string,
): string {
  const lines: string[] = [];
  lines.push(`# Project Vector — ${project.name} (v${version}, ${createdAt.slice(0, 10)})`);
  lines.push("");
  lines.push("## Goal and success criteria");
  lines.push(data.goal || "_(not set yet)_");
  if (data.success_criteria.length) {
    for (const c of data.success_criteria) lines.push(`- ${c}`);
  }
  lines.push("");
  lines.push("## Current phase and milestones");
  if (data.phase) lines.push(`Phase: ${data.phase}`);
  if (data.milestones.length) {
    for (const m of data.milestones) {
      lines.push(`- ${m.text}${m.due_date ? ` (target: ${m.due_date})` : ""} [ev:${m.event_id ?? m.id}]`);
    }
  } else {
    lines.push("_(no milestones yet)_");
  }
  lines.push("");
  lines.push("## Focus");
  const buckets: Array<[keyof ProjectVectorData["focus"], string]> = [
    ["now", "Now"],
    ["next", "Next"],
    ["later", "Later"],
    ["not_now", "Not now"],
  ];
  for (const [key, label] of buckets) {
    lines.push(`### ${label}`);
    const items = data.focus[key];
    if (!items.length) {
      lines.push("_(empty)_");
    } else {
      for (const item of items) {
        lines.push(`- ${item.text} [ev:${item.event_id ?? item.id}]`);
      }
    }
    lines.push("");
  }
  const renderItems = (title: string, items: VectorItem[]) => {
    lines.push(`## ${title}`);
    if (!items.length) {
      lines.push("_(none)_");
    } else {
      for (const item of items) {
        const bits: string[] = [item.text];
        if (item.owner) bits.push(`owner: ${item.owner}`);
        if (item.due_date) bits.push(`due: ${item.due_date}`);
        if (item.needs_confirmation) bits.push("(to confirm)");
        lines.push(`- ${bits.join(" · ")} [ev:${item.event_id ?? item.id}]`);
      }
    }
    lines.push("");
  };
  renderItems("Decisions (active)", data.decisions);
  renderItems("Commitments and open actions", data.commitments);
  renderItems("People and responsibilities", data.people);
  renderItems("Risks, issues, dependencies", data.risks);
  renderItems("Open questions", data.open_questions);
  lines.push("## What changed since the last meeting");
  if (!data.changes_since_last_meeting.length) {
    lines.push("_(no changes recorded yet)_");
  } else {
    for (const change of data.changes_since_last_meeting) lines.push(`- ${change}`);
  }
  lines.push("");
  renderItems("Needs confirmation (stale or unconfirmed items)", data.needs_confirmation);
  return lines.join("\n");
}

export interface RebuildVectorOptions {
  actor?: "human" | "skill" | "system";
  actor_ref?: string | null;
}

export function rebuildProjectVector(
  ctx: AppContext,
  projectId: string,
  triggerEventIds: string[] = [],
  options: RebuildVectorOptions = {},
): VectorSnapshot {
  const projectRow = ctx.db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get();
  if (!projectRow) throw new Error(`Project not found: ${projectId}`);
  const project: Project = {
    id: projectRow.id,
    name: projectRow.name,
    description: projectRow.description,
    status: projectRow.status as Project["status"],
    timezone: projectRow.timezone,
    color: projectRow.color ?? null,
    created_at: projectRow.created_at,
    updated_at: projectRow.updated_at,
    archived_at: projectRow.archived_at ?? null,
  };

  const { data, eventIds } = buildVectorData(ctx, project, triggerEventIds);
  const maxRow = ctx.db
    .select({ maxVersion: max(vectorSnapshots.version) })
    .from(vectorSnapshots)
    .where(eq(vectorSnapshots.project_id, projectId))
    .get();
  const version = (maxRow?.maxVersion ?? 0) + 1;
  const createdAt = nowIso();
  const markdown = renderVectorMarkdown(project, version, data, createdAt);
  const row = {
    id: newId(),
    project_id: projectId,
    version,
    created_at: createdAt,
    trigger_event_ids: JSON.stringify(eventIds),
    markdown,
    structured: JSON.stringify(data),
  };
  ctx.db.insert(vectorSnapshots).values(row).run();

  // Mirror views to the workspace as plain Markdown.
  const viewsDir = path.join(ctx.paths.dataDir, "projects", projectId, "views");
  const snapshotsDir = path.join(viewsDir, "snapshots");
  mkdirSync(snapshotsDir, { recursive: true });
  writeFileSync(path.join(snapshotsDir, `v${version}.md`), markdown, "utf8");
  writeFileSync(path.join(viewsDir, "project-vector.md"), markdown, "utf8");

  recordAudit(ctx, {
    actor: options.actor ?? "system",
    actor_ref: options.actor_ref ?? null,
    action: "vector.rebuilt",
    entity_refs: [projectId, row.id],
    summary: `Project Vector rebuilt to v${version}`,
    metadata: { version, event_count: eventIds.length },
  });

  return { ...row, trigger_event_ids: eventIds, structured: data } as VectorSnapshot;
}

export function getCurrentVector(ctx: AppContext, projectId: string): VectorSnapshot {
  const row = ctx.db
    .select()
    .from(vectorSnapshots)
    .where(eq(vectorSnapshots.project_id, projectId))
    .orderBy(desc(vectorSnapshots.version))
    .limit(1)
    .get();
  if (!row) {
    return rebuildProjectVector(ctx, projectId);
  }
  return mapVectorSnapshot(row);
}

export function listVectorSnapshots(ctx: AppContext, projectId: string): VectorSnapshot[] {
  const rows = ctx.db
    .select()
    .from(vectorSnapshots)
    .where(eq(vectorSnapshots.project_id, projectId))
    .orderBy(desc(vectorSnapshots.version))
    .all();
  return rows.map(mapVectorSnapshot);
}
