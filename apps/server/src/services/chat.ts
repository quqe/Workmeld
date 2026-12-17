import type {
  ChatMessage,
  ChatSession,
  Citation,
  MemoryEvent,
} from "@projagent/shared";
import { streamText } from "ai";
import { desc, eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapChatMessage, mapChatSession } from "../db/mappers";
import { chatMessages, chatSessions } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { parseJson, toJson } from "../lib/json";
import { recordAudit } from "./audit";
import { getEvent, listEvents, searchEvents } from "./events";
import { requireProject } from "./projects";
import { createLanguageModel, resolveRole } from "./providers";
import { getCurrentVector } from "./vector";

export function createChatSession(
  ctx: AppContext,
  projectId: string,
  title = "New chat",
): ChatSession {
  requireProject(ctx, projectId);
  const now = nowIso();
  const row = {
    id: newId(),
    project_id: projectId,
    title,
    pinned: 0,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(chatSessions).values(row).run();
  return mapChatSession(row as typeof chatSessions.$inferSelect);
}

export function listChatSessions(ctx: AppContext, projectId?: string): ChatSession[] {
  const rows = projectId
    ? ctx.db
        .select()
        .from(chatSessions)
        .where(eq(chatSessions.project_id, projectId))
        .orderBy(desc(chatSessions.updated_at))
        .all()
    : ctx.db
        .select()
        .from(chatSessions)
        .orderBy(desc(chatSessions.updated_at))
        .all();
  return rows.map(mapChatSession);
}

export function getChatSession(ctx: AppContext, sessionId: string): ChatSession | null {
  const row = ctx.db
    .select()
    .from(chatSessions)
    .where(eq(chatSessions.id, sessionId))
    .get();
  return row ? mapChatSession(row) : null;
}

export function listChatMessages(ctx: AppContext, sessionId: string): ChatMessage[] {
  const rows = ctx.db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.session_id, sessionId))
    .orderBy(chatMessages.created_at)
    .all();
  return rows.map(mapChatMessage);
}

function insertMessage(
  ctx: AppContext,
  input: {
    session_id: string;
    role: ChatMessage["role"];
    content: string;
    citations?: Citation[];
  },
): ChatMessage {
  const now = nowIso();
  const row = {
    id: newId(),
    session_id: input.session_id,
    role: input.role,
    content: input.content,
    citations: toJson(input.citations ?? []),
    skill_run_ids: toJson([]),
    artifact_ids: toJson([]),
    created_at: now,
  };
  ctx.db.insert(chatMessages).values(row).run();
  ctx.db
    .update(chatSessions)
    .set({ updated_at: now })
    .where(eq(chatSessions.id, input.session_id))
    .run();
  return mapChatMessage(row as typeof chatMessages.$inferSelect);
}

function eventSummaryText(event: MemoryEvent): string {
  const p = event.payload;
  const pick = (key: string) => (typeof p[key] === "string" ? (p[key] as string) : "");
  switch (event.type) {
    case "decision":
      return pick("statement") || pick("title");
    case "commitment":
      return pick("text");
    case "risk":
    case "issue":
    case "dependency":
    case "question":
    case "update":
    case "note":
      return pick("text");
    case "focus_change":
      return `${pick("item")} → ${pick("bucket")}`;
    case "milestone":
      return pick("title");
    case "person_role":
      return `${pick("name")} — ${pick("role")}`;
    case "meeting_summary":
      return pick("summary").slice(0, 400);
    default:
      return JSON.stringify(p);
  }
}

export interface ChatContext {
  system: string;
  vectorMarkdown: string;
  events: MemoryEvent[];
}

export function buildChatContext(
  ctx: AppContext,
  projectId: string,
  query: string,
  options: { eventLimit?: number } = {},
): ChatContext {
  const project = requireProject(ctx, projectId);
  const vector = getCurrentVector(ctx, projectId);
  const limit = options.eventLimit ?? 8;
  let events = searchEvents(ctx, projectId, query, limit);
  if (!events.length) {
    events = listEvents(ctx, projectId, { limit: 6 }).filter(
      (e) => e.status !== "superseded",
    );
  }
  const eventLines = events.map((event) => {
    const quoteRef = event.source_refs.find((r) => r.quote)?.quote;
    const bits = [
      `[ev:${event.id}]`,
      `(${event.type}, ${event.status}, confidence ${event.confidence})`,
      eventSummaryText(event),
    ];
    if (event.type === "commitment" || event.type === "decision" || event.type === "risk") {
      const owner = event.payload.owner_label ?? event.payload.owner;
      if (typeof owner === "string" && owner) bits.push(`owner: ${owner}`);
      const due = event.payload.due_date ?? event.payload.due_date_text;
      if (typeof due === "string" && due) bits.push(`due: ${due}`);
    }
    if (quoteRef) bits.push(`source quote: "${quoteRef}"`);
    return `- ${bits.join(" | ")}`;
  });

  const system = [
    "You are ProjAgent, an assistant for project managers.",
    "You help the user understand a project, its decisions, commitments, risks and next steps.",
    "",
    "Rules:",
    "- Ground every factual claim ONLY in the provided Project Vector and memory events.",
    "- Cite sources inline using the exact markers [ev:<event_id>] from the provided events.",
    "- If the provided context does not contain the answer, say so plainly. Do not invent facts, owners, dates or reasons.",
    "- Items marked (to confirm) or status proposed are unconfirmed; mention that when relevant.",
    "- Answer in the language of the user's question.",
    "- Be concise and practical.",
    "",
    `Project: ${project.name}`,
    "",
    "=== PROJECT VECTOR ===",
    vector.markdown,
    "",
    "=== RELEVANT MEMORY EVENTS ===",
    eventLines.length ? eventLines.join("\n") : "(no relevant memory events found)",
  ].join("\n");

  return { system, vectorMarkdown: vector.markdown, events };
}

function mockAnswer(query: string, events: MemoryEvent[]): string {
  const lines: string[] = [];
  lines.push(`Mock answer for: "${query.trim()}"`);
  lines.push("");
  if (events.length) {
    lines.push("Here is what I found in the project memory:");
    for (const event of events.slice(0, 5)) {
      lines.push(`- ${eventSummaryText(event)} [ev:${event.id}]`);
    }
    lines.push("");
    lines.push(
      "Configure a real model provider in Settings to get a full grounded answer.",
    );
  } else {
    lines.push(
      "I could not find relevant memory yet. Capture a meeting or import notes first.",
    );
  }
  return lines.join("\n");
}

function citesFromAnswer(
  ctx: AppContext,
  answer: string,
  contextEvents: MemoryEvent[],
): Citation[] {
  const byId = new Map(contextEvents.map((e) => [e.id, e]));
  const citations: Citation[] = [];
  const seen = new Set<string>();
  const regex = /\[ev:([a-zA-Z0-9-]+)\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(answer)) !== null) {
    const id = match[1]!;
    if (seen.has(id)) continue;
    seen.add(id);
    let event = byId.get(id);
    if (!event) {
      event = getEvent(ctx, id) ?? undefined;
    }
    if (!event) continue;
    const ref = event.source_refs[0];
    citations.push({
      kind: "event",
      id: event.id,
      event_id: event.id,
      label: `${event.type}: ${eventSummaryText(event).slice(0, 60)}`,
      quote: ref?.quote,
      meeting_id: ref?.meeting_id ?? null,
      segment_id: ref?.segment_id ?? null,
      start_ms: ref?.start_ms ?? null,
    });
  }
  return citations;
}

export type ChatStreamEvent =
  | { type: "user"; message: ChatMessage }
  | { type: "delta"; text: string }
  | { type: "done"; message: ChatMessage }
  | { type: "error"; message: string };

export async function* streamChatTurn(
  ctx: AppContext,
  sessionId: string,
  content: string,
): AsyncGenerator<ChatStreamEvent> {
  const session = getChatSession(ctx, sessionId);
  if (!session) throw new Error(`Chat session not found: ${sessionId}`);
  if (!session.project_id) throw new Error("Chat session is not bound to a project");
  const projectId = session.project_id;
  requireProject(ctx, projectId);

  const userMessage = insertMessage(ctx, {
    session_id: sessionId,
    role: "user",
    content: content.trim(),
  });
  yield { type: "user", message: userMessage };

  // Auto-title the session from the first user message.
  if (session.title === "New chat") {
    const title = content.trim().replace(/\s+/g, " ").slice(0, 60) || "New chat";
    ctx.db
      .update(chatSessions)
      .set({ title, updated_at: nowIso() })
      .where(eq(chatSessions.id, sessionId))
      .run();
  }

  const { system, events } = buildChatContext(ctx, projectId, content);
  const resolved = resolveRole(ctx, "chat");
  if (!resolved) {
    yield {
      type: "error",
      message: "No chat model configured. Add a model provider in Settings first.",
    };
    return;
  }

  let answer = "";
  try {
    if (resolved.provider.preset === "mock") {
      const full = mockAnswer(content, events);
      for (let i = 0; i < full.length; i += 48) {
        const chunk = full.slice(i, i + 48);
        answer += chunk;
        yield { type: "delta", text: chunk };
      }
    } else {
      const model = createLanguageModel(resolved);
      const history = listChatMessages(ctx, sessionId)
        .filter((m) => m.role !== "system")
        .slice(-12)
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));
      const result = streamText({
        model,
        system,
        messages: history,
      });
      for await (const delta of result.textStream) {
        answer += delta;
        yield { type: "delta", text: delta };
      }
    }
  } catch (error) {
    yield {
      type: "error",
      message: (error as Error).message || "Chat provider error",
    };
    return;
  }

  const citations = citesFromAnswer(ctx, answer, events);
  const assistantMessage = insertMessage(ctx, {
    session_id: sessionId,
    role: "assistant",
    content: answer,
    citations,
  });
  recordAudit(ctx, {
    actor: "skill",
    actor_ref: "project-chat",
    action: "chat.responded",
    entity_refs: [sessionId, projectId],
    summary: "Assistant answered in project chat",
    metadata: { model: resolved.modelLabel, citations: citations.length },
  });
  yield { type: "done", message: assistantMessage };
}

export { parseJson };
