import type { ChatSession, Project, WorkspaceInfo } from "@projagent/shared";
import {
  Activity,
  Bot,
  FolderKanban,
  Globe,
  Inbox,
  MessageSquare,
  Plus,
  Settings,
  Video,
} from "lucide-react";
import { useI18n } from "../lib/i18n";
import { cn } from "./ui";

export type AppView = "chat" | "meetings" | "inbox" | "settings" | "activity";

const PROJECT_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

export function projectColor(project: Project, index: number): string {
  return project.color || PROJECT_COLORS[index % PROJECT_COLORS.length]!;
}

export function Sidebar({
  workspace,
  projects,
  selectedProjectId,
  onSelectProject,
  onNewProject,
  view,
  onNavigate,
  sessions,
  selectedSessionId,
  onSelectSession,
  onNewChat,
  inboxCount,
}: {
  workspace: WorkspaceInfo | null;
  projects: Project[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  view: AppView;
  onNavigate: (view: AppView) => void;
  sessions: ChatSession[];
  selectedSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  inboxCount: number;
}) {
  const { t, lang, setLang } = useI18n();

  const navItems: Array<{ view: AppView; label: string; icon: typeof Inbox; badge?: number }> = [
    { view: "inbox", label: t("nav.inbox"), icon: Inbox, badge: inboxCount || undefined },
    { view: "activity", label: t("nav.activity"), icon: Activity },
    { view: "settings", label: t("nav.settings"), icon: Settings },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-200/80 bg-zinc-50/80">
      <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
          <Bot className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold tracking-tight text-zinc-900">ProjAgent</div>
          <div className="truncate text-[10.5px] text-zinc-500">{t("app.tagline")}</div>
        </div>
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-2.5 pb-3">
        <div className="mb-1.5 flex items-center justify-between px-2 pt-2">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("nav.projects")}
          </span>
          <button
            onClick={onNewProject}
            className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700"
            title={t("nav.newProject")}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="space-y-0.5">
          {projects.map((project, index) => {
            const active = project.id === selectedProjectId && view === "chat";
            return (
              <button
                key={project.id}
                onClick={() => {
                  onSelectProject(project.id);
                  onNavigate("chat");
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors",
                  active
                    ? "bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200/80"
                    : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900",
                )}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: projectColor(project, index) }}
                />
                <span className="truncate">{project.name}</span>
              </button>
            );
          })}
          {projects.length === 0 ? (
            <div className="px-2 py-1 text-xs text-zinc-400">—</div>
          ) : null}
        </div>

        {selectedProjectId ? (
          <>
            <div className="mt-5 flex items-center justify-between px-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                {t("nav.chats")}
              </span>
              <button
                onClick={onNewChat}
                className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700"
                title={t("nav.newChat")}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-1 space-y-0.5">
              {sessions.slice(0, 8).map((session) => {
                const active = session.id === selectedSessionId && view === "chat";
                return (
                  <button
                    key={session.id}
                    onClick={() => {
                      onSelectSession(session.id);
                      onNavigate("chat");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors",
                      active
                        ? "bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200/80"
                        : "text-zinc-500 hover:bg-zinc-200/50 hover:text-zinc-900",
                    )}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{session.title}</span>
                  </button>
                );
              })}
              <button
                onClick={() => onNavigate("meetings")}
                className={cn(
                  "mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors",
                  view === "meetings"
                    ? "bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200/80"
                    : "text-zinc-500 hover:bg-zinc-200/50 hover:text-zinc-900",
                )}
              >
                <Video className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">{t("nav.meetings")}</span>
              </button>
            </div>
          </>
        ) : null}
      </div>

      <div className="space-y-0.5 border-t border-zinc-200/80 px-2.5 py-2.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = view === item.view;
          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] transition-colors",
                active
                  ? "bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200/80"
                  : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900",
              )}
            >
              <Icon className="h-4 w-4 opacity-75" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
        <div className="flex items-center justify-between px-2 pb-1 pt-1.5">
          <div className="flex items-center gap-2 text-[10.5px] text-zinc-400">
            <FolderKanban className="h-3 w-3" />
            <span className="truncate">{workspace ? `v${workspace.version}` : "…"}</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-zinc-200/60 p-0.5">
            <Globe className="ml-1 h-3 w-3 text-zinc-400" />
            {(["en", "ru"] as const).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                title={t("settings.language")}
                className={
                  lang === code
                    ? "rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-zinc-800 shadow-sm"
                    : "rounded-md px-1.5 py-0.5 text-[10px] text-zinc-500 hover:text-zinc-800"
                }
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
