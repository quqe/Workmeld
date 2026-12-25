# AGENT.MD — Instructions and working memory for AI agents

> A file to be filled in over time. It accumulates the knowledge, invariants and agreements needed by an AI agent (and contributors) helping to develop ProjAgent.

**Last updated:** 2026-12-25

---

## 1. Project overview

- **ProjAgent** — an open-source, installable **personal work assistant (work harness) for employees**. It starts empty, interviews the user in plain language, learns their role, organization, projects and tools, connects to corporate systems (API skills, MCP, local desktop adapters, learned connectors), and helps organize work within the employee's job responsibilities.
- Essence: a work harness above existing applications (Outlook desktop, Planograph, messengers, project systems, mail) — not a clone of them; graph memory + agent-first planning views + human-controlled actions. First pilot: the author, project management as the first domain.
- **Status:** concept phase; walking skeleton exists; consolidated concept in `CONCEPT.MD` (no new code yet; concept phase).
- **Documents:** `README.md` (overview), `CONCEPT.MD` (single canonical consolidated concept for independent review: vision, paradigm, decisions, requirements, assumptions, risks, open questions, glossary), `docs/STACK.md` (ADR-0001: stack/architecture), `docs/ADR-0002-GRAPH-STORAGE.md` (graph-shaped model on SQLite), `docs/ADR-0003-INTEGRATIONS.md` (tool integrations, plain-language onboarding, learned connectors), `docs/ADR-0004-AGENT-CORE.md` (agent rules/skills and function-to-tool delegation), `docs/ADR-0005-AGENT-HARNESS.md` (ready-made work agent + standard harness contract/context manifest), `docs/ADR-0006-WORK-RULES.md` + `docs/WORK_RULES.md`, `docs/TRUST_AND_RESPONSIBILITY.md`, `docs/ROADMAP.md` (one-page short roadmap), `docs/BACKLOG.md` (task backlog).
- **Author's goals:** a useful open tool + professional recognition; not monetization.
- **Audience:** employees broadly — **not IT-only** and not PM-only; project managers / project work are the first design scenario and pilot. Geography — worldwide, English-first.
- **Adoption model:** individual-first: the author installs the desktop app and starts alone; future connected team/company harnesses come later.

---

## 2. Invariants (do not change without an explicit author decision)

- **Personal work assistant first, not a global network (author decision 2026-12-25).** v1 is an installable single-user desktop app used today on the employee's computer; it is not a company-wide platform/network layer. A connected network of harnesses and team/company server modes are future vision (conceptual only).
- **Harness above apps, not clones (author decision 2026-12-25).** Outlook, Planograph, messengers, project systems, mail are external tools the assistant uses; it does not clone Outlook/MS Project. Internal calendar/planning state and read-mostly views are agent state/surfaces, not replacements for enterprise systems.
- **Assistant-first, cockpit views as surfaces (author decision 2026-12-25).** The core is an employee assistant (onboarding, profile/org context, memory, skills/connectors, approvals); calendar, projects (Gantt↔Kanban), meetings, people and chat are work surfaces inside it. The v0.2 chat-first invariant and the earlier "cockpit-first" framing are refined accordingly.
- **Plain-language onboarding (author decision 2026-12-25).** Ordinary employees are never asked about OAuth, MCP, API keys/scopes; the system asks simple leading questions, chooses integration methods and guides sign-in/confirmation. The harness is a ready-to-use tool, not a construction kit.
- **Integrations: API skills + MCP + local desktop adapters + learned connectors (author decision 2026-12-25; ADR-0003).** First tools: Microsoft Outlook desktop and Planograph (internal corporate PM system, MS Project-like, own API). The long tail of future/self-built/agent-built corporate tools is expected; the harness must learn arbitrary unknown systems (MCP/API/skills/CLI/docs), validate read-only first, and write only via approvals.
- **Human decides, assistant organizes (author decision 2026-12-25).** Agents do not assign work to real people, make decisions for humans, or contact managers on their own. The assistant helps the employee organize work and suggests actions ("request resources for this person"); people decide/approve. Future connected harnesses transmit human decisions as requests (A2A direction) and future internal approval workflows are conceptually reserved.
- **Function-first, tool-agnostic agent core (ADR-0004, 2026-12-25).** The agent receives the essence of a work task, understands needed functions/capabilities (read calendar, prepare meeting, update project plan, send message, find document...), and delegates execution through the application the user uses for that function (tool binding). No hardcoded application knowledge ("MS Project = ..."); tools are interchangeable bindings. The product can start from agent rules/skills/explanations + thin runtime, with UI/work surfaces growing around this core.
- **Ready-made work agent + standard harness (ADR-0005, 2026-12-25).** The product is a ready-made agent that already knows how to help an employee work and achieve work goals (rules/skills/playbooks/values), landing in a standardized ProjAgent harness on the employee's computer. The harness provides profile/org/projects context, memory graph, tool bindings, approvals/audit, scheduler and work surfaces via a stable agent–harness contract and harness context manifest. The agent reads the manifest, understands which harness/context it is in, adapts, and runs plain-language onboarding if context is missing. Agent and harness evolve independently; agent profile/memory are portable/owned by the employee; no agent acts on another person's computer/harness without explicit authorization.
- **Work goals and continuous role discovery (author decision 2026-12-25).** Work goals = the tasks an employee performs at their workplace. Every position has a recognizable scope, but it varies per person and roles may be combined/expand. The agent interviews the user at start to form their individual set of tasks/goals and **continuously** updates the work profile during work: new tasks/questions may signal expanded scope → agent proposes new functions/capabilities/bindings and asks the employee to confirm. No fixed role dictionary and no silent assumptions; role templates are hypotheses only; profile/goals are inspectable/editable; each item has source/confidence/`(to confirm)`.
- **Continuous work-context awareness is a first-class permanent agent responsibility (author decision 2026-12-25, D11).** One of the agent's core functions is to continuously assess what the assisted employee is doing and which goals/tasks they are solving, and constantly adapt its work profile, priorities, suggestions, functions and behavior. It is assistance context, not performance scoring or surveillance; uses only granted access; visible/correctable/pausable; proposed changes are confirmed by the employee; no performance reports to managers.
- **Agent self-identity, harness-environment assessment and universal tool control (author decision 2026-12-25, D12).** The agent knows its purpose as an employee's work assistant; landing in a harness it assesses harness capabilities/limitations, existing/missing critical tools and unreachable functions; it does not assume reliable integrations and chooses control channels itself (API/MCP/browser automation/GUI computer use) with approvals/audit, and re-learns tools on incidents rather than refusing. Merged employee-profile analytics for management is a contested future idea: consent/privacy/visibility boundaries must be decided before any company layer — not an accepted invariant.
- **Users/business model first (author decision 2026-12-25, D13).** First users/buyers are employees (starting with the author automating his own work); most likely a free open-source local product for any employee; enterprise layer is future years.
- **Human-in-the-loop dialogue, risk classes, responsibility (author decision 2026-12-25, D14).** Agent works together with the human like a colleague, never acts unbeknownst to them. Actions have risk classes: safe / risky / extremely dangerous; risky & dangerous require explicit confirmation with clear explanation and/or safeguards (preview, limits, safe stop, audit). Responsibility for work always lies with the employee using the app ("tractor principle": the tractor is not guilty if the driver hits a pole).
- **Not a clicker, collaborative task-solving (D16):** the agent helps solve tasks as a whole; it discusses, clarifies, agrees with the human, gets confirmation, then acts (e.g. sends an email). API/MCP/browser/GUI clicks are only technical execution channels, not the product identity.
- **Existing harness first (D17):** no custom harness now; OpenCode is the first candidate base to extend; postpone own harness until existing harness gaps/limitations are understood. Portable core = agent pack/work method/rules/skills/memory/tool layer.
- **New-employee adaptation accelerator (D18, future idea):** assistant helps a new hire get oriented in company context, compressing adaptation from ~3–6 months to ~2–4 weeks.
- **Transparent employee work rules + rule-cited safety fuse (D19, ADR-0006).** Visible, plain-language, editable "how I work with you" settings: employee reads to understand behavior or edits to fix it; agent answers "why did you do that?" based on rules; before executing a decision/action the agent checks and cites applicable rules (conflict/uncertainty → ask; risky actions still confirmed); rule changes versioned/audited; hard safety/consent rules are separate from editable preferences. Rules are composable blocks by role/tool/person (D22); the assistant drafts rules from the employee's work description and the employee reviews/corrects; draft PM starter blocks in `docs/WORK_RULES.md` §8–§9.
- **External catalog scope = transcription only now; sandboxed external tools (D23).** Meeting transcription is the main compute-heavy external tool; translation/web search/checking technical claims are agent-native; email/messenger are employer connectors, not catalog plugins. External tools run isolated in a safe sandbox (built-in Docker-like sandbox idea) with strong data-security guarantees, local/on-prem options; Docker Desktop admin/virtualization conflict with portable no-admin v1 → sandbox abstraction (native ASR sidecar v1; container/on-prem optional).
- **Company regulations as first-class knowledge source (D24).** Agent asks employee for regulations/documents or searches corporate directories if it lacks access (future: MCP/company source); extracts company rule blocks with exact clause citations/version/effective date/owner; uses them to answer/check/remind/onboard; official regulations are non-editable by employee, employee can flag outdated; precedence hard safety/legal > company regulations > role/tool > personal; no invented legal conclusions; internal documents follow the trusted-model/data-flow policy (D25). Feeds new-hire adaptation (D18).
- **Trusted-model paradigm + explicit notice (D25).** Employee connects an LLM they trust (company-approved model may be allowed for any work documents) or bears responsibility for that choice; untrusted external tools remain a separate sandboxed class (D23). At first launch and on model change show a prominent red-letter notice: which provider/model receives data, what may leave the computer, user responsibility, company-approved flag; require explicit consent recorded/audited; no hidden routing; local-only mode clearly labelled. See `docs/TRUST_AND_RESPONSIBILITY.md`.
- **OpenCode as experimental base harness; own harness later (D20); external plugins catalog future idea (D21).** Use OpenCode now to start experiments/tests/analysis and record gaps (dev-centric, hard functions, Docker/setup warnings); agent detects harness and honestly warns user about limitations; later migrate to our own certified harness. External solutions/plugins catalog (e.g. meeting transcription) — anyone can contribute, agent reviews shared catalog, employee chooses; security/trust/licensing/discovery risks open; start curated.
- **Agent-first internal planner (author decision 2026-12-25).** The system can maintain an MS Project/Gantt-like plan (activities, dependencies, milestones, resources) as agent-readable state; the user mostly views Gantt↔Kanban/resources and rarely edits manually. External PM systems (Planograph/MS Project) remain tools/integration targets, not cloned.
- **Calendar safety mechanism (author decision 2026-12-25).** Internal calendar plans meetings/changes; events and invitations are published to Outlook/Google only after user confirmation — a safety mechanism against agent errors, not the operating model of the product.
- **Graph-shaped memory on SQLite (ADR-0002, 2026-12-25).** Entities/relations/temporal facts/provenance (people, org, projects, activities, meetings, documents, transcripts, decisions, commitments, risks, tools); local-first SQLite behind a repository abstraction; PostgreSQL for future team/server mode.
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
| 2026-12-25 | Start with a **thin vertical slice** and test whether building the product is rational; concept evolves iteratively (rationality assessment in `CONCEPT.MD` §8) | accepted |
| 2026-12-25 | **Product refocus (v0.4): first version = personal employee work assistant (work harness)**, installable desktop app today; single user (author pilot), project management first domain; not a global network layer | accepted |
| 2026-12-25 | **Tools:** Microsoft Outlook desktop and Planograph (internal corporate PM system with own API) first; integrations via MCP + API + skills + desktop adapters + learned connectors; harness must learn unknown/self-built/agent-built systems (long tail; often only MCP/API available) | accepted |
| 2026-12-25 | **Plain-language employee UX:** onboarding asks who you are/role/tools; system handles technical integration/auth details; employees never asked about OAuth/MCP/API keys/scopes | accepted |
| 2026-12-25 | **Human decides, agent organizes:** no agent decisions for people or autonomous manager contact; assistant suggests resource requests/actions; future connected harnesses reflect a person's decision as requests to another harness (A2A direction, not built in v1) | accepted |
| 2026-12-25 | **Agent core = rules/skills + function-to-tool delegation (ADR-0004):** task essence → functions/capabilities → chosen application binding; no hardcoded product knowledge; may start from rules/explanations/skills + thin runtime; unknown/long-tail tools (often only MCP/API) learned into bindings | accepted |
| 2026-12-25 | **Product unit = ready-made work agent + standard ProjAgent harness (ADR-0005):** agent carries built-in knowledge/rules/skills of how to help an employee work and achieve goals; lands in a standardized personal harness on the employee's computer; reads harness context manifest (profile/role/projects/tools/permissions), adapts; human decides; agent/harness evolve independently; portable employee-owned memory/profile | accepted |
| 2026-12-25 | **Work goals + continuous role discovery:** work goals = tasks the employee performs at work; adaptive start interview forms individual task/goal set (roles may be combined); continuous loop observes new tasks/questions → proposes scope/function/capability updates → user confirms → updates profile; no fixed role dictionary, no silent assumptions | accepted |
| 2026-12-25 | **Continuous work-context awareness = first-class permanent agent responsibility (D11):** agent continuously assesses what the employee is doing and which goals/tasks they solve and adapts profile, priorities, suggestions, functions, behavior; assistance context only, not performance scoring/surveillance/manager reporting; granted access, visible/correctable/pausable, user-confirmed changes | accepted |
| 2026-12-25 | **Agent self-identity + harness-environment assessment + universal tool control (D12):** agent wakes in harness, assesses capabilities/limitations/missing critical tools/unreachable functions; no assumption of reliable integrations; chooses API/MCP/browser/GUI computer use itself; incident-driven tool re-learning; approvals/audit for actions | accepted |
| 2026-12-25 | **Merged employee-profile analytics for management (contested):** author sees merged work profiles as valuable role/analytics data, not surveillance; consent/privacy/visibility/opt-out boundaries are unresolved and must be decided before any company layer | contested / open |
| 2026-12-25 | **Users/business model first (D13):** employees first (starting with author automating own work); likely free open-source local product; enterprise layer future years | accepted |
| 2026-12-25 | **Human-in-the-loop dialogue + risk classes + responsibility (D14):** agent never acts unbeknownst to human, colleague-style dialogue; actions classified safe/risky/extremely dangerous with confirmation/explanation/safeguards; responsibility always on employee using app ("tractor principle") | accepted |
| 2026-12-25 | **Competitive reality (research):** computer-use/coworker agents already active — Copilot Cowork (GA Jun 2026), Claude Cowork (commercial Apr 2026), OpenAI ChatGPT agent/workspace agents, Gemini Agent/Enterprise computer use (Mariner folded), open-source CUA agents, AI-employee startups; differentiation must be concrete beyond clicking/chat | noted |
| 2026-12-25 | **Agent identity vs computer-use (D15, working clarification):** agent = artificial assistant personality with clear understanding of function, transparent work method/contract with the human, orientation in any harness, broad tool horizon, not tied to one architecture; NOT defined by screen clicking. Tension to resolve: GUI/computer use as low-level execution channel/fallback under learned function/tool bindings vs exclusion | draft / open |
| 2026-12-25 | **Not a clicker — collaborative task-solving (D16):** agent helps solve tasks as a whole, discusses/clarifies with the human, agrees, gets confirmation, then acts (e.g. sends email); clicks/API/MCP/browser are only technical channels, not the product identity | accepted |
| 2026-12-25 | **Use existing harness first — OpenCode candidate; own harness postponed (D17):** no custom harness now; extend an existing agent harness if it reaches product goals; understand gaps/limitations before building own | accepted |
| 2026-12-25 | **New-employee adaptation accelerator (D18, future idea):** new hire (e.g. PM) gets oriented in company context fast; reduce immersion from ~3–6 months to ~2–4 weeks (rules, people, projects, documents, rituals, tools) | noted / future |
| 2026-12-25 | **Transparent employee work rules + rule-cited action gate (D19, ADR-0006):** visible plain-language editable settings; why-explanations based on rules; agent checks/cites rules before action; versioned/audited; hard safety rules vs preferences | accepted |
| 2026-12-25 | **OpenCode as base harness for experiments; own harness later (D20):** use OpenCode now, record gaps/limits; agent detects harness and warns honestly; migrate learnings later to own certified harness | accepted |
| 2026-12-25 | **External solutions/plugins catalog (D21, future idea):** shared catalog of plugins/tools (meeting transcription etc.), anyone can contribute, agent browses, employee chooses; possible develop/sell model; security/trust/licensing/discovery risks open, start curated | noted / open |
| 2026-12-25 | **Composable rule blocks + assistant drafts rules (D22):** no universal rules; core/role/tool/personal/project blocks ("puzzle pieces"), roles can combine; assistant drafts employee rules from workflow description; precedence hard safety > admin policy > role/tool > personal; conflicts shown. PM starter blocks in `docs/WORK_RULES.md` §8–§9 | accepted |
| 2026-12-25 | **External catalog scope now = transcription only; sandboxed external-tool class (D23):** translation/search/verification are agent-native; email/messenger are employer integrations; external tools isolated in built-in safe sandbox with data-security guarantees, on-prem option; critique: Docker Desktop admin conflict with portable v1 → sandbox abstraction (native ASR sidecar v1, container/on-prem optional) | accepted / open |
| 2026-12-25 | **Company regulations as first-class knowledge source (D24):** agent ingests company regulations/instructions/policies (employee-provided files / corporate directories / future MCP source), extracts structured company rule blocks with exact clause citations/version/effective date/owner; uses for answers/checks/reminders/onboarding; official regulations non-editable by employee, conflicts shown, no invented legal conclusions, local/access control; feeds new-hire adaptation (D18) | accepted |
| 2026-12-25 | **Trusted-model paradigm + red-letter notice/consent (D25):** employee connects an LLM they trust (company-approved internal model allowed for any work docs) or bears responsibility for model choice; untrusted external tools remain separate sandboxed class; first launch/model change shows prominent plain-language notice: which model/provider receives data, what may leave computer, user responsibility; explicit consent recorded/audited; no hidden routing; local-only mode labelled. Docs: `docs/TRUST_AND_RESPONSIBILITY.md` | accepted |
| 2026-12-25 | **Market/strategy assessment (noted):** regulations Q&A + onboarding is already a category (Yandex 360 Alice AI for Business, GigaChat Business, Glean, Sana/Workday, Guru, Moveworks/Leena, Cohere North, MS Copilot, RAG compliance bots); killer features = combination of work rules/rule-cited fuse, continuous work profile/goals, regulations as active operating knowledge, function→tool learning of internal tools, employee-owned local-first/trusted-model harness, measurable new-hire acceleration; personal tool/pilot now rational; startup/income only after pilot proof + enterprise layer later | noted / strategy |
| 2026-12-25 | **Working format & short roadmap:** author gives vision formulations; assistant maintains conceptual model, resolves contradictions, keeps a one-page roadmap in `docs/ROADMAP.md`; reflect together before deciding | accepted |
| — | Transcription in MVP: local-first or cloud by default | open |

---

## 4. Open questions and next steps

> The actual task backlog lives in `docs/BACKLOG.md` (the main source of truth for tasks).

- [x] UI v1: local web app (React + Vite); later — Tauri 2 desktop for macOS/Windows.
- [x] MVP stack and repository structure fixed in `docs/STACK.md`.
- [x] Storage schema and workspace layout implemented (`apps/server/migrations/0001_init.sql`; raw/events/views/artifacts conventions in code and concept ch. 3).
- [x] Skill framework + docs (`skills/*/SKILL.md`), runner, and two built-in skills: `meeting-minutes`, `project-vector`.
- [ ] Resolve v0.4 open product questions in `CONCEPT.MD` §10 (what "organize my work" means concretely, Planograph/Outlook priorities, onboarding interview content and continuous discovery loop, proactivity level, Slice A scope and go/no-go criteria).
- [ ] Follow `docs/ROADMAP.md` (Stage 0: work-profile/goal model, Harness Context Manifest v0, rulebook/capability catalog v0, onboarding script, Slice A scope).
- [ ] Run the thin Slice A (personal work assistant for the author) on real projects to test rationality/value before building later slices.
- [ ] Decide the contested management-analytics/consent question before any merged company profile layer (what employee sees/hides/opts out; aggregated vs individual; no performance scoring).
- [ ] Update `docs/BACKLOG.md` to reflect the v0.4 direction (after Slice A scope is agreed).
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

**Components (v0.4 draft):**
- UI (desktop/web): employee assistant/copilot + work surfaces (calendar, projects Gantt↔Kanban, meetings/transcripts, people/org, signals/inbox, approvals) + plain-language onboarding
- Daemon / API
- Agent core: ready-made work agent — versioned rulebook/skills/playbooks, values/policies, goal orientation, task→function→tool planner (ADR-0004), onboarding behavior; portable across harness instances via harness context manifest + agent–harness contract (ADR-0005)
- Harness core: standardized personal runtime — harness context manifest, capability catalog + tool-binding registry, memory service, skills runner, MCP client/server, connector registry, scheduler/triggers, approvals, audit; start from agent rulebook/skills + thin runtime, work surfaces grow around it
- Onboarding & profile service: plain-language interview, employee profile, org links, tool discovery/connection guidance
- Connector framework: API skills, MCP, local desktop adapters (Outlook desktop), learned connectors for unknown/self-built systems (ADR-0003); token storage in OS keychain; tests/fallbacks
- Calendar service: internal planning calendar + calendar safety/publish workflow + Outlook sync adapter (desktop/Graph/ICS)
- Agent-first planning service: activities/dependencies/milestones/resources as agent state; read-mostly Gantt↔Kanban/resource views; Planograph/MS Project integration (not replacement)
- Knowledge/graph service + memory engine (GrayMatter-like; employee/org/project graph, temporal facts, provenance, retrieval, checkpoints)
- Meeting orchestrator: pre-meeting brief, agenda/invite drafts, transcript capture, outcomes
- ASR worker (faster-whisper / GigaAM + diarization; cloud optional)
- Future (conceptual, not v1): A2A connected harnesses, team/company server, SSO/RBAC/admin registry

**Storage (v0.4 draft):**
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

- Before making changes, read `README.md`, `CONCEPT.MD`, `docs/STACK.md`, `docs/ADR-0002-GRAPH-STORAGE.md`, `docs/ADR-0003-INTEGRATIONS.md`, `docs/ADR-0004-AGENT-CORE.md`, `docs/ADR-0005-AGENT-HARNESS.md`, `docs/ADR-0006-WORK-RULES.md`, `docs/WORK_RULES.md`, `docs/TRUST_AND_RESPONSIBILITY.md`, `docs/ROADMAP.md`, and `docs/BACKLOG.md`; check the invariants in section 2. `CONCEPT.MD` is canonical where other documents conflict.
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
- See `CONCEPT.MD` §15 (note for independent reviewer) and supporting ADR/work-rules/trust docs for details.
