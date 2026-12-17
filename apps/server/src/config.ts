import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export interface AppConfig {
  version: string;
  port: number;
  dataDir: string;
  logLevel: "debug" | "info" | "warn" | "error";
  meetscribeUrl: string | null;
  meetscribeToken: string | null;
  telegramBotToken: string | null;
  telegramChatId: string | null;
}

/**
 * Minimal .env parser (KEY=VALUE, comments, optional quotes, `export` prefix).
 */
export function parseDotEnv(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const rawLine of content.split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("export ")) line = line.slice("export ".length).trim();
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      const hash = value.search(/\s+#/);
      if (hash !== -1) value = value.slice(0, hash).trim();
    }
    result[key] = value;
  }
  return result;
}

export function loadDotEnvFile(
  filePath: string,
  target: Record<string, string | undefined> = process.env,
): boolean {
  if (!existsSync(filePath)) return false;
  const parsed = parseDotEnv(readFileSync(filePath, "utf8"));
  for (const [key, value] of Object.entries(parsed)) {
    if (target[key] === undefined) target[key] = value;
  }
  return true;
}

/**
 * Loads .env from the current working directory or the repository root.
 * Existing environment variables always win over values from .env.
 */
export function loadDotEnv(target: Record<string, string | undefined> = process.env): string[] {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(import.meta.dir, "../../../.env"),
  ];
  const loaded: string[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    if (loadDotEnvFile(candidate, target)) loaded.push(candidate);
  }
  return loaded;
}

// Load root .env when this module is imported by the server or seed script.
loadDotEnv();

export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const logLevel = (env.PROJAGENT_LOG_LEVEL ?? "info") as AppConfig["logLevel"];
  return {
    version: "0.0.1",
    port: Number(env.PORT ?? 8787),
    dataDir: env.PROJAGENT_DATA_DIR
      ? path.resolve(env.PROJAGENT_DATA_DIR)
      : path.resolve(process.cwd(), "data"),
    logLevel: ["debug", "info", "warn", "error"].includes(logLevel) ? logLevel : "info",
    meetscribeUrl: env.MEETSCRIBE_URL?.replace(/\/+$/, "") || null,
    meetscribeToken: env.MEETSCRIBE_TOKEN || null,
    telegramBotToken: env.TELEGRAM_BOT_TOKEN || null,
    telegramChatId: env.TELEGRAM_CHAT_ID || null,
  };
}
