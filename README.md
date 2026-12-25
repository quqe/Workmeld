# ProjAgent

**The open-source personal work assistant — a work harness for employees.**

*ProjAgent = project + agent.*

ProjAgent is an open-source, installable personal work assistant (work harness) for employees: a **ready-made work agent** that already knows how to help an employee organize work and achieve work goals, landing in a **standardized personal harness** on your computer. It starts empty, interviews you in plain language about your role, responsibilities, projects and tools, understands which harness context it is in, connects to your working systems (Microsoft Outlook desktop, Planograph, messengers, mail, project systems) via API skills, MCP, local desktop adapters and learned connectors, builds a graph-shaped memory of your work, and helps you organize your job — with human approval for external actions. First pilot: the author, project management as the first domain.

> **Status:** concept / pre-MVP (December 2026). Walking skeleton exists; v0.4 direction is being developed in [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md). No new code is being written during the concept phase.

## The problem

Agent harnesses today are bare tools: to make one useful for work you must spend hours teaching it your calendar, mail, messenger and corporate context. It does not know that you are an employee of a company, what position you hold, who your manager is, what projects you work on, or how to use your internal systems. The employee needs a ready-to-use assistant that bootstraps itself and helps organize work.

## The idea

ProjAgent is a **personal work harness** — an installable desktop app (local-first) that sits above corporate applications instead of cloning them:

- **Plain-language adaptive onboarding** — the assistant asks who you are, what you do, your responsibilities, recurring tasks, manager/colleagues, projects and tools; it chooses integration methods and guides sign-in/confirmation itself. Employees are never asked about OAuth, MCP, API keys or scopes. Your work goals/tasks and role(s) are discovered through dialogue and updated continuously as your work changes (roles may be combined; new tasks may expand scope — the agent proposes, you confirm). Continuous work-context awareness is a core permanent agent responsibility: it continuously assesses what you are doing and which goals/tasks you are solving, and adapts its priorities, suggestions and functions — as assistance context, not performance scoring or surveillance (visible, correctable, pausable; no reports to managers).
- **Function-first delegation** — the agent understands work tasks as functions (read calendar, prepare meeting, update project plan, send message, find document) and is told which application to use for each function; application names are bindings, not hardcoded product knowledge.
- **Learns unknown systems and controls tools itself** — the long tail of corporate tools (internal/self-built/agent-built, often exposing only MCP or a small API) is a core case: the assistant discovers the interface, chooses how to operate each app itself (API, MCP, browser automation, GUI/computer use), builds a governed connector skill, validates read-only first and writes only via approvals; on incidents (API/UI changed) it re-learns instead of refusing. First tools: Microsoft Outlook desktop and Planograph (internal corporate PM system with its own API).
- **Employee/org/project memory** — graph-shaped knowledge model (ADR-0002): people, org links, projects, activities, meetings, transcripts, decisions, commitments, risks, documents, tools; temporal facts, provenance, citations, `(to confirm)`.
- **Work surfaces** — calendar with controlled publishing (agent proposes → user confirms → Outlook/Google), meetings and transcripts with pre-meeting briefs, projects (agent-first internal plan with read-mostly Gantt↔Kanban/resources), people/org, approvals.
- **Human decides, assistant organizes** — agents do not assign work to people, make decisions for humans or contact managers on their own; the assistant suggests actions and resource requests. A connected network of harnesses (future, A2A direction) will transmit a person's decision as a request to another person's harness.
- **Human-in-the-loop dialogue, risk classes, responsibility** — the agent works with you like a colleague and never acts unbeknownst to you; actions are classified safe / risky / extremely dangerous, with clear confirmation/explanation and safeguards for risky actions. Responsibility always rests with the employee using the app ("the tractor is not guilty if the driver hits a pole").
- **Not a clicker — collaborative work** — the agent helps solve tasks as a whole, discusses/clarifies, gets your confirmation, then acts; API/MCP/browser/GUI clicks are only technical channels.
- **Transparent work rules** — a plain-language "how I work with you" settings page you can read and edit; ask "why did you do that?" and the agent answers based on the rules; before acting the agent checks and cites the applicable rules (safety fuse). Rules compose from role/tool/personal blocks; company regulations are a first-class non-editable knowledge source with exact clause citations (asks for them or searches corporate directories if it has no access). Hard safety/legal > company regulations > role/tool > personal.
- **Trusted model + explicit notice** — you connect an LLM you trust (e.g. a company-approved internal model) or bear responsibility for that choice; at first launch and model change a prominent "red letters" notice shows which model/provider receives data, what may leave the computer, and requires explicit consent (recorded/audited). No hidden routing; untrusted external tools are a separate sandboxed class.
- **Existing harness first** — no custom harness now; an existing agent harness (OpenCode first) is evaluated as the base to extend; the portable core is the agent work method/rules/skills/memory/tool layer. Future ideas: new-employee adaptation accelerator (~3–6 months → ~2–4 weeks); external tools/plugins catalog (meeting transcription etc., security/trust risks open).
- **Open source, local-first, BYO model, skills + MCP** — Apache-2.0; intended as free open-source local software for employees; run locally/offline with local models or any provider; approval queue + audit log; enterprise layer is future years.

## What ProjAgent is not

- Not a company-wide platform or global network in v1 — first version is a single-user installable desktop assistant; team/company modes are future vision.
- Not a clone of Outlook, MS Project or Planograph — it uses them as tools and keeps lightweight internal state/views where useful.
- Not an autonomous agent that makes decisions for people or contacts managers/colleagues on its own.
- Not IT-only or PM-only — project management is the first pilot domain.
- Not a construction kit requiring the employee to configure OAuth/MCP/scripts.
- Not locked to a model, cloud or vendor.

## Draft first slice (v0.4, to be refined)

Start from the agent core (rules/skills + capability-to-tool bindings), then validate in a local-first desktop assistant for the author alone: plain-language onboarding interview + employee profile/org basics → connect Microsoft Outlook desktop (calendar/mail read; pre-meeting brief; draft invite/message → approve → publish) → learn Planograph via its API (read projects/tasks/milestones; connector skill validated read-only; writes later via approval) → memory graph + transcript ingestion → decisions/commitments/risks → reminders and work-organization suggestions. See [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md) §9.

## Docs

- [`CONCEPT.MD`](./CONCEPT.MD) — concept v0.2 historical baseline (conflicting parts superseded by v0.4 decisions).
- [`docs/CONCEPT_V0.4_DRAFT.md`](./docs/CONCEPT_V0.4_DRAFT.md) — working v0.4 concept: personal work assistant / work harness, agent core (functions → tools), onboarding, learned connectors, memory graph, market, rationality, draft slices.
- [`AGENT.MD`](./AGENT.MD) — working notes, invariants and decisions for AI agents and maintainers.
- [`docs/STACK.md`](./docs/STACK.md) — technical stack and architecture decisions (ADR-0001).
- [`docs/ADR-0002-GRAPH-STORAGE.md`](./docs/ADR-0002-GRAPH-STORAGE.md) — graph-shaped model on SQLite (ADR-0002).
- [`docs/ADR-0003-INTEGRATIONS.md`](./docs/ADR-0003-INTEGRATIONS.md) — tool integrations, plain-language onboarding, learned connectors (ADR-0003).
- [`docs/ADR-0004-AGENT-CORE.md`](./docs/ADR-0004-AGENT-CORE.md) — agent rules/skills and function-to-tool delegation (ADR-0004).
- [`docs/ADR-0005-AGENT-HARNESS.md`](./docs/ADR-0005-AGENT-HARNESS.md) — ready-made work agent + standard harness contract/context manifest (ADR-0005).
- [`docs/WORK_RULES.md`](./docs/WORK_RULES.md) — employee-facing work rules ("how I work with you"), why-explanations and rule-cited action gate.
- [`docs/TRUST_AND_RESPONSIBILITY.md`](./docs/TRUST_AND_RESPONSIBILITY.md) — trusted-model paradigm, red-letter data-flow notice and user responsibility consent.
- [`docs/ADR-0006-WORK-RULES.md`](./docs/ADR-0006-WORK-RULES.md) — transparent work rules and rule-cited action gate (ADR-0006).
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — one-page short roadmap (small stages with exit gates).
- [`docs/BACKLOG.md`](./docs/BACKLOG.md) — task backlog and launch checklist.

## Roadmap (high level, under revision)

- **v0.0** — concept, docs, decisions (now; v0.4 direction being refined)
- **v0.1** — walking skeleton (existing): meeting capture → minutes/commitments/Project Vector → chat with citations → reminders
- **v0.4 Slice A** — personal work assistant for the author: agent rules/skills + onboarding + profile/org + Outlook desktop + learned Planograph connector + memory graph + meeting briefs/reminders (draft, to be refined)
- **Later** — teams/connected harnesses (A2A direction), team/company server, more tools/roles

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
