import { eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { settings } from "../db/schema";
import { nowIso } from "../lib/ids";

export function getSetting(ctx: AppContext, key: string): string | null {
  const row = ctx.db.select().from(settings).where(eq(settings.key, key)).get();
  return row?.value ?? null;
}

export function setSetting(ctx: AppContext, key: string, value: string): void {
  const now = nowIso();
  const existing = ctx.db.select().from(settings).where(eq(settings.key, key)).get();
  if (existing) {
    ctx.db
      .update(settings)
      .set({ value, updated_at: now })
      .where(eq(settings.key, key))
      .run();
  } else {
    ctx.db.insert(settings).values({ key, value, updated_at: now }).run();
  }
}

export function getJsonSetting<T>(ctx: AppContext, key: string, fallback: T): T {
  const raw = getSetting(ctx, key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
