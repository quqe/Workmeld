import {
  PROVIDER_PRESETS,
  SaveProviderInputSchema,
  type WorkspaceInfo,
} from "@projagent/shared";
import { desc, eq } from "drizzle-orm";
import type { Hono } from "hono";
import { z } from "zod";
import type { AppContext } from "../context";
import { mapApproval } from "../db/mappers";
import { approvals } from "../db/schema";
import { notFound, parseJsonBody, parseOptionalInt } from "../http/errors";
import { newId, nowIso } from "../lib/ids";
import { toJson } from "../lib/json";
import { listAudit, recordAudit } from "../services/audit";
import { createNotification, listNotifications } from "../services/notifications";
import {
  listProviders,
  saveProvider,
  testProvider,
} from "../services/providers";
import { enqueueJob, listJobs } from "../services/scheduler";

const TestNotificationSchema = z.object({
  channel: z.enum(["in_app", "telegram"]).optional().default("in_app"),
});

const ProviderTestSchema = z.object({
  provider_id: z.string().min(1).optional(),
});

const EnqueueJobSchema = z.object({
  type: z.string().min(1),
  project_id: z.string().min(1).nullable().optional(),
  run_at: z.string().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

const DecideApprovalSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
});

export function registerSettingsRoutes(app: Hono, ctx: AppContext): void {
  app.get("/api/v1/workspace", (c) => {
    const { providers } = listProviders(ctx);
    const info: WorkspaceInfo = {
      data_dir: ctx.config.dataDir,
      version: ctx.config.version,
      database_path: ctx.paths.dbPath,
      providers_configured: providers.length,
      telegram_configured: Boolean(
        ctx.config.telegramBotToken && ctx.config.telegramChatId,
      ),
    };
    return c.json(info);
  });

  app.get("/api/v1/settings/providers", (c) => {
    const data = listProviders(ctx);
    return c.json({ ...data, presets: PROVIDER_PRESETS });
  });

  app.post("/api/v1/settings/providers", async (c) => {
    const input = await parseJsonBody(c, SaveProviderInputSchema);
    const provider = saveProvider(ctx, input);
    return c.json(provider, 201);
  });

  app.post("/api/v1/settings/providers/test", async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const parsed = ProviderTestSchema.safeParse(body);
    const providerId = parsed.success ? parsed.data.provider_id : undefined;
    return c.json(await testProvider(ctx, providerId));
  });

  app.post("/api/v1/settings/providers/:id/test", async (c) => {
    return c.json(await testProvider(ctx, c.req.param("id")));
  });

  app.get("/api/v1/notifications", (c) => {
    return c.json(
      listNotifications(ctx, parseOptionalInt(c.req.query("limit"), 50)),
    );
  });

  app.post("/api/v1/notifications/test", async (c) => {
    const input = await parseJsonBody(c, TestNotificationSchema);
    const notification = await createNotification(ctx, {
      channel: input.channel,
      kind: "test",
      title: "ProjAgent test notification",
      body: "If you can read this, notifications are working.",
      related_entity: { source: "settings_test" },
    });
    return c.json(notification, 201);
  });

  app.get("/api/v1/jobs", (c) => {
    return c.json(listJobs(ctx, parseOptionalInt(c.req.query("limit"), 50)));
  });

  app.post("/api/v1/jobs", async (c) => {
    const input = await parseJsonBody(c, EnqueueJobSchema);
    const job = enqueueJob(ctx, {
      type: input.type,
      project_id: input.project_id ?? null,
      run_at: input.run_at,
      payload: input.payload,
    });
    return c.json(job, 201);
  });

  app.get("/api/v1/approvals", (c) => {
    const status = c.req.query("status");
    const rows = status
      ? ctx.db
          .select()
          .from(approvals)
          .where(eq(approvals.status, status))
          .orderBy(desc(approvals.created_at))
          .all()
      : ctx.db.select().from(approvals).orderBy(desc(approvals.created_at)).all();
    return c.json(rows.map(mapApproval));
  });

  app.post("/api/v1/approvals/:id/decide", async (c) => {
    const id = c.req.param("id");
    const input = await parseJsonBody(c, DecideApprovalSchema);
    const existing = ctx.db
      .select()
      .from(approvals)
      .where(eq(approvals.id, id))
      .get();
    if (!existing) throw notFound("Approval");
    if (existing.status !== "pending") {
      return c.json(mapApproval(existing));
    }
    const now = nowIso();
    ctx.db
      .update(approvals)
      .set({ status: input.decision, decided_at: now, updated_at: now })
      .where(eq(approvals.id, id))
      .run();
    recordAudit(ctx, {
      actor: "human",
      action: "approval.decided",
      entity_refs: [id],
      summary: `Approval ${input.decision}: ${existing.action_type}`,
    });
    const updated = ctx.db.select().from(approvals).where(eq(approvals.id, id)).get();
    return c.json(mapApproval(updated!));
  });

  app.get("/api/v1/audit", (c) => {
    return c.json(listAudit(ctx, parseOptionalInt(c.req.query("limit"), 100)));
  });
}

export function createApproval(
  ctx: AppContext,
  input: {
    project_id?: string | null;
    action_type: string;
    target?: string | null;
    payload_preview?: string | null;
    requested_by_skill_run?: string | null;
  },
) {
  const now = nowIso();
  const row = {
    id: newId(),
    project_id: input.project_id ?? null,
    action_type: input.action_type,
    target: input.target ?? null,
    payload_preview: input.payload_preview ?? null,
    requested_by_skill_run: input.requested_by_skill_run ?? null,
    status: "pending",
    decided_at: null,
    executed_at: null,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(approvals).values(row).run();
  recordAudit(ctx, {
    actor: "skill",
    actor_ref: input.requested_by_skill_run ?? null,
    action: "approval.requested",
    entity_refs: [row.id],
    summary: `Approval requested: ${input.action_type}`,
    metadata: { target: input.target ?? null },
  });
  return mapApproval(row as typeof approvals.$inferSelect);
}

export { toJson };
