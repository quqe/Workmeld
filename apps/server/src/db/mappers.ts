import type {
  Approval,
  Artifact,
  AuditEntry,
  ChatMessage,
  ChatSession,
  Commitment,
  Decision,
  Job,
  Meeting,
  MeetingParticipant,
  MemoryEvent,
  ModelProvider,
  ModelRole,
  Notification,
  Person,
  Project,
  ProjectVectorData,
  RiskItem,
  SkillRun,
  Source,
  TranscriptSegment,
  VectorSnapshot,
} from "@projagent/shared";
import { parseJson } from "../lib/json";
import type {
  approvals,
  artifacts,
  auditEntries,
  chatMessages,
  chatSessions,
  commitments,
  decisions,
  events,
  jobs,
  meetingParticipants,
  meetings,
  modelProviders,
  modelRoles,
  notifications,
  people,
  projects,
  riskItems,
  skillRuns,
  sources,
  transcriptSegments,
  vectorSnapshots,
} from "./schema";

type Row<T extends { $inferSelect: unknown }> = T["$inferSelect"];

export function mapProject(row: Row<typeof projects>): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status as Project["status"],
    timezone: row.timezone,
    color: row.color ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at ?? null,
  };
}

export function mapPerson(row: Row<typeof people>): Person {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email ?? null,
    organization: row.organization ?? null,
    notes: row.notes ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapModelProvider(row: Row<typeof modelProviders>): ModelProvider {
  return {
    id: row.id,
    name: row.name,
    preset: row.preset as ModelProvider["preset"],
    base_url: row.base_url ?? null,
    api_key_ref: row.api_key_ref ?? null,
    is_default: Boolean(row.is_default),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapModelRole(row: Row<typeof modelRoles>): ModelRole {
  return {
    role: row.role as ModelRole["role"],
    provider_id: row.provider_id,
    model: row.model,
    updated_at: row.updated_at,
  };
}

export function mapMeeting(row: Row<typeof meetings>): Meeting {
  return {
    id: row.id,
    project_id: row.project_id ?? null,
    title: row.title,
    started_at: row.started_at ?? null,
    ended_at: row.ended_at ?? null,
    language: row.language ?? null,
    status: row.status as Meeting["status"],
    progress: row.progress ?? null,
    error: row.error ?? null,
    consent_confirmed_at: row.consent_confirmed_at ?? null,
    consent_confirmed_by: row.consent_confirmed_by ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    ready_at: row.ready_at ?? null,
  };
}

export function mapMeetingParticipant(
  row: Row<typeof meetingParticipants>,
): MeetingParticipant {
  return {
    id: row.id,
    meeting_id: row.meeting_id,
    person_id: row.person_id ?? null,
    speaker_label: row.speaker_label ?? null,
    display_name: row.display_name ?? null,
  };
}

export function mapSource(row: Row<typeof sources>): Source {
  return {
    id: row.id,
    project_id: row.project_id ?? null,
    meeting_id: row.meeting_id ?? null,
    kind: row.kind as Source["kind"],
    origin: row.origin,
    original_name: row.original_name ?? null,
    mime_type: row.mime_type ?? null,
    size: row.size ?? null,
    sha256: row.sha256,
    storage_path: row.storage_path ?? null,
    sensitivity: row.sensitivity as Source["sensitivity"],
    consent_confirmed_at: row.consent_confirmed_at ?? null,
    created_at: row.created_at,
  };
}

export function mapTranscriptSegment(
  row: Row<typeof transcriptSegments>,
): TranscriptSegment {
  return {
    id: row.id,
    meeting_id: row.meeting_id,
    source_id: row.source_id ?? null,
    seq: row.seq,
    speaker_label: row.speaker_label ?? null,
    person_id: row.person_id ?? null,
    start_ms: row.start_ms,
    end_ms: row.end_ms,
    text: row.text,
  };
}

export function mapEvent(row: Row<typeof events>): MemoryEvent {
  return {
    id: row.id,
    project_id: row.project_id,
    scope: row.scope as MemoryEvent["scope"],
    type: row.type as MemoryEvent["type"],
    occurred_at: row.occurred_at,
    recorded_at: row.recorded_at,
    source_refs: parseJson(row.source_refs, []),
    payload: parseJson(row.payload, {}),
    confidence: row.confidence as MemoryEvent["confidence"],
    status: row.status as MemoryEvent["status"],
    extracted_by: parseJson(row.extracted_by, null),
    supersedes_id: row.supersedes_id ?? null,
    created_by: row.created_by as MemoryEvent["created_by"],
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapCommitment(row: Row<typeof commitments>): Commitment {
  return {
    id: row.id,
    project_id: row.project_id,
    event_id: row.event_id,
    text: row.text,
    owner_person_id: row.owner_person_id ?? null,
    owner_label: row.owner_label ?? null,
    owed_to_person_id: row.owed_to_person_id ?? null,
    due_date: row.due_date ?? null,
    due_date_text: row.due_date_text ?? null,
    status: row.status as Commitment["status"],
    source_refs: parseJson(row.source_refs, []),
    confidence: row.confidence as Commitment["confidence"],
    completed_at: row.completed_at ?? null,
    confirmed_at: row.confirmed_at ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapDecision(row: Row<typeof decisions>): Decision {
  return {
    id: row.id,
    project_id: row.project_id,
    event_id: row.event_id,
    title: row.title ?? null,
    statement: row.statement,
    rationale: row.rationale ?? null,
    decided_by: parseJson(row.decided_by, []),
    decided_at: row.decided_at ?? null,
    status: row.status as Decision["status"],
    source_refs: parseJson(row.source_refs, []),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapRiskItem(row: Row<typeof riskItems>): RiskItem {
  return {
    id: row.id,
    project_id: row.project_id,
    event_id: row.event_id,
    kind: row.kind as RiskItem["kind"],
    text: row.text,
    owner_person_id: row.owner_person_id ?? null,
    owner_label: row.owner_label ?? null,
    severity: row.severity ?? null,
    status: row.status as RiskItem["status"],
    source_refs: parseJson(row.source_refs, []),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapVectorSnapshot(row: Row<typeof vectorSnapshots>): VectorSnapshot {
  return {
    id: row.id,
    project_id: row.project_id,
    version: row.version,
    created_at: row.created_at,
    trigger_event_ids: parseJson(row.trigger_event_ids, []),
    markdown: row.markdown,
    structured: parseJson<ProjectVectorData>(row.structured, {
      goal: "",
      success_criteria: [],
      phase: null,
      milestones: [],
      focus: { now: [], next: [], later: [], not_now: [] },
      decisions: [],
      commitments: [],
      people: [],
      risks: [],
      open_questions: [],
      changes_since_last_meeting: [],
      needs_confirmation: [],
    }),
  };
}

export function mapArtifact(row: Row<typeof artifacts>): Artifact {
  return {
    id: row.id,
    project_id: row.project_id,
    type: row.type as Artifact["type"],
    template_id: row.template_id ?? null,
    format: row.format as Artifact["format"],
    title: row.title,
    content: row.content,
    status: row.status as Artifact["status"],
    source_refs: parseJson(row.source_refs, []),
    skill_run_id: row.skill_run_id ?? null,
    version: row.version,
    file_path: row.file_path ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapChatSession(row: Row<typeof chatSessions>): ChatSession {
  return {
    id: row.id,
    project_id: row.project_id ?? null,
    title: row.title,
    pinned: Boolean(row.pinned),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapChatMessage(row: Row<typeof chatMessages>): ChatMessage {
  return {
    id: row.id,
    session_id: row.session_id,
    role: row.role as ChatMessage["role"],
    content: row.content,
    citations: parseJson(row.citations, []),
    skill_run_ids: parseJson(row.skill_run_ids, []),
    artifact_ids: parseJson(row.artifact_ids, []),
    created_at: row.created_at,
  };
}

export function mapSkillRun(row: Row<typeof skillRuns>): SkillRun {
  return {
    id: row.id,
    skill_id: row.skill_id,
    skill_version: row.skill_version,
    project_id: row.project_id ?? null,
    trigger: row.trigger,
    inputs: parseJson(row.inputs, {}),
    outputs: parseJson(row.outputs, {}),
    status: row.status as SkillRun["status"],
    error: row.error ?? null,
    model_usage: parseJson(row.model_usage, null),
    started_at: row.started_at,
    finished_at: row.finished_at ?? null,
    citations_count: row.citations_count,
  };
}

export function mapJob(row: Row<typeof jobs>): Job {
  return {
    id: row.id,
    type: row.type,
    project_id: row.project_id ?? null,
    run_at: row.run_at,
    schedule: row.schedule ?? null,
    timezone: row.timezone ?? null,
    status: row.status as Job["status"],
    payload: parseJson(row.payload, {}),
    last_run_at: row.last_run_at ?? null,
    next_run_at: row.next_run_at ?? null,
    retry_count: row.retry_count,
    error: row.error ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapNotification(row: Row<typeof notifications>): Notification {
  return {
    id: row.id,
    channel: row.channel as Notification["channel"],
    kind: row.kind,
    title: row.title,
    body: row.body,
    related_entity: parseJson(row.related_entity, null),
    status: row.status as Notification["status"],
    error: row.error ?? null,
    created_at: row.created_at,
    sent_at: row.sent_at ?? null,
    acknowledged_at: row.acknowledged_at ?? null,
  };
}

export function mapApproval(row: Row<typeof approvals>): Approval {
  return {
    id: row.id,
    project_id: row.project_id ?? null,
    action_type: row.action_type,
    target: row.target ?? null,
    payload_preview: row.payload_preview ?? null,
    requested_by_skill_run: row.requested_by_skill_run ?? null,
    status: row.status as Approval["status"],
    decided_at: row.decided_at ?? null,
    executed_at: row.executed_at ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapAuditEntry(row: Row<typeof auditEntries>): AuditEntry {
  return {
    id: row.id,
    timestamp: row.timestamp,
    actor: row.actor as AuditEntry["actor"],
    actor_ref: row.actor_ref ?? null,
    action: row.action,
    entity_refs: parseJson(row.entity_refs, []),
    summary: row.summary,
    metadata: parseJson(row.metadata, null),
  };
}
