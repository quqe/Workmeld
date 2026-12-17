import { describe, expect, it } from "bun:test";
import { createApp } from "./app";
import { createContext, closeContext } from "./context";
import { loadConfig } from "./config";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

function makeTestApp() {
  const dir = mkdtempSync(path.join(tmpdir(), "projagent-test-"));
  const config = { ...loadConfig({}), dataDir: dir, meetscribeUrl: null, meetscribeToken: null, telegramBotToken: null, telegramChatId: null };
  const ctx = createContext({ config, silent: true });
  return { app: createApp(ctx), ctx, dir };
}

describe("server basics", () => {
  it("responds to /health", async () => {
    const { app, ctx, dir } = makeTestApp();
    try {
      const res = await app.request("/health");
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({ status: "ok", service: "projagent-server" });
    } finally {
      closeContext(ctx);
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("lists provider presets in /api/info", async () => {
    const { app, ctx, dir } = makeTestApp();
    try {
      const res = await app.request("/api/info");
      expect(res.status).toBe(200);
      const body = (await res.json()) as { name: string; providers: string[] };
      expect(body.name).toBe("ProjAgent");
      expect(body.providers).toContain("openai");
      expect(body.providers).toContain("deepseek");
      expect(body.providers).toContain("ollama");
      expect(body.providers).toContain("mock");
    } finally {
      closeContext(ctx);
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
