# AGENT.MD — Instructions and working memory for AI agents

> A file to be filled in over time. It accumulates the knowledge, invariants and agreements needed by an AI agent (and contributors) helping to develop ProjAgent.

**Last updated:** 2026-12-25

---

## 1. Project overview

- **ProjAgent** (project + agent; also reads as "pro agent") — an open-source, calendar-first project cockpit and project harness for project managers, "agent harness for PM".
- Essence: a cockpit (calendar, projects, meetings, people) with an embedded agent that remembers the project as a graph, maintains an agent-first internal plan, prepares the PM for meetings, and connects external systems via skills/API and MCP.
- **Status:** concept; walking skeleton exists; v0.3 direction being developed (no new code yet).
- **Documents:** `README.md` (overview), `CONCEPT.MD` (concept v0.2 — conflicting parts superseded by v0.3 decisions), `docs/CONCEPT_V0.3_DRAFT.md` (working v0.3 concept: calendar-first cockpit, planner, memory, integrations, rationality assessment, draft slices), `docs/STACK.md` (ADR-0001: stack/architecture), `docs/ADR-0002-GRAPH-STORAGE.md` (graph-shaped model on SQLite), `docs/BACKLOG.md` (task backlog).
- **Author's goals:** a useful open tool + professional recognition; not monetization.
- **Audience:** project managers at large companies broadly — **not IT-only**; IT infrastructure projects are the first design scenario, not a product limitation. Geography — worldwide, English-first.
- **Adoption model:** individual-first (a PM can start alone, without a company-wide rollout).

---

## 2. Invariants (do not change without an explicit author decision)

- **Cockpit-first, not chat-first (author decision 2026-12-25).** The primary surface is a calendar-first cockpit with an embedded copilot/chat; chat is not the only control surface. The v0.2 chat-first invariant is retired.
- **Agent-first internal planner (author decision 2026-12-25).** The product has its own MS Project/Gantt-like planner (activities, dependencies, milestones, resources). The agent creates/maintains the plan; the PM mostly views it (Gantt↔Kanban/resources) and occasionally edits manually with minimal functionality. Not an enterprise PPM/tracker replacement; external systems connect via skills/API and MCP.
- **Calendar safety mechanism (author decision 2026-12-25).** Internal calendar plans meetings/changes; events and invitations are published to Outlook/Google only after user confirmation. Deferred sync is a calendar mechanism to prevent agent errors, not the operating model of the whole product.
- **Project harness: skills/API + MCP (author decision 2026-12-25).** External systems (Microsoft Outlook first, plus other IS) connect via API skills or MCP servers; new systems plug in without core changes; the product also exposes MCP tools.
- **Graph-shaped memory on SQLite (ADR-0002, 2026-12-25).** Entities/relations/temporal facts/provenance; local-first implementation on SQLite behind a repository abstraction; PostgreSQL for future team/server mode.
- **Unified project memory without imposed formats.** Internally — whatever is convenient for the harness (raw → events → views); the user is not required to follow a format; output in the form and template convenient for them.
- **Ironclad skills.** Every skill is a versioned package: contract, input/output schema, deterministic steps, tests/evals.
- **Sources and honesty.** Every fact links to a source (timestamp/file/quote). Gaps are marked `(to confirm)`, never invented.
- **Human in the loop.** External actions (sending, creating tasks, changing plans) only after confirmation; read-only by default; approval queue; audit log.
- **Local-first, self-hosted, BYO model.** Local/cloud/Russian models; no mandatory cloud or accounts.
- **Project Vector** — a living picture of the project's vector: Now / Next / Later / Not now, decisions, people, risks, changes since the last meeting.
- **Commitments** are a first-class object alongside decisions.
- **Proactivity.** Reminders, briefs, and prep run on schedule/events, not only in response to chat.
- **Private notes (1:1)** are isolated from shared memory.
- **Open source:** license **Apache-2.0** (adopted 2026-12-18); public docs are English-first.
- **Language rule:** all repository artifacts — documentation, code comments, commit messages, PR titles/descriptions, issues — are written in **English**. Communication with the author in chat is in **Russian**.

---

## 3. Decision log

| Date | Decision | Status |
|---|---|---|
| 2026-12-18 | Project name — ProjAgent (project + agent; earlier working name Memvect); folder `/code/projagent` | accepted |
| 2026-12-18 | Document structure: `README.md`, `CONCEPT.MD`, `AGENT.MD` | accepted |
| 2026-12-18 | Positioning: open-source agent harness for PM, "OpenCode for PM"; not a tracker or note-taker | accepted |
| 2026-12-18 | MVP = one closed loop: capture → minutes/commitments/decisions → memory + Project Vector → Q&A → reminders/briefs | accepted |
| 2026-12-18 | All repository docs and commits in English; chat with the author in Russian | accepted |
| 2026-12-18 | Stack: TypeScript + Bun (Hono, zod, Drizzle/SQLite), React + Vite UI, Python ASR worker, Vercel AI SDK (OpenAI/DeepSeek/Ollama), Telegram bot; details in `docs/STACK.md` | accepted |
| 2026-12-18 | Docker is for dev/CI/self-host; the target package is a portable Tauri app (per-user install/zip, no admin) for macOS and Windows 11 | accepted |
| 2026-12-18 | Repository publication: private until the first working vertical slice (alpha with demo), not until the full MVP; task in `docs/BACKLOG.md` | accepted |
| 2026-12-18 | Macs: Apple Silicon (M-series) only; no Intel support | accepted |
| 2026-12-18 | License — Apache-2.0 (`LICENSE`, `NOTICE`) | accepted |
| 2026-12-18 | CONCEPT.MD expanded into a full product/system concept (v0.2) with a four-question overview (what / why / how to use / how it works); code will be aligned with the concept iteratively | accepted |
| 2026-12-18 | CONCEPT.MD chapter 10 added: future team collaboration and on-prem container deployment accessed through the standard ProjAgent app (post-MVP) | accepted |
| 2026-12-18 | Walking Skeleton v1 implemented per `docs/SCAFFOLD_PLAN.md`: core services, SQLite schema/migrations, meet-scribe import adapter, mock provider, chat SSE, skills `meeting-minutes`/`project-vector`, scheduler + notifications, React UI shell, seed, tests, Docker, CI | accepted |
| 2026-12-18 | Meet-scribe alpha (`/code/meet-scribe-mcp`) is the first external transcription backend via configurable adapter (`MEETSCRIBE_URL`/`MEETSCRIBE_TOKEN`); local ASR worker remains a stub | accepted |
| 2026-12-18 | Web UI is fully bilingual (EN/RU) with a sidebar/settings language switcher and persisted preference; browser language auto-detected on first visit | accepted |
| 2026-12-25 | v0.3 direction: **cockpit-first** (calendar-first) instead of chat-first; old wording in v0.2 corrected | accepted |
| 2026-12-25 | Audience is **not IT-only** — project managers broadly; IT infrastructure PM is the first design scenario | accepted |
| 2026-12-25 | **Agent-first internal planner** (MS Project/Gantt-like): agent maintains the plan; PM views Gantt↔Kanban/resources and rarely edits manually | accepted |
| 2026-12-25 | Deferred calendar sync = **calendar safety mechanism** (agent proposes → user confirms → publish to Outlook/Google), not the system-wide operating model | accepted |
| 2026-12-25 | Storage: **graph-shaped model on SQLite** for local-first MVP + repository abstraction; PostgreSQL/server mode later — `docs/ADR-0002-GRAPH-STORAGE.md` | accepted (architect decision delegated) |
| 2026-12-25 | Integration backbone: **API skills + MCP**; local-first app; Microsoft Outlook first; project harness for plugging new systems | accepted |
| 2026-12-25 | Start with a **thin vertical slice** and test whether building the product is rational; concept evolves iteratively (rationality assessment in `docs/CONCEPT_V0.3_DRAFT.md` §9.5) | accepted |
| — | Transcription in MVP: local-first or cloud by default | open |

---

## 4. Open questions and next steps

> The actual task backlog lives in `docs/BACKLOG.md` (the main source of truth for tasks).

- [x] UI v1: local web app (React + Vite); later — Tauri 2 desktop for macOS/Windows.
- [x] MVP stack and repository structure fixed in `docs/STACK.md`.
- [x] Storage schema and workspace layout implemented (`apps/server/migrations/0001_init.sql`; raw/events/views/artifacts conventions in code and concept ch. 3).
- [x] Skill framework + docs (`skills/*/SKILL.md`), runner, and two built-in skills: `meeting-minutes`, `project-vector`.
- [ ] Resolve remaining v0.3 open questions in `docs/CONCEPT_V0.3_DRAFT.md` §11.1 (Slice A scope, meeting rationality factors, wizard templates, planner depth, org-data access, memory scope, language/connectors, success criteria/go-no-go gates).
- [ ] Run the thin vertical slice (Slice A draft) on a real project to test rationality/value before building Slice B.
- [ ] Decide the data source for PM-Bench (synthetic / anonymized real transcripts).
- [ ] Reserve the name: domain (`projagent.dev/.ai/.pm/.io/.app/.org` free; `.com` taken), GitHub org; npm/PyPI free.
- [ ] Spike: portable ASR sidecar for macOS/Windows (self-contained Python vs ONNX/sherpa-onnx/whisper.cpp).
- [x] Mac: Apple Silicon (M-series) only; no Intel support.
- [x] License: Apache-2.0 (adopted 2026-12-18).
- [ ] Run 15–20 PM interviews (concierge test on a real project week).
- [ ] Prepare the demo scenario and demo data.

---

## 5. Architecture notes (fill in as design progresses)

**Stack (details in `docs/STACK.md`):**
- Core: TypeScript + Bun + Hono + zod + Drizzle/SQLite (WAL, FTS5); SSE.
- UI: React + Vite + Tailwind + shadcn/ui; later Tauri 2 (sidecar core, per-user install/zip for Windows, .dmg for macOS).
- LLM: Vercel AI SDK; OpenAI-compatible presets for OpenAI / DeepSeek / Ollama.
- ASR: Python 3.12 + uv + FastAPI (faster-whisper, GigaAM, diarization, FFmpeg); Docker service; for desktop — a separate spike for a portable sidecar.
- Reminders: scheduler in the core + Telegram bot (grammY, long polling); later desktop/email.
- Skills: thin custom runner (`SKILL.md` + schema + scripts + evals); MCP TS SDK.
- Storage: graph-shaped domain model on SQLite (entities/relations/temporal facts/provenance + FTS5, `sqlite-vec` later), repository abstraction; PostgreSQL for future team mode (ADR-0002).

**Components (v0.3 draft):**
- UI (web/desktop): calendar-first cockpit (calendar, projects Gantt↔Kanban, meetings, people/resources, signals inbox, approvals) + embedded copilot
- Daemon / API
- Calendar service: internal planning calendar + calendar safety/publish workflow + external sync (Microsoft Graph first, Google later)
- Agent-first planning service: MS Project/Gantt-like activities/dependencies/milestones/resources; read-mostly views, minimal manual edits
- Knowledge/graph service + memory engine (GrayMatter-like; temporal facts, provenance, retrieval, checkpoints)
- Skills runner + MCP client/server (project harness integration backbone: API skills + MCP)
- Scheduler & triggers (after a meeting, cron, before a meeting, manual)
- ASR worker (faster-whisper / GigaAM + diarization; cloud optional)
- Connectors: Outlook/Graph calendar/mail, transcripts/recordings, messengers, trackers, org directory (permissions/fallbacks)
- Approval queue + Audit log

**Storage (v0.3 draft):**
- `raw/` — audio, transcripts, documents, emails, recordings
- SQLite graph: entities/relations/temporal facts/evidence links (ADR-0002) + existing domain projections
- `events/` — append-only log: decisions, commitments, risks, updates
- `views/` — `project-vector.md`, `actions.md`, reports, plans
- `index` — SQLite FTS5 + vector index (later)
- `artifacts/` — md/docx/email + git history

**Verified technical references:**
- Local transcription on RTX 4060 Laptop 8GB: GigaAM-v4 / faster-whisper large-v3-turbo + diarization (Nemotron-3-Diarization or pyannote community-1) in Docker is feasible; benchmark: 1 hour of video ≈ 3–8 minutes; run models sequentially, 1 GPU worker.
- Skill format is conceptually compatible with Agent Skills; externally exposed via MCP.

*(The "Event schema" and "Run commands" sections are to be filled in when development starts; the repository structure plan is in `docs/STACK.md`.)*

---

## 6. Agent conventions

- Before making changes, read `README.md`, `CONCEPT.MD`, `docs/CONCEPT_V0.3_DRAFT.md`, `docs/STACK.md`, `docs/ADR-0002-GRAPH-STORAGE.md`, and `docs/BACKLOG.md`; check the invariants in section 2. Where `CONCEPT.MD` v0.2 conflicts with the confirmed v0.3 decisions, v0.3 wins.
- Do not add features outside the MVP without explicit agreement; depth of one loop first, breadth later.
- Every new skill comes with a contract, tests/evals, and source references.
- Every fact in artifacts carries a source; mark gaps as `(to confirm)` and never invent them.
- External actions only through the approval queue; read-only by default.
- Update this file (and `docs/BACKLOG.md`) whenever decisions are made or sections are filled in.
- Never commit secrets, keys, personal data, or real transcripts without consent.
- All repository artifacts (docs, code comments, commit messages, PR titles/descriptions, issues) are written in English; chat communication with the author is in Russian.
- Do not change the name or license without an explicit author decision.
- Check technical decisions against `docs/STACK.md`; changing the stack requires a new ADR and explicit agreement.

---

## 7. Useful links

- OpenCode — an example agent harness for developers.
- Agent Skills / MCP — standards for skills and connectors.
- Numal project-manager-skills — the closest open analogue (prompts without a harness): https://github.com/numal-ai/project-manager-skills
- Plane (self-hosted agents): https://github.com/makeplane/plane
- OpenProject (MCP + AI): https://openproject.org/ai
- Full list of sources — in `CONCEPT.MD`, section 15.
