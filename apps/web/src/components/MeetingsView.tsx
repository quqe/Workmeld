import type { Meeting, MeetingDetail, MemoryEvent, Project } from "@projagent/shared";
import {
  Check,
  Clock,
  Download,
  FileText,
  Play,
  Sparkles,
  Upload,
  Video,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api, ApiRequestError } from "../lib/api";
import { formatDateTime, formatTimeMs } from "../lib/format";
import { fmt, useI18n } from "../lib/i18n";
import { Badge, Button, EmptyState, ErrorBanner, Input, Spinner, Textarea, cn } from "./ui";

const statusTone: Record<
  Meeting["status"],
  "neutral" | "indigo" | "emerald" | "amber" | "rose" | "sky"
> = {
  uploaded: "neutral",
  transcribing: "indigo",
  transcribed: "sky",
  analyzing: "indigo",
  needs_review: "amber",
  ready: "emerald",
  failed: "rose",
};

const eventTypeTone: Record<string, "neutral" | "indigo" | "emerald" | "amber" | "rose" | "sky"> = {
  decision: "indigo",
  commitment: "emerald",
  risk: "rose",
  issue: "rose",
  dependency: "amber",
  question: "sky",
  update: "neutral",
  focus_change: "neutral",
  milestone: "indigo",
  person_role: "neutral",
  meeting_summary: "neutral",
  note: "neutral",
};

function eventText(event: MemoryEvent): string {
  const p = event.payload;
  const s = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : "");
  if (event.type === "decision") return s("statement") || s("title");
  if (event.type === "commitment") {
    const owner = s("owner_label");
    const due = s("due_date") || s("due_date_text");
    return `${s("text")}${owner ? ` · ${owner}` : ""}${due ? ` · ${due}` : ""}`;
  }
  if (event.type === "person_role") return `${s("name")} — ${s("role")}`;
  if (event.type === "focus_change") return `${s("item")} → ${s("bucket")}`;
  if (event.type === "milestone") return s("title");
  if (event.type === "meeting_summary") return s("summary");
  return s("text");
}

export function MeetingsView({
  project,
  meetings,
  onChanged,
}: {
  project: Project;
  meetings: Meeting[];
  onChanged: () => Promise<void> | void;
}) {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<string | null>(meetings[0]?.id ?? null);
  const [detail, setDetail] = useState<MeetingDetail | null>(null);
  const [events, setEvents] = useState<MemoryEvent[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [msMeetingId, setMsMeetingId] = useState("");
  const [msTitle, setMsTitle] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const loadDetail = async (meetingId: string) => {
    setLoadingDetail(true);
    setError(null);
    try {
      const [meeting, allEvents] = await Promise.all([
        api.getMeeting(meetingId),
        api.listEvents(project.id),
      ]);
      setDetail(meeting);
      setEvents(
        allEvents.filter((e) => e.source_refs.some((r) => r.meeting_id === meetingId)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error.generic"));
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (selectedId) {
      void loadDetail(selectedId);
    } else {
      setDetail(null);
      setEvents([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, project.id]);

  useEffect(() => {
    if (!selectedId && meetings.length) setSelectedId(meetings[0]!.id);
  }, [meetings, selectedId]);

  const ingest = async () => {
    if (!title.trim() || !transcript.trim()) return;
    setBusy("ingest");
    setError(null);
    setInfo(null);
    try {
      const result = await api.ingestTranscript(project.id, {
        title: title.trim(),
        transcript_text: transcript,
        consent_confirmed: true,
      });
      setTitle("");
      setTranscript("");
      setInfo(
        result.duplicate
          ? t("meeting.duplicateTranscript")
          : t("meeting.transcriptAdded"),
      );
      await onChanged();
      setSelectedId(result.meeting.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error.generic"));
    } finally {
      setBusy(null);
    }
  };

  const importMs = async () => {
    if (!msMeetingId.trim()) return;
    setBusy("meetscribe");
    setError(null);
    setInfo(null);
    try {
      const result = await api.importMeetScribe(project.id, {
        meeting_id: msMeetingId.trim(),
        title: msTitle.trim() || undefined,
        consent_confirmed: true,
      });
      setMsMeetingId("");
      setMsTitle("");
      setInfo(
        result.duplicate
          ? t("meeting.meetscribeDuplicate")
          : fmt(t("meeting.meetscribeImported"), {
              events: result.events_created,
              version: result.snapshot_version ?? "?",
            }),
      );
      await onChanged();
      setSelectedId(result.meeting.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error.generic"));
    } finally {
      setBusy(null);
    }
  };

  const runMinutes = async () => {
    if (!detail) return;
    setBusy("minutes");
    setError(null);
    setInfo(null);
    try {
      const result = await api.runSkill("meeting-minutes", project.id, {
        meeting_id: detail.id,
      });
      const artifactId = result.outputs.artifact_id as string | undefined;
      setInfo(
        `${t("meeting.minutesGenerated")}${artifactId ? ` (artifact ${artifactId.slice(0, 8)}…)` : ""}`,
      );
      await onChanged();
      await loadDetail(detail.id);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : (err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const confirmEvent = async (eventId: string) => {
    setBusy(`event-${eventId}`);
    try {
      await api.confirmEvent(eventId);
      await loadDetail(detail!.id);
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const supersedeEvent = async (eventId: string) => {
    setBusy(`event-${eventId}`);
    try {
      await api.supersedeEvent(eventId);
      await loadDetail(detail!.id);
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-hidden">
      <div className="thin-scroll flex w-[340px] shrink-0 flex-col gap-3 overflow-y-auto border-r border-zinc-200/80 bg-zinc-50/50 p-4">
        <div>
          <h1 className="text-sm font-semibold text-zinc-900">{t("meeting.title")}</h1>
          <p className="text-xs text-zinc-500">{project.name}</p>
        </div>

        {error ? <ErrorBanner message={error} onRetry={() => setError(null)} /> : null}
        {info ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {info}
          </div>
        ) : null}

        <div className="rounded-xl border border-zinc-200/80 bg-white p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <FileText className="h-3.5 w-3.5 text-zinc-400" />
            {t("meeting.ingestTitle")}
          </div>
          <Input
            placeholder={t("meeting.ingestName")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-2"
          />
          <Textarea
            rows={4}
            placeholder={t("meeting.ingestText")}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="mb-2 text-xs"
          />
          <Button
            size="sm"
            onClick={ingest}
            disabled={busy !== null || !title.trim() || !transcript.trim()}
          >
            {busy === "ingest" ? <Spinner className="h-3 w-3" /> : <Upload className="h-3 w-3" />}
            {t("meeting.ingestSubmit")}
          </Button>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-white p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <Download className="h-3.5 w-3.5 text-zinc-400" />
            {t("meeting.importMeetScribe")}
          </div>
          <Input
            placeholder={t("meeting.importId")}
            value={msMeetingId}
            onChange={(e) => setMsMeetingId(e.target.value)}
            className="mb-2"
          />
          <Input
            placeholder={t("meeting.importTitleOptional")}
            value={msTitle}
            onChange={(e) => setMsTitle(e.target.value)}
            className="mb-2"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={importMs}
            disabled={busy !== null || !msMeetingId.trim()}
          >
            {busy === "meetscribe" ? <Spinner className="h-3 w-3" /> : <Download className="h-3 w-3" />}
            {t("action.import")}
          </Button>
        </div>

        <div>
          <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("meeting.title")} · {meetings.length}
          </div>
          {meetings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500">
              {t("meeting.noMeetings")}
            </div>
          ) : (
            <div className="space-y-1.5">
              {meetings.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={cn(
                    "w-full rounded-xl border p-2.5 text-left transition-colors",
                    m.id === selectedId
                      ? "border-indigo-200 bg-indigo-50/50 ring-1 ring-indigo-200"
                      : "border-zinc-200/80 bg-white hover:border-zinc-300",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium text-zinc-800">{m.title}</div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge tone={statusTone[m.status] ?? "neutral"}>
                          {t(`meetingStatus.${m.status}`, m.status.replaceAll("_", " "))}
                        </Badge>
                        <span className="text-[10.5px] text-zinc-400">{formatDateTime(m.started_at ?? m.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="thin-scroll min-w-0 flex-1 overflow-y-auto bg-white p-5">
        {loadingDetail && !detail ? (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Spinner className="h-4 w-4" /> {t("loading")}
          </div>
        ) : !detail ? (
          <EmptyState
            icon={<Video className="h-6 w-6" />}
            title={t("meeting.selectTitle")}
            body={t("meeting.selectBody")}
          />
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900">{detail.title}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                  <Badge tone={statusTone[detail.status] ?? "neutral"}>
                    {t(`meetingStatus.${detail.status}`, detail.status.replaceAll("_", " "))}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {formatDateTime(detail.started_at ?? detail.created_at)}
                  </span>
                  <span>
                    {t("meeting.segmentsLabel")}: {detail.segments.length}
                  </span>
                </div>
              </div>
              <Button onClick={runMinutes} disabled={busy !== null}>
                {busy === "minutes" ? <Spinner className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                {t("meeting.generateMinutes")}
              </Button>
            </div>

            {detail.participants.length ? (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                <span className="font-medium text-zinc-600">{t("meeting.participants")}:</span>
                {detail.participants.map((p) => (
                  <Badge key={p.id}>{p.display_name ?? p.speaker_label ?? p.person_id}</Badge>
                ))}
              </div>
            ) : null}

            <section>
              <h3 className="mb-2 text-xs font-semibold text-zinc-700">{t("meeting.proposed")}</h3>
              {events.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 px-4 py-5 text-center text-xs text-zinc-500">
                  {t("meeting.noProposed")}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-start gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40 px-3 py-2"
                    >
                      <Badge tone={eventTypeTone[ev.type] ?? "neutral"}>
                        {t(`eventType.${ev.type}`, ev.type.replaceAll("_", " "))}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] leading-snug text-zinc-800">{eventText(ev)}</div>
                        {ev.source_refs[0]?.quote ? (
                          <div className="mt-1 text-[11px] italic text-zinc-500">
                            {ev.source_refs[0].start_ms !== undefined && ev.source_refs[0].start_ms !== null
                              ? `[${formatTimeMs(ev.source_refs[0].start_ms)}] `
                              : ""}
                            “{ev.source_refs[0].quote}”
                          </div>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {ev.status === "proposed" ? (
                          <>
                            <Badge tone="amber">{t("eventStatus.proposed")}</Badge>
                            <button
                              onClick={() => confirmEvent(ev.id)}
                              disabled={busy !== null}
                              title={t("action.confirm")}
                              className="rounded-md p-1 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => supersedeEvent(ev.id)}
                              disabled={busy !== null}
                              title={t("action.supersede")}
                              className="rounded-md p-1 text-rose-500 hover:bg-rose-50 disabled:opacity-40"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <Badge tone={ev.status === "confirmed" ? "emerald" : "neutral"}>
                            {t(`eventStatus.${ev.status}`, ev.status)}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h3 className="mb-2 text-xs font-semibold text-zinc-700">{t("meeting.transcript")}</h3>
              <div className="space-y-2 rounded-xl border border-zinc-200/80 bg-zinc-50/30 p-3">
                {detail.segments.map((seg) => (
                  <div key={seg.id} className="flex gap-2.5 text-[12.5px] leading-relaxed">
                    <span className="w-12 shrink-0 font-mono text-[11px] text-zinc-400">
                      {formatTimeMs(seg.start_ms)}
                    </span>
                    <div className="min-w-0">
                      {seg.speaker_label ? (
                        <span className="mr-1.5 font-medium text-zinc-700">{seg.speaker_label}:</span>
                      ) : null}
                      <span className="text-zinc-600">{seg.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
