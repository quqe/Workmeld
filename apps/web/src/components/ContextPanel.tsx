import type { Artifact, Commitment, ProjectVectorData, VectorItem, VectorSnapshot } from "@projagent/shared";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  FileText,
  Flag,
  History,
  ListChecks,
  RefreshCw,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { formatDate, formatDateTime } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Badge, Button, EmptyState, Modal, Spinner, cn } from "./ui";

type Tab = "vector" | "commitments" | "artifacts";

const commitmentTone: Record<Commitment["status"], "neutral" | "indigo" | "emerald" | "amber" | "rose"> = {
  proposed: "amber",
  open: "indigo",
  done: "emerald",
  overdue: "rose",
  cancelled: "neutral",
  rescheduled: "amber",
};

function VectorSection({
  title,
  icon,
  items,
  emptyLabel,
  onConfirmEvent,
}: {
  title: string;
  icon: ReactNode;
  items: VectorItem[];
  emptyLabel: string;
  onConfirmEvent?: (eventId: string) => void;
}) {
  const { t } = useI18n();
  return (
    <section className="rounded-xl border border-zinc-200/80 bg-white p-3">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
        <span className="text-zinc-400">{icon}</span>
        {title}
        <span className="ml-1 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="text-[11.5px] text-zinc-400">{emptyLabel}</div>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item) => (
            <li key={item.id} className="group rounded-lg px-1.5 py-1 text-[12.5px] leading-snug text-zinc-700 hover:bg-zinc-50">
              <div className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-300" />
                <div className="min-w-0 flex-1">
                  <span>{item.text}</span>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1">
                    {item.owner ? <Badge tone="neutral">{item.owner}</Badge> : null}
                    {item.due_date ? (
                      <Badge tone="sky">
                        {t("vector.due")} {item.due_date}
                      </Badge>
                    ) : null}
                    {item.needs_confirmation ? (
                      <Badge tone="amber">{t("vector.toConfirm")}</Badge>
                    ) : null}
                    {item.needs_confirmation && item.event_id && onConfirmEvent ? (
                      <button
                        onClick={() => onConfirmEvent(item.event_id!)}
                        className="inline-flex items-center gap-0.5 rounded-md px-1 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-indigo-50"
                      >
                        <Check className="h-2.5 w-2.5" /> {t("vector.itemConfirm")}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FocusColumn({
  label,
  items,
  tone,
}: {
  label: string;
  items: VectorItem[];
  tone: "indigo" | "sky" | "amber" | "neutral";
}) {
  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white p-2.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold text-zinc-600">{label}</span>
        <Badge tone={tone}>{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <div className="text-[11px] text-zinc-400">—</div>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id} className="text-[12px] leading-snug text-zinc-700">
              {item.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VectorView({
  vector,
  onConfirmEvent,
  onRebuild,
  rebuilding,
}: {
  vector: VectorSnapshot | null;
  onConfirmEvent: (eventId: string) => void;
  onRebuild: () => void;
  rebuilding: boolean;
}) {
  const { t } = useI18n();
  if (!vector) {
    return (
      <EmptyState title={t("loading")} body={t("vector.loadingBody")} />
    );
  }
  const data: ProjectVectorData = vector.structured;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-zinc-500">
          <Badge tone="indigo">v{vector.version}</Badge>
          <span>{formatDateTime(vector.created_at)}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onRebuild} disabled={rebuilding}>
          {rebuilding ? <Spinner className="h-3 w-3" /> : <RefreshCw className="h-3 w-3" />}
          {t("vector.rebuild")}
        </Button>
      </div>

      <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
          {t("vector.goal")}
        </div>
        <div className="text-[12.5px] font-medium leading-snug text-zinc-800">{data.goal}</div>
        {data.success_criteria.length ? (
          <ul className="mt-2 space-y-0.5 text-[11.5px] text-zinc-600">
            {data.success_criteria.map((c, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                {c}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {data.milestones.length ? (
        <VectorSection
          title={t("vector.milestones")}
          icon={<Flag className="h-3.5 w-3.5" />}
          items={data.milestones}
          emptyLabel={t("vector.empty")}
        />
      ) : null}

      <section>
        <div className="mb-2 text-xs font-semibold text-zinc-700">{t("vector.focus")}</div>
        <div className="grid grid-cols-2 gap-2">
          <FocusColumn label={t("vector.now")} items={data.focus.now} tone="indigo" />
          <FocusColumn label={t("vector.next")} items={data.focus.next} tone="sky" />
          <FocusColumn label={t("vector.later")} items={data.focus.later} tone="amber" />
          <FocusColumn label={t("vector.not_now")} items={data.focus.not_now} tone="neutral" />
        </div>
      </section>

      <VectorSection
        title={t("vector.decisions")}
        icon={<CheckCircle2 className="h-3.5 w-3.5" />}
        items={data.decisions}
        emptyLabel={t("vector.empty")}
        onConfirmEvent={onConfirmEvent}
      />
      <VectorSection
        title={t("vector.commitments")}
        icon={<ListChecks className="h-3.5 w-3.5" />}
        items={data.commitments}
        emptyLabel={t("vector.empty")}
        onConfirmEvent={onConfirmEvent}
      />
      <VectorSection
        title={t("vector.risks")}
        icon={<AlertTriangle className="h-3.5 w-3.5" />}
        items={data.risks}
        emptyLabel={t("vector.empty")}
        onConfirmEvent={onConfirmEvent}
      />
      <VectorSection
        title={t("vector.questions")}
        icon={<CircleHelp className="h-3.5 w-3.5" />}
        items={data.open_questions}
        emptyLabel={t("vector.empty")}
        onConfirmEvent={onConfirmEvent}
      />
      <VectorSection
        title={t("vector.people")}
        icon={<Users className="h-3.5 w-3.5" />}
        items={data.people}
        emptyLabel={t("vector.empty")}
      />

      {data.changes_since_last_meeting.length ? (
        <section className="rounded-xl border border-zinc-200/80 bg-white p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <History className="h-3.5 w-3.5 text-zinc-400" />
            {t("vector.changes")}
          </div>
          <ul className="space-y-1">
            {data.changes_since_last_meeting.map((c, i) => (
              <li key={i} className="text-[12px] leading-snug text-zinc-600">
                {c}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.needs_confirmation.length ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
          <div className="mb-2 text-xs font-semibold text-amber-800">
            {t("vector.needsConfirmation")} · {data.needs_confirmation.length}
          </div>
          <ul className="space-y-1.5">
            {data.needs_confirmation.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 text-[12px] leading-snug text-zinc-700">
                <span>{item.text}</span>
                {item.event_id ? (
                  <button
                    onClick={() => onConfirmEvent(item.event_id!)}
                    className="shrink-0 rounded-md border border-amber-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-amber-800 hover:bg-amber-100"
                  >
                    {t("vector.itemConfirm")}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function CommitmentsView({
  commitments,
  onUpdate,
}: {
  commitments: Commitment[];
  onUpdate: (id: string, status: Commitment["status"]) => void;
}) {
  const { t } = useI18n();
  if (!commitments.length) {
    return <EmptyState title={t("commitments.empty")} body={t("commitments.emptyBody")} />;
  }
  return (
    <div className="space-y-2">
      {commitments.map((c) => {
        const overdue = c.status === "overdue" || (c.status === "open" && c.due_date !== null && c.due_date < new Date().toISOString().slice(0, 10));
        return (
          <div key={c.id} className="rounded-xl border border-zinc-200/80 bg-white p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-medium leading-snug text-zinc-800">{c.text}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge tone={commitmentTone[c.status]}>
                    {t(`commitmentStatus.${c.status}`, c.status)}
                  </Badge>
                  {overdue && c.status !== "overdue" ? (
                    <Badge tone="rose">{t("commitments.overdue")}</Badge>
                  ) : null}
                  {c.due_date ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                      <CalendarClock className="h-3 w-3" /> {c.due_date}
                    </span>
                  ) : c.due_date_text ? (
                    <span className="text-[11px] text-zinc-500">{c.due_date_text}</span>
                  ) : (
                    <span className="text-[11px] text-amber-700">{t("commitments.dueToConfirm")}</span>
                  )}
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {t("commitments.owner")}: {c.owner_label ?? c.owner_person_id ?? t("commitments.unassigned")}
                </div>
                {c.source_refs[0]?.quote ? (
                  <div className="mt-1.5 border-l-2 border-zinc-200 pl-2 text-[11px] italic leading-snug text-zinc-500">
                    “{c.source_refs[0].quote}”
                  </div>
                ) : null}
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {c.status !== "done" && c.status !== "cancelled" ? (
                <Button size="sm" variant="success" onClick={() => onUpdate(c.id, "done")}>
                  <Check className="h-3 w-3" /> {t("action.markDone")}
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => onUpdate(c.id, "open")}>
                  {t("action.reopen")}
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ArtifactsView({
  artifacts,
  onUpdate,
}: {
  artifacts: Artifact[];
  onUpdate: (id: string, status: Artifact["status"]) => Promise<void>;
}) {
  const { t } = useI18n();
  const [selected, setSelected] = useState<Artifact | null>(null);
  if (!artifacts.length) {
    return (
      <EmptyState
        icon={<FileText className="h-5 w-5" />}
        title={t("artifacts.empty")}
        body={t("artifacts.emptyBody")}
      />
    );
  }
  const statusTone = { draft: "amber", approved: "sky", final: "emerald" } as const;
  return (
    <>
      <div className="space-y-2">
        {artifacts.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelected(a)}
            className="flex w-full items-start gap-2.5 rounded-xl border border-zinc-200/80 bg-white p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
          >
            <div className="mt-0.5 rounded-lg bg-zinc-100 p-1.5 text-zinc-500">
              <FileText className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13px] font-medium leading-snug text-zinc-800">{a.title}</span>
                <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-300" />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge tone="neutral">{t(`artifactType.${a.type}`, a.type.replaceAll("_", " "))}</Badge>
                <Badge tone={statusTone[a.status]}>{t(`artifact.${a.status}`)}</Badge>
                <span className="text-[10.5px] text-zinc-400">{formatDate(a.created_at)}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
      {selected ? (
        <Modal title={selected.title} onClose={() => setSelected(null)} wide>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone={statusTone[selected.status]}>{t(`artifact.${selected.status}`)}</Badge>
            <span className="text-[11px] text-zinc-500">{formatDateTime(selected.created_at)}</span>
            <div className="ml-auto flex gap-1.5">
              {(["draft", "approved", "final"] as const).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={selected.status === st ? "primary" : "outline"}
                  onClick={async () => {
                    await onUpdate(selected.id, st);
                    setSelected({ ...selected, status: st });
                  }}
                >
                  {t(`artifact.${st}`)}
                </Button>
              ))}
            </div>
          </div>
          <pre className="thin-scroll max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-[12px] leading-relaxed text-zinc-800">
            {selected.content}
          </pre>
        </Modal>
      ) : null}
    </>
  );
}

export function ContextPanel({
  vector,
  commitments,
  artifacts,
  onConfirmEvent,
  onUpdateCommitment,
  onUpdateArtifact,
  onRebuildVector,
  rebuilding,
}: {
  vector: VectorSnapshot | null;
  commitments: Commitment[];
  artifacts: Artifact[];
  onConfirmEvent: (eventId: string) => void;
  onUpdateCommitment: (id: string, status: Commitment["status"]) => void;
  onUpdateArtifact: (id: string, status: Artifact["status"]) => Promise<void>;
  onRebuildVector: () => void;
  rebuilding: boolean;
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("vector");
  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: "vector", label: t("tabs.vector") },
    { id: "commitments", label: t("tabs.commitments"), count: commitments.length },
    { id: "artifacts", label: t("tabs.artifacts"), count: artifacts.length },
  ];
  return (
    <aside className="flex h-full w-[380px] shrink-0 flex-col border-l border-zinc-200/80 bg-zinc-50/50">
      <div className="flex items-center gap-1 border-b border-zinc-200/80 bg-white/60 px-3 pt-3">
        {tabs.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "relative flex items-center gap-1 px-2.5 pb-2.5 pt-1 text-[12px] font-medium transition-colors",
              tab === item.id
                ? "text-zinc-900 after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-indigo-600"
                : "text-zinc-500 hover:text-zinc-800",
            )}
          >
            {item.label}
            {item.count !== undefined ? (
              <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500">
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <div className="thin-scroll flex-1 overflow-y-auto p-3">
        {tab === "vector" ? (
          <VectorView
            vector={vector}
            onConfirmEvent={onConfirmEvent}
            onRebuild={onRebuildVector}
            rebuilding={rebuilding}
          />
        ) : tab === "commitments" ? (
          <CommitmentsView commitments={commitments} onUpdate={onUpdateCommitment} />
        ) : (
          <ArtifactsView artifacts={artifacts} onUpdate={onUpdateArtifact} />
        )}
      </div>
    </aside>
  );
}
