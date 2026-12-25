# ProjAgent — Technical Stack and Architecture Decisions

**Status:** accepted (ADR-0001), 2026-12-18
**Author:** tech lead (AI agent) with the project author

---

## 1. Context and constraints

- **User:** a project manager at a large company (not necessarily IT), worldwide, English-first.
- **Both OSes are equally important:** macOS and Windows 11 are used by the author equally.
- **Macs:** Apple Silicon only (M-series); Intel Macs are not supported.
- **Windows without administrator rights:** installation and launch must not require admin rights (per-user installer or portable zip).
- **Docker:** we start with Docker for development and early testing, but the target user package is a **portable app** (not Docker). On Windows without admin rights, Docker is not a target path.
- **Languages:** TypeScript is primary (the author knows it better); Python is allowed for the ASR/ML worker.
- **Language rule:** all repository documentation, code comments, commit messages, PRs and issues are in **English**; chat communication with the author is in **Russian**.
- **LLM providers:** the author has and uses **Ollama, DeepSeek, OpenAI**; all are available through the OpenAI-compatible interface.
- **First reminder channel:** Telegram bot.
- **Product principles:** local-first, self-hosted, BYO model, open source; GitHub publication happens after a working vertical slice, not after the full MVP.

---

## 2. Decisions

| Layer | Choice | Rationale | Alternatives (why not) |
|---|---|---|---|
| **Core / daemon** | **TypeScript + Bun** (1.x), HTTP — **Hono**, schemas — **zod**, streaming — SSE | Like OpenCode: fast startup, built-in `bun:sqlite`, single-binary compilation for macOS/Windows/Linux, good TS types | Node LTS (slower, harder single-binary builds); Python monolith (harder UI and desktop packaging); Go/Rust (slower development, poorer agent ecosystem) |
| **Storage** | **SQLite (WAL)** + **FTS5** + `sqlite-vec` (later) + files in a workspace + git for artifacts; **graph-shaped domain model** on SQLite (ADR-0002) | Single user, local, no external services; raw files and Markdown artifacts stay with the user; graph of entities/relations with temporal facts and provenance | Separate vector DB (Chroma/Qdrant) — overengineering for a single user; PostgreSQL — extra service for desktop; separate graph DB (see ADR-0002) |
| **Data access** | `bun:sqlite` + **Drizzle ORM** and SQL migrations | Typed schemas and migrations; simple evolution of project memory | "Raw SQL everywhere" — faster to start, more manual type work |
| **LLM layer** | **Vercel AI SDK**; OpenAI-compatible provider presets: **OpenAI, DeepSeek, Ollama** | Unified streaming, tool calling, structured output (zod); switch models with one setting | Hand-rolled provider layer — slower; LangChain/LangGraph — extra magic and dependency on someone else's architecture |
| **Agent / skills** | Thin custom **skill runner**: `SKILL.md` + JSON Schema/zod + deterministic scripts + `evals/` | Control over every step, citations, approvals, and audit; "ironclad" skills | Ready-made agent frameworks — do not provide the required guarantees and transparency |
| **MCP** | Official TS SDK: MCP server (project memory exposed) + MCP client for connectors | Compatibility with other agents and integrations | — |
| **UI** | **React + Vite + TypeScript + Tailwind + shadcn/ui**; local web app served by the daemon | Fast chat with projects, artifacts, and citations; no installation needed for early tests | TUI/CLI as the primary entry — unsuitable for non-IT managers; Next.js — awkward as a local daemon with background jobs |
| **Desktop (later)** | **Tauri 2**: per-user installer (NSIS `currentUser`) and portable zip for Windows, `.dmg`/`.app` for macOS; sidecar core — compiled Bun binary | Lightweight runtime, no admin rights, native access to files, tray, notifications, autostart; WebView2 is already present on Windows 11 | Electron — heavier and more resource-hungry; desktop-first — longer time to first test |
| **ASR worker** | **Python 3.12 + `uv` + FastAPI**: `faster-whisper`, `GigaAM`, diarization (pyannote/Nemotron), FFmpeg; contract — HTTP jobs | Python has the unrivalled ASR/diarization ecosystem; isolated behind a stable contract | ASR in TS — weak local engines; cloud ASR by default — not local-first |
| **ASR in the portable build** | Spike before the desktop phase: self-contained Python sidecar **or** a native/ONNX engine (`sherpa-onnx` / `whisper.cpp`); the worker contract stays unchanged | On Windows/macOS we cannot require users to install Python/Docker; an embedded sidecar is needed | Shipping the Python environment as-is — heavy and fragile; resolve with a spike |
| **Reminders** | Scheduler in the core (SQLite jobs table) + **Telegram bot** (grammY, long polling) | Fast, free, cross-platform channel; no mail server required | Email/SMTP — later; desktop notifications — after Tauri; Slack/Teams — later |
| **Build & dev** | `docker compose` (server + ASR) for dev/self-host; `bun dev` locally; CI — GitHub Actions (linux/mac/win matrix for the core, Docker build, pytest for ASR) | Docker gives reproducibility and self-host convenience; the target user path is the portable app | Docker only — unsuitable for Windows without admin; local build only — worse reproducibility |
| **Tests & eval** | `bun test` / Vitest for TS, `pytest` for the worker; a separate **PM-Bench** runner; golden transcripts and fixtures | "Ironclad" skills are verified automatically | Manual verification — does not scale |

---

## 3. Repository structure (plan)

```
apps/
  web/           # React UI (Vite)
  server/        # daemon: API, chat, skills, scheduler, Telegram, MCP
  desktop/       # Tauri 2 (later)
workers/
  asr/           # Python ASR worker (FastAPI, faster-whisper/GigaAM + diarization)
packages/
  shared/        # zod schemas, types, contracts
skills/          # built-in skills: minutes, commitments, project-vector, ...
evals/           # PM-Bench, reference transcripts, metrics
docs/            # CONCEPT, STACK, ADR, specifications
docker-compose.yml
```

> **ADR-0002 (2026-12-25):** graph-shaped knowledge model on SQLite for the
> local-first MVP (PostgreSQL for future team/server mode); details in
> [`docs/ADR-0002-GRAPH-STORAGE.md`](./ADR-0002-GRAPH-STORAGE.md).
>
> **ADR-0003 (2026-12-25):** tool integration and plain-language onboarding —
> API skills, MCP, local desktop adapters (Outlook desktop), learned connectors
> for unknown/self-built systems; details in
> [`docs/ADR-0003-INTEGRATIONS.md`](./ADR-0003-INTEGRATIONS.md).
>
> **ADR-0004 (2026-12-25):** agent core — rules/skills + function-to-tool
> delegation; details in
> [`docs/ADR-0004-AGENT-CORE.md`](./ADR-0004-AGENT-CORE.md).
>
> **ADR-0005 (2026-12-25):** ready-made work agent + standard harness contract
> and context manifest; details in
> [`docs/ADR-0005-AGENT-HARNESS.md`](./ADR-0005-AGENT-HARNESS.md).

**Data flow (conceptual):**

```
UI (React / later Tauri) ──HTTP+SSE──▶ apps/server (Hono, Bun)
                                          │
              ┌───────────────────────────┼──────────────────────────┐
              ▼                           ▼                          ▼
        SQLite + files              skills runner              scheduler → Telegram
     (events, views, index)         (LLM + tools)
                                          │
                                          ▼
                                  workers/asr (HTTP jobs)
```

---

## 4. The role of Docker and remote servers

- **Docker is a development, CI, and optional self-host tool — not the target package for a PM.**
- At the start: containers run locally on the Mac (OrbStack) or in CI/on the dev server. Data lives in a user volume/bind directory.
- On Windows 11 without admin rights, we do not use Docker; the author's battle-testing path is the **portable Tauri app** (per-user install / zip).
- "Everything on a remote server" is an optional self-host scenario for later (teams/companies). In local-first mode by default, data stays on the user's machine.
- **Reminder nuance:** if the machine is off/asleep, the local daemon will not send a reminder on time. In the MVP: the Tauri app autostarts and lives in the tray; missed reminders are delivered on the next launch marked as "overdue". Later — an optional always-on mode (mini-server/VPS) for those who need 24/7 reminders.

---

## 5. Security and privacy (technical requirements)

- No telemetry by default; network calls go only to the chosen LLM provider, Telegram (if enabled), and explicitly connected connectors.
- API keys live in environment variables or the OS keychain (macOS Keychain / Windows Credential Manager); never in git or in plaintext in the workspace.
- User data lives in a local workspace directory; raw audio and transcripts never leave the machine unless cloud ASR/LLM is explicitly chosen.
- Recording consent; private notes (1:1) isolated from shared memory; audit log of actions; external actions only through the approval queue.
- Secrets, real transcripts, and personal data never enter the repository.

---

## 6. License and publication

- **License:** **Apache-2.0** (adopted 2026-12-18; `LICENSE` and `NOTICE` files). Patent grant, explicit contribution terms, enterprise-friendly.
- **Publication:** the repository stays private until the first working vertical slice (alpha with a demo); we do not wait for the full MVP and we do not open an empty repository.
- **Pre-public checklist:** LICENSE, README with demo/screenshots, CONTRIBUTING, SECURITY, git history scanned for secrets/PII, domain/packages/social handles reserved, description and topics set, clear roadmap.

---

## 7. Open questions

- [x] Mac: Apple Silicon (M-series) only; Intel not supported. RAM — to be clarified when choosing a local ASR model.
- [x] License: Apache-2.0 (adopted 2026-12-18).
- [ ] Portable ASR spike: self-contained Python vs ONNX/sherpa-onnx/whisper.cpp.
- [ ] Is an optional always-on mode (remote server) needed for reminders in v1, or later?

---

## 8. Next steps

1. Monorepo scaffold: `apps/server` (health check, provider config), `apps/web` (chat stub), `workers/asr` (audio → transcript stub), `docker-compose.yml`, CI.
2. Database schema and skill contract specifications (`docs/`).
3. MVP vertical slice: meeting upload → minutes + commitments + Project Vector → chat with citations → Telegram reminder.
4. Tauri wrapper and portable ASR for macOS/Windows.
