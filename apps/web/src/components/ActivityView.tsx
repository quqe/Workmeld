import type { Approval, AuditEntry, Job, Notification } from "@projagent/shared";
import { Activity, Bell, Check, ClipboardCheck, History, X } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { formatDateTime } from "../lib/format";
import { useI18n } from "../lib/i18n";
import { Badge, Button, EmptyState, ErrorBanner, Spinner } from "./ui";

type Tab = "approvals" | "notifications" | "jobs" | "audit";

export function ActivityView() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("approvals");
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [a, n, j, au] = await Promise.all([
        api.listApprovals(),
        api.listNotifications(),
        api.listJobs(),
        api.listAudit(),
      ]);
      setApprovals(a);
      setNotifications(n);
      setJobs(j);
      setAudit(au);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const decide = async (id: string, decision: "approved" | "rejected") => {
    setBusy(id);
    try {
      await api.decideApproval(id, decision);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const tabs: Array<{ id: Tab; label: string; count: number; icon: typeof Bell }> = [
    { id: "approvals", label: t("activity.approvals"), count: approvals.length, icon: ClipboardCheck },
    { id: "notifications", label: t("activity.notifications"), count: notifications.length, icon: Bell },
    { id: "jobs", label: t("activity.jobs"), count: jobs.length, icon: Activity },
    { id: "audit", label: t("activity.audit"), count: audit.length, icon: History },
  ];

  return (
    <div className="thin-scroll h-full flex-1 overflow-y-auto bg-zinc-50/40 p-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold text-zinc-900">{t("activity.title")}</h1>
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
            {loading ? <Spinner className="h-3 w-3" /> : null}
            {t("action.refresh")}
          </Button>
        </div>
        {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={
                  tab === item.id
                    ? "inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white"
                    : "inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50"
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
                <span className={tab === item.id ? "text-zinc-300" : "text-zinc-400"}>{item.count}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Spinner className="h-4 w-4" /> {t("loading")}
          </div>
        ) : tab === "approvals" ? (
          approvals.length === 0 ? (
            <EmptyState
              title={t("activity.emptyApprovals")}
              body={t("activity.emptyApprovalsBody")}
            />
          ) : (
            <div className="space-y-2">
              {approvals.map((a) => (
                <div key={a.id} className="rounded-2xl border border-zinc-200/80 bg-white p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-zinc-800">{a.action_type}</div>
                      <div className="mt-0.5 text-xs text-zinc-500">{a.target ?? "—"}</div>
                      {a.payload_preview ? (
                        <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-zinc-50 p-2 text-[11px] text-zinc-600">
                          {a.payload_preview}
                        </pre>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge tone={a.status === "pending" ? "amber" : a.status === "approved" ? "emerald" : "rose"}>
                        {t(`approvalStatus.${a.status}`, a.status)}
                      </Badge>
                      {a.status === "pending" ? (
                        <>
                          <Button size="sm" variant="success" disabled={busy !== null} onClick={() => decide(a.id, "approved")}>
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="danger" disabled={busy !== null} onClick={() => decide(a.id, "rejected")}>
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-2 text-[10.5px] text-zinc-400">{formatDateTime(a.created_at)}</div>
                </div>
              ))}
            </div>
          )
        ) : tab === "notifications" ? (
          notifications.length === 0 ? (
            <EmptyState title={t("activity.empty")} />
          ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className="rounded-2xl border border-zinc-200/80 bg-white p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-medium text-zinc-800">{n.title}</div>
                    <div className="flex items-center gap-1.5">
                      <Badge>{n.channel}</Badge>
                      <Badge tone={n.status === "sent" ? "emerald" : n.status === "failed" ? "rose" : "amber"}>
                        {t(`notificationStatus.${n.status}`, n.status)}
                      </Badge>
                    </div>
                  </div>
                  <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-600">
                    {n.body}
                  </pre>
                  {n.error ? <div className="mt-1 text-[11px] text-rose-600">{n.error}</div> : null}
                  <div className="mt-1.5 text-[10.5px] text-zinc-400">{formatDateTime(n.created_at)}</div>
                </div>
              ))}
            </div>
          )
        ) : tab === "jobs" ? (
          jobs.length === 0 ? (
            <EmptyState title={t("activity.empty")} />
          ) : (
            <div className="space-y-2">
              {jobs.map((j) => (
                <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200/80 bg-white p-3">
                  <div>
                    <div className="text-sm font-medium text-zinc-800">
                      {t(`jobType.${j.type}`, j.type)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-500">
                      {t("activity.runAt")} {formatDateTime(j.run_at)} · {t("activity.project")}{" "}
                      {j.project_id?.slice(0, 8) ?? "—"}
                    </div>
                    {j.error ? <div className="mt-1 text-[11px] text-rose-600">{j.error}</div> : null}
                  </div>
                  <Badge tone={j.status === "done" ? "emerald" : j.status === "failed" ? "rose" : j.status === "running" ? "indigo" : "amber"}>
                    {t(`jobStatus.${j.status}`, j.status)}
                  </Badge>
                </div>
              ))}
            </div>
          )
        ) : audit.length === 0 ? (
          <EmptyState title={t("activity.empty")} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-100 text-[10.5px] uppercase tracking-wide text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-medium">{t("activity.time")}</th>
                  <th className="px-3 py-2 font-medium">{t("activity.actor")}</th>
                  <th className="px-3 py-2 font-medium">{t("activity.action")}</th>
                  <th className="px-3 py-2 font-medium">{t("activity.summary")}</th>
                </tr>
              </thead>
              <tbody>
                {audit.map((e) => (
                  <tr key={e.id} className="border-b border-zinc-50 last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-400">{formatDateTime(e.timestamp)}</td>
                    <td className="px-3 py-2 text-zinc-500">{e.actor}{e.actor_ref ? `:${e.actor_ref}` : ""}</td>
                    <td className="px-3 py-2 font-mono text-[10.5px] text-zinc-600">{e.action}</td>
                    <td className="px-3 py-2 text-zinc-700">{e.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
