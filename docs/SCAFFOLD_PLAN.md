# ProjAgent — Scaffold Plan (Walking Skeleton v1)

**Status:** implemented — Walking Skeleton v1 (2026-12-18)
**Goal:** turn the hello-world monorepo into a working application skeleton that
matches `CONCEPT.MD` and is ready for iterative feature work.

---

## 1. Starting point

Already in the repository:

- Bun workspaces monorepo: `apps/server` (Hono, `/health`, `/api/info`),
  `apps/web` (React + Vite stub), `workers/asr` (FastAPI stub), `docker-compose.yml`,
  CI workflow.
- Concept (`CONCEPT.MD`), stack ADR (`docs/STACK.md`), backlog (`docs/BACKLOG.md`),
  agent notes (`AGENT.MD`).

Existing asset — **`/code/meet-scribe-mcp`** (alpha, deployed on `bravo15`):

- FastMCP + FastAPI service with HTTP API, web UI and MCP (Streamable HTTP).
- Local GPU pipeline: `faster-whisper-large-v3` ASR with word timestamps;
  diarization via NVIDIA Nemotron 3 (GPU) + pyannote community-1 ensemble in
  `deep` mode; SQLite queue/storage; idempotency by SHA-256.
- Quality modes `fast` / `standard` / `deep`; artifacts: `transcript.md/.json`,
  `summary.md/.json`, `analysis.json` (decisions, action_items, risks,
  open_questions, participants with quotes/timestamps/owners/deadlines,
  `quote_verified`), `qa_report.json`.
- MCP tools: `list_meetings`, `get_job_status`, `wait_for_job`, `get_meeting`,
  `get_summary`, `get_transcript`, `search_meetings`, `get_analysis`,
  `retry_*`, `reanalyze_meeting`; HTTP routes under `/api/*` and `/v1/recordings`.

---

## 2. How meet-scribe-mcp fits ProjAgent

- ProjAgent owns project memory, events, Project Vector, commitments, templates
  and skills. Meeting transcription is a **pluggable backend**.
- Scaffold introduces a `TranscriptionBackend` contract with two implementations:
  1. `local` — our `workers/asr` (stub first, real pipeline later).
  2. `meet-scribe` — HTTP/MCP adapter for the existing alpha service
     (configurable base URL + token, no hardcoded host/IP).
- Import mapping: meet-scribe meeting → ProjAgent `meeting` + raw source +
  transcript segments; `analysis.json` items → candidate `proposed` events
  (decisions, commitments, risks, questions) with quotes/timestamps and
  confidence flags; `summary.md` → reference only (final minutes are rendered by
  our own skill/template).
- Needed alignment: obtain structured transcript segments from meet-scribe
  (extend its API with a read-only `transcript.json` endpoint, or parse
  `transcript.md`/`analysis.json` in the adapter). Tests use a saved fixture, so
  scaffolding does not depend on the live host.
- Long term: reuse meet-scribe pipeline knowledge/code in `workers/asr` (same
  author; confirm licensing/attribution) or keep it as an optional connector.
  ProjAgent must work without it.

---

## 3. Scaffold scope

### In scope (Walking Skeleton v1)

- Workspace bootstrap + SQLite schema + migrations + seed/demo data.
- Shared zod contracts (`packages/shared`).
- Server API skeleton for projects, memory/events, Project Vector, commitments,
  artifacts, sources/ingestion, chat (SSE), providers, skills, jobs, approvals,
  audit.
- Provider layer (OpenAI / DeepSeek / Ollama / custom OpenAI-compatible + mock
  provider for tests/demo) with connection test.
- Skill runner + two proof skills: `project-vector` (deterministic rebuild from
  events) and `meeting-minutes` (grounded extraction via provider, validated
  citations; mock provider in tests).
- Ingestion skeleton: transcript paste/import + meet-scribe adapter; local ASR
  worker stays a stub behind the same contract.
- Scheduler/job loop (in-process, SQLite jobs, catch-up on start) + outbound
  Telegram notification adapter + notification records.
- Web UI shell: projects/chat/artifact panel (Project Vector, commitments,
  artifacts), meeting/transcript view, inbox, settings (providers, Telegram),
  approvals/audit skeleton; streaming chat; citation chips.
- Tests, demo fixture, updated README, CI green, Docker build.

### Out of scope for this iteration

- Real local ASR ML pipeline (faster-whisper/GigaAM + diarization), PM-Bench
  quality work, full extraction prompt tuning.
- Tauri desktop app, portable ASR sidecar.
- Calendar/email/tracker connectors, automatic pre-meeting triggers.
- Two-way Telegram bot (outbound only now).
- Vector embeddings search (FTS5 now, `sqlite-vec` later).
- Team mode / on-prem server (chapter 10 of the concept).
- docx/PDF export, localization beyond basic EN/RU UI strings.
- Public release (repository stays private).

---

## 4. Work packages

### WP1 — Foundation: shared contracts, workspace, database

1. `packages/shared`: zod schemas for domains and API DTOs: project, person,
   source/meeting, transcript segment, event types/payloads, commitment,
   decision, risk item, Project Vector sections/snapshot, artifact, skill run,
   job, notification, approval, audit, chat session/message, provider config.
2. Workspace module in `apps/server`:
   - `PROJAGENT_DATA_DIR` (default `./data`; `/data` in Docker);
   - layout: `projagent.db`, `projects/<id>/raw|views|artifacts`, `backups/`,
     `logs/`;
   - init/ensure functions, path helpers, workspace metadata.
3. SQLite (Drizzle + `bun:sqlite`, WAL) schema, migrations and repository
   helpers: projects, people/aliases, meetings, sources, transcript_segments,
   events (+ FTS5), commitments, decisions, risk_items, vector_snapshots,
   artifacts, templates, chat_sessions/messages, skill_runs, jobs,
   notifications, approvals, audit_entries, model_providers, settings.
   Events are canonical; commitment/decision/risk projections are rebuildable.
4. IDs (UUIDv7) and UTC ISO timestamps; due dates as date-only + original text.
5. Seed script (`bun run seed`): demo project with a fixture transcript, proposed
   events, vector snapshot, commitments, chat history; reusable by tests and UI.

**DoD:** migrations apply on empty DB; seed creates a valid workspace; shared
schemas typecheck; unit tests for workspace/DB/projections pass.

### WP2 — Server skeleton and core services

1. API structure under `/api/v1` with validation, error envelope, request IDs,
   structured logs; keep `/health`.
2. Routes (core implemented; secondary may return empty/stub responses):
   - projects CRUD + archive; people;
   - events list/confirm/correct; commitments list + status changes;
   - Project Vector current + snapshots + rebuild;
   - artifacts list/get; templates list;
   - sources/ingestion: paste transcript, import from meet-scribe,
     meeting/transcript read; inbox list/assign;
   - chat sessions/messages + SSE streaming;
   - providers list/save/test; skill list/run; jobs list; notifications;
     approvals list/decide; audit list.
3. Provider layer: presets `openai`, `deepseek`, `ollama`, `custom`
   (OpenAI-compatible), roles chat/extraction/embedding; keys via env/keychain
   reference (never stored in SQLite); `mock` provider for tests/offline demo;
   connection test.
4. Chat engine: project-scoped context = system prompt + Project Vector + recent
   messages + retrieved confirmed events (FTS5) + user message; Vercel AI SDK
   streaming over SSE; messages persisted with citations; no external actions.
5. Skill framework: skill module interface (id/version/schemas/permissions/run),
   registry, `skill_runs` persistence, audit entries; built-ins:
   - `project-vector`: deterministic rebuild of view + snapshot from events;
   - `meeting-minutes`: extracts candidate events + minutes via extraction
     provider, validates citations/quotes and missing fields (`to confirm`).
6. Ingestion service: create source/meeting; `TranscriptBackend` interface;
   `meet-scribe` adapter (HTTP API, config, fixture test) mapping transcript and
   `analysis.json` candidates; local backend stub.
7. Jobs + scheduler: SQLite jobs, in-process ticker, catch-up on startup,
   retries; basic handlers (`commitment_check`, `morning_brief` stub); Telegram
   outbound adapter (`sendMessage`) + notification records + test-send endpoint.
8. Audit helper used by mutations; approvals store/decide skeleton.

**DoD:** API tests cover core flows; a seeded project streams a mock chat answer
with citations; meet-scribe adapter imports a fixture; skills produce persisted
runs/artifacts/snapshots; scheduler executes a due job.

### WP3 — Web UI shell

1. Setup Tailwind + component primitives (shadcn/ui-style), app router/shell,
   API client and typed DTOs from `packages/shared`, SSE chat client.
2. Screens:
   - **Workspace/chat** (`/`): sidebar (projects, chats, inbox, settings),
     project selector, chat timeline with streaming, citation chips with source
     preview, right panel tabs: Project Vector / Commitments / Artifacts.
   - **Meeting page**: metadata, transcript with speakers/timestamps, linked
     minutes artifact, proposed items with confirm actions.
   - **Inbox**: paste transcript / import meet-scribe meeting / assign project.
   - **Settings**: provider presets (base URL/model/key env reference/test),
     Telegram test, workspace path/version, language EN/RU.
   - **Approvals & Audit** skeleton views.
3. Basic i18n dictionary (EN/RU) and empty/loading/error states; clean visual
   style following the UX vision (chat-first, calm, modern).

**DoD:** `bun run build:web` and typecheck pass; against a seeded server the
demo scenario works in browser: browse projects → open chat → get a streamed
answer with citations → view Project Vector/commitments/artifacts → import a
transcript/meet-scribe fixture.

### WP4 — Integration, demo, docs, CI

1. End-to-end demo script/fixture: seed → chat → run `meeting-minutes` (mock or
   real provider) → vector update → commitment reminder job → notification.
2. Update `README.md` (dev quickstart, demo, env vars, meet-scribe adapter) and
   `docs/STACK.md` only if decisions change; update `docs/BACKLOG.md`.
3. Tests: server unit/integration, adapter fixture, scheduler, web typecheck;
   CI green on linux/macos/windows; `docker compose build` passes.
4. Commit/push in logical commits (English messages).

---

## 5. Execution order

1. WP1 foundation (contracts + DB + workspace + seed).
2. WP2 server skeleton (providers, chat, skills, ingestion, scheduler, Telegram).
3. WP3 web shell wired to the API.
4. WP4 demo, tests, docs, CI verification.

## 6. Decisions to confirm before implementation

1. **Meet-scribe integration:** use it as the first external transcription backend
   (configurable URL/token) and later implement the local worker — confirm.
2. **Mock provider:** include a deterministic `mock` provider for tests/offline
   demo (hidden or labeled "Demo" in production UI) — confirm.
3. **Keys in scaffold:** env references only (`OPENAI_API_KEY`,
   `DEEPSEEK_API_KEY`, `PROJAGENT_LLM_API_KEY`); OS keychain comes with Tauri —
   confirm.
4. **UI scope:** chat + Project Vector + commitments + artifacts + inbox +
   settings + approvals/audit skeleton; anything else you want in the first
   skeleton?
