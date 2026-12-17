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
