import type { ModelProvider, ModelRole, ProviderTestResult, WorkspaceInfo } from "@projagent/shared";
import { CheckCircle2, Globe, KeyRound, Send, Settings, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { formatDateTime } from "../lib/format";
import { fmt, useI18n, type Lang } from "../lib/i18n";
import { Badge, Button, ErrorBanner, Input, Select, Spinner } from "./ui";

type Presets = Record<string, { label: string; base_url: string; default_model: string; api_key_env: string }>;

export function SettingsView({
  workspace,
  onChanged,
}: {
  workspace: WorkspaceInfo | null;
  onChanged: () => Promise<void> | void;
}) {
  const { t, lang, setLang } = useI18n();
  const [providers, setProviders] = useState<ModelProvider[]>([]);
  const [roles, setRoles] = useState<ModelRole[]>([]);
  const [presets, setPresets] = useState<Presets>({});
  const [testResults, setTestResults] = useState<Record<string, ProviderTestResult>>({});
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [name, setName] = useState("OpenAI");
  const [preset, setPreset] = useState("openai");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKeyRef, setApiKeyRef] = useState("");
  const [chatModel, setChatModel] = useState("");
  const [extractionModel, setExtractionModel] = useState("");

  const loadProviders = async () => {
    try {
      const data = await api.getProviders();
      setProviders(data.providers);
      setRoles(data.roles);
      setPresets(data.presets as Presets);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void loadProviders();
  }, []);

  const applyPreset = (nextPreset: string) => {
    setPreset(nextPreset);
    const info = presets[nextPreset];
    if (info) {
      setName(info.label);
      setBaseUrl(info.base_url);
      setApiKeyRef(info.api_key_env);
      setChatModel(info.default_model);
      setExtractionModel(info.default_model);
    }
  };

  const addProvider = async () => {
    if (!name.trim()) return;
    setBusy("save");
    setError(null);
    setInfo(null);
    try {
      const info = presets[preset];
      await api.saveProvider({
        name: name.trim(),
        preset: preset as never,
        base_url: baseUrl.trim() || info?.base_url || null,
        api_key_ref: apiKeyRef.trim() || info?.api_key_env || null,
        chat_model: chatModel.trim() || info?.default_model || undefined,
        extraction_model: extractionModel.trim() || chatModel.trim() || info?.default_model || undefined,
      });
      setInfo(t("settings.providerSaved"));
      await loadProviders();
      await onChanged();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const runTest = async (providerId?: string) => {
    const key = providerId ?? "default";
    setBusy(`test-${key}`);
    setError(null);
    try {
      const result = await api.testProvider(providerId);
      setTestResults((prev) => ({ ...prev, [key]: result }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const sendTestNotification = async (channel: "in_app" | "telegram") => {
    setBusy(`notify-${channel}`);
    setError(null);
    setInfo(null);
    try {
      const notification = await api.testNotification(channel);
      setInfo(
        notification.status === "sent"
          ? fmt(t("settings.notificationSent"), { channel })
          : fmt(t("settings.notificationFailed"), {
              error: notification.error ?? "unknown error",
            }),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const roleLabel = (role: string) => roles.find((r) => r.role === role);
  const providerName = (id: string) => providers.find((p) => p.id === id)?.name ?? id;
  const roleKey: Record<string, string> = {
    chat: "settings.rolesChat",
    extraction: "settings.rolesExtraction",
    embedding: "settings.rolesEmbedding",
  };

  return (
    <div className="thin-scroll h-full flex-1 overflow-y-auto bg-zinc-50/40 p-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-zinc-400" />
          <h1 className="text-base font-semibold text-zinc-900">{t("settings.title")}</h1>
        </div>

        {error ? <ErrorBanner message={error} onRetry={() => setError(null)} /> : null}
        {info ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {info}
          </div>
        ) : null}

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-zinc-800">{t("settings.workspace")}</h2>
          <dl className="grid gap-2 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-zinc-400">{t("settings.dataDir")}</dt>
              <dd className="mt-0.5 truncate font-mono text-zinc-700">{workspace?.data_dir ?? "…"}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">{t("settings.version")}</dt>
              <dd className="mt-0.5 text-zinc-700">v{workspace?.version ?? "…"}</dd>
            </div>
            <div>
              <dt className="text-zinc-400">Telegram</dt>
              <dd className="mt-0.5 text-zinc-700">
                {workspace?.telegram_configured
                  ? t("settings.configured")
                  : t("settings.notConfigured")}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center gap-2 border-t border-zinc-100 pt-3 text-xs">
            <Globe className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-zinc-600">{t("settings.language")}:</span>
            {(["en", "ru"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={
                  l === lang
                    ? "rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-white"
                    : "rounded-md px-2 py-0.5 text-[11px] text-zinc-500 hover:bg-zinc-100"
                }
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-800">
              <Sparkles className="h-4 w-4 text-zinc-400" />
              {t("settings.providers")}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => void loadProviders()}>
              {t("action.refresh")}
            </Button>
          </div>

          <div className="mb-4 rounded-xl bg-zinc-50 p-3 text-xs text-zinc-600">
            <div className="mb-1 font-medium text-zinc-700">{t("settings.roles")}</div>
            {(["chat", "extraction", "embedding"] as const).map((role) => {
              const assigned = roleLabel(role);
              return (
                <div key={role} className="flex justify-between py-0.5">
                  <span className="text-zinc-500">{t(roleKey[role] ?? role, role)}</span>
                  <span className="font-mono text-[11px] text-zinc-700">
                    {assigned ? `${providerName(assigned.provider_id)} / ${assigned.model}` : "—"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            {providers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500">
                {t("settings.noProviders")}
              </div>
            ) : (
              providers.map((p) => {
                const result = testResults[p.id] ?? testResults.default;
                return (
                  <div key={p.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-zinc-200/80 p-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-zinc-800">{p.name}</span>
                        <Badge tone="indigo">{p.preset}</Badge>
                        {p.is_default ? <Badge tone="emerald">{t("settings.default")}</Badge> : null}
                      </div>
                      <div className="mt-1 space-y-0.5 font-mono text-[10.5px] text-zinc-500">
                        {p.base_url ? <div>{p.base_url}</div> : null}
                        {p.api_key_ref ? (
                          <div className="inline-flex items-center gap-1">
                            <KeyRound className="h-3 w-3" /> env: {p.api_key_ref}
                          </div>
                        ) : null}
                      </div>
                      {result ? (
                        <div className={`mt-1.5 flex items-center gap-1 text-[11px] ${result.ok ? "text-emerald-600" : "text-rose-600"}`}>
                          {result.ok ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {result.message}
                          {result.latency_ms ? ` · ${result.latency_ms} ms` : ""}
                        </div>
                      ) : null}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy !== null}
                      onClick={() => runTest(p.id)}
                    >
                      {busy === `test-${p.id}` ? <Spinner className="h-3 w-3" /> : null}
                      {t("action.test")}
                    </Button>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-5 border-t border-zinc-100 pt-4">
            <h3 className="mb-2 text-xs font-semibold text-zinc-700">{t("settings.addProvider")}</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.providerPreset")}</label>
                <Select value={preset} onChange={(e) => applyPreset(e.target.value)}>
                  {Object.entries(presets).map(([key, info]) => (
                    <option key={key} value={key}>
                      {t(`preset.${key}`, info.label)}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.providerName")}</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.providerBaseUrl")}</label>
                <Input
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder={presets[preset]?.base_url}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.providerKeyRef")}</label>
                <Input
                  value={apiKeyRef}
                  onChange={(e) => setApiKeyRef(e.target.value)}
                  placeholder={presets[preset]?.api_key_env || "not required"}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.chatModel")}</label>
                <Input
                  value={chatModel}
                  onChange={(e) => setChatModel(e.target.value)}
                  placeholder={presets[preset]?.default_model}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-zinc-500">{t("settings.extractionModel")}</label>
                <Input
                  value={extractionModel}
                  onChange={(e) => setExtractionModel(e.target.value)}
                  placeholder={presets[preset]?.default_model}
                />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Button size="sm" onClick={addProvider} disabled={busy !== null || !name.trim()}>
                {busy === "save" ? <Spinner className="h-3 w-3" /> : null}
                {t("settings.addProvider")}
              </Button>
              <span className="text-[11px] text-zinc-400">{t("settings.keysHint")}</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200/80 bg-white p-4">
          <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-zinc-800">
            <Send className="h-4 w-4 text-zinc-400" />
            {t("settings.telegram")}
          </h2>
          <p className="mb-3 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
            {workspace?.telegram_configured
              ? t("settings.telegramConfigured")
              : t("settings.telegramNotConfigured")}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => sendTestNotification("in_app")}
              disabled={busy !== null}
            >
              {busy === "notify-in_app" ? <Spinner className="h-3 w-3" /> : null}
              {t("settings.testInApp")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => sendTestNotification("telegram")}
              disabled={busy !== null || !workspace?.telegram_configured}
            >
              {busy === "notify-telegram" ? <Spinner className="h-3 w-3" /> : null}
              {t("settings.testTelegram")}
            </Button>
          </div>
          <p className="mt-3 text-[10.5px] text-zinc-400">
            {fmt(t("settings.workspaceDb"), {
              path: workspace?.database_path ?? "—",
              time: formatDateTime(new Date().toISOString()),
            })}
          </p>
        </section>
      </div>
    </div>
  );
}
