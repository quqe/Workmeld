# ProjAgent

**The open-source project management agent.**

*ProjAgent = project + agent.*

ProjAgent is an open-source, calendar-first project cockpit and project harness for project managers. It connects your projects, people, meetings, email, chats and recordings into one memory graph; keeps an agent-first internal plan and calendar; prepares you for meetings; and publishes confirmed events/invitations to Outlook/Google. Chat/copilot is embedded across the cockpit.

> **Status:** concept / pre-MVP (December 2026). Walking skeleton exists; v0.3 direction is being developed in [`docs/CONCEPT_V0.3_DRAFT.md`](./docs/CONCEPT_V0.3_DRAFT.md).

## The problem

Project managers in large companies live in meetings, but the memory of those meetings lives in scattered notes, transcripts, inboxes and people's heads. As a result:

- the nuances of every meeting are lost;
- writing minutes and reports takes hours;
- nobody remembers who is responsible for what;
- promises made in meetings are forgotten;
- the project's direction — what matters now and what can wait — becomes blurry.

## The idea

ProjAgent is a **project harness for project managers**: a calendar-first cockpit with an embedded agent, a graph-shaped project memory, an agent-first internal planner (MS Project/Gantt-like with Gantt↔Kanban views), and pluggable integrations via API skills and MCP. It sits on top of the tools you already use (Microsoft Outlook first, plus other information systems) and does not replace your enterprise tracker or MS Project.

- **Calendar-first cockpit** — internal planning calendar with controlled publishing to Outlook/Google: the agent proposes, the user confirms, only then do events/invitations go out (calendar safety mechanism).
- **Agent-first planner** — activities, dependencies, milestones and resources maintained by the agent; the PM mostly views Gantt↔Kanban/resources and occasionally edits manually.
- **Graph-shaped memory** — raw sources, temporal facts, typed relations and provenance; Project Vector, decisions, commitments and risks; GrayMatter-like retrieval/checkpoints.
- **Meeting orchestration** — pre-meeting briefs, agenda/invite drafts, meeting rationality advice, transcript capture and follow-up.
- **Inputs** — meetings/recordings/transcripts, email, messengers, documents; everything linked to projects, people and artifacts.
- **Ironclad skills + MCP** — versioned, testable skill packages with citations, approvals and audit; external systems connect through API skills or MCP servers.

## What ProjAgent is not

- Not an enterprise PPM or tracker replacement — it has its own lightweight agent-first planner and integrates with external systems.
- Not chat-only — the calendar-first cockpit is the primary surface; chat/copilot is embedded.
- Not just another meeting note-taker.
- Not a rigid methodology or document format.
- Not locked to a model, cloud or vendor.
- Not an autonomous agent that sends or changes things without your approval.

## Draft first slice (v0.3, to be refined)

One PM, one real project, local-first: graph memory + transcript ingestion → agent-first internal plan with read-mostly Gantt↔Kanban → internal calendar + Outlook read (ICS/mock fallback) → pre-meeting brief → draft invitation → approve → publish to Outlook → transcript → decisions/commitments/risks in memory. See [`docs/CONCEPT_V0.3_DRAFT.md`](./docs/CONCEPT_V0.3_DRAFT.md) §9.5 and §12.

## Docs

- [`CONCEPT.MD`](./CONCEPT.MD) — concept v0.2 baseline (conflicting parts superseded by v0.3 decisions).
- [`docs/CONCEPT_V0.3_DRAFT.md`](./docs/CONCEPT_V0.3_DRAFT.md) — working v0.3 concept: calendar-first cockpit, agent-first planner, memory graph, market, rationality assessment, draft slices.
- [`AGENT.MD`](./AGENT.MD) — working notes, invariants and decisions for AI agents and maintainers.
- [`docs/STACK.md`](./docs/STACK.md) — technical stack and architecture decisions (ADR-0001).
- [`docs/ADR-0002-GRAPH-STORAGE.md`](./docs/ADR-0002-GRAPH-STORAGE.md) — graph-shaped model on SQLite (ADR-0002).
- [`docs/BACKLOG.md`](./docs/BACKLOG.md) — task backlog and launch checklist.

## Roadmap (high level)

- **v0.0** — concept, docs, decisions (now)
- **v0.1** — MVP: local web app / desktop, local transcription, project memory + Project Vector, commitments + reminders, minutes and briefs, citations and approvals
- **v0.2** — calendar, email and transcript connectors; status report templates; export (md / docx / email)
- **v0.3** — open PM-Bench evaluation suite, skill SDK, MCP server, community skills

## Development

Prerequisites: [Bun](https://bun.sh) 1.x, Python 3.12 + [uv](https://docs.astral.sh/uv/) (for the ASR worker), Docker (optional).

```bash
bun install
bun run seed           # creates a demo workspace in ./data (project "Alpha launch", mock provider)
bun run dev:server     # API on http://localhost:8787
bun run dev:web        # UI on http://localhost:5173
bun run typecheck
bun test apps/server   # server unit + API tests
bun run build:web
```

Open http://localhost:5173 after seeding to explore the walking skeleton:

- chat with the demo project (mock provider answers with grounded `[ev:…]`
  citations; add a real OpenAI/DeepSeek/Ollama provider in Settings for real
  answers);
- Project Vector, commitments and artifacts in the right panel (confirm proposed
  items, mark commitments done, open artifacts);
- Meetings: paste a transcript, import a meet-scribe meeting by id, run the
  `meeting-minutes` skill, review proposed events;
- Inbox: paste an unassigned transcript and assign it to a project;
- Settings: model providers (OpenAI, DeepSeek, Ollama, custom OpenAI-compatible,
  mock), connection test, notification test;
- full bilingual UI (English / Russian) with an EN/RU switcher in the sidebar and
  Settings; the chosen language is persisted in the browser;
- Activity: approvals queue, notifications, jobs, audit log.

### Environment variables

Copy the template and fill in only the values you need:

```bash
cp .env.example .env
```

`.env` is gitignored and never committed; `.env.example` documents every
variable. The server and seed script load `.env` from the repository root (or
the current working directory); variables already set in the shell take
precedence. Docker Compose also reads `.env` when present.

| Variable | Default | Purpose |
|---|---|---|
| `PROJAGENT_DATA_DIR` | `./data` | Workspace directory (SQLite DB, raw files, views, artifacts, logs). |
| `PORT` | `8787` | Server port. |
| `PROJAGENT_LOG_LEVEL` | `info` | `debug` / `info` / `warn` / `error` (structured JSON logs). |
| `OPENAI_API_KEY` | — | Key read by the OpenAI provider preset (`api_key_ref`). |
| `DEEPSEEK_API_KEY` | — | Key read by the DeepSeek provider preset. |
| `PROJAGENT_LLM_API_KEY` | — | Key read by the custom OpenAI-compatible preset. |
| `MEETSCRIBE_URL` | — | Base URL of a meet-scribe alpha server (optional transcription/import backend). |
| `MEETSCRIBE_TOKEN` | — | Bearer token for meet-scribe, if configured there. |
| `TELEGRAM_BOT_TOKEN` | — | Telegram bot token (outbound notifications). |
| `TELEGRAM_CHAT_ID` | — | Target chat id for Telegram notifications. |
| `PROJAGENT_WEB_DIST` | `apps/web/dist` | Optional path to built web UI served by the daemon. |
| `PROJAGENT_DISABLE_SCHEDULER` | — | Set to `1` to disable the in-process job ticker. |

API keys are never stored in SQLite: provider settings store the name of the
environment variable (`api_key_ref`) and the server reads the key at call time.

### ASR worker

The local Python ASR worker is still a stub; the first transcription backend is
the existing meet-scribe alpha service (configure `MEETSCRIBE_URL` /
`MEETSCRIBE_TOKEN` and import a meeting by id in the Meetings view). The local
worker contract is kept stable for the real pipeline.

```bash
cd workers/asr
uv sync --group dev
uv run pytest
uv run uvicorn app.main:app --reload --port 8000
```

### Docker (dev / self-host)

```bash
docker compose up --build
```

The server image builds the web UI and serves it on http://localhost:8787
(API under `/api/v1`, health at `/health`).

### Repository layout

- `apps/server` — Bun + Hono daemon: API, chat, skills, scheduler, Telegram, MCP (later)
- `apps/web` — React + Vite UI (Tailwind, shadcn-style primitives)
- `packages/shared` — zod schemas, DTOs, provider presets
- `skills/` — built-in skill documentation (`meeting-minutes`, `project-vector`)
- `evals/` — fixtures and the future PM-Bench suite
- `workers/asr` — Python ASR worker (FastAPI; faster-whisper/GigaAM + diarization)
- `apps/desktop` (planned) — Tauri 2 wrapper, see [`docs/STACK.md`](./docs/STACK.md)
- `docs` — concept, stack ADR, scaffold plan, backlog, specifications

Key server modules:

- `apps/server/src/db/` — SQLite schema (Drizzle), SQL migrations, mappers
- `apps/server/src/services/` — projects, memory events, vector, ingestion,
  meet-scribe adapter, providers, chat, skills, scheduler, notifications
- `apps/server/src/routes/` — `/api/v1` HTTP routes and SSE chat streaming
- `apps/server/src/seed.ts` — demo workspace seed

## License

Licensed under the [Apache License, Version 2.0](./LICENSE). See [`NOTICE`](./NOTICE) for copyright information.

## Author

Early-stage project. The goal is to build a useful open tool and share the work publicly.
