# ProjAgent

**The open-source project management agent.**

*ProjAgent = project + agent.*

ProjAgent is a chat-first assistant that listens to your meetings, remembers your project, and helps you make and keep decisions. Talk to it about a project — it keeps the context, reminds you where the project is heading, and turns conversations into minutes, briefs, status reports and reminders in whatever format you need.

> **Status:** concept / pre-MVP (December 2026). No working code yet.

## The problem

Project managers in large companies live in meetings, but the memory of those meetings lives in scattered notes, transcripts, inboxes and people's heads. As a result:

- the nuances of every meeting are lost;
- writing minutes and reports takes hours;
- nobody remembers who is responsible for what;
- promises made in meetings are forgotten;
- the project's direction — what matters now and what can wait — becomes blurry.

## The idea

ProjAgent is to project management what a coding-agent harness is to software development: a model-agnostic runtime with reliable skills, memory and permissions.

You talk to ProjAgent like a colleague. Each chat is scoped to a project. Behind the chat:

- **Capture & transcription** — records or imports meetings (online and in-person), transcribes with speaker diarization and timestamps, locally or in the cloud.
- **Unified project memory** — ingests transcripts, notes, documents, emails and files; stores raw sources, an append-only event log and derived views. You never have to fit a format.
- **Project Vector** — a living one-page state of the project: goal, focus (now / next / later / not now), decisions, open questions, people and responsibilities, risks, and what changed since the last meeting.
- **Commitments ledger** — every "I will do X by Friday", with owner, due date, source and status; nudges and follow-ups so nothing said in a meeting is forgotten.
- **PM artifacts** — meeting minutes, pre-meeting one-pagers, morning briefs, and status reports for the team and leadership, in your templates.
- **Ironclad skills** — versioned, testable skill packages with deterministic steps, output schemas and evaluations, plus source citations and human approval for any external action.

## What ProjAgent is not

- Not a tracker, board or Gantt chart.
- Not just another meeting note-taker.
- Not a rigid methodology or document format.
- Not locked to a model, cloud or vendor.
- Not an autonomous agent that sends or changes things without your approval.

## MVP scenario

Upload or record a weekly sync → get minutes with decisions, commitments and timestamps → the Project Vector updates → ask "who owns X?", "what did we decide about Y?", "what matters now?" → receive a reminder for a promise you made → get a one-pager before the next meeting.

## Docs

- [`CONCEPT.MD`](./CONCEPT.MD) — full concept: market, product, architecture, MVP, roadmap.
- [`docs/CONCEPT_V0.3_DRAFT.md`](./docs/CONCEPT_V0.3_DRAFT.md) — working draft: calendar-first PM cockpit direction (for author discussion).
- [`AGENT.MD`](./AGENT.MD) — working notes and invariants for AI agents and maintainers.
- [`docs/STACK.md`](./docs/STACK.md) — technical stack and architecture decisions (ADR-0001).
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
