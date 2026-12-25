# ProjAgent — Concept

> **Status:** v0.2 (December 18, 2026) — **historical baseline, superseded on
> December 25, 2026 by v0.4 author decisions.** The product is now an
> **open-source personal work assistant (work harness) for employees**: an
> installable desktop app that starts empty, interviews the user in plain
> language, learns role/org/projects/tools, connects to corporate systems via
> API skills, MCP, local desktop adapters and learned connectors, and helps
> organize work. First pilot: the author, project management first; calendar/
> projects/meetings/people remain work surfaces. Where this document conflicts
> with [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md) and the
> decisions in [`AGENT.MD`](./AGENT.MD) (especially chat-first, "not a tracker",
> "calendar connector later", and project-management-only positioning),
> **v0.4 wins**; affected passages below are marked as revised.
>
> This document remains the historical/system baseline: implementation and
> detailed specs follow iteratively; whenever code and concept diverge, the
> difference is discussed and resolved explicitly.
>
> Related documents: [`README.md`](./README.md), [`AGENT.MD`](./AGENT.MD),
> [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md),
> [`docs/STACK.md`](./docs/STACK.md) (ADR-0001),
> [`docs/ADR-0002-GRAPH-STORAGE.md`](./docs/ADR-0002-GRAPH-STORAGE.md),
> [`docs/ADR-0003-INTEGRATIONS.md`](./docs/ADR-0003-INTEGRATIONS.md),
> [`docs/BACKLOG.md`](./docs/BACKLOG.md).

---

## The concept in four questions (start here)

### What is it?

ProjAgent is an open-source, **installable personal work assistant (work
harness) for employees** (v0.4 direction; originally framed as a PM assistant).
It starts empty and "green", interviews you in plain language about your role,
responsibilities, projects and tools, learns your corporate context and
connects to the systems you already use — Microsoft Outlook desktop, Planograph
(internal corporate PM system), messengers, mail, project systems, documents —
through API skills, MCP, local desktop adapters and learned connectors. It
remembers your work as a graph, keeps a living **Project Vector**, tracks
**decisions** and **commitments**, prepares you for meetings, helps organize
work, and produces **minutes, briefs and status reports** with links to
sources. It sits above your existing tools and does not clone Outlook or
MS Project.

### Why does it exist?

Project managers in large companies lose context across meetings, notes, email,
documents and trackers: meeting nuances fade, minutes and reports take hours,
responsibilities blur, and promises made in meetings are forgotten ("I said I
would do it and forgot"). Existing tools solve pieces of the problem:

- note-takers remember meetings, but not the project;
- trackers hold tasks, but not decisions, context and commitments;
- native AI agents live inside one vendor's silo;
- enterprise PMO tools are expensive, heavy and cloud-only.

ProjAgent closes this gap: **one project memory across tools, proactive
reminders, trustworthy outputs, open source, local-first, own model.** The target
user is a project manager at a large company (not necessarily in IT), worldwide.
The author's goal is a useful open tool and professional recognition, not
monetization.

### How do you use it?

1. **Start ProjAgent** on your laptop, choose a workspace folder, connect a model
   (OpenAI, DeepSeek or local Ollama) and optionally a Telegram bot.
2. **Create a project** and select it in the chat (or mention it with
   `@project`).
3. **Capture a meeting**: record audio, upload an audio/video file, paste a
   transcript or notes. Confirm recording consent and assign the project.
4. **Get the result**: minutes with decisions, commitments, risks, questions and
   timestamps; the Project Vector updates; a result card appears in chat. Gaps are
   marked `(to confirm)`.
5. **Review and correct in chat**: "the due date moved to Friday", "I own this",
   "move this to Later". Corrections update memory and the vector.
6. **Talk to the project**: ask "Who owns X?", "What did we decide about Y?",
   "What matters now and what can wait?" — answers come with source citations.
7. **Let it work proactively**: receive a morning brief, reminders about promises
   (in-app and Telegram), a one-pager before the next meeting, and a status
   report for the team or leadership.
8. **Approve external actions**: anything that leaves ProjAgent (send a message,
   create a task elsewhere) waits in the approval queue until you confirm it.

A typical week: Monday's sync is captured in one click and turned into minutes;
during the week ProjAgent reminds you about two promises you made; on Thursday
you ask it to prepare you for a steering meeting and get a one-pager with open
questions and mutual promises; on Friday it drafts the status report from the
project memory and evidence.

### How does it work?

- **The cockpit is the control surface; the agent and skills are the engine.**
  The primary surface is a calendar-first cockpit (calendar, projects,
  meetings, people) with an embedded copilot/chat. A skill is a versioned
  package with a contract, deterministic scripts where possible, LLM steps where
  needed, and tests. External systems connect via API skills or MCP servers.
  Every step is recorded and validated.
- **Memory has three layers.** Raw sources (audio, transcripts, documents) are
  kept verbatim; an append-only event log stores atomic facts (decisions,
  commitments, risks, updates); views (Project Vector, ledgers, briefs, reports)
  are derived from events and keep history snapshots.
- **The Project Vector is the signature feature.** A living one-page state of the
  project: goal, focus (Now / Next / Later / Not now), decisions, commitments,
  people, risks, open questions, what changed since the last meeting, and items
  that need confirmation. It is always injected into the chat context.
- **Commitments are tracked end to end.** Every promise keeps owner, due date,
  source quote and status; missing data stays empty and marked `(to confirm)`;
  reminders are scheduled by the daemon and delivered through Telegram or in-app
  notifications.
- **Trust is built in.** Every fact has a source citation (quote, timestamp,
  file); extracted facts start as `proposed`; no external action happens without
  approval; an audit log records significant actions; private notes are isolated.
- **Local-first and model-agnostic.** Data lives in a local workspace (SQLite +
  files); models are OpenAI-compatible presets (OpenAI, DeepSeek, Ollama);
  transcription runs locally via the ASR worker or optionally in the cloud.
- **Own agent-first planner, not an enterprise PPM replacement (revised
  2026-12-25).** The product includes an internal MS Project/Gantt-like planner
  (activities, dependencies, milestones, resources) that the agent maintains;
  the PM mostly views Gantt↔Kanban/resources and rarely edits manually. It has
  an internal calendar synchronized with Outlook/Google, where publication of
  events/invitations is confirmed by the user (calendar safety mechanism). It
  is not a replacement for enterprise trackers or MS Project; integrations come
  via API skills and MCP.

The detailed answers are in the chapters below: product and principles
(chapters 1 and 5), memory (chapter 3), skills (chapter 4), system mechanisms
(chapter 6), interface (chapter 7), NFR (chapter 8), architecture (chapter 9),
future team and on-prem mode (chapter 10).

---

## Document map (TL;DR)

| Chapter | What it covers |
|---|---|
| Start here | The concept in four questions: what, why, how to use, how it works |
| 1 | Purpose, target user, principles, core loop, terms |
| 2 | Domain model: entities, scope, relationships, lifecycle rules |
| 3 | Memory and knowledge model: raw sources, events, views, retrieval |
| 4 | Skills: contracts, lifecycle, MVP skill set, templates, quality bar |
| 5 | Core user scenarios and processes |
| 6 | System mechanisms: scheduler, reminders, approvals, audit, providers, security |
| 7 | Interfaces and UX vision |
| 8 | Non-functional requirements (MVP vs target) |
| 9 | Architecture and stack mapping |
| 10 | Future: team collaboration and on-prem deployment (container server + standard ProjAgent app client) |
| 11 | Market and competitive context |
| 12 | Open-source strategy and licensing |
| 13 | Risks and open questions |
| 14 | Roadmap and MVP scope |
| 15 | Sources |

---

## 1. Purpose and core concepts

**Working name:** **ProjAgent** (`project + agent`; also reads as "pro agent").

**Tagline:** *The open-source project management agent.*

**One-liner (revised 2026-12-25):** a calendar-first project cockpit and project
harness: it remembers the project as a graph, maintains an agent-first internal
plan and calendar, prepares you for meetings, and connects external systems via
skills and MCP.

### 1.1. What ProjAgent is

ProjAgent is an open-source, **calendar-first project cockpit and project harness
for project managers** — agent-native in the spirit of OpenCode for developers: a
model-agnostic runtime with "ironclad" skills, graph memory, permissions and
triggers, applied to project management.

It is built around a simple idea: a project manager should not have to remember
everything, assemble reports by hand, or chase their own promises. The cockpit
puts the calendar, projects, meetings and people first, with an embedded agent:

- gives the PM a **calendar-first cockpit** with an internal planning calendar
  and controlled publishing to Outlook/Google (agent proposes → user confirms);
- maintains an **agent-first internal planner** (MS Project/Gantt-like:
  activities, dependencies, milestones, resources) with Gantt↔Kanban views the
  PM mostly reads and rarely edits manually;
- captures meetings (online or in person) and turns them into structured memory;
- keeps a **living project memory** as a graph without forcing any document format;
- maintains the **Project Vector** — where the project is heading, what matters now,
  and what can wait;
- tracks **commitments** (promises made in meetings) and reminds about them;
- prepares **minutes, briefs, agendas, status reports and recap messages** in the
  user's templates;
- answers questions about the project with **source citations**, never inventing
  facts;
- asks for **human approval** before any external action;
- connects external systems (Outlook first, plus other information systems) via
  **API skills and MCP**.

### 1.2. What ProjAgent is not

- **Not an enterprise PPM or tracker replacement (revised 2026-12-25).** It has
  its own agent-first lightweight planner (activities, dependencies, milestones,
  resources, Gantt↔Kanban views), but does not aim to replicate full MS Project
  scheduling/EVM or replace corporate trackers; integrations are via API skills
  and MCP.
- **Not chat-only (revised 2026-12-25).** Chat/copilot is embedded across the
  calendar-first cockpit, not the sole control surface.
- **Not just a meeting note-taker.** Meetings are one input; the product is the
  project's memory and operating layer.
- **Not a methodology.** It does not force PMBOK, PRINCE2 or Agile rituals; it
  adapts to how the project actually runs.
- **Not a rigid format.** The harness stores information in whatever way is
  convenient for it; the user receives output in whatever format is convenient
  for them.
- **Not an autonomous agent.** It never sends messages, creates tasks or changes
  external systems without explicit human approval.
- **Not cloud-locked.** Local-first, self-hosted, bring-your-own-model; no
  mandatory account or telemetry.

### 1.3. Target user and adoption model

- **Primary user:** a project manager at a large company (not necessarily in IT):
  construction, manufacturing, finance, pharma, consulting, retail, and so on.
- **Geography:** worldwide. Public docs, UI and product are English-first; Russian
  and other languages are supported.
- **Adoption model:** **individual-first.** A single PM can start using ProjAgent
  without a company-wide rollout: personal memory, minutes, promises and reminders
  are immediately useful. Team collaboration and on-prem deployment are future
  features described in chapter 10.

### 1.4. Core loop and design principles

```
Capture → Structure → Remember → Plan → Prepare / Publish → Follow-up
```

1. **Cockpit-first, proactivity is the value (revised 2026-12-25).** The PM's
   home is the calendar-first cockpit; the agent works inside it and proactively
   prepares briefs, plans and reminders. The pain of "I forgot what I promised"
   is not solved by a chat you must remember to open; background scheduling,
   reminders and briefs are first-class.
2. **Unified project memory without imposed formats.** Raw sources → append-only
   events → derived views. The user never maintains structure; corrections happen
   through chat.
3. **Ironclad skills.** Every skill is a versioned package: contract, schemas,
   deterministic steps where possible, tests and evals.
4. **Project Vector is the signature feature.** A living one-page picture of the
   project, always injected into the chat context.
5. **Commitments are first-class objects** alongside decisions.
6. **Local-first and BYO model.** Local models or any API; self-hosted; no
   mandatory cloud.
7. **Trust and verifiability.** Every fact links to a source; gaps are marked
   `(to confirm)`; external actions require approval; read-only by default.
8. **Simplicity for non-technical users.** The primary interface is a local web
   or desktop app, never a terminal.
9. **Individual value before team value.**
10. **Openness and extensibility.** Open code, MCP server, skill SDK, community
    contributions.

### 1.5. Terms and conventions

| Term | Meaning |
|---|---|
| **Workspace** | A local ProjAgent data directory belonging to one user. Contains projects, raw sources, the SQLite database, artifacts, settings and logs. |
| **Project** | A scoped unit of work the user discusses with ProjAgent. All memory, chats and artifacts belong to a project (or to the workspace-level inbox). |
| **Raw source** | An original input kept verbatim: audio/video recording, transcript, notes, email, document, spreadsheet. |
| **Meeting** | A raw source representing a meeting: metadata, participants, optional audio, transcript, processing status. |
| **Event** | An atomic, append-only memory record extracted from sources or created by a human: decision, commitment, risk, issue, dependency, question, update, role, milestone, focus change, summary, note. |
| **View** | A derived representation built from events: Project Vector, commitments ledger, decision list, open questions, briefs. Views are reproducible and versioned. |
| **Project Vector** | A living one-page state of the project: goal, focus (Now / Next / Later / Not now), decisions, people, risks, changes since the last meeting, stale items. |
| **Commitment** | A promise captured from a source: who promised what, to whom, by when, with source and status. |
| **Artifact** | A rendered output: minutes, brief, status report, recap email, agenda. Stored as a file and versioned. |
| **Skill** | A versioned capability package: `SKILL.md`, input/output schemas, deterministic scripts, prompts, permissions and evals. |
| **Skill run** | One execution of a skill with recorded inputs, outputs, citations, errors, model info and duration. |
| **Trigger** | A rule that starts a skill run: after meeting ingestion, schedule (cron), pre-meeting (calendar, later), manual request, chat request, or an event. |
| **Job** | A scheduled or queued unit of work persisted in SQLite; survives restarts. |
| **Approval queue** | A queue of external actions (send message, create task) waiting for human confirmation. |
| **Audit log** | An append-only record of significant actions taken by humans and skills. |
| **Inbox** | Unprocessed sources and transcripts not yet assigned to a project. |
| **Private scope** | An isolated memory scope (for example, 1:1 notes) excluded from shared Project Vector, briefs and reports. |
| **Ironclad skill** | A skill that meets the quality bar: citations, schema validation, deterministic rendering, tests/evals, no invented facts, explicit failures. |
| **PM-Bench** | The open evaluation dataset and metrics suite for PM agents. |

All operations are designed as local HTTP API calls and can be performed through
the UI. Button names are illustrative; clicking a button means invoking an
operation on an object identifier.

---

## 2. Domain model

### 2.1. Workspace and project scoping

- A workspace belongs to a single user in the MVP (no accounts, no login).
- **Project is the primary isolation and context boundary.** Every chat session,
  source, event, view, artifact, skill run, job and reminder is bound to a project
  or to the workspace-level inbox.
- A chat session talks about one project at a time. Cross-project ("global") chat
  arrives later (see roadmap); the data model must not prevent it.
- Projects are archived via **soft delete** (`archived_at`): data, history and
  links remain, but archived projects drop out of default lists and triggers.

### 2.2. Entity overview

| Entity | Scope | Purpose |
|---|---|---|
| `workspace` | workspace | Local data root, settings, provider presets, backup info. |
| `project` | workspace | Main scope: name, description, status, timezone, created/archived timestamps. |
| `person` | workspace / project links | Anyone mentioned in sources: colleagues, stakeholders, customers, the user. |
| `person_alias` | person | Alternative names and speaker labels mapped to a person. |
| `meeting` | project | Meeting metadata, participants, status, links to raw files and transcript. |
| `source` | project or inbox | Any raw input (audio, transcript, notes, email, document) with metadata and content hash. |
| `transcript` / `segment` | meeting/source | Timestamped speaker segments; segments are citation targets. |
| `event` | project (or private scope) | Append-only atomic memory record with provenance and status. |
| `commitment` | project | Projection of commitment events with owner, due date, status and reminder state. |
| `decision` | project | Projection of decision events with statement, rationale, decider, supersession. |
| `risk_item` | project | Risk / issue / dependency / question records with optional owner and status. |
| `project_vector` / `vector_snapshot` | project | Current living view and immutable historical snapshots. |
| `artifact` | project | Rendered output (minutes, brief, report, email) with type, format, version and sources. |
| `template` | workspace or project | User-editable output template for a skill. |
| `skill` / `skill_run` | workspace | Installed skill packages and execution records. |
| `job` | workspace / project | Scheduled or queued work: briefing, reminders, overdue checks. |
| `notification` | workspace / project | An outgoing self-notification (Telegram, in-app) with delivery state. |
| `approval` | project | Proposed external action awaiting human decision. |
| `audit_entry` | workspace | Append-only audit record of actions. |
| `chat_session` / `chat_message` | project (or workspace) | Conversation history bound to a project. |
| `model_provider` | workspace | Provider configuration reference (OpenAI, DeepSeek, Ollama, custom). |
| `connector` | workspace / project | Optional integration configuration (calendar, email, trackers, MCP). |

### 2.3. Projects, people, meetings and sources

**Project.** Fields: `id`, `name`, `description` (optional), `status`
(`active` / `archived`), `timezone` (IANA, default from workspace), `created_at`,
`archived_at`, optional `color`/`icon`. Project settings include default template
set, reminder preferences and private-scope defaults.

**Person.** `id`, `full_name`, `aliases[]`, optional `email`, `organization`,
`notes`. People are created automatically from meeting participants and extracted
names, then merged/resolved by the user. Merging moves aliases and references,
never duplicates history.

**Meeting.** `id`, `project_id?` (null until assigned), `title`, `started_at`,
`ended_at?`, `participants[]` (person ids or unresolved speaker labels),
`language?`, `source_ids[]`, `status` (`uploaded` → `transcribing` →
`transcribed` → `analyzed` → `needs_review` / `ready` / `failed`), `consent`
(`confirmed_at`, `confirmed_by`). A meeting is created by upload, recording,
transcript paste or import.

**Source.** `id`, `project_id?`, `kind` (`audio`, `video`, `transcript`, `notes`,
`email`, `document`, `spreadsheet`, `import`), `origin` (manual upload, recording,
connector), `original_name`, `mime_type`, `size`, `sha256`, `storage_path`,
`created_at`, `sensitivity` (`normal` / `private`), `consent_confirmed_at?`.
`sha256` provides idempotency: re-uploading the same content returns the existing
source instead of creating a duplicate.

**Transcript and segments.** A transcript is stored as JSON (segments with
`speaker_label`, optional `person_id`, `start_ms`, `end_ms`, `text`,
confidence/language metadata) and rendered as readable text. Every segment is a
valid citation target. Diarization labels are mapped to people with user
assistance; unresolved labels remain visible as `Speaker 1`, etc.

### 2.4. Memory events, decisions, commitments, RAID items

**Event** is the single append-only source of truth for project memory. Fields:
`id` (UUIDv7), `project_id`, `scope` (`project` / `private`), `type`,
`occurred_at`, `recorded_at`, `source_refs[]` (source/meeting/segment ids, quote,
timestamps), `payload` (type-specific JSON), `confidence` (`high` / `medium` /
`low`), `status` (`proposed` / `confirmed` / `superseded`), `extracted_by`
(skill id, version, model id), `supersedes_id?`, `created_by` (`human` / `skill`),
`tags[]?`.

**Event types (MVP):**

| Type | Payload (essential fields) |
|---|---|
| `decision` | `title`, `statement`, `rationale?`, `decided_by[]`, `decided_at?` |
| `commitment` | `text`, `owner_person_id?`, `owed_to_person_id?`, `due_date?`, `due_date_text?` |
| `risk` | `text`, `owner_person_id?`, `severity?`, `likelihood?`, `mitigation?` |
| `issue` | `text`, `owner_person_id?`, `severity?`, `blocker?` |
| `dependency` | `text`, `depends_on?`, `owner_person_id?` |
| `question` | `text`, `owner_person_id?` |
| `update` | `text`, `area?` (what moved, slipped, completed) |
| `person_role` | `person_id?`, `name`, `role`, `responsibility` |
| `milestone` | `title`, `target_date?`, `status?` |
| `focus_change` | `item`, `bucket` (`now` / `next` / `later` / `not_now`) |
| `meeting_summary` | `summary`, `agenda[]`, `next_steps[]` |
| `note` | `text` (human corrections and context) |

**Decision** projection: `id`, `project_id`, `title`, `statement`, `rationale`,
`decided_by[]`, `decided_at`, `status` (`active` / `superseded`), `source_refs[]`,
`event_id`. Superseding a decision creates a new decision event referencing the old
one; the old decision stays in history with `status: superseded`.

**Commitment** projection: `id`, `project_id`, `text`, `owner_person_id?`,
`owner_label?` (if unresolved), `owed_to_person_id?`, `due_date?` (date-only or
date-time), `due_date_text?` (verbatim phrase, e.g. "by Friday"),
`due_date_resolved_how?` (explicit date vs relative-to-meeting resolution),
`status` (`proposed` / `open` / `done` / `overdue` / `cancelled` /
`rescheduled`), `source_refs[]`, `event_id`, `supersedes_id?`, `reminders[]`
(planning metadata), `completed_at?`, `confirmed_at?`. Rules:

- If the owner or due date was not stated or is ambiguous, the field stays empty
  and the UI shows `(to confirm)`; relative dates ("by Friday") resolve against
  the source meeting date and timezone and keep both the resolved date and the
  verbatim phrase.
- `overdue` is derived: `due_date < today` and status is `open` (user timezone).
- Status transitions are append-only events; the original promise is never erased.

**Risk items** (`risk`, `issue`, `dependency`, `question`): `id`, `project_id`,
`kind`, `text`, `owner_person_id?`, `status` (`open` / `mitigated` / `closed`),
`severity?`, `source_refs[]`, `event_id`. Shown in the Project Vector and on
request ("what risks are open?").

### 2.5. Project Vector and artifacts

**Project Vector** is a *derived view*, not an independent source of truth. It is
rebuilt from events and always cites them. Current snapshot plus immutable
snapshots after every substantive update (`vector_snapshot`: `id`, `version`,
`created_at`, `trigger_event_ids[]`, `markdown`, `structured_json`). Rollback to a
previous snapshot creates a new snapshot; history is never deleted.

**Artifact**: `id`, `project_id`, `type` (`meeting_minutes`, `pre_meeting_brief`,
`morning_brief`, `status_report`, `recap_message`, `agenda`, ...), `template_id?`,
`format` (`md`, later `docx`, `pdf`, `email_text`), `title`, `content` (file path
or DB text), `status` (`draft` / `approved` / `final`), `source_refs[]`,
`skill_run_id`, `version`, `created_at`, `updated_at`. Regenerating creates a new
version; previous versions remain available.

**Template**: `id`, `scope` (workspace or project), `skill_id`, `name`, `body`
(Markdown with placeholders and sections), `format_targets[]`, `is_default`.
User-editable; built-in defaults ship with the app.

### 2.6. Skills, runs, jobs, triggers, notifications, approvals, audit

**Skill**: `id`, `name`, `version`, `description`, `entrypoint`,
`input_schema`, `output_schema`, `permissions[]` (`read_memory`, `write_events`,
`render_artifact`, `notify_self`, `request_external_action`), `triggers_allowed[]`,
`evals_path`, `status` (`builtin` / `installed` / `disabled`).

**Skill run**: `id`, `skill_id`, `skill_version`, `project_id`, `trigger`
(`manual`, `chat`, `after_meeting`, `schedule`, `pre_meeting`, `event`), `inputs`,
`outputs` (summary + artifact ids + event ids), `status` (`queued`, `running`,
`succeeded`, `needs_review`, `failed`), `error?`, `model_usage` (provider/model,
tokens), `started_at`, `finished_at`, `citations_count`.

**Job**: `id`, `type` (`morning_brief`, `weekly_status`, `commitment_check`,
`pre_meeting_brief`, `ingest`, `custom`), `project_id?`, `schedule` / `run_at`,
`timezone`, `status` (`scheduled`, `running`, `done`, `failed`, `skipped`),
`last_run_at`, `next_run_at`, `payload`, `retry_count`. Jobs live in SQLite and
survive restarts. Missed jobs run on next start and are marked `late`.

**Notification**: `id`, `channel` (`in_app`, `telegram`, later `email`,
`desktop`), `recipient` (self), `kind` (`reminder`, `brief`, `report`,
`system`), `payload` (title, body, buttons/links), `related_entity` (commitment,
artifact, ...), `status` (`pending`, `sent`, `failed`, `acknowledged`),
`sent_at`, `error?`. Self-notifications do not need approval; they are configured
by the user.

**Approval**: `id`, `project_id`, `action_type` (`send_message`, `create_task`,
`update_external_doc`, ...), `target`, `payload_preview`, `requested_by_skill_run`,
`status` (`pending`, `approved`, `rejected`, `executed`, `failed`), `decided_at`,
`executed_at`, `audit_entry_id`. Nothing external is executed while `pending`.

**Audit entry**: `id`, `timestamp`, `actor` (`human` / `skill` / `system`),
`actor_ref`, `action`, `entity_refs[]`, `summary`, `metadata` (no secrets or
transcript bodies). Append-only; never editable via UI.

### 2.7. Model providers, connectors, chat

**Model provider**: `id`, `preset` (`openai`, `deepseek`, `ollama`, `custom`),
`base_url`, `model`, `roles[]` (`chat`, `extraction`, `embedding`), `api_key_ref`
(OS keychain reference, never the key itself), `status`. All presets use the
OpenAI-compatible protocol; model routing is configurable per role.

**Connector** (later): `id`, `type` (`calendar`, `email`, `transcript_import`,
`tracker`, `mcp`), `config`, `status`, `last_sync_at`. Credentials live in the OS
keychain. Connectors are optional; the product works without any.

**Chat session**: `id`, `project_id?` (null for future global/inbox chats),
`title`, `created_at`, `updated_at`, `pinned`. **Chat message**: `id`,
`session_id`, `role` (`user` / `assistant` / `system`), `content`, `citations[]`
(source/segment/event refs), `skill_run_ids[]`, `artifact_ids[]`, `created_at`.

---

## 3. Memory and knowledge model

### 3.1. Three layers

```
RAW SOURCES  →  EVENTS (append-only)  →  VIEWS (derived)
audio, docs,     decisions, commitments,   Project Vector, commitments ledger,
transcripts      risks, updates, ...       decisions, briefs, reports
```

- **Raw sources** are stored verbatim and never modified. They are the ultimate
  evidence behind every citation.
- **Events** normalize what was said/decided/promised into atomic records with
  provenance. Only append operations and status transitions are allowed.
- **Views** are generated from events: Project Vector, commitments ledger,
  decision list, open risks/questions, morning/pre-meeting briefs, status
  reports. Views can be regenerated at any time; snapshots preserve history.

### 3.2. Ingestion pipeline

1. **Receive source**: upload audio/video, browser recording, pasted transcript or
   notes, imported file. Compute `sha256`; if the same content already exists,
   return the existing source.
2. **Assign project**: auto-suggest from title/participants/content or leave in
   the inbox for manual assignment.
3. **Transcribe** (if audio/video): extract audio (FFmpeg), run the ASR worker
   (local faster-whisper/GigaAM or optional cloud), produce segments with
   timestamps and speaker labels; progress events are streamed to the UI; job is
   resumable.
4. **Segment and normalize**: build the transcript text and citation targets;
   detect language; keep speaker labels.
5. **Extract candidates**: run the relevant skill (e.g. `meeting-minutes`) with
   structured output schemas: decisions, commitments, risks, questions, updates,
   roles, milestones, focus changes, summary.
6. **Validate**: every extracted item must have at least one source reference and
   a quote; validate types and dates; resolve relative dates against the meeting
   date/timezone; missing owner/date stays empty and is flagged `(to confirm)`;
   confidence is assigned.
7. **Deduplicate and merge**: compare with existing events from the same meeting
   or overlapping sources; avoid duplicate commitments/decisions on re-runs.
8. **Write events** (`proposed` by default; user can confirm them in bulk or via
   chat), update projections, rebuild the Project Vector snapshot and store a new
   snapshot version.
9. **Mark meeting** `needs_review` (if there are gaps or low-confidence items) or
   `ready`, surface the result card in UI/Telegram, and notify the user if the
   job was initiated by a trigger.

### 3.3. Provenance, confidence, confirmation

- Every fact shown to the user is traceable: `event → source_refs → source /
  transcript segment / quote / timestamps`. The UI shows citation chips that open
  the source fragment.
- **Facts vs inferences:** events created directly from a quote are marked as
  sourced; inferred or summarized statements are labeled accordingly and never
  presented as direct quotes.
- **Confidence** (`high` / `medium` / `low`) is stored per event and visible in
  review views. Low-confidence items and missing fields are marked `(to confirm)`.
- **Status**: extracted events start as `proposed`. Confirming can happen
  explicitly (review screen, chat command) or implicitly when the user acts on
  them; `confirmed` events are the default input to briefs and reports. The
  concept of "proposed vs confirmed" is deliberately simple to avoid friction.
- **No invention rule:** if the source does not state an owner, date, reason, or
  decision, the field stays empty; the model must not fill gaps with guesses.

### 3.4. Corrections and superseding

- Users correct memory through chat ("that's not a commitment anymore", "the due
  date moved to Friday", "I'm the owner", "merge these two people", "move this
  project") or through UI actions.
- A correction creates a new event (`note` or a new version of the affected
  event) with `supersedes_id` pointing to the old record and the user's message
  as source. Old records remain in history with `status: superseded`; views use
  the latest valid state.
- Regenerating a skill on the same source creates a new run and new events; old
  events from the same run are linked and marked superseded when appropriate to
  avoid duplicates.

### 3.5. Retrieval and context assembly for chat

Chat context is assembled deterministically:

1. System instructions (grounding, citation format, honesty, safety rules).
2. Current Project Vector snapshot (compact form) + recent changes since the last
   meeting.
3. Relevant memory: hybrid retrieval over events, transcripts, sources and
   artifacts — FTS5 keyword search first (MVP), vector embeddings optional/later;
   filtered by project and scope; top-K with provenance.
4. Recent chat messages in the current session (windowed; summarization later).
5. The user's message.

Rules: answers cite sources; when evidence is insufficient, the assistant says so
and may ask a clarifying question or offer to inspect the inbox; the assistant
never fabricates facts; actions requested in chat are executed via skill runs with
the same approval rules as elsewhere.

### 3.6. Privacy scopes and isolation

- **Project scope** is the default: shared within the project's views and
  artifacts.
- **Private scope** (for example, 1:1 notes): stored with `scope: private`,
  excluded from the Project Vector, briefs, reports and retrieval in shared
  sessions; accessible only from the private session/source where it was created.
  Promoting a redacted summary into project memory is a later feature and must be
  explicit.
- **Inbox scope**: sources not yet linked to a project.
- No cross-project retrieval in MVP; the data model allows adding explicit global
  queries later.

### 3.7. Storage layout and key records

The workspace is a user-visible directory; the SQLite database is the operational
store, while raw files and rendered views/artifacts stay as plain files.

```
workspace/
  projagent.db                 # SQLite (WAL): entities, events, sessions, jobs, FTS5 index
  projects/
    <project_id>/
      project.json             # human-readable project metadata
      raw/
        meetings/<meeting_id>/ original audio/video
        transcripts/<meeting_id>.json
        sources/<source_id>.<ext>
      views/
        project-vector.md      # current view (mirrored from DB)
        snapshots/<version>.md
      artifacts/
        meeting-minutes/2026-12-17-weekly-sync-v1.md
        briefs/...
        reports/...
  backups/                     # local automatic and manual backups
  logs/                        # structured local logs (no transcript bodies by default)
```

**Example event (JSON):**

```json
{
  "id": "0190f3c4-8a2b-7c1d-9e4f-1a2b3c4d5e6f",
  "project_id": "prj_alpha",
  "scope": "project",
  "type": "commitment",
  "occurred_at": "2026-12-17T10:15:00Z",
  "recorded_at": "2026-12-17T10:42:10Z",
  "source_refs": [
    {
      "source_id": "src_123",
      "meeting_id": "mtg_456",
      "segment_id": "seg_789",
      "start_ms": 762000,
      "end_ms": 774500,
      "quote": "I'll send the updated budget by Friday."
    }
  ],
  "payload": {
    "text": "Send the updated budget",
    "owner_person_id": "per_anna",
    "owed_to_person_id": "per_ivan",
    "due_date": "2026-12-19",
    "due_date_text": "by Friday"
  },
  "confidence": "high",
  "status": "proposed",
  "extracted_by": { "skill": "meeting-minutes", "version": "0.1.0", "model": "provider/model" },
  "supersedes_id": null,
  "created_by": "skill"
}
```

**Project Vector sections (Markdown skeleton):**

```markdown
# Project Vector — <Project name> (v<N>, <date>)

## Goal and success criteria
## Current phase and milestones
## Focus
### Now
### Next
### Later
### Not now
## Decisions (active)
## Commitments and open actions
## People and responsibilities
## Risks, issues, dependencies, open questions
## What changed since the last meeting
## Needs confirmation (stale or unconfirmed items)
```

Every line item in the view carries an event/source reference. The structured JSON
mirror of the same snapshot is used by chat context, briefs and reports.

### 3.8. Backup, export, retention

- **Backup:** automatic local backup of the database and metadata (default daily,
  keep last 7) plus manual export of a project/workspace as a zip archive
  (database + raw files + views + artifacts). Restore/import is supported.
- **Retention:** user controls whether raw audio is kept after transcription
  (default: keep; configurable per workspace/project). Transcripts and artifacts
  remain unless deleted.
- **Deletion:** deleting a source/meeting removes derived events only after
  explicit confirmation and records the deletion in the audit log; project
  archive is soft delete; hard delete/export is a user-triggered operation.

---

## 4. Skills

### 4.1. Skill package contract

```
skills/<skill-name>/
  SKILL.md          # purpose, when to use, step-by-step instructions, limitations
  schema.ts / schema.json   # input and output schemas (zod / JSON Schema)
  scripts/          # deterministic tools (parsing, rendering, scheduling)
  prompts/          # LLM prompt templates (if any)
  evals/            # fixtures, golden transcripts, expected outputs, metrics
  CHANGELOG.md
```

A skill declares: version, input schema, output schema, permissions
(`read_memory`, `write_events`, `render_artifact`, `notify_self`,
`request_external_action`), allowed triggers, required model roles, and eval
coverage. Skills are versioned; runs record the exact skill version and model.

### 4.2. Skill run lifecycle

1. **Request** from chat, UI button, schedule, trigger or another skill.
2. **Validate inputs** against the schema; fail fast with a clear message.
3. **Plan and execute**: combine deterministic scripts (parsing, date
   normalization, rendering, scheduling) with grounded LLM steps using structured
   output.
4. **Validate outputs**: schemas, citations, no invented fields, date/timezone
   checks.
5. **Persist**: write events, views, artifacts; create approval requests if the
   skill asks for an external action; write the skill run record and audit
   entries.
6. **Report**: return artifact cards, citations, gaps `(to confirm)`, and the run
   status (`succeeded`, `needs_review`, `failed`).

### 4.3. Ironclad guarantees

- Every extracted fact has at least one source citation (quote + timestamp/file).
- No invented owners, dates, reasons or decisions; missing data stays empty and
  is rendered as `(to confirm)`.
- Deterministic rendering, formatting, date resolution and scheduling are done in
  code, not by the LLM; schemas validate every LLM output.
- Idempotent ingestion and deduplication on re-runs.
- Resumable long-running jobs (transcription, analysis); explicit failure states.
- No external action without approval.
- Every skill has eval fixtures and regression checks; quality is measured with
  PM-Bench and per-skill metrics.
- "Ironclad" does not mean the LLM is infallible; it means errors are bounded,
  visible, grounded, and reversible.

### 4.4. MVP skills

| Skill | Purpose | Inputs | Outputs |
|---|---|---|---|
| `capture` | Ingest and transcribe a meeting/source | audio/video/transcript/notes, project id | source, meeting, transcript segments, status |
| `meeting-minutes` | Turn a transcript into minutes and extract memory | meeting/transcript, template | minutes artifact, summary, decisions, commitments, risks, questions, roles, updates |
| `commitments` | Maintain the commitments ledger and reminders | extracted commitments / chat corrections | commitment records, reminder jobs, follow-up drafts |
| `project-vector` | Build and update the living Project Vector | events, snapshots, user corrections | new vector snapshot, change summary, stale flags |
| `project-chat` | Answer questions about a project with citations | user question, Project Vector, retrieved memory | grounded answer with citations, optional proposed actions |
| `morning-brief` | Daily digest | open commitments, calendar (later), changes | brief artifact, in-app/Telegram notification |
| `pre-meeting-brief` | One-pager before a meeting | project/person/meeting context | one-pager artifact with agenda, context, mutual promises, open questions |
| `status-report` | Status update for team or leadership | events, period, template, audience | report artifact with evidence, RAG status, risks, next steps |

**Skill notes:**

- **`meeting-minutes`** runs automatically after transcription (trigger
  `after_meeting`) or on demand. It produces an editable minutes artifact and
  updates memory; the user sees gaps and low-confidence items before treating
  them as final.
- **`commitments`** resolves relative dates against the meeting date/timezone,
  keeps the original phrase, and schedules reminders (default: 1 day before, on
  the due date, and when overdue). Reminders are sent only if the user enabled a
  channel; the default is in-app + Telegram if configured.
- **`project-vector`** runs after ingestion or on demand; it updates only what
  changed, keeps `Now / Next / Later / Not now` explicit, flags stale items
  (e.g., overdue commitments or unconfirmed high-impact decisions), and stores a
  new snapshot.
- **`morning-brief`** default schedule: 08:30 local time (configurable). Content:
  promises due today/overdue, decisions waiting for the user, today's meetings
  with prep links (the calendar is a core surface in the v0.4 direction), what
  changed since yesterday.
- **`pre-meeting-brief`** is available manually in MVP ("prepare me for a meeting
  with X / about Y"); automatic trigger from the calendar connector is later.
- **`status-report`** has built-in team and leadership templates; RAG status must
  be justified by evidence (moved/slipped/at risk), not just a color.

**Later skills (not MVP):** meeting agenda from open items, project charter,
RACI matrix, stakeholder map, RAID report, change request with impact analysis,
retrospective, lessons learned, one-on-ones, task sync to a tracker, docx/pdf
export, translation.

### 4.5. Templates and output rendering

- Default templates ship with the app; users can override them per project or
  workspace.
- Templates are Markdown with named placeholders (`{{project.name}}`,
  `{{meeting.title}}`, repeating sections for decisions/commitments); rendering
  is deterministic and validates required sections.
- Primary output format in MVP: Markdown (`.md`) and copy-ready message text.
  `docx`, email and PDF export arrive later without changing the skill contract.
- Every rendered item keeps a link to its source event/source refs; the UI shows
  citations as chips, and exported files include a source appendix or footnotes.

---

## 5. Core scenarios and processes

### 5.1. First run and setup

1. User installs/starts ProjAgent (Docker/dev now; portable Tauri app later).
2. Chooses a workspace directory (data stays local).
3. Configures an LLM provider: OpenAI, DeepSeek, Ollama, or a custom
   OpenAI-compatible endpoint. Keys go to the OS keychain/environment, never to
   the repository.
4. Optional: connects the Telegram bot (token from BotFather; linking via a
   one-time code/deep link).
5. Creates the first project or imports a demo project.
6. Sees the main shell: projects, a chat, a "Meeting" capture button, and the
   inbox.

### 5.2. Meeting ingestion and minutes

1. User records audio in the app (microphone/system audio later), uploads an
   audio/video file, pastes a transcript, or imports notes. Recording consent is
   confirmed in the UI and stored.
2. Project is selected or suggested; unassigned sources go to the inbox.
3. Transcription runs with progress; the meeting page shows the status and the
   transcript as it becomes ready.
4. `meeting-minutes` runs automatically (or on request): minutes artifact with
   topics, decisions, commitments, open questions/risks, next steps, and source
   citations; events are written as `proposed`.
5. `project-vector` updates the living view; the user receives a result card and
   a notification if desired.
6. User reviews gaps and low-confidence items, confirms or corrects them in chat
   ("due date moved to Friday"), and shares/exports the minutes.

### 5.3. Commitments and reminders

1. Commitments are captured from minutes or any source; owner and due date are
   extracted when stated.
2. Gaps are marked `(to confirm)`; the user can confirm/correct in chat or UI.
3. The scheduler creates reminder jobs: one day before, on the due date morning,
   and when overdue (configurable per workspace/project).
4. At the due time, ProjAgent sends a self-notification (in-app, Telegram)
   listing the promise and its source.
5. The user marks it done or reschedules in chat/UI ("done", "moved to Friday");
   the commitment and Project Vector update. Overdue items stay visible in the
   morning brief until resolved.
6. Before a meeting with the same person, the pre-meeting brief shows promises in
   both directions.

### 5.4. Chat with a project

1. The user selects a project in the chat (or uses `@project`); the session is
   bound to that project.
2. The user asks a question ("Who owns the integration?", "What did we decide
   about the vendor?", "What matters now and what can wait?").
3. ProjAgent assembles context (Project Vector + retrieved memory + recent chat)
   and answers with citation chips.
4. If the answer is not in the sources, it says so and offers next steps (e.g.,
   check the inbox, ingest a missing document, confirm with a person).
5. The user can ask to create artifacts, add/update commitments, or edit the
   Project Vector; such actions run as skill runs and are recorded.
6. Chat history is persisted per project; no cross-project access in MVP.

### 5.5. Morning brief and pre-meeting brief

- The scheduler runs `morning-brief` at the configured local time (default
  08:30) and stores a brief artifact plus an optional notification.
- The brief stays short: what needs the user today (decisions, unblocking),
  promises due/overdue, meetings and prep links, changes since yesterday. It
  links to details rather than dumping the whole memory.
- `pre-meeting-brief` can be requested for a person, project or meeting. It
  includes the goal, where the project stands, what changed since the last
  interaction with these people, mutual promises, open questions, decisions
  needed, and what can wait.

### 5.6. Status report

1. User requests a status report (or a schedule runs `status-report`).
2. Chooses period, audience (team / leadership) and template.
3. The skill assembles evidence from confirmed events in the period: what moved,
   what slipped, risks/blockers, decisions needed, next steps; assigns a RAG
   status with explicit justification.
4. The report is saved as an artifact; the user edits via chat or UI and exports
   Markdown (docx later).

### 5.7. Project Vector maintenance and corrections

- After each ingestion the vector is rebuilt by merging new events; unchanged
  sections stay stable; a "what changed" section lists updates.
- Users can change focus buckets ("move X to Not now"), correct facts or roles,
  and mark items resolved via chat; each correction produces an event and a new
  snapshot.
- Stale items (e.g., a commitment overdue by more than N days, or a high-impact
  decision marked unconfirmed) appear in "Needs confirmation" and in the morning
  brief.
- Snapshots can be inspected and restored; restoring creates a new snapshot.

### 5.8. Private notes and 1:1

- A source or chat session can be marked private. Private data is stored in an
  isolated scope, excluded from Project Vector, briefs, status reports and
  project chat retrieval.
- The user can keep private 1:1 notes without leaking them into team artifacts.
- Recording consent applies to all recordings; private scopes do not bypass
  consent.

### 5.9. Archive, export, delete

- Project archive = soft delete (hidden from default lists, history preserved).
- Project/workspace export = zip archive with database, raw files, views and
  artifacts for portability and backup.
- Deleting a source/meeting or hard-deleting a project requires explicit
  confirmation and audit logging.

### 5.10. Approval flow for external actions

- When a skill proposes an action outside the user's own memory/notifications
  (send an email/message to other people, create/update a task in a tracker,
  edit a shared document), it creates an `approval` record with a preview and
  target.
- The user sees the pending action in the approval queue, can edit or reject it.
- Only after approval is the action executed; the result and the decision are
  recorded in the audit log.
- Scheduled self-notifications (reminders, briefs) are not external actions and
  do not require per-message approval; the user opts in by configuring the
  channel.

---

## 6. System mechanisms

### 6.1. Scheduler, jobs and triggers

- Jobs live in SQLite (`jobs` table) and survive restarts.
- Trigger types: `after_meeting` (on ingestion completion), `schedule` (cron-like
  local time with timezone), `pre_meeting` (calendar connector, later), `manual`
  (UI/chat/CLI), `event` (e.g., commitment marked done — later).
- On startup, missed jobs are executed once in catch-up mode and marked `late`;
  duplicate runs are prevented by idempotency keys.
- Quiet hours and reminder batching can be configured per workspace; defaults
  keep reminders within reasonable daytime hours.
- In MVP, the daemon must be running for reminders to be delivered: the Tauri app
  autostarts and lives in the tray; missed reminders are delivered on next launch
  marked "overdue". An optional always-on mode (remote server) is a later item.

### 6.2. Reminder delivery and Telegram bot

- Default first external channel: **Telegram** (grammY, long polling; no public
  webhook required).
- Setup: user creates a bot via BotFather, pastes the token in Settings (stored
  in the OS keychain), links their chat via a one-time code.
- MVP messages: reminders, morning briefs, "report ready" notifications with
  links/commands; optional inline buttons for "Done" / "Postpone" are a target
  improvement if not in the first slice.
- Fallback channels: in-app notification feed; later desktop notifications and
  email.
- Delivery failures are retried with backoff and recorded; the user sees failed
  notifications in the UI.

### 6.3. Approvals and audit

- Approvals are required for external actions (see 5.10). Read-only external
  reads (optional connectors) do not require approval but are logged.
- Every significant action — ingestion, skill run, event status change,
  correction, approval decision, execution, settings change (without secrets) —
  is written to the append-only audit log.
- Audit entries contain machine-readable action keys and entity refs, not secret
  values or full transcript bodies. A local audit view is available in Settings.

### 6.4. Model providers and routing

- All supported presets speak the OpenAI-compatible protocol: **OpenAI**,
  **DeepSeek**, **Ollama** (local), and custom base URLs.
- Roles: `chat` (conversation, Q&A), `extraction` (structured extraction skills),
  `embedding` (optional vector search, local via Ollama or provider API).
- Defaults are user-selectable in Settings; a single provider/model can serve all
  roles. The app never silently switches to a cloud provider when a local one is
  selected.
- Calls use structured outputs (JSON schemas/zod), timeouts, retries with
  backoff, and clear user-facing errors. Token usage and costs are recorded per
  skill run locally (no telemetry).
- Cloud providers require an explicit choice; the UI warns when data will leave
  the machine.

### 6.5. Chat engine

- Sessions are project-scoped; messages persist with citations and references to
  skill runs/artifacts.
- Streaming responses (SSE) with visible progress for tool/skill steps.
- The assistant can call skills as tools; results become artifacts/events;
  actions requiring external effects go through the approval queue.
- The assistant does not have unrestricted access to the file system or shell;
  its capabilities are the declared skills and local APIs.
- Session titles are generated automatically; pinning/renaming is supported.

### 6.6. Connectors and MCP (target)

- Optional connectors, in order: calendar (meeting prep triggers and reminders),
  transcript import (Teams/Zoom/Meet), email, trackers (Jira/Kaiten/Yandex
  Tracker/Bitrix24/Plane/OpenProject), Slack/Teams notifications, MCP clients.
- MCP server exposes project memory and tools to other agents (read-only by
  default; write requires explicit configuration).
- Connectors are configuration records + code adapters; credentials live in the
  OS keychain; all calls are async jobs; failures never block core flows.

### 6.7. Error handling, retries, observability

- All background work goes through jobs with explicit states, retries with
  backoff, and user-visible errors.
- Structured local logs (`pino` or equivalent), request IDs, `/health` endpoint,
  skill run traces. No telemetry; diagnostics export is redacted and manual.
- Partial failures degrade gracefully: e.g., minutes can be produced from a
  partial transcript with a clear warning; failed ASR can be retried without
  duplicating events.

### 6.8. Security and privacy mechanisms

- Local-first: server binds to `127.0.0.1` by default; no accounts in MVP.
- API keys and bot tokens in the OS keychain (macOS Keychain, Windows Credential
  Manager) or environment variables in Docker; never stored in SQLite, logs, or
  the repository.
- No telemetry; network calls only to the chosen LLM provider, Telegram (if
  enabled), and explicitly connected services.
- Private scopes excluded from shared views/retrieval; recording consent stored
  per meeting/source; sensitive content not written to logs by default.
- UI sanitizes rendered Markdown/HTML; exported files are plain text/docx; skill
  scripts are trusted built-ins in MVP (third-party skill sandboxing is a target
  requirement).

### 6.9. Localization and timezones

- All user-facing strings live in i18n resources; English is the default and
  Russian is the first additional language.
- Timestamps are stored in UTC; display uses the workspace/project timezone.
- Date-only commitments are interpreted in the project timezone; relative dates
  are resolved against the source event date and keep the original phrase.

---

## 7. Interfaces and UX

### 7.1. UX vision

UI is the face of ProjAgent. For a project manager, the product starts with how
it feels: opening the app should feel calm, obvious, and fast, not like enterprise
software from 2010. The interface should be designed from the user's daily
journeys — "what does a PM do on Monday morning?", "what do they need before a
meeting?", "how do they capture a meeting in one click?" — and minimize clicks
and navigation depth. Every action gives immediate feedback; long-running work
(transcription, report generation) shows meaningful progress without blocking
the user. Individuality stays subtle; recognizability and intuitive patterns come
first. Visual language: clean, modern, light and dark themes, generous spacing,
one accent color, no visual noise. **Revised 2026-12-25:** the calendar-first
cockpit is the center (calendar home, projects Gantt↔Kanban, meetings, people/
resources); the copilot/chat is embedded across views, and artifacts/Project
Vector are first-class destinations. See `docs/CONCEPT_V0.4_DRAFT.md` §7.

### 7.2. Main shell and information architecture

> **Revised 2026-12-25:** the v0.2 chat-centric shell is superseded by the
> calendar-first cockpit IA in `docs/CONCEPT_V0.4_DRAFT.md` §7.

- **Sidebar:** projects list (with unread/review indicators), calendar,
  meetings archive, people/resources, signals inbox, approvals; global actions
  (new project, capture meeting).
- **Primary workspace:** calendar home with internal planning items, external
  events and sync states; project workspace with Gantt↔Kanban toggle and
  resources; embedded copilot panel available from any view.
- **Top bar:** project switcher (`@project`), quick "Meeting" capture button,
  search across project memory, notifications/reminders badge, settings.
- **Projects and planner (revised 2026-12-25):** projects have Gantt↔Kanban
  views on the same agent-maintained activities (dependencies, milestones,
  resources), plus a people/resources view and meeting archive with transcripts.

### 7.3. Key screens

1. **Onboarding:** workspace folder, model provider preset (OpenAI/DeepSeek/
   Ollama) with connection test, optional Telegram setup, first project.
2. **Home / chat:** project selector, streaming chat, citation chips, suggested
   prompts ("What matters now?", "Prepare me for the next meeting", "Draft a
   status report"), artifact cards inline.
3. **Meeting capture:** drag-and-drop audio/video, record from microphone, paste
   transcript/notes; project selection or Inbox; recording consent confirmation;
   progress state and processing pipeline view.
4. **Meeting page:** metadata, participants, audio player + transcript with
   timestamps, linked minutes artifact, extracted decisions/commitments/risks
   with `(to confirm)` flags and citation links.
5. **Project Vector:** living one-page view with Now / Next / Later / Not now,
   decisions, commitments, people, risks, open questions, changes since last
   meeting, needs confirmation; item click opens source; edit/correct via chat or
   inline actions; snapshot history.
6. **Commitments:** ledger filterable by owner/status/due date; overdue
   highlighted; mark done/reschedule; reminder settings.
7. **Briefs & reports:** generated artifacts list, templates, regenerate, export
   Markdown; later docx/email.
8. **Inbox:** unassigned sources with suggested project matching; quick actions
   to assign, transcribe, discard.
9. **Approvals & audit:** pending external actions with preview, approve/reject;
   audit log view with filters.
10. **Settings:** providers and models per role, Telegram, reminder schedules and
    quiet hours, private scope defaults, consent/policy text, workspace path,
    backups/export, language (EN/RU), about/version.

### 7.4. Interaction principles

- **Streaming and progress:** chat streams tokens; skill runs show step status
  (queued → transcribing → extracting → updating vector → done) and never block
  navigation.
- **Grounding is visible:** citation chips `[1]`, `[2]` open the exact quote and
  timestamp/file; `(to confirm)` chips open a one-click confirmation/correction.
- **Draft-first:** generated minutes/reports are editable drafts; user edits via
  chat or inline editing; "Finalize" stores an immutable version.
- **One primary action per screen** (e.g., "Capture meeting", "Review minutes",
  "Approve action"); keyboard shortcuts for power users (capture, search, send).
- **Empty states teach:** each empty screen explains the next step in one line
  with a concrete action.
- **Errors are actionable:** explain what failed, what data is safe, and the next
  action (retry, switch provider, check transcription).
- **Accessibility:** keyboard navigation, focus states, sufficient contrast,
  reduced-motion support, semantic labels on controls.

### 7.5. Desktop (Tauri) behavior

- The same local web UI wrapped in Tauri 2; core daemon and ASR sidecar run
  locally.
- Tray icon, autostart on login (optional), native notifications, per-user
  installer / portable zip on Windows (no admin rights), `.dmg`/`.app` on Apple
  Silicon macOS.
- System audio capture and microphone recording are desktop features; the browser
  MVP supports uploads and microphone recording via standard browser APIs.
- Missed reminders are delivered on next launch with an "overdue" label.

### 7.6. Language and formatting

- English-first UI; Russian as the first additional UI language; i18n keys for
  every user-facing string.
- Dates/times/durations localized; `(to confirm)` markers localized; all source
  quotes remain in their original language.

---

## 8. Non-functional requirements

Legend: **MVP** — required for the first release; **Target** — planned evolution.

### 8.1. Performance

| Area | MVP | Target |
|---|---|---|
| Local API/UI operations (list, open project, search) | p95 ≤ 300 ms on a reference laptop | same at larger data volumes |
| Memory search (FTS5, 50k events) | p95 ≤ 500 ms | hybrid vector retrieval with similar latency |
| Server startup | ≤ 2 s | ≤ 1 s |
| Chat response | streams; time-to-first-token limited by provider | parallel context assembly, cached embeddings |
| Transcription | background job; target ≤ 10 min per 1 hour of audio on reference hardware (RTX 4060 8GB measured ~3–8 min); UI remains responsive | faster engines, parallel workers, optional GPU tuning |
| Brief/report generation | background job; user sees progress; typical under 60 s with cloud model | streaming artifact generation |

### 8.2. Capacity and scalability

- **MVP:** one user, one workspace, local SQLite; support at least 20 active
  projects, 500 meetings, 50,000 events, 200,000 transcript segments, audio files
  up to 4 GB per upload; single ASR worker; one server process.
- **Target:** multiple projects/workspace sizes up to hundreds of meetings;
  optional team/self-hosted mode with shared server, concurrent jobs, job queue,
  and multi-user access control; horizontal scaling considerations (external
  storage, stateless API) are not implemented in MVP.

### 8.3. Reliability, backup, data integrity

- **MVP:** SQLite WAL; crash-safe writes; resumable ingestion/transcription;
  idempotent source ingestion by hash; jobs survive restart; missed jobs catch
  up; automatic local backup (daily, keep 7) + manual export/import; RPO ≤ 24 h,
  RTO ≤ 15 min for local restore; data never silently deleted.
- **Target:** continuous backups, versioned workspace snapshots, integrity checks
  and restore tests, optional cloud/remote backup with encryption.

### 8.4. Security and privacy

- **MVP:** localhost-only server; API keys/tokens in OS keychain or env; no
  telemetry; private scopes; recording consent; audit log; approval queue;
  Markdown/HTML sanitization; logs exclude secrets and transcript bodies by
  default; dependency scanning in CI; least-privilege skill permissions.
- **Target:** encryption at rest (workspace), keychain integrations on Linux,
  skill sandboxing for third-party skills, signed releases, security policy and
  coordinated disclosure, penetration test before team/server mode.

### 8.5. Legal and compliance

- **MVP:** recording consent confirmation and notice; data minimization;
  local-first storage; per-project export and deletion; documentation of what is
  sent to cloud providers; user remains in control of their data; no claims of
  formal certification.
- **Target:** GDPR/152-FZ readiness for team mode (DPA, data subject requests,
  audit export, data residency options), configurable retention policies.

### 8.6. Observability

- **MVP:** structured local logs, request IDs, `/health`, skill run history with
  errors and token usage, job status view; redacted diagnostics export manually.
- **Target:** local metrics dashboard, tracing for skill runs, alerting on failed
  jobs/reminders.

### 8.7. Accessibility and internationalization

- **MVP:** English and Russian UI; keyboard navigable key flows; visible focus;
  color contrast; reduced-motion support; screen-reader labels for primary
  controls.
- **Target:** full WCAG 2.1 AA audit, additional languages, localized templates.

### 8.8. Portability and offline

- **MVP:** runs on macOS (Apple Silicon only) and Windows 11 without admin rights
  (target portable app), Linux via Docker; core memory, Project Vector, artifacts
  and search work offline; LLM/Telegram/cloud ASR require network unless local
  Ollama/local ASR are used.
- **Target:** full offline mode with local models (Ollama + local ASR), Tauri
  installers, migration between machines via export/import.

---

## 9. Architecture and stack mapping

The authoritative technical decisions live in [`docs/STACK.md`](./docs/STACK.md)
(ADR-0001). This chapter maps the concept to that architecture.

### 9.1. High-level architecture

```
UI (React web app / later Tauri desktop) ──HTTP + SSE──▶ apps/server (Bun + Hono)
                                                             │
                ┌────────────────────────────────────────────┼─────────────────────┐
                ▼                                            ▼                     ▼
        SQLite + files                               skills runner         scheduler → Telegram
  (events, views, index, audits)                    (LLM + scripts)        (jobs, reminders)
                                                             │
                                                             ▼
                                              workers/asr (Python HTTP service)
                                              faster-whisper / GigaAM + diarization
```

- **Core:** TypeScript on Bun, Hono HTTP API, zod schemas, Drizzle ORM over
  `bun:sqlite`, SSE streaming.
- **UI:** React + Vite + TypeScript + Tailwind + shadcn/ui; served locally by the
  daemon; later wrapped in Tauri 2.
- **ASR worker:** Python 3.12 + uv + FastAPI; faster-whisper/GigaAM + diarization
  + FFmpeg; stable HTTP contract so the engine can be swapped for a portable
  sidecar later.
- **LLM:** Vercel AI SDK with OpenAI-compatible presets for OpenAI, DeepSeek,
  Ollama (and custom base URLs).
- **Storage:** SQLite (WAL, FTS5, later sqlite-vec) + files in a user workspace;
  artifact/vector snapshots stored with version history.
- **Integrations:** Telegram bot (grammY, long polling) in MVP; MCP server and
  optional connectors later.
- **Dev/self-host:** `docker compose` (server + ASR) and local `bun dev`; CI on
  GitHub Actions for Linux/macOS/Windows.

### 9.2. Repository layout

```
apps/server/      # daemon: API, chat, skills, scheduler, Telegram, MCP (later)
apps/web/         # React UI
apps/desktop/     # Tauri 2 wrapper (planned)
workers/asr/      # Python ASR worker
packages/shared/  # zod schemas, shared types, contracts (to be created)
skills/           # built-in skill packages
evals/            # PM-Bench, fixtures, metrics
docs/             # CONCEPT, STACK, BACKLOG, specifications
```

### 9.3. Deployment modes

- **Development / self-host:** `docker compose up` or `bun dev`; data in a local
  volume/folder.
- **MVP user-facing:** local web app opened from the daemon (browser).
- **Target user-facing:** portable Tauri app for macOS (Apple Silicon) and
  Windows 11 (per-user install or portable zip, no admin rights), with embedded
  core and portable ASR sidecar.
- **Optional remote/self-host for teams:** later; local-first remains the
  default. The target model is an on-prem container server accessed through the
  standard ProjAgent app — see chapter 10.

### 9.4. Extensibility

- Skill packages (versioned, schema-driven, eval-backed) are the primary
  extension point.
- MCP server exposes project memory and tools to external agents; MCP client
  consumes external tools/connectors.
- Connector adapters for calendar, email, transcript import, trackers.
- PM-Bench and eval runner are open and reusable by the community.

---

## 10. Future: team collaboration and on-prem deployment

> This chapter describes the target evolution beyond the single-user MVP. It is
> **not part of the MVP scope** (chapter 14), but the MVP data model and
> mechanisms are designed so that the transition is additive rather than a
> rewrite.

### 10.1. Vision

Single-user local-first remains the default mode: one PM, one local workspace,
data on their machine. In the future ProjAgent can also run as a **shared team
and PMO product inside a company's own infrastructure**: the server runs on-prem
in a container, and people access it through the **standard ProjAgent app**
(desktop client) or a browser. The same app, skills and UX serve both modes —
the connection setting chooses between "Local workspace" and a team server URL.

### 10.2. Deployment model

- **Server in a container:** Docker image(s) / `docker compose` (API server, ASR
  worker, database, optional reverse proxy with TLS); persistent volumes for
  database, raw files and backups; an optional Kubernetes/Helm chart later.
- **On-prem / self-hosted / air-gapped:** runs in the company network or private
  cloud; no mandatory vendor cloud; local LLM gateway (Ollama/vLLM or a corporate
  OpenAI-compatible endpoint) and local ASR can be used; outbound internet is not
  required when local models are used.
- **Standard ProjAgent app as the client:** the same desktop app (Tauri) gets a
  **"Connect to server"** mode in addition to "Local workspace": enter the server
  URL, sign in via SSO/OIDC or an API token, and work with team projects through
  the same interface. The server also serves the web UI for browser access.
- **Migration path:** export a local workspace and import it into a team server;
  projects can be personal or team-owned; users may keep local workspaces and
  connect to one or more servers.
- **Operations:** admin-managed upgrades, backups and health checks; no telemetry
  to the project maintainers; audit export.

### 10.3. Team features

#### Organization, users and access

- Organization/workspace, user accounts, teams and groups.
- Authentication via SSO/OIDC (Microsoft Entra ID, Google Workspace, Keycloak)
  and optional local accounts; directory sync (SCIM/LDAP) later.
- Roles: Organization Admin, Project Manager (project owner), Contributor/Member,
  Viewer/Guest; project-level membership and role assignment; permissions on
  sources, events, views, artifacts, approvals and settings.
- Private scopes remain per-user; admin policies cover retention, recording
  consent, allowed model providers and integrations.
- Service accounts and API tokens for integrations and automation; every action
  has an audit actor.

#### Shared project memory

- Multiple members ingest meetings and sources into the same project; people are
  linked to user accounts; duplicates and aliases are resolved; the event log
  records the actor and timestamp.
- Shared Project Vector plus optional personal focus/notes per user; conflicts
  are resolved by append-only events and explicit corrections/supersede rules;
  "what changed" tracks who changed what.
- Shared commitments: the owner can be a user or an external person; each owner
  receives personal reminders (Telegram/email/Slack/Teams) and can mark a
  commitment done or reschedule; the PM sees the team ledger and overdue
  escalations.
- Shared artifacts: organization and project template libraries; minutes and
  reports move through `draft → review → approved/final`; comments, mentions,
  review/approval workflow, version history, publishing/export.
- Discussions: comments on decisions, commitments, risks, artifacts and sources;
  activity feed; per-user notification preferences.

#### Portfolio, PMO and integrations

- Global cross-project chat and portfolio briefs: overdue commitments, risks,
  status rollups, cross-project dependencies; read-only portfolio roles for
  PMO and leadership.
- Integrations: calendar (Outlook/Google), email, transcript import
  (Teams/Zoom/Meet), trackers (Jira/Kaiten/Yandex Tracker/Bitrix24/Plane/
  OpenProject), Slack/Teams notifications, MCP.
- Role-based approvals: external actions may require approval by a project
  manager or admin according to policy; the audit log records the approver.
- Agent behavior in team mode: skills run on behalf of a user or the system;
  retrieval respects the caller's permissions; private data never leaks into
  shared views or retrieval; a shared model gateway can be configured.

#### Administration, security and compliance

- Central audit log, retention policies, backup/restore, encryption at rest,
  secrets in a secret manager/vault, TLS/reverse proxy, SSO/SCIM, quotas and rate
  limits.
- Compliance readiness: GDPR/152-FZ, DPA, data residency on-prem, data subject
  export/delete, recording consent policies.
- Admin observability: health, job queue, metrics, audit export; no telemetry to
  the project maintainers.

### 10.4. Architecture implications (concept level)

- Concurrent multi-user access needs a server-grade database (for example,
  PostgreSQL) and a background job queue/worker; SQLite remains for local mode
  and possibly very small teams (to be decided).
- Shared raw storage (volume or object storage), per-project ACL checks in every
  API and retrieval path, a session/auth service, and a central audit ledger.
- The desktop app becomes a client that can talk either to a local daemon or to a
  remote server; local cache/offline sync in team mode can be considered later.
- Container packaging: server, ASR worker, database, reverse proxy; configuration
  via env/secret manager; persistent volumes; backup jobs.
- MVP groundwork already compatible with this future: project-scoped entities,
  event actors, private scopes, approval queue, audit log, import/export.

### 10.5. Open questions (team mode)

1. Small-team storage: is a single-container SQLite deployment enough, or is
   PostgreSQL required from the first team release?
2. Authentication for the first team release: OIDC (Entra ID/Google/Keycloak)
   only, or local accounts too?
3. Role granularity: fixed roles or custom permission sets?
4. Should the desktop client cache project memory offline in team mode?
5. Minimum team-size target and deployment format: `docker compose`
   (recommended) and/or Helm chart?
6. Should overdue commitments escalate to the PM after N days — configurable?

---

## 11. Market and competitive context

### 11.1. Who is already in the market (as of December 2026)

| Segment | Players | What they do | Weak spot |
|---|---|---|---|
| AI note-takers | Otter, Fireflies, Fathom, Granola, Circleback, tl;dv, Avoma, Sembly; built-in Zoom AI Companion, Teams Copilot, Gemini in Meet | Transcription, diarization, summaries, action items, meeting search | Transcript is a commodity; memory covers meetings only, not the project; no commitments ledger or reminders |
| Trackers with native AI agents | Jira Rovo, Asana AI Teammates, ClickUp Super Agents, monday AI, Linear Agent, Plane Agents (self-hosted), OpenProject MCP + Text assistant, Microsoft Planner Agent in Copilot, Kaiten AI, Yandex Tracker, Bitrix24 | Agents with instructions, skills, memory, triggers, MCP; status reports, automatic task updates | Know only their own silo; self-hosted AI exists only in Plane/OpenProject and requires migrating to their tracker |
| Enterprise PMO / PPM | Planview Anvi, ServiceNow Now Assist for SPM, Broadcom Clarity Vaia, Smartsheet; startup Coworked Harmony ($1.8M in May 2026, SOC2/ISO, works via email/chat/Project/Planner/Jira/Smartsheet/ServiceNow) | Portfolio, resources, risks, reporting, "AI-PM as an employee" | Expensive, heavy rollout, cloud-only; reporting-only AI delivers limited benefit |
| AI-PM startups | Machinity, BotPM, Vertically, Numal, Cosmic AI PMO / Tura, Conductor | Autonomously chase updates, turn meetings into tasks, write reports, work through the PMBOK lifecycle | Young, closed SaaS, little ROI evidence, tied to a model/vendor |
| Open source | Plane (~64k★), Huly (~28k★), OpenProject, Leantime, Taiga; Meetily, NexQ, HuiYi, Parrot, Meet2Notes, MeetingAgent; Numal skills (17 MIT skills for Claude/Codex, November 2026) | Trackers, meetings, prompt templates | No complete PM harness: a tracker without cross-tool memory, a note-taker, or just Markdown skills without a daemon, connectors, triggers, or permissions |

### 11.2. What is solved and what is left out

**Solved:** transcription/diarization/summaries; meeting → tracker tasks; boards,
Gantt, resources; status reports from a tracker's own data; template-based
document generation as prompts; single-tool native agents.

**Partially solved:** meeting prep from open loose ends (not cross-tool);
closed-loop follow-up (remind → verify → escalate → update the plan); living
lifecycle artifacts that stay consistent with reality; unified project memory
across meetings, chats, email, docs and spreadsheets.

**Left out (the gap):** project memory and follow-through across a heterogeneous
corporate tool zoo, with controls and audit; open self-hosted execution;
governance (on-prem, agent RBAC, audit trail, approval queue, recording consent,
GDPR/152-FZ); Russian stack support (Kaiten/Yandex Tracker/Bitrix24 + local
models); affordable portfolio/PMO cross-project visibility.

### 11.3. Numbers and dynamics

- **PMI:** 62% of project professionals used AI on their most recently completed
  project; 96% of them reported faster and/or better decisions.
- **PMI:** the industry needs ~25 million additional project managers by 2030.
- **Gartner:** more than 40% of agentic AI projects will be canceled by the end
  of 2027 due to escalating costs, unclear value, and inadequate risk controls.
- **Platform AI monetization:** Asana AI Teammates — $10.99/user/month + 5
  requests per user (cap 50), then $0.50/request; Jira Rovo — 25 credits/user,
  overage $0.01/credit; Plane — Pro $6 / Business $13 per seat; ClickUp/monday —
  AI credits. This creates an opening for BYO key / local model / no per-seat
  credits.

### 11.4. Niche and novelty

The open quadrant: **cross-tool × open/self-hosted**. Closest analogues:
Numal (open prompt skills + closed SaaS), Granola/Fireflies/Otter (meeting
memory only), Coworked/Machinity/BotPM/Vertically (closed cloud AI-PMs),
Jira/Plane/OpenProject agents (inside their own tracker), OpenCode/Claude
Code/Codex + PM skills (DIY for technical users).

**Assessment:** relevance/demand 9/10; novelty of the "AI PM" category 4/10;
novelty of the "open-source vendor-agnostic PM harness" niche 7–8/10;
community/portfolio attractiveness 8/10; business attractiveness without a
wedge 4/10; implementation complexity 7/10.

---

## 12. Open-source strategy and licensing

- **Goal:** a useful open tool and professional recognition as a maintainer — not
  monetization.
- **License:** **Apache-2.0** (`LICENSE`, `NOTICE`); explicit patent grant and
  contribution terms, enterprise-friendly.
- **Language rule:** all repository docs, code comments, commit messages, PRs and
  issues are in English; chat with the author is in Russian.
- **English-first public product and docs:** worldwide audience (EU/US first),
  Russian as a second language.
- **Publication:** the repository stays private until the first working vertical
  slice (alpha with demo); we do not open an empty repository and we do not wait
  for the full MVP. The task is tracked in `docs/BACKLOG.md` (P0, "PUBLIC ALPHA
  LAUNCH").
- **Pre-public checklist:** LICENSE, README with demo, CONTRIBUTING, SECURITY,
  git history scan for secrets/PII, reserved domain/packages/social handles,
  description/topics, roadmap.
- **Build in public:** short updates, 2–3 minute demo, deep-dive posts ("why PM
  agents lie and how we fix it: sources, confidence, confirmation"), PM-Bench
  results, architecture notes.
- **Channels:** Hacker News, Product Hunt, LinkedIn, PMI communities/chapters,
  r/projectmanagement, Habr, YouTube, relevant conferences and meetups.
- **Success metrics:** stars, external contributors, skill usage, share of
  accepted drafts, PM time saved, mentions and talks. Not money.
- **Sustainability:** small core, community-driven skills; no enterprise SLA
  promises.

---

## 13. Risks and open questions

### 13.1. Risks

| Risk | Mitigation |
|---|---|
| Hallucinations, loss of trust | Citations, `(to confirm)`, proposed/confirmed states, approvals, evals, PM-Bench |
| Security, privacy, recording consent | Local-first, BYO model, consent record, private scopes, audit log, no telemetry |
| Competition from free platform features | Focus on cross-tool memory and openness; not "yet another note-taker" |
| Heavy connectors and maintenance | Start with file upload + Telegram; optional MCP connectors; 2–3 integrations at a time |
| Distribution to PMs (not on GitHub) | Simple UX, demos, templates, Russian and international channels |
| Scope creep | MVP contract and non-goals; "depth first, breadth later"; backlog discipline |
| Solo maintainer burnout | Small scope, build in public, contributor help, explicit roadmap |
| Local transcription/diarization quality | Combine engines, manual corrections, transcript import, optional cloud ASR |
| Gartner 40% agentic AI cancellations | Measurable value, reliability, human-in-the-loop, no over-automation |
| Reminders not delivered when the laptop is off | Autostart/tray, catch-up on next launch marked overdue; optional always-on mode later |

### 13.2. Open questions for review

1. **Transcription default in MVP:** local-first when available (Ollama/local
   engine) with cloud opt-in, or cloud-first for speed? Proposal: local-first if
   a local engine is installed; otherwise clearly ask the user to choose.
2. **PM-Bench data:** synthetic transcripts, anonymized real transcripts, or
   both? Proposal: start with synthetic + a few consented anonymized samples.
3. **Portable ASR sidecar:** self-contained Python vs ONNX/sherpa-onnx/whisper.cpp
   — decide by spike.
4. **Always-on mode (remote server) for 24/7 reminders:** include in v1 or treat
   as later?
5. **Commitment confirmation model:** keep extracted commitments as `proposed`
   until confirmed, or auto-confirm when quote + owner + date are explicit?
   Proposal: auto-confirm high-confidence items with explicit quote/owner/date;
   flag the rest `(to confirm)`.
6. **Project Vector update timing:** update automatically after every ingestion
   (with snapshot), or require a "review & apply" step? Proposal: auto-update +
   review markers; user can undo via snapshots.
7. **Pre-meeting brief trigger:** manual in MVP, calendar-triggered later —
   confirm.
8. **Telegram two-way actions (Done/Postpone buttons):** first slice or MVP+?
9. **Audio retention default:** keep raw audio after transcription (configurable)
   or delete by default? Proposal: keep, with a retention setting.
10. **Templates format:** Markdown + placeholders first; docx/PDF export later —
    confirm.

### 13.3. Resolved decisions

- Name: **ProjAgent**; license: **Apache-2.0**; repo `quqe/projagent`.
- Positioning (revised 2026-12-25): open-source **calendar-first project cockpit
  and project harness** for PMs; agent-first internal planner, graph memory,
  skills/MCP integrations; not an enterprise tracker replacement or just a
  note-taker.
- Core loop and MVP vertical slice as defined in chapter 14.
- Stack: TypeScript + Bun + Hono + zod + Drizzle/SQLite; React + Vite + Tailwind
  + shadcn/ui; Python ASR worker; Vercel AI SDK; OpenAI/DeepSeek/Ollama presets;
  Telegram bot first reminder channel; Tauri 2 later (see `docs/STACK.md`).
- macOS Apple Silicon only; Windows 11 without admin rights; Docker for
  dev/CI/self-host; portable app is the target.
- All repository docs and commits in English; chat in Russian.
- Public alpha at first working vertical slice; not at empty repo, not after full
  MVP.

---

## 14. Roadmap and MVP scope

> **Status (revised 2026-12-25):** this v0.2 roadmap/MVP scope is under revision.
> The confirmed v0.4 direction (personal work assistant / work harness for
> employees, agent rules/skills + function-to-tool delegation, learned
> connectors, graph memory) is in
> [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md) §8–§9. The scope
> below is retained as the v0.2 baseline until the v0.4 plan is agreed.

### 14.1. MVP scope (in / out)

**In scope:**

- local web UI + Bun/Hono daemon + SQLite workspace; single user, no accounts;
- transcription: local ASR worker (faster-whisper/GigaAM + diarization) and
  transcript/notes input; uploads and browser microphone recording;
- memory: raw sources, append-only events, views; citations and `(to confirm)`;
  corrections via chat; snapshots;
- skills: `capture`, `meeting-minutes`, `commitments`, `project-vector`,
  `project-chat`, `morning-brief`, `pre-meeting-brief` (manual), `status-report`;
- Project Vector (Now / Next / Later / Not now; changes; needs confirmation);
- commitments ledger + reminder schedule + Telegram bot (outbound) + in-app
  notifications;
- templates (Markdown), Markdown artifact export;
- model providers: OpenAI, DeepSeek, Ollama (OpenAI-compatible), configurable per
  role;
- approval queue + audit log; privacy scopes (project/private/inbox); backup and
  export.

**Out of scope for MVP (v0.2 baseline; revised by v0.4 direction):**

- ~~own tracker/boards/Gantt; calendar connectors~~ → *superseded 2026-12-25:*
  the v0.4 slice includes agent rules/skills + function-to-tool bindings,
  Outlook desktop integration, learned Planograph connector and lightweight
  internal planner/calendar state;
- meeting bot joining calls; mobile app; multi-user collaboration/accounts;
  email/tracker connectors (read-only ingestion is a later slice); automatic
  pre-meeting triggers; global portfolio chat; docx/PDF export; third-party
  skill marketplace; remote/team server; monetization/cloud hosting. Team
  collaboration and the on-prem container server are future features described
  in chapter 10.

### 14.2. Roadmap

- **Phase 0 (now):** concept, docs, stack decisions, backlog, naming, PM
  interviews, draft storage/skill specs, PM-Bench seed.
- **Phase 1a (vertical slice):** capture → minutes + commitments + Project
  Vector → chat with citations → Telegram reminder; local web UI; local ASR;
  tests/evals on demo data. **Public alpha launch trigger.**
- **Phase 1b (MVP completion):** morning brief, pre-meeting brief, status-report
  skill, templates/export, corrections flow, approval/audit surfaces, demo video.
- **Phase 2:** Tauri 2 portable app (per-user/zip Windows, `.dmg` macOS Apple
  Silicon), portable ASR sidecar, calendar connector and automatic pre-meeting
  briefs, transcript import (Teams/Zoom/Meet), email export, MCP server, optional
  docx export, Telegram inline actions.
- **Phase 3:** skill SDK and community skills, public PM-Bench with results,
  tracker connectors (Kaiten/Yandex Tracker/Bitrix24/Jira/Plane/OpenProject),
  global portfolio chat, localization, optional always-on reminders, and the
  team/on-prem server mode accessed through the standard ProjAgent app
  (chapter 10).

---

## 15. Sources

- Plane: comparison of platforms with native AI agents (November 2026) — https://plane.so/blog/6-project-management-platforms-with-native-ai-agents-in-2026
- Coworked Harmony: $1.8M round and AI-PM for enterprise PMO (May 2026) — https://coworked.ai/blog/coworked-raises-18m-to-bring-agentic-ai-to-enterprise-project-management
- Numal: 17 free PM skills (MIT) — https://numal.ai/skills/project-manager-skills and https://github.com/numal-ai/project-manager-skills
- OpenProject: AI and MCP server — https://openproject.org/ai
- Microsoft Planner Agent in Copilot — https://support.microsoft.com/en-us/planner/what-can-you-do-with-planner-agent-in-copilot
- PMI: AI and decision-making (62% / 96%) — https://pmi.org/blog/ai-decision-making-human-judgment
- PMI: talent gap of ~25M project managers by 2030 — https://www.pmi.org/learning/careers/talent-gap-2021
- Gartner: 40%+ of agentic AI projects will be canceled by the end of 2027 — https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027
- GitHub: Plane (~64k★) — https://github.com/makeplane/plane, Huly (~28k★) — https://github.com/hcengineering/platform
- MeetingAgent (open source, local project memory) — https://github.com/Anatoliy-Sysoev/MeetingAgent
