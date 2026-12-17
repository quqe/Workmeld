import type { Job } from "@projagent/shared";
import { and, eq, lte } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapJob } from "../db/mappers";
import { commitments, jobs, projects } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { parseJson, toJson } from "../lib/json";
import { createArtifact } from "./artifacts";
import { recordAudit } from "./audit";
import { listCommitments } from "./events";
import { createNotification } from "./notifications";
import { rebuildProjectVector } from "./vector";

export interface EnqueueJobInput {
  type: string;
  project_id?: string | null;
  run_at?: string;
  schedule?: string | null;
  timezone?: string | null;
  payload?: Record<string, unknown>;
}

export function enqueueJob(ctx: AppContext, input: EnqueueJobInput): Job {
  const now = nowIso();
  const row = {
    id: newId(),
    type: input.type,
    project_id: input.project_id ?? null,
    run_at: input.run_at ?? now,
    schedule: input.schedule ?? null,
    timezone: input.timezone ?? null,
    status: "scheduled",
    payload: toJson(input.payload ?? {}),
    last_run_at: null,
    next_run_at: null,
    retry_count: 0,
    error: null,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(jobs).values(row).run();
  return mapJob(row as typeof jobs.$inferSelect);
}

export function listJobs(ctx: AppContext, limit = 50): Job[] {
  const rows = ctx.db
    .select()
    .from(jobs)
    .orderBy(jobs.run_at)
    .limit(Math.min(Math.max(limit, 1), 200))
    .all();
  return rows.map(mapJob);
}

function getJob(ctx: AppContext, jobId: string): Job | null {
  const row = ctx.db.select().from(jobs).where(eq(jobs.id, jobId)).get();
  return row ? mapJob(row) : null;
}

function notificationChannels(ctx: AppContext): Array<"in_app" | "telegram"> {
  const channels: Array<"in_app" | "telegram"> = ["in_app"];
  if (ctx.config.telegramBotToken && ctx.config.telegramChatId) {
    channels.push("telegram");
  }
  return channels;
}

async function notifyAll(
  ctx: AppContext,
  input: {
    kind: string;
    title: string;
    body: string;
    related_entity?: Record<string, unknown> | null;
  },
): Promise<void> {
  for (const channel of notificationChannels(ctx)) {
    await createNotification(ctx, { ...input, channel });
  }
}

async function commitmentCheckHandler(ctx: AppContext, job: Job): Promise<void> {
  const projectId = job.project_id;
  if (!projectId) return;
  const now = nowIso();
  const today = now.slice(0, 10);
  const all = listCommitments(ctx, projectId);
  const overdue = all.filter(
    (c) =>
      (c.status === "open" || c.status === "proposed") &&
      c.due_date !== null &&
      c.due_date < today,
  );
  const dueToday = all.filter(
    (c) => c.status === "open" && c.due_date === today,
  );

  let changed = false;
  for (const c of overdue) {
    if (c.status !== "overdue") {
      ctx.db
        .update(commitments)
        .set({ status: "overdue", updated_at: now })
        .where(eq(commitments.id, c.id))
        .run();
      changed = true;
    }
  }
  if (changed) {
    rebuildProjectVector(ctx, projectId, overdue.map((c) => c.event_id), {
      actor: "system",
      actor_ref: "commitment-check",
    });
  }

  if (!overdue.length && !dueToday.length) return;
  const lines: string[] = [];
  if (overdue.length) {
    lines.push("Overdue commitments:");
    for (const c of overdue) {
      lines.push(
        `- ${c.text}${c.owner_label ? ` (owner: ${c.owner_label})` : ""} — due ${c.due_date}`,
      );
    }
  }
  if (dueToday.length) {
    if (lines.length) lines.push("");
    lines.push("Due today:");
    for (const c of dueToday) {
      lines.push(
        `- ${c.text}${c.owner_label ? ` (owner: ${c.owner_label})` : ""}`,
      );
    }
  }
  await notifyAll(ctx, {
    kind: "reminder",
    title: "Commitments check",
    body: lines.join("\n"),
    related_entity: { project_id: projectId, overdue: overdue.length, due_today: dueToday.length },
  });
}

async function morningBriefHandler(ctx: AppContext, job: Job): Promise<void> {
  const projectId = job.project_id;
  if (!projectId) return;
  const projectRow = ctx.db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .get();
  if (!projectRow) return;
  const today = nowIso().slice(0, 10);
  const commitments = listCommitments(ctx, projectId).filter(
    (c) => c.status !== "done" && c.status !== "cancelled",
  );
  const due = commitments.filter((c) => c.due_date && c.due_date <= today);
  const vector = rebuildProjectVector(ctx, projectId, [], {
    actor: "system",
    actor_ref: "morning-brief",
  });
  const lines: string[] = [];
  lines.push(`# Morning brief — ${projectRow.name} (${today})`);
  lines.push("");
  lines.push("## What needs attention");
  if (due.length) {
    for (const c of due) {
      const dueDate = c.due_date ?? "";
      lines.push(
        `- ${c.text}${c.owner_label ? ` (owner: ${c.owner_label})` : ""} — due ${dueDate}${dueDate < today ? " (overdue)" : ""}`,
      );
    }
  } else {
    lines.push("_No due or overdue commitments._");
  }
  lines.push("");
  lines.push("## Focus now");
  const nowItems = vector.structured.focus.now;
  if (nowItems.length) {
    for (const item of nowItems) lines.push(`- ${item.text}`);
  } else {
    lines.push("_Nothing in focus now._");
  }
  lines.push("");
  lines.push("## Needs confirmation");
  if (vector.structured.needs_confirmation.length) {
    for (const item of vector.structured.needs_confirmation.slice(0, 8)) {
      lines.push(`- ${item.text} (to confirm)`);
    }
  } else {
    lines.push("_Nothing waiting for confirmation._");
  }
  lines.push("");
  const content = lines.join("\n");
  const artifact = createArtifact(ctx, {
    project_id: projectId,
    type: "morning_brief",
    title: `Morning brief — ${today}`,
    content,
    format: "md",
    status: "draft",
  });
  await notifyAll(ctx, {
    kind: "brief",
    title: `Morning brief — ${projectRow.name}`,
    body: content,
    related_entity: { project_id: projectId, artifact_id: artifact.id },
  });
}

export type JobHandler = (ctx: AppContext, job: Job) => Promise<void> | void;

const HANDLERS: Record<string, JobHandler> = {
  commitment_check: commitmentCheckHandler,
  morning_brief: morningBriefHandler,
};

export function registerJobHandler(type: string, handler: JobHandler): void {
  HANDLERS[type] = handler;
}

export async function runJob(ctx: AppContext, job: Job): Promise<Job> {
  const handler = HANDLERS[job.type];
  const now = nowIso();
  ctx.db
    .update(jobs)
    .set({ status: "running", last_run_at: now, updated_at: now, error: null })
    .where(eq(jobs.id, job.id))
    .run();
  try {
    if (!handler) throw new Error(`Unknown job type: ${job.type}`);
    await handler(ctx, job);
    const finished = nowIso();
    ctx.db
      .update(jobs)
      .set({ status: "done", updated_at: finished, error: null })
      .where(eq(jobs.id, job.id))
      .run();
    recordAudit(ctx, {
      actor: "system",
      actor_ref: "scheduler",
      action: "job.completed",
      entity_refs: [job.id, job.project_id ?? ""].filter(Boolean),
      summary: `Job completed: ${job.type}`,
    });
  } catch (error) {
    const message = (error as Error).message || "Job failed";
    ctx.db
      .update(jobs)
      .set({
        status: "failed",
        error: message,
        retry_count: job.retry_count + 1,
        updated_at: nowIso(),
      })
      .where(eq(jobs.id, job.id))
      .run();
    recordAudit(ctx, {
      actor: "system",
      actor_ref: "scheduler",
      action: "job.failed",
      entity_refs: [job.id, job.project_id ?? ""].filter(Boolean),
      summary: `Job failed: ${job.type}: ${message}`,
    });
  }
  return getJob(ctx, job.id)!;
}

export async function runDueJobs(
  ctx: AppContext,
  now: Date = new Date(),
): Promise<{ processed: number; succeeded: number; failed: number }> {
  const nowText = now.toISOString();
  const due = ctx.db
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.status, "scheduled"),
        lte(jobs.run_at, nowText),
      ),
    )
    .orderBy(jobs.run_at)
    .all()
    .map(mapJob);
  let succeeded = 0;
  let failed = 0;
  for (const job of due) {
    const result = await runJob(ctx, job);
    if (result.status === "done") succeeded++;
    if (result.status === "failed") failed++;
  }
  return { processed: due.length, succeeded, failed };
}

export function recoverStuckJobs(ctx: AppContext): number {
  const now = nowIso();
  const running = ctx.db.select().from(jobs).where(eq(jobs.status, "running")).all();
  for (const row of running) {
    ctx.db
      .update(jobs)
      .set({ status: "scheduled", updated_at: now })
      .where(eq(jobs.id, row.id))
      .run();
  }
  return running.length;
}

export function startScheduler(ctx: AppContext, intervalMs = 15_000): () => void {
  recoverStuckJobs(ctx);
  const tick = () => {
    runDueJobs(ctx).catch((error) => {
      ctx.logger.error("Scheduler tick failed", { error: (error as Error).message });
    });
  };
  tick();
  const timer = setInterval(tick, intervalMs);
  if (typeof timer.unref === "function") timer.unref();
  return () => clearInterval(timer);
}

export { parseJson };
