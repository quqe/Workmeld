import { z } from "zod";

// ---------------------------------------------------------------------------
// Common
// ---------------------------------------------------------------------------

export const IdSchema = z.string().min(1);
export const IsoDateTimeSchema = z.string();
export const DateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const PROVIDER_PRESETS = {
  openai: {
    label: "OpenAI",
    base_url: "https://api.openai.com/v1",
    default_model: "gpt-4o-mini",
    api_key_env: "OPENAI_API_KEY",
  },
  deepseek: {
    label: "DeepSeek",
    base_url: "https://api.deepseek.com/v1",
    default_model: "deepseek-chat",
    api_key_env: "DEEPSEEK_API_KEY",
  },
  ollama: {
    label: "Ollama",
    base_url: "http://localhost:11434/v1",
    default_model: "llama3.1",
    api_key_env: "",
  },
  custom: {
    label: "Custom (OpenAI-compatible)",
    base_url: "",
    default_model: "",
    api_key_env: "PROJAGENT_LLM_API_KEY",
  },
  mock: {
    label: "Mock (demo / tests)",
    base_url: "",
    default_model: "mock-1",
    api_key_env: "",
  },
} as const;

export type ProviderPreset = keyof typeof PROVIDER_PRESETS;
export const ProviderPresetSchema = z.enum([
  "openai",
  "deepseek",
  "ollama",
  "custom",
  "mock",
]);

// ---------------------------------------------------------------------------
// Projects and people
// ---------------------------------------------------------------------------

export const ProjectStatusSchema = z.enum(["active", "archived"]);

export const ProjectSchema = z.object({
  id: IdSchema,
  name: z.string(),
  description: z.string(),
  status: ProjectStatusSchema,
  timezone: z.string(),
  color: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
  archived_at: IsoDateTimeSchema.nullable(),
});
export type Project = z.infer<typeof ProjectSchema>;

export const CreateProjectInputSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(20_000).optional(),
  timezone: z.string().optional(),
  color: z.string().max(32).optional(),
});
export type CreateProjectInput = z.infer<typeof CreateProjectInputSchema>;

export const UpdateProjectInputSchema = z
  .object({
    name: z.string().min(1).max(200),
    description: z.string().max(20_000),
    timezone: z.string(),
    color: z.string().max(32).nullable(),
    status: ProjectStatusSchema,
  })
  .partial();
export type UpdateProjectInput = z.infer<typeof UpdateProjectInputSchema>;

export const PersonSchema = z.object({
  id: IdSchema,
  full_name: z.string(),
  email: z.string().nullable(),
  organization: z.string().nullable(),
  notes: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Person = z.infer<typeof PersonSchema>;

// ---------------------------------------------------------------------------
// Memory: sources, meetings, transcripts, events
// ---------------------------------------------------------------------------

export const SourceRefSchema = z
  .object({
    source_id: IdSchema.nullable().optional(),
    meeting_id: IdSchema.nullable().optional(),
    segment_id: IdSchema.nullable().optional(),
    start_ms: z.number().int().nonnegative().nullable().optional(),
    end_ms: z.number().int().nonnegative().nullable().optional(),
    quote: z.string().optional(),
    file_name: z.string().optional(),
  })
  .passthrough();
export type SourceRef = z.infer<typeof SourceRefSchema>;

export const EventTypeSchema = z.enum([
  "decision",
  "commitment",
  "risk",
  "issue",
  "dependency",
  "question",
  "update",
  "person_role",
  "milestone",
  "focus_change",
  "meeting_summary",
  "note",
]);
export type EventType = z.infer<typeof EventTypeSchema>;

export const EventScopeSchema = z.enum(["project", "private"]);
export const ConfidenceSchema = z.enum(["high", "medium", "low"]);
export const EventStatusSchema = z.enum(["proposed", "confirmed", "superseded"]);

export const ExtractedBySchema = z.object({
  skill: z.string(),
  version: z.string(),
  model: z.string().optional(),
});
export type ExtractedBy = z.infer<typeof ExtractedBySchema>;

export const EventSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  scope: EventScopeSchema,
  type: EventTypeSchema,
  occurred_at: IsoDateTimeSchema,
  recorded_at: IsoDateTimeSchema,
  source_refs: z.array(SourceRefSchema),
  payload: z.record(z.string(), z.unknown()),
  confidence: ConfidenceSchema,
  status: EventStatusSchema,
  extracted_by: ExtractedBySchema.nullable(),
  supersedes_id: IdSchema.nullable(),
  created_by: z.enum(["human", "skill"]),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type MemoryEvent = z.infer<typeof EventSchema>;

export const CreateEventInputSchema = z.object({
  project_id: IdSchema,
  scope: EventScopeSchema.optional().default("project"),
  type: EventTypeSchema,
  occurred_at: IsoDateTimeSchema.optional(),
  source_refs: z.array(SourceRefSchema).min(1),
  payload: z.record(z.string(), z.unknown()),
  confidence: ConfidenceSchema.optional().default("medium"),
  status: EventStatusSchema.optional().default("proposed"),
  extracted_by: ExtractedBySchema.nullable().optional(),
  supersedes_id: IdSchema.nullable().optional(),
  created_by: z.enum(["human", "skill"]).optional().default("human"),
});
export type CreateEventInput = z.input<typeof CreateEventInputSchema>;

export const UpdateEventStatusInputSchema = z.object({
  status: EventStatusSchema,
});

// Extracted payloads (validated by skills)
export const CommitmentPayloadSchema = z.object({
  text: z.string().min(1),
  owner_person_id: z.string().nullable().optional(),
  owner_label: z.string().nullable().optional(),
  owed_to_person_id: z.string().nullable().optional(),
  due_date: z.string().nullable().optional(),
  due_date_text: z.string().nullable().optional(),
});

export const DecisionPayloadSchema = z.object({
  title: z.string().nullable().optional(),
  statement: z.string().min(1),
  rationale: z.string().nullable().optional(),
  decided_by: z.array(z.string()).optional(),
  decided_at: z.string().nullable().optional(),
});

export const RiskPayloadSchema = z.object({
  text: z.string().min(1),
  owner_label: z.string().nullable().optional(),
  severity: z.string().nullable().optional(),
  mitigation: z.string().nullable().optional(),
});

export const CommitmentStatusSchema = z.enum([
  "proposed",
  "open",
  "done",
  "overdue",
  "cancelled",
  "rescheduled",
]);

export const CommitmentSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  event_id: IdSchema,
  text: z.string(),
  owner_person_id: IdSchema.nullable(),
  owner_label: z.string().nullable(),
  owed_to_person_id: IdSchema.nullable(),
  due_date: z.string().nullable(),
  due_date_text: z.string().nullable(),
  status: CommitmentStatusSchema,
  source_refs: z.array(SourceRefSchema),
  confidence: ConfidenceSchema,
  completed_at: IsoDateTimeSchema.nullable(),
  confirmed_at: IsoDateTimeSchema.nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Commitment = z.infer<typeof CommitmentSchema>;

export const UpdateCommitmentInputSchema = z.object({
  status: CommitmentStatusSchema.optional(),
  due_date: z.string().nullable().optional(),
  owner_label: z.string().nullable().optional(),
});
export type UpdateCommitmentInput = z.infer<typeof UpdateCommitmentInputSchema>;

export const DecisionSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  event_id: IdSchema,
  title: z.string().nullable(),
  statement: z.string(),
  rationale: z.string().nullable(),
  decided_by: z.array(z.string()),
  decided_at: IsoDateTimeSchema.nullable(),
  status: z.enum(["proposed", "active", "superseded"]),
  source_refs: z.array(SourceRefSchema),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Decision = z.infer<typeof DecisionSchema>;

export const RiskItemSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  event_id: IdSchema,
  kind: z.enum(["risk", "issue", "dependency", "question"]),
  text: z.string(),
  owner_person_id: IdSchema.nullable(),
  owner_label: z.string().nullable(),
  severity: z.string().nullable(),
  status: z.enum(["proposed", "open", "mitigated", "closed"]),
  source_refs: z.array(SourceRefSchema),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type RiskItem = z.infer<typeof RiskItemSchema>;

// ---------------------------------------------------------------------------
// Project Vector
// ---------------------------------------------------------------------------

export const FocusBucketSchema = z.enum(["now", "next", "later", "not_now"]);

export const VectorItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  event_id: z.string().nullable().optional(),
  owner: z.string().nullable().optional(),
  due_date: z.string().nullable().optional(),
  source_refs: z.array(SourceRefSchema).optional(),
  needs_confirmation: z.boolean().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
});
export type VectorItem = z.infer<typeof VectorItemSchema>;

export const ProjectVectorDataSchema = z.object({
  goal: z.string(),
  success_criteria: z.array(z.string()),
  phase: z.string().nullable(),
  milestones: z.array(VectorItemSchema),
  focus: z.object({
    now: z.array(VectorItemSchema),
    next: z.array(VectorItemSchema),
    later: z.array(VectorItemSchema),
    not_now: z.array(VectorItemSchema),
  }),
  decisions: z.array(VectorItemSchema),
  commitments: z.array(VectorItemSchema),
  people: z.array(VectorItemSchema),
  risks: z.array(VectorItemSchema),
  open_questions: z.array(VectorItemSchema),
  changes_since_last_meeting: z.array(z.string()),
  needs_confirmation: z.array(VectorItemSchema),
});
export type ProjectVectorData = z.infer<typeof ProjectVectorDataSchema>;

export const VectorSnapshotSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  version: z.number().int().positive(),
  created_at: IsoDateTimeSchema,
  trigger_event_ids: z.array(z.string()),
  markdown: z.string(),
  structured: ProjectVectorDataSchema,
});
export type VectorSnapshot = z.infer<typeof VectorSnapshotSchema>;

// ---------------------------------------------------------------------------
// Sources, meetings, transcripts
// ---------------------------------------------------------------------------

export const MeetingStatusSchema = z.enum([
  "uploaded",
  "transcribing",
  "transcribed",
  "analyzing",
  "needs_review",
  "ready",
  "failed",
]);
export type MeetingStatus = z.infer<typeof MeetingStatusSchema>;

export const SourceKindSchema = z.enum([
  "audio",
  "video",
  "transcript",
  "notes",
  "email",
  "document",
  "spreadsheet",
  "import",
]);
export const SourceSensitivitySchema = z.enum(["normal", "private"]);

export const SourceSchema = z.object({
  id: IdSchema,
  project_id: IdSchema.nullable(),
  meeting_id: IdSchema.nullable(),
  kind: SourceKindSchema,
  origin: z.string(),
  original_name: z.string().nullable(),
  mime_type: z.string().nullable(),
  size: z.number().int().nullable(),
  sha256: z.string(),
  storage_path: z.string().nullable(),
  sensitivity: SourceSensitivitySchema,
  consent_confirmed_at: IsoDateTimeSchema.nullable(),
  created_at: IsoDateTimeSchema,
});
export type Source = z.infer<typeof SourceSchema>;

export const MeetingSchema = z.object({
  id: IdSchema,
  project_id: IdSchema.nullable(),
  title: z.string(),
  started_at: IsoDateTimeSchema.nullable(),
  ended_at: IsoDateTimeSchema.nullable(),
  language: z.string().nullable(),
  status: MeetingStatusSchema,
  progress: z.string().nullable(),
  error: z.string().nullable(),
  consent_confirmed_at: IsoDateTimeSchema.nullable(),
  consent_confirmed_by: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
  ready_at: IsoDateTimeSchema.nullable(),
});
export type Meeting = z.infer<typeof MeetingSchema>;

export const MeetingParticipantSchema = z.object({
  id: IdSchema,
  meeting_id: IdSchema,
  person_id: IdSchema.nullable(),
  speaker_label: z.string().nullable(),
  display_name: z.string().nullable(),
});
export type MeetingParticipant = z.infer<typeof MeetingParticipantSchema>;

export const TranscriptSegmentSchema = z.object({
  id: IdSchema,
  meeting_id: IdSchema,
  source_id: IdSchema.nullable(),
  seq: z.number().int().nonnegative(),
  speaker_label: z.string().nullable(),
  person_id: IdSchema.nullable(),
  start_ms: z.number().int().nonnegative(),
  end_ms: z.number().int().nonnegative(),
  text: z.string(),
});
export type TranscriptSegment = z.infer<typeof TranscriptSegmentSchema>;

export const TranscriptSegmentInputSchema = z.object({
  speaker_label: z.string().nullable().optional(),
  start_ms: z.number().int().nonnegative().default(0),
  end_ms: z.number().int().nonnegative().default(0),
  text: z.string().min(1),
});
export type TranscriptSegmentInput = z.infer<typeof TranscriptSegmentInputSchema>;

// ---------------------------------------------------------------------------
// Artifacts and templates
// ---------------------------------------------------------------------------

export const ArtifactTypeSchema = z.enum([
  "meeting_minutes",
  "pre_meeting_brief",
  "morning_brief",
  "status_report",
  "recap_message",
  "agenda",
  "other",
]);
export type ArtifactType = z.infer<typeof ArtifactTypeSchema>;

export const ArtifactFormatSchema = z.enum(["md", "docx", "pdf", "email_text"]);
export const ArtifactStatusSchema = z.enum(["draft", "approved", "final"]);

export const ArtifactSchema = z.object({
  id: IdSchema,
  project_id: IdSchema,
  type: ArtifactTypeSchema,
  template_id: IdSchema.nullable(),
  format: ArtifactFormatSchema,
  title: z.string(),
  content: z.string(),
  status: ArtifactStatusSchema,
  source_refs: z.array(SourceRefSchema),
  skill_run_id: IdSchema.nullable(),
  version: z.number().int().positive(),
  file_path: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Artifact = z.infer<typeof ArtifactSchema>;

export const TemplateSchema = z.object({
  id: IdSchema,
  scope: z.enum(["workspace", "project"]),
  project_id: IdSchema.nullable(),
  skill_id: z.string(),
  name: z.string(),
  body: z.string(),
  is_default: z.boolean(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type TemplateSchemaType = z.infer<typeof TemplateSchema>;

// ---------------------------------------------------------------------------
// Meetings detail and ingestion
// ---------------------------------------------------------------------------

export const MeetingDetailSchema = MeetingSchema.extend({
  participants: z.array(MeetingParticipantSchema),
  segments: z.array(TranscriptSegmentSchema),
  sources: z.array(SourceSchema),
});
export type MeetingDetail = z.infer<typeof MeetingDetailSchema>;

export const IngestTranscriptInputSchema = z.object({
  title: z.string().min(1).max(300),
  project_id: IdSchema.nullable().optional(),
  occurred_at: IsoDateTimeSchema.optional(),
  language: z.string().optional(),
  consent_confirmed: z.boolean().optional().default(true),
  transcript_text: z.string().optional(),
  segments: z.array(TranscriptSegmentInputSchema).optional(),
  source_name: z.string().optional(),
  sensitivity: SourceSensitivitySchema.optional().default("normal"),
});
export type IngestTranscriptInput = z.input<typeof IngestTranscriptInputSchema>;

export const ImportMeetScribeInputSchema = z.object({
  project_id: IdSchema,
  meeting_id: z.string().min(1),
  title: z.string().optional(),
  consent_confirmed: z.boolean().optional().default(true),
});

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export const ChatRoleSchema = z.enum(["user", "assistant", "system"]);

export const CitationSchema = z.object({
  kind: z.enum(["event", "segment", "source", "artifact"]).optional(),
  id: z.string(),
  label: z.string().optional(),
  quote: z.string().optional(),
  event_id: z.string().nullable().optional(),
  meeting_id: z.string().nullable().optional(),
  segment_id: z.string().nullable().optional(),
  start_ms: z.number().int().nullable().optional(),
});
export type Citation = z.infer<typeof CitationSchema>;

export const ChatSessionSchema = z.object({
  id: IdSchema,
  project_id: IdSchema.nullable(),
  title: z.string(),
  pinned: z.boolean(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type ChatSession = z.infer<typeof ChatSessionSchema>;

export const ChatMessageSchema = z.object({
  id: IdSchema,
  session_id: IdSchema,
  role: ChatRoleSchema,
  content: z.string(),
  citations: z.array(CitationSchema),
  skill_run_ids: z.array(z.string()),
  artifact_ids: z.array(z.string()),
  created_at: IsoDateTimeSchema,
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const SendMessageInputSchema = z.object({
  content: z.string().min(1).max(50_000),
});
export type SendMessageInput = z.infer<typeof SendMessageInputSchema>;

// ---------------------------------------------------------------------------
// Skills, jobs, notifications, approvals, audit
// ---------------------------------------------------------------------------

export const SkillInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  description: z.string(),
  permissions: z.array(z.string()),
  triggers_allowed: z.array(z.string()),
  has_evals: z.boolean(),
});
export type SkillInfo = z.infer<typeof SkillInfoSchema>;

export const SkillRunStatusSchema = z.enum([
  "queued",
  "running",
  "succeeded",
  "needs_review",
  "failed",
]);

export const SkillRunSchema = z.object({
  id: IdSchema,
  skill_id: z.string(),
  skill_version: z.string(),
  project_id: IdSchema.nullable(),
  trigger: z.string(),
  inputs: z.record(z.string(), z.unknown()),
  outputs: z.record(z.string(), z.unknown()),
  status: SkillRunStatusSchema,
  error: z.string().nullable(),
  model_usage: z.record(z.string(), z.unknown()).nullable(),
  started_at: IsoDateTimeSchema,
  finished_at: IsoDateTimeSchema.nullable(),
  citations_count: z.number().int(),
});
export type SkillRun = z.infer<typeof SkillRunSchema>;

export const RunSkillInputSchema = z.object({
  project_id: IdSchema,
  inputs: z.record(z.string(), z.unknown()).optional(),
});

export const JobStatusSchema = z.enum([
  "scheduled",
  "running",
  "done",
  "failed",
  "skipped",
]);

export const JobSchema = z.object({
  id: IdSchema,
  type: z.string(),
  project_id: IdSchema.nullable(),
  run_at: IsoDateTimeSchema,
  schedule: z.string().nullable(),
  timezone: z.string().nullable(),
  status: JobStatusSchema,
  payload: z.record(z.string(), z.unknown()),
  last_run_at: IsoDateTimeSchema.nullable(),
  next_run_at: IsoDateTimeSchema.nullable(),
  retry_count: z.number().int(),
  error: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Job = z.infer<typeof JobSchema>;

export const NotificationChannelSchema = z.enum([
  "in_app",
  "telegram",
  "email",
  "desktop",
]);
export const NotificationStatusSchema = z.enum([
  "pending",
  "sent",
  "failed",
  "acknowledged",
]);

export const NotificationSchema = z.object({
  id: IdSchema,
  channel: NotificationChannelSchema,
  kind: z.string(),
  title: z.string(),
  body: z.string(),
  related_entity: z.record(z.string(), z.unknown()).nullable(),
  status: NotificationStatusSchema,
  error: z.string().nullable(),
  created_at: IsoDateTimeSchema,
  sent_at: IsoDateTimeSchema.nullable(),
  acknowledged_at: IsoDateTimeSchema.nullable(),
});
export type Notification = z.infer<typeof NotificationSchema>;

export const ApprovalSchema = z.object({
  id: IdSchema,
  project_id: IdSchema.nullable(),
  action_type: z.string(),
  target: z.string().nullable(),
  payload_preview: z.string().nullable(),
  requested_by_skill_run: IdSchema.nullable(),
  status: z.enum(["pending", "approved", "rejected", "executed", "failed"]),
  decided_at: IsoDateTimeSchema.nullable(),
  executed_at: IsoDateTimeSchema.nullable(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type Approval = z.infer<typeof ApprovalSchema>;

export const AuditEntrySchema = z.object({
  id: IdSchema,
  timestamp: IsoDateTimeSchema,
  actor: z.enum(["human", "skill", "system"]),
  actor_ref: z.string().nullable(),
  action: z.string(),
  entity_refs: z.array(z.string()),
  summary: z.string(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
});
export type AuditEntry = z.infer<typeof AuditEntrySchema>;

// ---------------------------------------------------------------------------
// Providers and settings
// ---------------------------------------------------------------------------

export const ModelProviderSchema = z.object({
  id: IdSchema,
  name: z.string(),
  preset: ProviderPresetSchema,
  base_url: z.string().nullable(),
  api_key_ref: z.string().nullable(),
  is_default: z.boolean(),
  created_at: IsoDateTimeSchema,
  updated_at: IsoDateTimeSchema,
});
export type ModelProvider = z.infer<typeof ModelProviderSchema>;

export const ModelRoleSchema = z.object({
  role: z.enum(["chat", "extraction", "embedding"]),
  provider_id: IdSchema,
  model: z.string(),
  updated_at: IsoDateTimeSchema,
});
export type ModelRole = z.infer<typeof ModelRoleSchema>;

export const SaveProviderInputSchema = z.object({
  id: IdSchema.optional(),
  name: z.string().min(1).max(120),
  preset: ProviderPresetSchema,
  base_url: z.string().nullable().optional(),
  api_key_ref: z.string().nullable().optional(),
  chat_model: z.string().optional(),
  extraction_model: z.string().optional(),
  embedding_model: z.string().optional(),
});
export type SaveProviderInput = z.input<typeof SaveProviderInputSchema>;

export const ProviderTestResultSchema = z.object({
  ok: z.boolean(),
  provider_id: z.string().optional(),
  model: z.string().optional(),
  message: z.string(),
  latency_ms: z.number().int().optional(),
});
export type ProviderTestResult = z.infer<typeof ProviderTestResultSchema>;

export type Template = z.infer<typeof TemplateSchema>;
export type WorkspaceInfo = z.infer<typeof WorkspaceInfoSchema>;

export const WorkspaceInfoSchema = z.object({
  data_dir: z.string(),
  version: z.string(),
  database_path: z.string(),
  providers_configured: z.number().int(),
  telegram_configured: z.boolean(),
});

// ---------------------------------------------------------------------------
// Generic API error
// ---------------------------------------------------------------------------

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
