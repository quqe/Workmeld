import type { ChatMessage, Citation, Project } from "@projagent/shared";
import { ArrowUp, Bot, MessageSquare, Sparkles, User } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatTimeMs } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Badge, Button, EmptyState, ErrorBanner, Spinner, Textarea, cn } from "./ui";

function renderInline(text: string, citationByEvent: Map<string, { index: number; citation: Citation }>, onCitation: (c: Citation) => void): ReactNode[] {
  const parts = text.split(/(\[ev:[a-zA-Z0-9-]+\])/g);
  return parts.map((part, idx) => {
    const m = part.match(/^\[ev:([a-zA-Z0-9-]+)\]$/);
    if (!m) return <span key={idx}>{part}</span>;
    const evId = m[1]!;
    const info = citationByEvent.get(evId);
    if (!info) return <span key={idx} />;
    return (
      <button
        key={idx}
        onClick={() => onCitation(info.citation)}
        title={info.citation.label ?? info.citation.id}
        className="mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-indigo-50 px-1 align-middle text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200 transition-colors hover:bg-indigo-100"
      >
        {info.index}
      </button>
    );
  });
}

function MessageBody({
  content,
  citations,
  onCitation,
}: {
  content: string;
  citations: Citation[];
  onCitation: (c: Citation) => void;
}) {
  const citationByEvent = useMemo(() => {
    const map = new Map<string, { index: number; citation: Citation }>();
    citations.forEach((c, i) => {
      if (c.event_id) map.set(c.event_id, { index: i + 1, citation: c });
      else if (c.id) map.set(c.id, { index: i + 1, citation: c });
    });
    return map;
  }, [citations]);

  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let listItems: ReactNode[] = [];
  const flushList = (key: string) => {
    if (!listItems.length) return;
    blocks.push(
      <ul key={`ul-${key}`} className="my-1 ml-4 list-disc space-y-0.5 text-[13.5px] leading-relaxed">
        {listItems}
      </ul>,
    );
    listItems = [];
  };
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(String(idx));
      return;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      const text = trimmed.replace(/^[-*]\s+/, "");
      listItems.push(
        <li key={`li-${idx}`}>
          {renderInline(text, citationByEvent, onCitation)}
        </li>,
      );
      return;
    }
    flushList(String(idx));
    blocks.push(
      <p key={`p-${idx}`} className="text-[13.5px] leading-relaxed">
        {renderInline(trimmed, citationByEvent, onCitation)}
      </p>,
    );
  });
  flushList("end");

  return (
    <div className="prose-tight min-w-0">
      {blocks}
      {citations.length ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-2">
          {citations.map((c, i) => (
            <button
              key={`${c.id}-${i}`}
              onClick={() => onCitation(c)}
              className="inline-flex max-w-full items-center gap-1 rounded-md bg-zinc-50 px-1.5 py-0.5 text-left text-[10.5px] text-zinc-500 ring-1 ring-zinc-200/70 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
            >
              <span className="font-semibold text-indigo-600">{i + 1}</span>
              <span className="truncate">{c.label ?? c.id}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ChatPanel({
  project,
  selectedSessionId,
  messages,
  streamingText,
  sending,
  error,
  onSend,
  onDismissError,
}: {
  project: Project | null;
  selectedSessionId: string | null;
  messages: ChatMessage[];
  streamingText: string | null;
  sending: boolean;
  error: string | null;
  onSend: (content: string) => void;
  onDismissError: () => void;
}) {
  const { t } = useI18n();
  const [input, setInput] = useState("");
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, streamingText]);

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Create or select a project"
          body="ProjAgent keeps a separate memory, Project Vector and chats for every project."
        />
      </div>
    );
  }

  const submit = () => {
    const content = input.trim();
    if (!content || sending) return;
    setInput("");
    onSend(content);
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200/80 px-5 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-zinc-900">{project.name}</h1>
            {project.status === "archived" ? <Badge>archived</Badge> : null}
          </div>
          <p className="truncate text-xs text-zinc-500">
            {project.description || "Project chat with grounded memory and citations"}
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
          {selectedSessionId ? (
            <span className="hidden items-center gap-1 sm:inline-flex">
              <MessageSquare className="h-3 w-3" /> session
            </span>
          ) : null}
        </div>
      </div>

      <div ref={scrollRef} className="thin-scroll flex-1 overflow-y-auto px-5 py-5">
        {error ? (
          <div className="mb-4">
            <ErrorBanner message={error} onRetry={onDismissError} />
          </div>
        ) : null}
        {messages.length === 0 && streamingText === null ? (
          <div className="mx-auto mt-10 max-w-xl">
            <EmptyState
              icon={<Bot className="h-6 w-6" />}
              title={t("chat.emptyTitle")}
              body={t("chat.emptyBody")}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {[t("chat.suggest1"), t("chat.suggest2"), t("chat.suggest3")].map((q) => (
                    <button
                      key={q}
                      onClick={() => onSend(q)}
                      className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 shadow-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              }
            />
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={message.id}
                  className={cn("flex gap-2.5 animate-fade-in", isUser ? "flex-row-reverse" : "flex-row")}
                >
                  <div
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                      isUser ? "bg-zinc-900 text-white" : "bg-indigo-600 text-white",
                    )}
                  >
                    {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm",
                      isUser
                        ? "rounded-tr-sm bg-zinc-900 text-white"
                        : "rounded-tl-sm border border-zinc-200/80 bg-white text-zinc-800",
                    )}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed">
                        {message.content}
                      </p>
                    ) : (
                      <MessageBody
                        content={message.content}
                        citations={message.citations}
                        onCitation={setActiveCitation}
                      />
                    )}
                  </div>
                </div>
              );
            })}
            {streamingText !== null ? (
              <div className="flex gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-zinc-200/80 bg-white px-3.5 py-2.5 text-zinc-800 shadow-sm">
                  {streamingText ? (
                    <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed">
                      {streamingText}
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-indigo-500 align-middle" />
                    </p>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Spinner className="h-3.5 w-3.5" />
                      {t("chat.thinking")}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {activeCitation ? (
        <div className="mx-5 mb-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs text-zinc-700">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-medium text-indigo-800">{activeCitation.label ?? activeCitation.id}</div>
              {activeCitation.quote ? (
                <div className="mt-1 italic text-zinc-600">“{activeCitation.quote}”</div>
              ) : null}
              <div className="mt-1 text-[10.5px] text-zinc-500">
                {activeCitation.meeting_id ? `meeting ${activeCitation.meeting_id}` : ""}
                {activeCitation.start_ms !== null && activeCitation.start_ms !== undefined
                  ? ` · ${formatTimeMs(activeCitation.start_ms)}`
                  : ""}
                {` · event ${activeCitation.event_id ?? activeCitation.id}`}
              </div>
            </div>
            <button
              className="text-[11px] font-medium text-indigo-700 hover:underline"
              onClick={() => setActiveCitation(null)}
            >
              close
            </button>
          </div>
        </div>
      ) : null}

      <div className="border-t border-zinc-200/80 bg-white/70 px-5 py-3">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/10">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={2}
            placeholder={t("chat.placeholder")}
            className="max-h-40 min-h-[44px] flex-1 resize-none border-0 bg-transparent px-1.5 py-1 shadow-none focus:ring-0"
            disabled={sending}
          />
          <Button
            size="icon"
            onClick={submit}
            disabled={sending || !input.trim()}
            className="mb-0.5 h-9 w-9 rounded-xl"
            aria-label={t("action.send")}
          >
            {sending ? <Spinner className="h-4 w-4" /> : <ArrowUp className="h-4 w-4" />}
          </Button>
        </div>
        <div className="mx-auto mt-1.5 max-w-3xl px-1 text-[10.5px] text-zinc-400">
          ProjAgent answers from project memory with citations. Verify important details before acting.
        </div>
      </div>
    </div>
  );
}
