import type { Meeting, Project, Source } from "@projagent/shared";
import { Inbox, Send } from "lucide-react";
import { useState } from "react";
import { api } from "../lib/api";
import { formatDateTime } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Badge, Button, EmptyState, ErrorBanner, Input, Select, Spinner, Textarea } from "./ui";

export function InboxView({
  projects,
  inbox,
  onChanged,
}: {
  projects: Project[];
  inbox: { meetings: Meeting[]; sources: Array<Pick<Source, "id" | "original_name" | "created_at">> };
  onChanged: () => Promise<void> | void;
}) {
  const { t } = useI18n();
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  const submit = async () => {
    if (!title.trim() || !transcript.trim()) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const result = await api.inboxTranscript({
        title: title.trim(),
        transcript_text: transcript,
        consent_confirmed: true,
      });
      setTitle("");
      setTranscript("");
      setInfo(result.duplicate ? "Already in inbox." : "Added to inbox.");
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const assign = async (meetingId: string) => {
    const projectId = assignments[meetingId] || projects[0]?.id;
    if (!projectId) return;
    setBusy(true);
    setError(null);
    try {
      await api.assignMeeting(meetingId, projectId);
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="thin-scroll h-full flex-1 overflow-y-auto bg-zinc-50/40 p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <div>
          <h1 className="text-base font-semibold text-zinc-900">{t("inbox.title")}</h1>
          <p className="text-xs text-zinc-500">
            Unassigned transcripts and sources wait here until you link them to a project.
          </p>
        </div>

        {error ? <ErrorBanner message={error} onRetry={() => setError(null)} /> : null}
        {info ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {info}
          </div>
        ) : null}

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-zinc-800">
            <Inbox className="h-4 w-4 text-zinc-400" />
            {t("inbox.pasteTitle")}
          </div>
          <div className="grid gap-2">
            <Input
              placeholder={t("meeting.ingestName")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              rows={4}
              placeholder={t("meeting.ingestText")}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              className="text-xs"
            />
            <div>
              <Button onClick={submit} disabled={busy || !title.trim() || !transcript.trim()}>
                {busy ? <Spinner className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                {t("meeting.ingestSubmit")}
              </Button>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("inbox.title")} · {inbox.meetings.length}
          </div>
          {inbox.meetings.length === 0 && inbox.sources.length === 0 ? (
            <EmptyState title={t("inbox.empty")} body="Paste a transcript above or import from meet-scribe in a project." />
          ) : (
            <div className="space-y-2">
              {inbox.meetings.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-800">{m.title}</div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge>{m.status.replaceAll("_", " ")}</Badge>
                      <span className="text-[11px] text-zinc-400">{formatDateTime(m.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      className="w-44"
                      value={assignments[m.id] ?? projects[0]?.id ?? ""}
                      onChange={(e) =>
                        setAssignments((prev) => ({ ...prev, [m.id]: e.target.value }))
                      }
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      onClick={() => assign(m.id)}
                      disabled={busy || projects.length === 0}
                    >
                      {t("action.assign")}
                    </Button>
                  </div>
                </div>
              ))}
              {inbox.sources.map((s) => (
                <div key={s.id} className="rounded-2xl border border-zinc-200/80 bg-white p-3 text-sm text-zinc-700">
                  {s.original_name ?? s.id}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
