import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  status: text("status").notNull().default("active"),
  timezone: text("timezone").notNull().default("UTC"),
  color: text("color"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
  archived_at: text("archived_at"),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const people = sqliteTable("people", {
  id: text("id").primaryKey(),
  full_name: text("full_name").notNull(),
  email: text("email"),
  organization: text("organization"),
  notes: text("notes"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const personAliases = sqliteTable("person_aliases", {
  id: text("id").primaryKey(),
  person_id: text("person_id").notNull(),
  alias: text("alias").notNull(),
  created_at: text("created_at").notNull(),
});

export const modelProviders = sqliteTable("model_providers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  preset: text("preset").notNull(),
  base_url: text("base_url"),
  api_key_ref: text("api_key_ref"),
  is_default: integer("is_default").notNull().default(0),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const modelRoles = sqliteTable("model_roles", {
  role: text("role").primaryKey(),
  provider_id: text("provider_id").notNull(),
  model: text("model").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const templates = sqliteTable("templates", {
  id: text("id").primaryKey(),
  scope: text("scope").notNull().default("workspace"),
  project_id: text("project_id"),
  skill_id: text("skill_id").notNull(),
  name: text("name").notNull(),
  body: text("body").notNull(),
  is_default: integer("is_default").notNull().default(0),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const meetings = sqliteTable("meetings", {
  id: text("id").primaryKey(),
  project_id: text("project_id"),
  title: text("title").notNull(),
  started_at: text("started_at"),
  ended_at: text("ended_at"),
  language: text("language"),
  status: text("status").notNull().default("uploaded"),
  progress: text("progress"),
  error: text("error"),
  consent_confirmed_at: text("consent_confirmed_at"),
  consent_confirmed_by: text("consent_confirmed_by"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
  ready_at: text("ready_at"),
});

export const meetingParticipants = sqliteTable("meeting_participants", {
  id: text("id").primaryKey(),
  meeting_id: text("meeting_id").notNull(),
  person_id: text("person_id"),
  speaker_label: text("speaker_label"),
  display_name: text("display_name"),
});

export const sources = sqliteTable("sources", {
  id: text("id").primaryKey(),
  project_id: text("project_id"),
  meeting_id: text("meeting_id"),
  kind: text("kind").notNull(),
  origin: text("origin").notNull(),
  original_name: text("original_name"),
  mime_type: text("mime_type"),
  size: integer("size"),
  sha256: text("sha256").notNull(),
  storage_path: text("storage_path"),
  sensitivity: text("sensitivity").notNull().default("normal"),
  consent_confirmed_at: text("consent_confirmed_at"),
  created_at: text("created_at").notNull(),
});

export const transcriptSegments = sqliteTable("transcript_segments", {
  id: text("id").primaryKey(),
  meeting_id: text("meeting_id").notNull(),
  source_id: text("source_id"),
  seq: integer("seq").notNull(),
  speaker_label: text("speaker_label"),
  person_id: text("person_id"),
  start_ms: integer("start_ms").notNull().default(0),
  end_ms: integer("end_ms").notNull().default(0),
  text: text("text").notNull(),
});

export const events = sqliteTable("events", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  scope: text("scope").notNull().default("project"),
  type: text("type").notNull(),
  occurred_at: text("occurred_at").notNull(),
  recorded_at: text("recorded_at").notNull(),
  source_refs: text("source_refs").notNull(),
  payload: text("payload").notNull(),
  confidence: text("confidence").notNull().default("medium"),
  status: text("status").notNull().default("proposed"),
  extracted_by: text("extracted_by"),
  supersedes_id: text("supersedes_id"),
  created_by: text("created_by").notNull().default("skill"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const commitments = sqliteTable("commitments", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  event_id: text("event_id").notNull(),
  text: text("text").notNull(),
  owner_person_id: text("owner_person_id"),
  owner_label: text("owner_label"),
  owed_to_person_id: text("owed_to_person_id"),
  due_date: text("due_date"),
  due_date_text: text("due_date_text"),
  status: text("status").notNull().default("proposed"),
  source_refs: text("source_refs").notNull(),
  confidence: text("confidence").notNull().default("medium"),
  completed_at: text("completed_at"),
  confirmed_at: text("confirmed_at"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const decisions = sqliteTable("decisions", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  event_id: text("event_id").notNull(),
  title: text("title"),
  statement: text("statement").notNull(),
  rationale: text("rationale"),
  decided_by: text("decided_by").notNull().default("[]"),
  decided_at: text("decided_at"),
  status: text("status").notNull().default("proposed"),
  source_refs: text("source_refs").notNull(),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const riskItems = sqliteTable("risk_items", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  event_id: text("event_id").notNull(),
  kind: text("kind").notNull(),
  text: text("text").notNull(),
  owner_person_id: text("owner_person_id"),
  owner_label: text("owner_label"),
  severity: text("severity"),
  status: text("status").notNull().default("proposed"),
  source_refs: text("source_refs").notNull(),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const vectorSnapshots = sqliteTable("vector_snapshots", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  version: integer("version").notNull(),
  created_at: text("created_at").notNull(),
  trigger_event_ids: text("trigger_event_ids").notNull().default("[]"),
  markdown: text("markdown").notNull(),
  structured: text("structured").notNull(),
});

export const artifacts = sqliteTable("artifacts", {
  id: text("id").primaryKey(),
  project_id: text("project_id").notNull(),
  type: text("type").notNull(),
  template_id: text("template_id"),
  format: text("format").notNull().default("md"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  status: text("status").notNull().default("draft"),
  source_refs: text("source_refs").notNull().default("[]"),
  skill_run_id: text("skill_run_id"),
  version: integer("version").notNull().default(1),
  file_path: text("file_path"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const chatSessions = sqliteTable("chat_sessions", {
  id: text("id").primaryKey(),
  project_id: text("project_id"),
  title: text("title").notNull(),
  pinned: integer("pinned").notNull().default(0),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: text("id").primaryKey(),
  session_id: text("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  citations: text("citations").notNull().default("[]"),
  skill_run_ids: text("skill_run_ids").notNull().default("[]"),
  artifact_ids: text("artifact_ids").notNull().default("[]"),
  created_at: text("created_at").notNull(),
});

export const skillRuns = sqliteTable("skill_runs", {
  id: text("id").primaryKey(),
  skill_id: text("skill_id").notNull(),
  skill_version: text("skill_version").notNull(),
  project_id: text("project_id"),
  trigger: text("trigger").notNull(),
  inputs: text("inputs").notNull().default("{}"),
  outputs: text("outputs").notNull().default("{}"),
  status: text("status").notNull().default("queued"),
  error: text("error"),
  model_usage: text("model_usage"),
  started_at: text("started_at").notNull(),
  finished_at: text("finished_at"),
  citations_count: integer("citations_count").notNull().default(0),
});

export const jobs = sqliteTable("jobs", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  project_id: text("project_id"),
  run_at: text("run_at").notNull(),
  schedule: text("schedule"),
  timezone: text("timezone"),
  status: text("status").notNull().default("scheduled"),
  payload: text("payload").notNull().default("{}"),
  last_run_at: text("last_run_at"),
  next_run_at: text("next_run_at"),
  retry_count: integer("retry_count").notNull().default(0),
  error: text("error"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey(),
  channel: text("channel").notNull(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  related_entity: text("related_entity"),
  status: text("status").notNull().default("pending"),
  error: text("error"),
  created_at: text("created_at").notNull(),
  sent_at: text("sent_at"),
  acknowledged_at: text("acknowledged_at"),
});

export const approvals = sqliteTable("approvals", {
  id: text("id").primaryKey(),
  project_id: text("project_id"),
  action_type: text("action_type").notNull(),
  target: text("target"),
  payload_preview: text("payload_preview"),
  requested_by_skill_run: text("requested_by_skill_run"),
  status: text("status").notNull().default("pending"),
  decided_at: text("decided_at"),
  executed_at: text("executed_at"),
  created_at: text("created_at").notNull(),
  updated_at: text("updated_at").notNull(),
});

export const auditEntries = sqliteTable("audit_entries", {
  id: text("id").primaryKey(),
  timestamp: text("timestamp").notNull(),
  actor: text("actor").notNull(),
  actor_ref: text("actor_ref"),
  action: text("action").notNull(),
  entity_refs: text("entity_refs").notNull().default("[]"),
  summary: text("summary").notNull(),
  metadata: text("metadata"),
});

export const schema = {
  projects,
  settings,
  people,
  personAliases,
  modelProviders,
  modelRoles,
  templates,
  meetings,
  meetingParticipants,
  sources,
  transcriptSegments,
  events,
  commitments,
  decisions,
  riskItems,
  vectorSnapshots,
  artifacts,
  chatSessions,
  chatMessages,
  skillRuns,
  jobs,
  notifications,
  approvals,
  auditEntries,
};
