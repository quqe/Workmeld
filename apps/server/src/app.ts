import { PROVIDER_PRESETS } from "@projagent/shared";
import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { existsSync } from "node:fs";
import path from "node:path";
import { ZodError } from "zod";
import type { AppContext } from "./context";
import { HttpError } from "./http/errors";
import { registerChatRoutes } from "./routes/chat";
import { registerMeetingRoutes } from "./routes/meetings";
import { registerProjectRoutes } from "./routes/projects";
import { registerSettingsRoutes } from "./routes/settings";
import { registerSkillRoutes } from "./routes/skills";

export interface CreateAppOptions {
  /** Directory with the built web UI (defaults to apps/web/dist next to the server). */
  webDistDir?: string | null;
}

function defaultWebDistDir(): string {
  return process.env.PROJAGENT_WEB_DIST || path.resolve(import.meta.dir, "../../web/dist");
}

export function createApp(ctx: AppContext, options: CreateAppOptions = {}): Hono {
  const app = new Hono();

  // Serve the built web UI when present (local production / Docker). API and
  // health routes are never intercepted by the SPA fallback.
  const webDistDir = options.webDistDir === undefined ? defaultWebDistDir() : options.webDistDir;
  if (webDistDir && existsSync(path.join(webDistDir, "index.html"))) {
    const assets = serveStatic({ root: webDistDir });
    const index = serveStatic({ path: path.join(webDistDir, "index.html") });
    const isBackendPath = (pathname: string) =>
      pathname.startsWith("/api") || pathname === "/health";
    app.use("*", async (c, next) => {
      if (isBackendPath(c.req.path)) return next();
      return assets(c, next);
    });
    app.get("*", async (c, next) => {
      if (isBackendPath(c.req.path)) return next();
      return index(c, next);
    });
  }

  app.use("*", async (c, next) => {
    const requestId = c.req.header("x-request-id") ?? crypto.randomUUID();
    c.set("requestId" as never, requestId as never);
    const started = Date.now();
    await next();
    c.header("x-request-id", requestId);
    ctx.logger.debug("http_request", {
      request_id: requestId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      duration_ms: Date.now() - started,
    });
  });

  app.get("/health", (c) =>
    c.json({
      status: "ok",
      service: "projagent-server",
      version: ctx.config.version,
    }),
  );

  app.get("/api/info", (c) =>
    c.json({
      name: "ProjAgent",
      version: ctx.config.version,
      description: "The open-source project management agent",
      providers: Object.keys(PROVIDER_PRESETS),
    }),
  );

  registerProjectRoutes(app, ctx);
  registerMeetingRoutes(app, ctx);
  registerChatRoutes(app, ctx);
  registerSkillRoutes(app, ctx);
  registerSettingsRoutes(app, ctx);

  app.notFound((c) =>
    c.json(
      {
        error: {
          code: "not_found",
          message: `Route not found: ${c.req.method} ${c.req.path}`,
        },
      },
      404,
    ),
  );

  app.onError((err, c) => {
    if (err instanceof HttpError) {
      return c.json(
        {
          error: {
            code: err.code,
            message: err.message,
            details: err.details,
          },
        },
        err.status as 400 | 404 | 409 | 500,
      );
    }
    if (err instanceof ZodError) {
      return c.json(
        {
          error: {
            code: "validation_error",
            message: "Request validation failed",
            details: err.issues,
          },
        },
        400,
      );
    }
    const message = (err as Error).message || "Internal server error";
    if (/not found/i.test(message)) {
      return c.json({ error: { code: "not_found", message } }, 404);
    }
    if (/invalid json|unexpected/i.test(message) && err instanceof SyntaxError) {
      return c.json({ error: { code: "invalid_json", message: "Invalid JSON body" } }, 400);
    }
    ctx.logger.error("unhandled_error", { error: message, path: c.req.path });
    return c.json(
      { error: { code: "internal_error", message: "Internal server error" } },
      500,
    );
  });

  return app;
}
