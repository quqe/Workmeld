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
bun run dev:server     # API on http://localhost:8787
bun run dev:web        # UI on http://localhost:5173
bun run typecheck
bun test apps/server
bun run build:web
```

ASR worker:

```bash
cd workers/asr
uv sync --group dev
uv run pytest
uv run uvicorn app.main:app --reload --port 8000
```

Docker (dev / self-host):

```bash
docker compose up --build
```

Repository layout:

- `apps/server` — Bun + Hono daemon: API, chat, skills, scheduler, Telegram, MCP
- `apps/web` — React + Vite UI
- `workers/asr` — Python ASR worker (FastAPI; faster-whisper/GigaAM + diarization)
- `apps/desktop` (planned) — Tauri 2 wrapper, see [`docs/STACK.md`](./docs/STACK.md)
- `docs` — concept, stack ADR, backlog, specifications

## License

Licensed under the [Apache License, Version 2.0](./LICENSE). See [`NOTICE`](./NOTICE) for copyright information.

## Author

Early-stage project. The goal is to build a useful open tool and share the work publicly.
