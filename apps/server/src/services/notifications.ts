import type { Notification } from "@projagent/shared";
import { desc, eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapNotification } from "../db/mappers";
import { notifications } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { toJson } from "../lib/json";

export interface TelegramSendResult {
  ok: boolean;
  error?: string;
}

export async function sendTelegramMessage(
  ctx: AppContext,
  text: string,
  options: { chatId?: string | null; fetchImpl?: typeof fetch } = {},
): Promise<TelegramSendResult> {
  const token = ctx.config.telegramBotToken;
  const chatId = options.chatId ?? ctx.config.telegramChatId;
  if (!token) return { ok: false, error: "TELEGRAM_BOT_TOKEN is not configured" };
  if (!chatId) return { ok: false, error: "TELEGRAM_CHAT_ID is not configured" };
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Telegram API error (${response.status}): ${body.slice(0, 200)}`,
      };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message || "Telegram request failed" };
  }
}

export interface CreateNotificationInput {
  channel: Notification["channel"];
  kind: string;
  title: string;
  body: string;
  related_entity?: Record<string, unknown> | null;
  fetchImpl?: typeof fetch;
}

export async function createNotification(
  ctx: AppContext,
  input: CreateNotificationInput,
): Promise<Notification> {
  const now = nowIso();
  const id = newId();
  const row = {
    id,
    channel: input.channel,
    kind: input.kind,
    title: input.title,
    body: input.body,
    related_entity: input.related_entity ? toJson(input.related_entity) : null,
    status: "pending",
    error: null,
    created_at: now,
    sent_at: null,
    acknowledged_at: null,
  };
  ctx.db.insert(notifications).values(row).run();

  if (input.channel === "in_app") {
    ctx.db
      .update(notifications)
      .set({ status: "sent", sent_at: now })
      .where(eq(notifications.id, id))
      .run();
  } else if (input.channel === "telegram") {
    const result = await sendTelegramMessage(
      ctx,
      `${input.title}\n\n${input.body}`,
      { fetchImpl: input.fetchImpl },
    );
    ctx.db
      .update(notifications)
      .set(
        result.ok
          ? { status: "sent", sent_at: nowIso(), error: null }
          : { status: "failed", error: result.error ?? "Telegram send failed" },
      )
      .where(eq(notifications.id, id))
      .run();
  }

  const updated = ctx.db
    .select()
    .from(notifications)
    .where(eq(notifications.id, id))
    .get();
  return mapNotification(updated!);
}

export function listNotifications(ctx: AppContext, limit = 50): Notification[] {
  const rows = ctx.db
    .select()
    .from(notifications)
    .orderBy(desc(notifications.created_at))
    .limit(Math.min(Math.max(limit, 1), 200))
    .all();
  return rows.map(mapNotification);
}
