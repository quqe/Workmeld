import type {
  Approval,
  Artifact,
  AuditEntry,
  ChatMessage,
  ChatSession,
  Commitment,
  CreateProjectInput,
  IngestTranscriptInput,
  Job,
  Meeting,
  MeetingDetail,
  MemoryEvent,
  ModelProvider,
  ModelRole,
  Notification,
  Project,
  SaveProviderInput,
  SkillInfo,
  SkillRun,
  Template,
  UpdateCommitmentInput,
  ProviderTestResult,
  VectorSnapshot,
  WorkspaceInfo,
} from "@projagent/shared";

const API = "/api/v1";

export class ApiRequestError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    },
  });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    const err = (data as { error?: { code?: string; message?: string; details?: unknown } })
      ?.error;
    throw new ApiRequestError(
      response.status,
      err?.code ?? "request_failed",
      err?.message ?? `Request failed (${response.status})`,
      err?.details,
    );
  }
  return data as T;
}

function jsonBody(body: unknown): RequestInit {
  return { body: JSON.stringify(body) };
}

export interface ChatStreamEvent {
  type: "user" | "delta" | "done" | "error";
  message?: ChatMessage;
  text?: string;
  messageText?: string;
  [key: string]: unknown;
}

export async function streamChatMessage(
  sessionId: string,
  content: string,
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API}/chat-sessions/${sessionId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
    signal,
  });
  if (!response.ok || !response.body) {
    let message = `Chat request failed (${response.status})`;
    try {
      const data = (await response.json()) as { error?: { message?: string } };
      if (data.error?.message) message = data.error.message;
    } catch {
      // ignore
    }
    throw new ApiRequestError(response.status, "chat_failed", message);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const block = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const dataLines: string[] = [];
      for (const rawLine of block.split("\n")) {
        const line = rawLine.trimStart();
        if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
      }
      if (dataLines.length) {
        try {
          const parsed = JSON.parse(dataLines.join("\n")) as ChatStreamEvent & {
            message?: string;
          };
          if (parsed.type === "error" && !parsed.messageText && typeof parsed.message === "string") {
            onEvent({ type: "error", messageText: parsed.message });
          } else {
            onEvent(parsed);
          }
        } catch {
          // ignore malformed event
        }
      }
      boundary = buffer.indexOf("\n\n");
    }
  }
}

export const api = {
  workspace: () => request<WorkspaceInfo>("/workspace"),
  listProjects: () => request<Project[]>("/projects"),
  createProject: (input: CreateProjectInput) =>
    request<Project>("/projects", { method: "POST", ...jsonBody(input) }),
  updateProject: (id: string, patch: Partial<Project>) =>
    request<Project>(`/projects/${id}`, { method: "PATCH", ...jsonBody(patch) }),
  archiveProject: (id: string) =>
    request<Project>(`/projects/${id}/archive`, { method: "POST" }),

  getVector: (projectId: string) =>
    request<VectorSnapshot>(`/projects/${projectId}/vector`),
  rebuildVector: (projectId: string) =>
    request<VectorSnapshot>(`/projects/${projectId}/vector/rebuild`, { method: "POST" }),
  listVectorSnapshots: (projectId: string) =>
    request<VectorSnapshot[]>(`/projects/${projectId}/vector/snapshots`),

  listEvents: (projectId: string, query = "") =>
    request<MemoryEvent[]>(`/projects/${projectId}/events${query}`),
  createEvent: (projectId: string, body: unknown) =>
    request<MemoryEvent>(`/projects/${projectId}/events`, { method: "POST", ...jsonBody(body) }),
  updateEvent: (
    eventId: string,
    patch: { status?: MemoryEvent["status"]; payload?: Record<string, unknown> },
  ) =>
    request<MemoryEvent>(`/events/${eventId}`, { method: "PATCH", ...jsonBody(patch) }),
  confirmEvent: (eventId: string) =>
    request<MemoryEvent>(`/events/${eventId}/confirm`, { method: "POST" }),
  supersedeEvent: (eventId: string) =>
    request<MemoryEvent>(`/events/${eventId}/supersede`, { method: "POST" }),

  listCommitments: (projectId: string) =>
    request<Commitment[]>(`/projects/${projectId}/commitments`),
  updateCommitment: (id: string, patch: UpdateCommitmentInput) =>
    request<Commitment>(`/commitments/${id}`, { method: "PATCH", ...jsonBody(patch) }),

  listArtifacts: (projectId: string) =>
    request<Artifact[]>(`/projects/${projectId}/artifacts`),
  getArtifact: (id: string) => request<Artifact>(`/artifacts/${id}`),
  updateArtifact: (id: string, patch: { status: Artifact["status"] }) =>
    request<Artifact>(`/artifacts/${id}`, { method: "PATCH", ...jsonBody(patch) }),

  listMeetings: (projectId: string) =>
    request<Meeting[]>(`/projects/${projectId}/meetings`),
  getMeeting: (meetingId: string) => request<MeetingDetail>(`/meetings/${meetingId}`),
  ingestTranscript: (projectId: string, input: Omit<IngestTranscriptInput, "project_id">) =>
    request<{ meeting: MeetingDetail; duplicate: boolean }>(`/projects/${projectId}/ingest/transcript`, {
      method: "POST",
      ...jsonBody(input),
    }),
  getInbox: () =>
    request<{ meetings: Meeting[]; sources: Array<{ id: string; original_name: string | null; created_at: string }> }>(
      "/inbox",
    ),
  inboxTranscript: (input: Omit<IngestTranscriptInput, "project_id">) =>
    request<{ meeting: MeetingDetail; duplicate: boolean }>("/inbox/transcript", {
      method: "POST",
      ...jsonBody(input),
    }),
  assignMeeting: (meetingId: string, projectId: string) =>
    request<MeetingDetail>(`/meetings/${meetingId}/assign`, {
      method: "POST",
      ...jsonBody({ project_id: projectId }),
    }),
  importMeetScribe: (
    projectId: string,
    input: { meeting_id: string; title?: string; consent_confirmed?: boolean },
  ) =>
    request<{
      meeting: MeetingDetail;
      duplicate: boolean;
      events_created: number;
      snapshot_version: number | null;
    }>(`/projects/${projectId}/import/meetscribe`, { method: "POST", ...jsonBody(input) }),

  listChatSessions: (projectId: string) =>
    request<ChatSession[]>(`/projects/${projectId}/chat-sessions`),
  createChatSession: (projectId: string, title?: string) =>
    request<ChatSession>(`/projects/${projectId}/chat-sessions`, {
      method: "POST",
      ...jsonBody(title ? { title } : {}),
    }),
  listChatMessages: (sessionId: string) =>
    request<ChatMessage[]>(`/chat-sessions/${sessionId}/messages`),

  listSkills: () => request<SkillInfo[]>("/skills"),
  runSkill: (
    skillId: string,
    projectId: string,
    inputs: Record<string, unknown> = {},
  ) =>
    request<{ run: SkillRun; outputs: Record<string, unknown> }>(`/skills/${skillId}/run`, {
      method: "POST",
      ...jsonBody({ project_id: projectId, inputs }),
    }),
  listSkillRuns: (projectId?: string) =>
    request<SkillRun[]>(`/skill-runs${projectId ? `?project_id=${projectId}` : ""}`),

  getProviders: () =>
    request<{ providers: ModelProvider[]; roles: ModelRole[]; presets: Record<string, { label: string; base_url: string; default_model: string; api_key_env: string }> }>(
      "/settings/providers",
    ),
  saveProvider: (input: SaveProviderInput) =>
    request<ModelProvider>("/settings/providers", { method: "POST", ...jsonBody(input) }),
  testProvider: (providerId?: string) =>
    request<ProviderTestResult>(
      providerId ? `/settings/providers/${providerId}/test` : "/settings/providers/test",
      { method: "POST", ...jsonBody({}) },
    ),

  listNotifications: () => request<Notification[]>("/notifications"),
  testNotification: (channel: "in_app" | "telegram") =>
    request<Notification>("/notifications/test", { method: "POST", ...jsonBody({ channel }) }),
  listJobs: () => request<Job[]>("/jobs"),
  listApprovals: () => request<Approval[]>("/approvals"),
  decideApproval: (id: string, decision: "approved" | "rejected") =>
    request<Approval>(`/approvals/${id}/decide`, { method: "POST", ...jsonBody({ decision }) }),
  listAudit: () => request<AuditEntry[]>("/audit"),
  listTemplates: () => request<Template[]>("/templates"),
};
