import { Hono } from "hono";
import { z } from "zod";

export const VERSION = "0.0.1";

const healthSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("projagent-server"),
  version: z.string(),
});

export function createApp() {
  const app = new Hono();

  app.get("/health", (c) =>
    c.json(
      healthSchema.parse({
        status: "ok",
        service: "projagent-server",
        version: VERSION,
      }),
    ),
  );

  app.get("/api/info", (c) =>
    c.json({
      name: "ProjAgent",
      version: VERSION,
      description: "The open-source project management agent",
      providers: ["openai", "deepseek", "ollama"],
    }),
  );

  return app;
}

export const app = createApp();
