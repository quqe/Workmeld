import { SendMessageInputSchema } from "@projagent/shared";
import type { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import type { AppContext } from "../context";
import { notFound, parseJsonBody } from "../http/errors";
import {
  createChatSession,
  getChatSession,
  listChatMessages,
  listChatSessions,
  streamChatTurn,
} from "../services/chat";
import { requireProject } from "../services/projects";

const CreateSessionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
});

export function registerChatRoutes(app: Hono, ctx: AppContext): void {
  app.get("/api/v1/projects/:id/chat-sessions", (c) => {
    const projectId = c.req.param("id");
    requireProject(ctx, projectId);
    return c.json(listChatSessions(ctx, projectId));
  });

  app.post("/api/v1/projects/:id/chat-sessions", async (c) => {
    const projectId = c.req.param("id");
    requireProject(ctx, projectId);
    const body = await c.req.json().catch(() => ({}));
    const input = CreateSessionSchema.parse(body);
    const session = createChatSession(ctx, projectId, input.title);
    return c.json(session, 201);
  });

  app.get("/api/v1/chat-sessions/:id", (c) => {
    const session = getChatSession(ctx, c.req.param("id"));
    if (!session) throw notFound("Chat session");
    return c.json(session);
  });

  app.get("/api/v1/chat-sessions/:id/messages", (c) => {
    const session = getChatSession(ctx, c.req.param("id"));
    if (!session) throw notFound("Chat session");
    return c.json(listChatMessages(ctx, session.id));
  });

  app.post("/api/v1/chat-sessions/:id/messages", async (c) => {
    const sessionId = c.req.param("id");
    const session = getChatSession(ctx, sessionId);
    if (!session) throw notFound("Chat session");
    const input = await parseJsonBody(c, SendMessageInputSchema);
    return streamSSE(c, async (stream) => {
      try {
        for await (const event of streamChatTurn(ctx, sessionId, input.content)) {
          await stream.writeSSE({
            event: event.type,
            data: JSON.stringify(event),
          });
        }
      } catch (error) {
        const message = (error as Error).message || "Chat error";
        await stream.writeSSE({
          event: "error",
          data: JSON.stringify({ type: "error", message }),
        });
      }
    });
  });
}
