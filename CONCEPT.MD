# ProjAgent — Solution Concept

**Status:** concept draft, December 2026
**Name:** ProjAgent (project + agent; also reads as "pro agent")
**Tagline:** The open-source project management agent
**One-liner:** an open assistant you discuss projects and make decisions with: it listens to meetings, remembers the project, keeps its vector, and turns conversations into artifacts and actions.

---

## 1. Summary

**What it is.** ProjAgent is an open-source, chat-first agent harness for project managers. In the spirit of OpenCode for developers: a model-agnostic runtime with "ironclad" skills, memory and permissions, applied to the domain of project management.

**Who it is for.** Project managers at large companies, not necessarily in IT: construction, manufacturing, finance, pharma, consulting, retail, and so on. Geography: worldwide; public docs and the product are English-first, with support for Russian and other languages.

**Pain points it solves.**
- the nuances of every meeting are lost, and writing recaps takes a long time;
- preparing for meetings takes time because you have to remember who is responsible for what;
- reporting is draining;
- most importantly, promises made in meetings are forgotten ("I said I'd do it and forgot");
- the project's vector gets blurry: where it is heading, what matters now, and what can wait.

**Differentiator.** ProjAgent is not a tracker, not boards, not a Gantt chart, and not another note-taker. It is a project memory and orchestration layer on top of the tools the company already uses: cross-tool memory, a living "Project Vector", a commitments ledger, proactive reminders, openness and self-hosting.

**Author's goal.** A useful open tool and professional recognition as a maintainer — not monetization.

**Stage.** Concept; no code yet. MVP — one closed loop in 6–8 weeks.

---

## 2. Problem and user pain

Pain points as formulated by the future author (a project manager at a large company):

1. **Remembering the nuances of every meeting** is hard; details leak away.
2. **Writing meeting recaps takes a long time** — minutes and protocols eat hours.
3. **Planning meetings takes a long time** — you have to recall who is responsible for what and what has already happened.
4. **Reporting hurts** — status updates and executive reports are assembled manually.
5. **Forgot what I promised** — said it at the meeting and did not do it. "Promised" is the first thing that comes to mind.
6. **Need transparency and memory** that reminds you of the **project vector**: where the project was heading, what matters now, and what can be done later.

**Why existing tools do not solve this:**
- meeting notes and transcripts are not connected to the project, decisions, and promises;
- trackers store tasks but not context, decision rationale, or agreements;
- AI features are locked inside their own silos (a Jira agent does not see Teams, email, Excel, or another tracker);
- the corporate stack is heterogeneous, and there is no single picture of the project;
- enterprise PMO solutions are expensive, heavy, and cloud-only; self-hosted AI agents exist only inside their own trackers.

---

## 3. Target user and scenarios

**Primary user:** a project manager / project lead at a large company (not necessarily IT). Works in a zoo of corporate tools: calendar, email, messenger, documents, Excel, possibly a tracker; meetings happen both online and in person.

**Adoption model:** individual-first. A PM can start alone, without a company-wide rollout or approvals: personal memory, promises, and minutes are already valuable. Later — sharing artifacts with the team.

**Key scenarios:**
- weekly sync / status meeting → minutes, decisions, commitments, Project Vector update;
- "who owns X?", "what did we decide about Y and why?", "what matters now and what can wait?" — a question in the project chat grounded in sources;
- morning brief: what to do today, which promises are due, what is overdue;
- preparation for the next meeting: a one-pager with goal, context, loose ends, and open questions;
- status report for the team and for leadership, generated from project memory;
- meeting with a customer/stakeholder: promises made to them and by them;
- in-person meeting: recording from the microphone or uploading a file/notes;
- importing ready transcripts from corporate platforms.

**Non-goals (for now):** replacing the tracker, real-time collaboration, billing, selling a methodology as a product.

---

## 4. Vision and positioning

**"OpenCode for project managers."** An assistant you discuss projects and make decisions with directly.

Analogy with OpenCode:
- OpenCode does not have Python built in — it has "ironclad" skills (running commands, working with files);
- ProjAgent does not have a tracker, boards, or a Gantt chart built in — it has "ironclad" PM skills: transcription, unified storage, rendering output in the right format, reminders, and scheduled actions.

**Key product principles:**
- **Chat-first.** It is not "open the list of projects and tasks" — it is a chat where you choose which project you are talking about.
- **Memory without imposed formats.** Internally, the harness stores information in whatever way is convenient for it; the user gets output in whatever form is convenient for them. You can throw in anything: audio, a transcript, notes, an email, a document, a spreadsheet.
- **Not a methodology.** The product does not require running a project by PMBOK/PRINCE2/Agile; it adapts to how work actually happens.
- **Proactivity.** Value is not only in answering questions but in reminding, preparing, and warning on time.
- **Human in the loop.** Nothing is sent or changed externally without confirmation.

---

## 5. Key principles

1. **Chat is the control surface, but value lies in proactivity.** The pain of "forgot what I promised" is not solved by a chat you have to remember to open. We need a background daemon/scheduler and delivery channels: desktop notifications, Telegram/Slack, email.
2. **Unified project memory without imposed formats.** Raw sources → append-only event log → derived views. The user does not maintain structure; corrections happen through chat.
3. **Ironclad skills.** Every skill is a versioned package: contract, input/output schema, deterministic steps, tests and evals. The LLM is used where intelligence is needed, but the result is verifiable.
4. **Project Vector is the signature feature.** A living one-page picture of the project that is always at hand and injected into the chat context.
5. **Commitments are a first-class object.** Alongside decisions. A commitments ledger with owner, due date, source, and status.
6. **Local-first + BYO model.** Local models, Russian models (GigaChat/YandexGPT), or any API; self-hosted; no mandatory cloud.
7. **Trust and verifiability.** Every fact links to a source; external actions only after approval; read-only by default; audit log.
8. **Simplicity for non-technical users.** The primary interface is a local web/desktop app, not a terminal.
9. **Individual value before team value.** One PM gets value immediately, with no purchase or rollout.
10. **Openness and extensibility.** Open code, MCP server, skill SDK, community contributions.

---

## 6. Market and niche (as of December 2026)

### 6.1. Who is already in the market

| Segment | Players | What they do | Weak spot |
|---|---|---|---|
| AI note-takers | Otter, Fireflies, Fathom, Granola, Circleback, tl;dv, Avoma, Sembly; built-in Zoom AI Companion, Teams Copilot, Gemini in Meet | Transcription, diarization, summaries, action items, meeting search | Transcript is a commodity; memory covers meetings only, not the project; no commitments ledger or reminders |
| Trackers with native AI agents | Jira Rovo, Asana AI Teammates, ClickUp Super Agents, monday AI, Linear Agent, Plane Agents (self-hosted), OpenProject MCP + Text assistant, Microsoft Planner Agent in Copilot, Kaiten AI, Yandex Tracker, Bitrix24 | Agents with instructions, skills, memory, triggers, MCP; status reports, automatic task updates | Know only their own silo; self-hosted AI exists only in Plane/OpenProject, and those require migrating to their tracker |
| Enterprise PMO / PPM | Planview Anvi, ServiceNow Now Assist for SPM, Broadcom Clarity Vaia, Smartsheet; startup Coworked Harmony ($1.8M in May 2026, SOC2/ISO, works via email/chat/Project/Planner/Jira/Smartsheet/ServiceNow) | Portfolio, resources, risks, reporting, "AI-PM as an employee" | Expensive, heavy rollout, cloud-only; reporting-only AI delivers limited benefit |
| AI-PM startups | Machinity, BotPM, Vertically, Numal, Cosmic AI PMO / Tura, Conductor | Autonomously chase updates, turn meetings into tasks, write reports, work through the PMBOK lifecycle | Young, closed SaaS, little ROI evidence, tied to a model/vendor |
| Open source | Plane (~64k★), Huly (~28k★), OpenProject, Leantime, Taiga; Meetily, NexQ, HuiYi, Parrot, Meet2Notes, MeetingAgent; Numal skills (17 MIT skills for Claude/Codex, November 2026) | Trackers, meetings, prompt templates | No complete PM harness: a tracker without cross-tool memory, a note-taker, or just Markdown skills without a daemon, connectors, triggers, or permissions |

### 6.2. What is solved and what is left out

| Task | Status | Comment |
|---|---|---|
| Transcription, diarization, summaries, action items | Solved | Including free built-in options in Zoom/Meet/Teams and open source |
| Meeting → tracker tasks | Almost solved | Fireflies, ClickUp, Asana, Kaiten AI, Numal; integrators in RU |
| Boards, Gantt, resources, budget | Solved | Jira/Asana/ClickUp/MS Project/OpenProject/Plane/Kaiten/Yandex Tracker |
| Status report from tracker data | Solved inside its own silo | Planner Agent, Super Agents, Rovo, Smartsheet |
| Template-based document generation (charter, minutes, RAID, status) | Solved as prompts | Numal skills under MIT; Copilot Studio templates |
| Meeting prep from open loose ends | Partial | Numal/Fireflies have it, but not cross-tool |
| Unified project memory across meetings, chats, email, docs, tracker, Excel | Almost nobody | Key gap: context is scattered, every tool has its own "brain" |
| Closed-loop follow-up: remind → verify → escalate → update the plan | Early stage | Machinity/Coworked/Vertically are only starting; native agents mostly "suggested, human did it" |
| Living lifecycle artifacts that do not diverge from reality | Not solved | Generated on demand but not kept consistent |
| Governance: on-prem, agent RBAC, audit trail, approval queue, recording consent, GDPR/152-FZ | Weak | Cloud agents do not offer it; Plane/OpenProject self-hosted — only inside their own tracker |
| Russian stack: Kaiten/Yandex Tracker/Bitrix24 + Telemost/TrueConf + GigaChat/YandexGPT/local models | Almost empty | Global tools are weak in RU; local tools are tied to their own tracker |
| Portfolio/PMO: cross-project dependencies, resource conflicts, consolidated reporting | Expensive and heavy | Exists in enterprise PPM, unavailable to mid-sized business |

**Where the real gap is:** not in generating text, but in **project memory and follow-through** across a heterogeneous corporate tool zoo, with controls and audit — plus an open, self-hosted implementation.

### 6.3. Numbers and dynamics

- **PMI:** 62% of project professionals used AI on their most recently completed project; 96% of them reported faster and/or better decisions.
- **PMI:** the industry needs ~25 million additional project managers by 2030.
- **Gartner:** more than 40% of agentic AI projects will be canceled by the end of 2027 due to escalating costs, unclear value, and inadequate risk controls.
- **Platform AI monetization:** Asana AI Teammates — $10.99/user/month + 5 requests per user (cap 50), then $0.50/request; Jira Rovo — 25 credits/user, overage $0.01/credit; Plane — Pro $6 / Business $13 per seat; ClickUp/monday — AI credits. This creates an opening for BYO key / local model / no per-seat credits.
- **Takeaway:** AI has become a platform feature rather than a standalone product; yet the demands for "cross-tool memory", "self-hosted", "openness", and "proactivity" are almost unaddressed.

### 6.4. Niche and novelty

The open quadrant: **cross-tool × open/self-hosted**. Closest analogues and why we are not them:

- **Numal** — 17 open prompt skills (MIT) + SaaS; no meeting capture, memory, scheduler, or own UI.
- **Granola/Fireflies/Otter** — memory of meetings only, not the project; no commitments ledger or reminders.
- **Coworked Harmony / Machinity / BotPM / Vertically** — closed cloud AI-PMs, neither open source nor local-first.
- **Jira/Plane/OpenProject agents** — live inside their own tracker.
- **OpenCode/Claude Code/Codex + PM skills** — a working DIY route, but only for technical people.

**Assessment:**
- relevance/demand — 9/10;
- novelty of the "AI PM" category — 4/10;
- novelty of the "open-source vendor-agnostic PM harness" niche — 7–8/10;
- attractiveness as a community/portfolio project — 8/10;
- attractiveness as a business without a wedge — 4/10, with a wedge — 6–7/10;
- implementation complexity — 7/10.

---

## 7. Product: user experience

### 7.1. What working with ProjAgent looks like

- **Interface:** a local web app or desktop app (not a terminal). On the left — projects and chats, a big "Meeting" button (record/upload), a feed of artifacts, settings. CLI/API/MCP — for integrations and advanced users.
- **Chat with project selection:** a session is bound to a project; switching projects, `@project`, an inbox for unprocessed recordings, a global chat across all projects ("what is overdue across all projects?").
- **Meeting capture:** recording audio (microphone/system sound), uploading audio/video, pasting a transcript or notes. Later — import from Teams/Zoom/Meet and recording in-person meetings from a phone.
- **Artifacts:** minutes, decisions, commitments, Project Vector, a pre-meeting one-pager, morning brief, status report (for the team and leadership), recap email. Formats: Markdown, docx, email, messenger message. Templates are user-defined.
- **Reminders:** desktop/Telegram/email/Slack; before the due date, on the due date, when overdue; morning brief; before a meeting with a person — what they promised you and what you promised them.

### 7.2. The core loop

```
Capture → Structure → Memory → Ask/retrieve → Reminder/prep → Artifact
```

### 7.3. Components and "ironclad" guarantees

| Component | What it does | What "ironclad" means |
|---|---|---|
| Capture & transcription | Records/uploads a meeting (online and in-person), diarization, timestamps; imports ready transcripts | Never loses audio, resumes after failures, runs locally (faster-whisper/GigaAM) or via cloud; recording consent; RU/EN and other languages |
| Unified memory | Accepts anything: transcripts, notes, emails, documents, spreadsheets; internally — a normalized event log (meetings, people, decisions, commitments, risks, questions) | Every fact has a source (timestamp/file/meeting) and confidence; the user does not maintain structure; corrections via chat; nothing is lost |
| Project Vector | A living one-page picture of the project (see 7.4) | Always at hand and injected into chat context; updated after every meeting; honestly flags stale items |
| Commitments ledger | Every "I will do X by Friday": who, what, to whom, due date, source, status | Nothing is invented: if the due date/owner was not stated — mark "to confirm"; reminders; follow-up drafts |
| Minutes, prep, reports | Template-based minutes, pre-meeting one-pager, morning brief, status report | 100% source links; ready file in md/docx/email/messenger; minutes take minutes, not hours |
| Chat & Q&A | Answers from project memory: "who owns X", "why did we choose Y", "what matters now" | Answers with citations; if there is no answer, it says so instead of making things up |
| Actions & trust | External actions only after confirmation: send, create a task, change the plan | Read-only by default, approval queue, audit log, private notes kept separate |

### 7.4. Project Vector

A living document assembled from meetings and sources that answers "where are we and where are we heading":

- project goal and success criteria;
- current phase and upcoming milestones;
- focus: **Now / Next / Later / Not now**;
- key decisions: what, who, why, when, source;
- commitments and open actions;
- people and areas of responsibility;
- risks, issues, dependencies, open questions;
- what changed since the last meeting;
- stale or unconfirmed items (need verification).

Updated after ingestion, available on demand and at session start, versioned (rollback supported), with every item linked to its source.

### 7.5. Commitments ledger

- Fields: who promised, to whom, what, due date, source (timestamp/quote), status (open / done / overdue / canceled / rescheduled), confidence, captured date.
- If the due date or owner was not stated — `(to confirm)`, not a guess.
- Status is updated in chat ("I did X", "moved to Friday").
- Reminders: one day before, on the due date, when overdue; morning brief; before a meeting — "your promises to this person" and "their promises to you".

---

## 8. "Ironclad" skills and trust

**Skill package:**
- `SKILL.md` — purpose, when to use, instructions;
- input/output schema (JSON Schema / types);
- deterministic scripts for steps that do not need an LLM (parsing, docx rendering, scheduling);
- `eval/` — a test suite on reference data;
- version, permissions, changelog.

**Trust principles:**
- **Citations and sources.** Every fact → file/meeting/timestamp/quote. No source — do not assert; mark `(to confirm)`.
- **Separation of fact and inference.** "Said at the meeting" vs "inferred by the assistant" vs "confirmed by a human".
- **Human-in-the-loop.** External actions only after approval; read-only by default; approval queue; audit log.
- **Privacy.** Local processing, BYO model, recording consent, separate private notes (1:1) that do not enter shared memory.
- **Quality evaluation.** Open **PM-Bench**: reference transcripts + labels (decisions, commitments, owners, due dates, risks, questions) + metrics: commitment precision/recall, citation coverage, minutes editing time, answer accuracy, number of lost commitments. Publishing results is part of the project's reputation.

---

## 9. MVP

**Goal:** one closed loop, 6–8 weeks for one strong developer.

**Scenario:**
> A PM recorded/uploaded a weekly sync → a couple of minutes later got minutes with decisions, commitments, and timestamps → Project Vector updated → asked in chat "who owns X", "what did we decide about Y", "what matters now and what can wait?" → received a morning reminder "you promised Petrov today" → got a one-pager with the agenda and loose ends before the next meeting.

**Must have:**
- local web app (later desktop wrapper) + CLI;
- storage: SQLite (FTS5 + vector) + files + git-versioned artifacts;
- ASR worker: locally faster-whisper/GigaAM + diarization; ready transcript upload; optional cloud ASR;
- ingestion: audio, transcript, text, notes;
- skills: minutes, commitments/action items, decision log, project-vector, pre-meeting brief, morning brief (+ status report next);
- project-scoped chat with citations (Project Vector + memory search);
- reminders: local daemon + Telegram bot or desktop notifications;
- output templates, Markdown export;
- minimal approval queue and audit log.

**Not now:**
- own tracker, boards, Gantt;
- a bot joining calls;
- mobile app;
- multi-user collaboration;
- 10 connectors;
- all methodologies;
- autonomous email sending;
- billing, cloud, accounts.

**Technical notes:**
- MVP stack (preliminary; final — in `docs/STACK.md`): TypeScript + Bun core, React + Vite web UI, Python ASR worker, SQLite; LLM via OpenAI-compatible API / Ollama / DeepSeek / OpenAI.
- Local transcription verified on consumer hardware: RTX 4060 Laptop 8GB — GigaAM-v4 / faster-whisper large-v3-turbo + diarization (Nemotron / pyannote) in Docker is feasible; benchmark: 1 hour of video ≈ 3–8 minutes.
- Externally — an MCP server (project memory available to other agents); skill format conceptually compatible with Agent Skills.
- Connectors (later): Outlook/Google calendar, import of Teams/Zoom/Meet transcripts, email, Telegram/Slack, trackers (Jira/Kaiten/Yandex Tracker/Plane/OpenProject) via MCP/API — optional.

---

## 10. Architecture (conceptual)

```
UI (web/desktop) / CLI / Telegram / MCP clients
                    │
             Daemon / API
 ┌───────────┬──────┴──────┬──────────────┬─────────────┐
 Chat loop   Skills runner Scheduler &    Connectors    Approval /
 (LLM)                    triggers       (calendar,    Audit
 └───────────┴──────┬──────┴──────────────┴─────────────┘
                    │
          Project workspace / memory
  raw/      — audio, transcripts, documents, emails
  events/   — append-only: decisions, commitments, risks, updates
  views/    — project-vector.md, actions.md, statuses/
  index     — SQLite FTS5 + vector index
  artifacts — md/docx/email + git history
```

- **Provider abstraction:** local/cloud models behind a single interface.
- **Ingest pipeline:** audio → ASR → diarization → segments → schema-based extraction → validation and citations → events → views update.
- **Retrieval:** Project Vector + full-text/vector search + event filters; answers cite sources.
- **Triggers:** after a meeting, cron (morning brief, weekly status, overdue check), before a meeting (calendar), manual.
- **Permissions:** project scope, read-only by default, action approval, audit log, isolated private notes.
- **User-owned data:** files + git; export/import; no mandatory cloud.

---

## 11. Roadmap

- **Phase 0 (now):** concept, README/CONCEPT/AGENT/STACK/BACKLOG, naming, PM interviews, draft specs, PM-Bench seed.
- **Phase 1 (MVP, 6–8 weeks):** local loop capture → minutes → memory → vector → Q&A → nudge; local web UI; local transcription; tests/evals on demo data; demo video.
- **Phase 2:** connectors (calendar, transcripts, email, Telegram), status report + docx, templates, export; desktop app for system audio; MCP server; sharing artifacts with the team.
- **Phase 3:** skill SDK and community skills, public PM-Bench, integrations with Kaiten/Yandex Tracker/Bitrix24/Jira/Plane/OpenProject, global portfolio chat, localization.

**Principle:** depth of one loop first, breadth later.

---

## 12. Open-source strategy and recognition

The goal is to be known as a professional. Therefore:
- **English-first:** README, documentation, demos, blog; Russian as a second language. Target geography — worldwide (EU/US first).
- **License:** **Apache-2.0** (chosen on 2026-12-18): patent grant, explicit contribution terms, trust and enterprise adoption.
- **Build in public:** short updates, a 2–3 minute demo, posts such as "why PM agents lie and how we fix it: sources, confidence, confirmation", PM-Bench results, architecture notes.
- **Launch channels:** Hacker News, Product Hunt, LinkedIn, PMI communities and chapters, r/projectmanagement, Habr, YouTube, relevant conferences and meetups.
- **Repository:** clean README, CONTRIBUTING, good first issues, skill templates, demo project, Docker Compose, changelog.
- **Success metrics:** stars, external contributors, skill usage, share of accepted drafts, PM time saved, mentions and talks. Not money.
- **Sustainability:** a small core, community-driven skills; no enterprise SLA promises.

---

## 13. Risks and open questions

| Risk | Mitigation |
|---|---|
| Hallucinations, loss of trust | Citations, `(to confirm)`, approvals, evals, PM-Bench |
| Security, privacy, recording consent | Local-first, BYO model, consent, isolated private notes, audit log |
| Competition from free platform features | Focus on cross-tool memory and openness; do not fight for "yet another note-taker" |
| Heavy connectors and maintenance | Start with 2–3; optional MCP connectors |
| Distribution to PMs (they are not on GitHub) | Simple UX, demos, templates, Russian and international channels |
| Scope creep | MVP contract and non-goals; "depth first, breadth later" |
| Solo maintainer burnout | Small scope, build in public, contributor help |
| Local transcription/diarization quality | Combine engines, manual corrections, import of ready transcripts |
| Gartner: 40% of agentic AI projects get canceled | Focus on measurable value, reliability, human-in-the-loop |

**Resolved decisions:**
- name: **ProjAgent**;
- license: **Apache-2.0**;
- stack: TypeScript + Bun core, React + Vite UI, Python ASR worker, SQLite, Tauri 2 desktop later — see `docs/STACK.md`;
- Macs: Apple Silicon only (no Intel);
- Docker: dev/CI/self-host only; the target user package is a portable Tauri app (per-user install/zip, no admin rights);
- first reminder channel: Telegram bot;
- publication: private until the first working vertical slice (alpha with demo), not until the full MVP.

**Open questions:**
1. Transcription in MVP: local-first or cloud by default?
2. PM-Bench: synthetic or anonymized real transcripts?
3. Portable ASR sidecar for macOS/Windows: self-contained Python vs ONNX/sherpa-onnx/whisper.cpp?
4. Optional always-on mode (remote server) for 24/7 reminders — in v1 or later?
5. Real-world PM interviews (15–20) and a concierge test.

---

## 14. Glossary

- **Harness** — the runtime around the LLM: skills, memory, tools, permissions, triggers, interface.
- **Skill** — a versioned capability package with a contract, tests, and evals.
- **Project Vector** — a living one-page picture of the project (vector, focus, decisions, people, risks).
- **Commitment** — a promise with an owner, due date, source, and status.
- **Event** — an atomic record in the memory log (decision, commitment, risk, update).
- **View** — a derived representation built from events (vector, action list, report).
- **Raw source** — original input: audio, transcript, document, email.
- **Approval queue** — a queue of actions awaiting human confirmation.
- **PM-Bench** — an open dataset and metrics suite for PM agent quality.
- **Inbox** — unprocessed recordings/transcripts not yet linked to a project.
- **Project-scoped chat** — a chat bound to the selected project.

---

## 15. Sources and references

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
