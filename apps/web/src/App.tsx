import type {
  Artifact,
  ChatMessage,
  ChatSession,
  Commitment,
  Meeting,
  Project,
  Source,
  VectorSnapshot,
  WorkspaceInfo,
} from "@projagent/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityView } from "./components/ActivityView";
import { ChatPanel } from "./components/ChatPanel";
import { ContextPanel } from "./components/ContextPanel";
import { InboxView } from "./components/InboxView";
import { MeetingsView } from "./components/MeetingsView";
import { SettingsView } from "./components/SettingsView";
import { Sidebar, type AppView } from "./components/Sidebar";
import { Button, EmptyState, Input, Modal, Spinner, Textarea } from "./components/ui";
import { api, streamChatMessage } from "./lib/api";
import { I18nContext, translate, type Lang } from "./lib/i18n";

interface ProjectData {
  vector: VectorSnapshot | null;
  commitments: Commitment[];
  artifacts: Artifact[];
  meetings: Meeting[];
  sessions: ChatSession[];
}

const EMPTY_PROJECT_DATA: ProjectData = {
  vector: null,
  commitments: [],
  artifacts: [],
  meetings: [],
  sessions: [],
};

export function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("projagent.lang");
    if (saved === "ru" || saved === "en") return saved;
    if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("ru")) {
      return "ru";
    }
    return "en";
  });
  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("projagent.lang", next);
  };
  const i18n = useMemo(
    () => ({ lang, setLang, t: (key: string, fallback?: string) => translate(lang, key, fallback) }),
    [lang],
  );

  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [view, setView] = useState<AppView>("chat");
  const [projectData, setProjectData] = useState<ProjectData>(EMPTY_PROJECT_DATA);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [rebuilding, setRebuilding] = useState(false);
  const [inbox, setInbox] = useState<{ meetings: Meeting[]; sources: Array<Pick<Source, "id" | "original_name" | "created_at">> }>({
    meetings: [],
    sources: [],
  });
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  const refreshInbox = useCallback(async () => {
    try {
      const data = await api.getInbox();
      setInbox({
        meetings: data.meetings,
        sources: data.sources.map((s) => ({
          id: s.id,
          original_name: s.original_name,
          created_at: s.created_at,
        })),
      });
    } catch {
      // keep previous inbox on transient errors
    }
  }, []);

  const loadProjectData = useCallback(
    async (projectId: string, preferredSessionId?: string | null) => {
      try {
        const [vector, commitments, artifacts, meetings, sessions] = await Promise.all([
          api.getVector(projectId),
          api.listCommitments(projectId),
          api.listArtifacts(projectId),
          api.listMeetings(projectId),
          api.listChatSessions(projectId),
        ]);
        setProjectData({ vector, commitments, artifacts, meetings, sessions });
        setSelectedSessionId((prev) => {
          const desired = preferredSessionId !== undefined ? preferredSessionId : prev;
          if (desired && sessions.some((s) => s.id === desired)) return desired;
          return sessions[0]?.id ?? null;
        });
      } catch (err) {
        setGlobalError((err as Error).message);
      }
    },
    [],
  );

  const refreshProject = useCallback(async () => {
    if (!selectedProjectId) return;
    await loadProjectData(selectedProjectId);
  }, [selectedProjectId, loadProjectData]);

  const refreshAll = useCallback(async () => {
    try {
      const [ws, list] = await Promise.all([api.workspace(), api.listProjects()]);
      setWorkspace(ws);
      setProjects(list);
    } catch (err) {
      setGlobalError((err as Error).message);
    }
    await refreshInbox();
  }, [refreshInbox]);

  useEffect(() => {
    void (async () => {
      try {
        const [ws, list] = await Promise.all([api.workspace(), api.listProjects()]);
        setWorkspace(ws);
        setProjects(list);
        const saved = localStorage.getItem("projagent.project");
        const initial = list.find((p) => p.id === saved) ?? list[0];
        if (initial) setSelectedProjectId(initial.id);
      } catch (err) {
        setGlobalError((err as Error).message);
      }
      void refreshInbox();
    })();
  }, [refreshInbox]);

  useEffect(() => {
    if (!selectedProjectId) {
      setProjectData(EMPTY_PROJECT_DATA);
      setSelectedSessionId(null);
      setMessages([]);
      return;
    }
    localStorage.setItem("projagent.project", selectedProjectId);
    void loadProjectData(selectedProjectId);
  }, [selectedProjectId, loadProjectData]);

  useEffect(() => {
    if (!selectedSessionId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    api
      .listChatMessages(selectedSessionId)
      .then((list) => {
        if (!cancelled) setMessages(list);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSessionId]);

  const handleSelectProject = (id: string) => {
    if (id !== selectedProjectId) {
      setProjectData(EMPTY_PROJECT_DATA);
      setSelectedSessionId(null);
      setMessages([]);
      setChatError(null);
      setStreamingText(null);
    }
    setSelectedProjectId(id);
    setView("chat");
  };

  const handleNewChat = async () => {
    if (!selectedProjectId) return;
    try {
      const session = await api.createChatSession(selectedProjectId);
      setProjectData((prev) => ({ ...prev, sessions: [session, ...prev.sessions] }));
      setSelectedSessionId(session.id);
      setMessages([]);
      setChatError(null);
      setView("chat");
    } catch (err) {
      setGlobalError((err as Error).message);
    }
  };

  const handleSend = async (content: string) => {
    if (!selectedProjectId || sending) return;
    setChatError(null);
    let sessionId = selectedSessionId;
    try {
      if (!sessionId) {
        const session = await api.createChatSession(selectedProjectId);
        sessionId = session.id;
        setProjectData((prev) => ({ ...prev, sessions: [session, ...prev.sessions] }));
        setSelectedSessionId(session.id);
        setMessages([]);
      }
    } catch (err) {
      setChatError((err as Error).message);
      return;
    }

    const optimisticUser: ChatMessage = {
      id: `local-${Date.now()}`,
      session_id: sessionId,
      role: "user",
      content,
      citations: [],
      skill_run_ids: [],
      artifact_ids: [],
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setStreamingText("");
    setSending(true);
    let accumulated = "";
    try {
      await streamChatMessage(sessionId, content, (event) => {
        if (event.type === "delta" && typeof event.text === "string") {
          accumulated += event.text;
          setStreamingText(accumulated);
        } else if (event.type === "error") {
          setChatError(String(event.messageText ?? event.message ?? "Chat error"));
        }
      });
      const [finalMessages, sessions] = await Promise.all([
        api.listChatMessages(sessionId),
        api.listChatSessions(selectedProjectId),
      ]);
      setMessages(finalMessages);
      setProjectData((prev) => ({ ...prev, sessions }));
    } catch (err) {
      setChatError((err as Error).message);
      try {
        setMessages(await api.listChatMessages(sessionId));
      } catch {
        // ignore
      }
    } finally {
      setStreamingText(null);
      setSending(false);
    }
  };

  const handleConfirmEvent = async (eventId: string) => {
    try {
      await api.confirmEvent(eventId);
      await refreshProject();
    } catch (err) {
      setGlobalError((err as Error).message);
    }
  };

  const handleUpdateCommitment = async (id: string, status: Commitment["status"]) => {
    try {
      await api.updateCommitment(id, { status });
      await refreshProject();
    } catch (err) {
      setGlobalError((err as Error).message);
    }
  };

  const handleUpdateArtifact = async (id: string, status: Artifact["status"]) => {
    try {
      await api.updateArtifact(id, { status });
      await refreshProject();
    } catch (err) {
      setGlobalError((err as Error).message);
    }
  };

  const handleRebuildVector = async () => {
    if (!selectedProjectId) return;
    setRebuilding(true);
    try {
      await api.rebuildVector(selectedProjectId);
      await refreshProject();
    } catch (err) {
      setGlobalError((err as Error).message);
    } finally {
      setRebuilding(false);
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) return;
    setCreatingProject(true);
    try {
      const project = await api.createProject({
        name: newProjectName.trim(),
        description: newProjectDescription.trim() || undefined,
      });
      setProjects((prev) => [project, ...prev]);
      setNewProjectName("");
      setNewProjectDescription("");
      setShowNewProject(false);
      setSelectedProjectId(project.id);
      setView("chat");
    } catch (err) {
      setGlobalError((err as Error).message);
    } finally {
      setCreatingProject(false);
    }
  };

  const inboxCount = inbox.meetings.length + inbox.sources.length;

  return (
    <I18nContext.Provider value={i18n}>
      <div className="flex h-screen w-screen overflow-hidden bg-zinc-100">
        <Sidebar
          workspace={workspace}
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          onNewProject={() => setShowNewProject(true)}
          view={view}
          onNavigate={setView}
          sessions={projectData.sessions}
          selectedSessionId={selectedSessionId}
          onSelectSession={(id) => {
            setSelectedSessionId(id);
            setChatError(null);
          }}
          onNewChat={handleNewChat}
          inboxCount={inboxCount}
        />

        <main className="flex min-w-0 flex-1 overflow-hidden bg-white">
          {globalError ? (
            <div className="fixed right-4 top-4 z-50 max-w-md">
              <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-rose-700 shadow-lg">
                <span>{globalError}</span>
                <button className="font-medium underline" onClick={() => setGlobalError(null)}>
                  {i18n.t("action.close")}
                </button>
              </div>
            </div>
          ) : null}

          {view === "chat" ? (
            <>
              <ChatPanel
                project={selectedProject}
                selectedSessionId={selectedSessionId}
                messages={messages}
                streamingText={streamingText}
                sending={sending}
                error={chatError}
                onSend={handleSend}
                onDismissError={() => setChatError(null)}
              />
              {selectedProject ? (
                <ContextPanel
                  vector={projectData.vector}
                  commitments={projectData.commitments}
                  artifacts={projectData.artifacts}
                  onConfirmEvent={handleConfirmEvent}
                  onUpdateCommitment={handleUpdateCommitment}
                  onUpdateArtifact={handleUpdateArtifact}
                  onRebuildVector={handleRebuildVector}
                  rebuilding={rebuilding}
                />
              ) : null}
            </>
          ) : view === "meetings" ? (
            selectedProject ? (
              <MeetingsView
                project={selectedProject}
                meetings={projectData.meetings}
                onChanged={async () => {
                  await refreshProject();
                  await refreshInbox();
                }}
              />
            ) : (
              <div className="flex flex-1 items-center justify-center p-8">
                <EmptyState
                  title={i18n.t("meetings.selectProjectTitle")}
                  body={i18n.t("meetings.selectProjectBody")}
                />
              </div>
            )
          ) : view === "inbox" ? (
            <InboxView
              projects={projects}
              inbox={inbox}
              onChanged={async () => {
                await refreshInbox();
                await refreshAll();
                if (selectedProjectId) await refreshProject();
              }}
            />
          ) : view === "settings" ? (
            <SettingsView workspace={workspace} onChanged={refreshAll} />
          ) : (
            <ActivityView />
          )}
        </main>
      </div>

      {showNewProject ? (
        <Modal title={i18n.t("nav.newProject")} onClose={() => setShowNewProject(false)}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">
                {i18n.t("project.name", "Project name")}
              </label>
              <Input
                autoFocus
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void createProject();
                }}
                placeholder={i18n.t("project.namePlaceholder")}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600">
                {i18n.t("project.description", "Description")}
              </label>
              <Textarea
                rows={3}
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
                placeholder={i18n.t("project.descriptionPlaceholder")}
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setShowNewProject(false)}>
                {i18n.t("action.cancel")}
              </Button>
              <Button onClick={createProject} disabled={creatingProject || !newProjectName.trim()}>
                {creatingProject ? <Spinner className="h-3.5 w-3.5" /> : null}
                {i18n.t("action.create")}
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </I18nContext.Provider>
  );
}
