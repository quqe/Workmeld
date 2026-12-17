import { describe, expect, it } from "bun:test";
import { app } from "./app";

describe("server", () => {
  it("responds to /health", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      status: "ok",
      service: "projagent-server",
    });
  });

  it("lists provider presets in /api/info", async () => {
    const res = await app.request("/api/info");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { name: string; providers: string[] };
    expect(body.name).toBe("ProjAgent");
    expect(body.providers).toEqual(["openai", "deepseek", "ollama"]);
  });
});
