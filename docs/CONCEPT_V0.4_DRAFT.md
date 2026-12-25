# ProjAgent — Working Concept v0.4 (Personal Work Assistant / Work Harness)

> **Status:** working draft v0.4 — December 25, 2026 — living concept, updated
> as the author refines the vision. No new code is being written during this
> concept session.
>
> **Basis:** the author's vision and follow-up decisions on 2026-12-25
> (captured in §2). This draft supersedes the previous working drafts
> (`docs/CONCEPT_V0.3_DRAFT.md` in git history) and the conflicting parts of
> [`CONCEPT.MD`](../CONCEPT.MD) (v0.2). Accepted decisions are recorded in
> [`AGENT.MD`](../AGENT.MD).
>
> **Related:** [`CONCEPT.MD`](../CONCEPT.MD), [`AGENT.MD`](../AGENT.MD),
> [`docs/STACK.md`](./STACK.md) (ADR-0001),
> [`docs/ADR-0002-GRAPH-STORAGE.md`](./ADR-0002-GRAPH-STORAGE.md) (storage),
> [`docs/ADR-0003-INTEGRATIONS.md`](./ADR-0003-INTEGRATIONS.md) (tools and
> onboarding), [`docs/ADR-0004-AGENT-CORE.md`](./ADR-0004-AGENT-CORE.md) (agent
> rules/skills and function-to-tool delegation),
> [`docs/ADR-0005-AGENT-HARNESS.md`](./ADR-0005-AGENT-HARNESS.md) (ready-made
> agent + standard harness contract/context manifest),
> [`docs/WORK_RULES.md`](./WORK_RULES.md) (employee-facing work rules),
> [`docs/ADR-0006-WORK-RULES.md`](./ADR-0006-WORK-RULES.md) (rule-cited action
> gate), [`docs/BACKLOG.md`](./BACKLOG.md).

---

## 0. TL;DR

**ProjAgent is an open-source, installable personal work assistant — a work
harness for an employee.** You install it on your computer today. It starts
empty and "green": it interviews you in plain language (what you do, your
position, responsibilities, projects, manager/colleagues, which tools you use),
connects to your working tools via API skills, MCP or local desktop adapters,
learns your corporate context and becomes a ready-to-use assistant that helps
you organize your work within your job responsibilities. It is designed for a
world where corporate tools proliferate — including in-house and agent-built
systems whose only interface may be MCP — so learning an unknown system is a
core capability, not an add-on.

- **First release = single-user personal desktop app**, local-first. It is not a
  company-wide network layer and not an enterprise platform rollout. The
  connected network of harnesses is a future vision (§6).
- **First pilot = the author alone**, with project management as the first
  domain. The product is not IT-only and not limited to project managers.
- **The harness sits above applications, it does not clone them**: Microsoft
  Outlook (desktop first), Planograph (internal corporate PM system developed
  in-house, MS Project-like, with its own API), messengers, mail, project
  systems, documents are external tools the agent uses.
- **Agent core = rules/skills + function-to-tool delegation**: the harness may
  start as a set of rules/explanations/skills for the agent (ADR-0004). The
  agent receives the essence of a work task, understands which **functions**
  are needed (read calendar, prepare meeting, update project plan, send
  message, find document...) and delegates them through the application the
  user uses for that function. Application names are bindings, not hardcoded
  product knowledge.
- **Ready-made agent + standard harness (ADR-0005)**: the product is a
  ready-made work agent that already knows how to help an employee (rules,
  skills, playbooks, values), landing in a standardized ProjAgent harness on
  the employee's computer. The agent reads the harness context (who the user
  is, role, projects, tools, permissions) and adapts; its goal is to help the
  worker achieve their work goals — while the human decides.
- **Unknown systems are learnable — and the long tail is the norm**: the
  assistant can learn to work with a system it knows nothing about from the
  user's simple description, the system address/docs/API and credentials the
  user provides. Many future corporate tools will be self-built or agent-built;
  often their only interface will be an MCP server (or a simple API/CLI). The
  harness must not depend on a prebuilt connector catalog; integration-by-
  learning (MCP/API/skills + human guidance) is a core capability.
- **Plain-language UX**: ordinary employees are never asked about OAuth, MCP,
  API keys or scopes. The system asks simple leading questions, chooses how to
  connect, guides the user through sign-in/confirmation, and stores credentials
  securely.
- **Human decides, assistant organizes**: agents do not decide for people and
  do not act toward managers on their own. The assistant helps the employee
  organize work and suggests actions ("here we need to request resources for
  this person"); the person approves external actions.
- **Memory**: graph-shaped knowledge model (people, org, projects, activities,
  meetings, documents, transcripts, decisions, commitments, risks, tools) on
  SQLite for local-first (ADR-0002), with temporal facts, provenance and
  GrayMatter-like retrieval/checkpoints.
- **Safety for calendar/actions**: the assistant plans/proposes; the user
  confirms; only then do events, invitations or changes get published to
  Outlook/Planograph or sent to people.

---

## 1. Why this direction

### 1.1. The author's pain (verbatim context, structured)

The author uses a coding-agent harness (OpenCode) at work today. To make it
useful for work, a lot of manual customization is required:

- opening the calendar and reading mail takes too much time;
- teaching the harness to use the corporate messenger takes even more time;
- the harness has no idea that the user is an employee of a company, what
  position they hold, who their manager is, what projects they work on;
- it does not help organize work; today it is a "bare tool" the user must
  customize for hours.

The author wants a **ready-to-use tool**: launch it, it is empty/green, it asks
who you are and what you do and which tools you use, fills its knowledge base,
and becomes an autonomous work assistant that helps organize work in the
corporate environment.

### 1.2. Product thesis

> **ProjAgent is an open-source personal work harness for employees.** It
> bootstraps itself through a plain-language onboarding interview, learns the
> employee's role, organization and tools, connects to corporate systems via
> API skills, MCP and local desktop adapters, and helps organize the employee's
> work — with human approval for external actions.

Long-term vision: a **connected network of harnesses** inside a company. A
decision made by one person (for example, a project manager assigning an
employee to a piece of work) appears as a request in another employee's
harness; the other person decides. Agents do not make decisions for people.
Future internal approval/resource-request mechanisms are built around human
decisions (§6).

### 1.3. Confirmed author decisions (2026-12-25)

| # | Decision |
|---|---|
| D1 | **First version = personal employee assistant (work harness)**, installed on the user's computer and usable today. Not a global/network layer, not a company-wide platform rollout in v1. |
| D2 | **Pilot = the author alone.** Project management is the first domain because the author works on projects; the product is not IT-only or PM-only. |
| D3 | **Onboarding is plain-language.** The system asks simple questions about role, duties and tools, figures out the rest itself and guides connections. Ordinary employees are not asked about OAuth, MCP, API keys or scopes. |
| D4 | **Integrations via MCP + API + skills** (and local desktop adapters where appropriate); the harness emulates/assists the employee's work with tools instead of cloning them. First tools: **Microsoft Outlook desktop** and **Planograph** (MS Project-like corporate PM system with its own API). The harness must be able to learn a system it knows nothing about. |
| D5 | **Human decides, agent organizes.** Agents do not assign work to real people or contact managers on their own. The assistant suggests ("here we need to request resources for this person"); the person decides. Future connected harnesses transmit human decisions as requests; future internal approval mechanisms are conceptually reserved. |
| D6 | **Prior decisions retained:** broad audience (not IT-only); graph-shaped memory on SQLite (ADR-0002); agent-first internal planner as agent state with read-mostly Gantt/Kanban/resource views; calendar safety (agent proposes → user confirms → publish to Outlook/Google); skills + MCP project harness; open-source Apache-2.0, local-first, BYO model. |
| D7 | **Living documentation:** decisions are recorded and the concept is iteratively revised. |
| D8 | **Agent core is function-first:** the agent understands the essence of a work task → decomposes it into functions (capabilities) → delegates each function through the application the user uses for it. Tools are interchangeable bindings; there is no hardcoded knowledge like "MS Project = these screens". The product can start from agent rules/skills/explanations + a thin runtime rather than a heavy harness app (ADR-0004). |
| D9 | **Product unit = ready-made work agent + standard ProjAgent harness (ADR-0005).** The agent carries built-in knowledge/rules/skills of how to help an employee work and achieve work goals; the harness is the standardized personal environment it lands in (profile/org/projects, memory graph, tool bindings, approvals, surfaces). The agent "recognizes" the harness context and adapts; it comes to the employee's computer via the installed harness; human decides, agent organizes. |
| D10 | **Work goals = the tasks an employee performs at their workplace, discovered adaptively and updated continuously.** Every position has a recognizable scope of work, but it varies per person (roles may be combined, scope may expand). The agent interviews the user at start to build their individual set of tasks/goals and continues collecting/refining it during work: new tasks/questions may signal expanded responsibilities → agent proposes new functions/capabilities/bindings and updates the work profile. Never assume a fixed role dictionary; always confirm with the employee. |
| D11 | **Continuous work-context awareness is a first-class, permanent agent responsibility (not just onboarding).** One of the agent's core functions is to continuously assess what the employee it assists is doing and which goals/tasks they are solving, and to adapt its work profile, priorities, suggestions, functions and behavior to that. Boundaries: it is assistance context, not performance scoring or surveillance; assessment happens within granted access, is visible/confirmable, and can be paused; the agent proposes changes, the employee confirms; no reports to managers about employee performance. |
| D12 | **Agent self-identity, harness-environment assessment and universal tool control.** The agent is a ready-made work assistant with a clear purpose ("I help an employee at their workplace; I learn what they do and help them reach work goals"). Waking up in a harness, it assesses the harness environment: its capabilities/limitations, which tools exist, which critical tools are missing and which functions cannot be achieved (e.g. no real browser access). The agent does not assume reliable integrations: it chooses how to control each application itself — API, MCP, browser automation or GUI/computer use (clicking on screen) — and on incidents (API changed, tool broke) discovers new docs and updates its skills. External actions remain behind approvals. |
| D13 | **Users and business model first:** the first users/buyers are **employees**, starting with the author automating his own work; most likely a **free open-source local product** for any employee who wants to use it locally. Enterprise layer is for future years (not designed now). |
| D14 | **Human-in-the-loop dialogue, action risk classes and responsibility.** The agent always works together with the human and never acts unbeknownst to them; interaction is like talking with a colleague (asks, explains, answers). Actions are pre-classified by risk: **safe / risky / extremely dangerous**; risky and dangerous actions require explicit confirmation with a clear explanation and/or other safeguards. **Responsibility for the work always lies with the employee using the app** ("if a tractor driver hits a pole, the tractor is not guilty"). |
| D15 | **Agent identity vs computer-use agents (working clarification, 2026-12-25):** the product is an **artificial assistant personality** with full understanding of its function and a clear/transparent work method with the human, strong orientation in any harness, broad tool horizon, and no tight coupling to a specific architecture. It is **not** defined by "clicking on screen" like cowork/computer-use agents that operate apps they do not understand. Open tension to resolve: earlier the author said the agent should click/use GUI when API/MCP are absent; working interpretation — computer use is only a low-level execution channel under the agent's function/tool understanding, not the agent's identity. |
| D16 | **Not a clicker — collaborative task-solving.** "Clicking on the screen" is only a technical detail of how an action may be executed. The agent helps solve work tasks as a whole: it discusses the task with the human, clarifies, agrees, gets confirmation, and only then performs the action (e.g. sends an email with a subject/recipient/body after the human agrees). It does not mechanically translate a verbal command into screen clicks; the product is joint human–assistant work. Technical channel (API/MCP/browser/GUI) is secondary and chosen as needed. |
| D17 | **Use an existing harness first (OpenCode as candidate); own harness postponed.** No separate custom harness is built now. Take OpenCode (or another existing agent harness) as the base if it can be extended to the product's goals. Postpone building our own harness until we understand what existing harnesses lack / what is hard to modify. Product focus = the agent's work method, knowledge, skills, memory/tool layer and onboarding; harness implementation is replaceable. |
| D18 | **New-employee adaptation accelerator (future idea).** A new hire (e.g. a project manager who does not yet know the company's project-management specifics) should use the assistant to get oriented in company context fast: reduce immersion/adaptation time from ~3–6 months to ~2–4 weeks. The agent helps learn company rules, people, projects, documents, meetings/rituals and tools; this is a future role/scenario to design. |
| D19 | **Transparent employee work rules + rule-cited safety fuse (ADR-0006).** The product has a visible, plain-language, editable "how I work with you" settings document: the employee can read it to understand why the agent behaved a certain way, or edit it when behavior does not match expectations; the agent can also be asked "why did you do that?" and answers based on the rules. Rules = product settings, not technical config. Before executing a decision/action the agent checks the applicable rule(s) and cites them in plain language; conflicts/uncertainty → ask; risky actions still require confirmation; rule changes are versioned/audited. Hard safety/consent rules are separate from editable preferences. |
| D20 | **OpenCode as the experimental base harness; own harness later.** Use OpenCode now (it already works and is extensible via plugins/open-source libraries) to start testing/analyzing/running experiments, while recording what does not fit (it is dev-centric). The agent detects which harness it lives in and honestly warns the employee about limitations/functions that will be hard or require extra setup (e.g. Docker). Plans/learnings later migrate into our own harness certified for the product; not every harness fits, and the agent must know and adapt to the current one. |
| D21 | **External solutions/plugins catalog (future idea, for critique).** A catalog of external tools/plugins (e.g. meeting recording/transcription — essential for PMs) where anyone can contribute plugins; agents can browse the shared catalog/read plugin descriptions; the employee chooses what and how to use, with the possibility to sell/develop/customize solutions. Security, trust, quality, permissions and discovery risks are explicitly open. |
| D22 | **Rules as composable blocks ("puzzle pieces") by role; assistant drafts rules from the employee's work description.** No single universal rule set: core blocks (safety/honesty/dialogue/memory/privacy), role packs (PM, accountant, HR...), tool blocks, personal blocks, later project/context blocks; roles can combine. The employee should not have to invent rules: describe how they work and what help they expect; the assistant drafts the rules (see `docs/WORK_RULES.md` §8–§9), the employee reviews/corrects. Precedence: hard safety > company policy (future) > role/tool > personal; conflicts shown, never resolved silently. |
| D23 | **External catalog scope for now = meeting transcription only; sandboxed external-tool class.** Transcription is the main, hardest, most compute/infrastructure-heavy external tool (recordings, ASR, storage). Other needs (translation, web search, checking technical claims/standards) are done natively by the agent; email/messenger are employer-provided integrations/connectors, not catalog plugins. All external tools/plugins must run isolated in a safe sandbox (author's idea: built-in Docker-like sandbox isolated with the harness) with strong data-protection/security guarantees, data stays local/controlled; allow on-prem solutions. Catalog is a class of external tools with permissions/sandbox guarantees, not an open marketplace now. Critique note: Docker Desktop needs admin/virtualization and conflicts with v1 "Windows without admin rights / portable app"; use a sandbox abstraction — native isolated ASR sidecar (whisper.cpp/ONNX) for personal v1, container/on-prem sandbox as optional/enterprise; egress off by default, only audio/files access, consent/retention. |
| D24 | **Company regulations as a first-class knowledge source (author insight: "golden vein").** Large companies run on regulations/documents; it is hard for a human to know and understand all of them, while an agent can ingest them, extract what matters and use it to help the employee follow their job duties. At start, the agent asks the employee for company regulations/documents or searches corporate directories (files/SharePoint/Confluence/HR portal); if it has no access, it requests them. In the future corporate/standalone solution, the source may be an MCP/company system. This directly feeds the new-employee adaptation accelerator (D18: 3–6 months → 2–4 weeks): knowing regulations makes helping the employee follow their job instructions much easier. |
| D25 | **Trusted-model paradigm and explicit responsibility notice.** The user connects an LLM they trust; the author's company already has its own approved model and employees are allowed to use it with any work documents. The product does not treat the chosen model as untrusted by default: the employee trusts the model they connected or bears responsibility for that choice. External untrusted tools/plugins remain a separate sandboxed class (D23). Nevertheless, the product must show a clear, prominent ("red letters") notice at first launch and when changing the model: which model/provider receives data, what may leave the computer, that the user is responsible for trusting the chosen model, and require explicit consent; record the consent/audit. No hidden sending to other models/services. |

### 1.4. What ProjAgent is not

- Not a company-wide multi-user platform or global network in v1 — that is the
  future vision (§6).
- Not a clone of Outlook, MS Project or Planograph. It uses them as tools and
  provides lightweight internal state/views where useful (calendar planning,
  agent-first plan, meeting archive, people/resources).
- Not an autonomous agent that makes decisions for people or contacts a
  manager/colleague without a human decision and approval.
- Not IT-only and not limited to project managers.
- Not a construction kit requiring the employee to configure OAuth/MCP/scripts.

---

## 2. User experience and core loop

### 2.1. First launch ("empty and green")

1. User installs the desktop app (target: portable/local app for macOS and
   Windows; local data workspace; model provider can be chosen in simple terms
   or preconfigured).
2. **Adaptive onboarding interview** in plain language (not a fixed
   questionnaire):
   - "Чем вы занимаетесь? Какая у вас должность и обязанности?"
   - "Какие задачи вы обычно решаете в течение недели/месяца? Что является
     результатом вашей работы?"
   - "Совмещаете ли вы несколько ролей/зон ответственности?"
   - "Над какими проектами работаете? Какие задачи/зоны ответственности?"
   - "Кто ваш руководитель, с кем вы чаще всего работаете?"
   - "Какими рабочими системами пользуетесь?" (Outlook, Planograph,
     мессенджер, почта, файлы, другие)
   - "Что для вас в работе самое важное/что чаще всего забывается?"
   - Preferences: working hours/time zone, language, level of proactivity,
     what actions require confirmation (default: all external actions).
   - The agent proposes hypotheses from the role, documents and connected
     systems and asks the user to confirm/correct; gaps stay `(to confirm)`.
3. **Guided tool connection**: for each tool the app proposes a simple flow
   ("Подключим Outlook? Сейчас откроется окно входа Microsoft" / "Укажите
   адрес Планографа и как вы в него входите — я разберусь дальше"). The system
   chooses the technical method (local desktop adapter, API skill, MCP, OAuth
   or user-provided token), handles errors, explains in plain words.
4. **Profile, goals and graph bootstrap**: the assistant builds the employee
   profile, individual work goals/tasks, role(s), org links, projects, tools and
   preferences; asks only what it cannot find; marks unknowns `(to confirm)`
   and updates as it learns.
5. **First value in the first session**: calendar/meeting brief, current
   tasks/plan, email/meeting summary, reminders, or a concrete work
   organization suggestion — not a blank chat.

### 2.2. Work goals and continuous role discovery

The author's clarification (2026-12-25): **work goals are the tasks an employee
performs at their workplace.** A project manager can describe their goals
personally; an accountant describes their own functions; every position has a
recognizable scope of work, though it differs from person to person (roles may
be combined — e.g. an HR employee also covering another role). The agent's job
is to **interview the user at start and form the individual set of tasks and
goals**, and then **keep discovering them continuously**: when the employee
brings new tasks or questions, the agent notices that the scope may be
expanding and may need to add functions/capabilities.

Model:

- **Role(s) / position** — the employee may hold one or several roles; role
  templates are only starting hypotheses, never a substitute for the person's
  answers.
- **Individual work profile** — what this employee actually does: recurring
  tasks/functions, deliverables, stakeholders, tools, constraints, preferences.
  Built by adaptive interview + connected data + ongoing corrections; each item
  carries source/date/confidence and `(to confirm)` where needed.
- **Work goals** — concrete goals/tasks the employee is working toward now and
  periodically: project goals/milestones, assigned tasks, commitments, ad-hoc
  work requests, personal work goals. The agent maintains them with the user,
  helps clarify/break down/track them, and proposes next actions.
- **Functions/capabilities** — application-independent functions the agent can
  perform to help with goals (ADR-0004); linked to tools via bindings.
- **Continuous discovery loop**:
  `observe (new request/task/tool/repeated manual work) → propose ("похоже, у
  вас появилась новая задача/роль — добавить в профиль и научиться помогать?")
  → user confirms/corrects → update work profile/goals/functions → optionally
  learn tool binding/skill → deliver value → collect feedback`.
- **Never assume silently:** the agent may infer and propose, but the employee
  confirms scope/goal changes; the profile is editable and inspectable; private
  scopes respected.

This makes onboarding a **continuous process**, not a one-time wizard: the
agent's model of the employee's work evolves with the employee's real work.

**First-class permanent responsibility (D11):** one of the agent's core
functions — not a one-time onboarding feature — is to **continuously assess
what the assisted employee is doing and which goals/tasks they are solving,
and constantly adapt to it**. Concretely, the agent:

- keeps the current work context fresh: active projects, tasks, goals,
  deadlines, commitments, meetings, newly mentioned work, tools in use;
- notices changes and signals: new task/project/role, repeated manual work,
  missed/overdue commitments, scope expansion, new tool or source;
- adapts what it offers: prioritization in briefs, suggested next actions and
  functions, proposed profile/goal updates, proposed new skill/tool binding,
  reminders and proactivity level;
- keeps the loop safe: assessment uses only granted access, is visible and
  correctable, can be paused; it is **assistance context, not employee
  performance scoring or surveillance**, and the agent does not report
  performance to managers; profile/goal changes remain user-confirmed.

### 2.3. Daily work loop

```
Signals & tools (Outlook, Planograph, mail, messengers, recordings, documents)
        ↓
Remember & structure (graph: people, org, projects, activities, meetings,
                      decisions, commitments, risks, artifacts, tools)
        ↓
Organize (plan awareness, calendar planning, commitments, reminders, prep)
        ↓
Suggest / prepare (meeting brief, agenda, invites, resource requests,
                   reports, drafts)
        ↓
Human confirms → act (publish to Outlook/Planograph, send, update)
        ↓
Capture outcome (transcript, decisions, commitments) → follow up
```

### 2.4. What the assistant does in the first product slice (draft)

1. **Personal profile & gradually growing org context**: who the user is,
   position, responsibilities, manager, team, projects, tools, preferences;
   searchable org/people graph built from onboarding, connected systems and
   documents.
2. **Calendar & meetings**:
   - reads Outlook calendar; internal planning calendar/view; calendar safety
     (agent proposes changes/drafts; user confirms; then publish/create invite
     in Outlook);
   - pre-meeting brief: what to discuss, open items, previous decisions,
     mutual commitments, people context, suggested agenda;
   - meeting capture: record/import video/audio/transcript; minutes, decisions,
     commitments, risks, questions; past meetings archive with transcripts and
     citations.
3. **Work organization**:
   - commitments ledger and reminders ("you promised X by Friday");
   - awareness of projects/activities/milestones from Planograph and/or an
     internal agent-first plan (read-mostly Gantt/Kanban/resource views);
   - assistant suggestions: who to involve, what to ask, when to meet, what to
     request from the manager ("нужно запросить ресурсы этого сотрудника");
   - briefs/status reports/minutes/recaps in the user's templates.
4. **Tool work**:
   - Microsoft Outlook desktop: read calendar/mail, draft invitations/messages,
     publish after approval; local desktop adapter and/or Graph depending on
     environment;
   - Planograph: learn the system via its API/docs; read projects/tasks/
     milestones first; write/update via approvals;
   - framework for new tools via MCP, API skills and learned connectors.
5. **Memory**: graph-shaped memory of projects, people, meetings, decisions,
   commitments, risks, documents/transcripts and tools; citations, `(to confirm)`,
   corrections, temporal facts, provenance (ADR-0002).
6. **Safety & trust**: approvals for external actions, audit log, privacy
   scopes, credentials in OS keychain, no telemetry by default.

**Explicit non-goals for the first slice** (to be refined): connected network
of harnesses/A2A, manager approval workflows, company-wide SSO/RBAC/admin
console, team server/on-prem, full Gantt editor, mass email/messenger client,
all possible connectors, other employee roles beyond the author's pilot.

---

## 3. Onboarding, environment discovery and learning unknown systems

### 3.1. Plain-language principle

The user sees questions about their work, not about technology. The system is
responsible for:

- detecting which integration path is available (e.g. local Outlook desktop
  profile vs cloud sign-in; API/MCP/skill; local file/ICS fallback);
- guiding authorization in a browser or a simple confirmation;
- accepting an address/token if the system requires one, storing it in the OS
  keychain, validating it and explaining errors simply;
- deciding when to use MCP, API skill, local desktop adapter or learned
  connector;
- asking the user only for decisions/business context, never for OAuth/MCP/API
  implementation details.

### 3.2. Learning a system it knows nothing about (Planograph case)

The author's example: **Planograph** is an internal corporate project-management
system developed in-house, similar to MS Project, with its own API. The
harness/agent knows nothing about it beforehand. The intended flow:

1. User says: "We use Planograph for project management; here is its address;
   I'll provide access details when needed."
2. The system guides the user through entering the address and authenticating
   (simple prompts, secure storage; technical details handled internally).
3. The assistant discovers the API: reads available documentation/OpenAPI/help
   pages or probes endpoints, identifies projects/tasks/milestones/resources/
   users and read/write capabilities.
4. It creates/adapts a **connector skill** (capability description, schema,
   scripts/requests, tests) and validates it read-only against the live system.
5. It shows the user a simple summary of what it learned and asks confirmation
   ("Я научился читать проекты и задачи. Могу подготовить черновик изменения
   — вы подтвердите перед отправкой").
6. Writes/updates happen only via the approval queue; errors are visible and
   reversible; credentials stay in the OS keychain; audit records actions.

This "learn an unknown corporate system" capability is a core differentiator
and a core technical risk (see ADR-0003).

### 3.3. The long tail of unknown and self-built systems

The author expects a future with **many products the harness does not know**:
companies will use in-house systems, often built quickly by their own agents,
and the only thing such a system exposes may be an **MCP server** (or a small
API/CLI/scripts). There will still be some large global systems, but far fewer
than the long tail of local/self-built tools.

Consequences for the architecture:

- **No connector catalog dependency.** Prebuilt connectors for Outlook,
  Planograph, etc. are accelerators, not the architecture. The core competency
  is discovering/learning a system from its interface: MCP tool descriptions,
  OpenAPI/docs, CLI help, example calls, user instructions.
- **MCP as the most likely universal socket.** When an internal/agent-built
  tool exposes MCP, the harness connects as an MCP client, reads tool
  schemas/descriptions and maps them into skills/actions; APIs and local
  adapters remain equal citizens when MCP is absent.
- **Guided human-in-the-loop learning.** A non-technical user only says "we use
  this internal tool for X; here is the address/access"; the system discovers
  capabilities, proposes a generated/adapted connector skill, tests read-only,
  explains in plain words what it can do, and requires approval for writes.
- **Generated connectors are first-class but governed:** versioned, tested,
  sandboxed, least-privilege, auditable; untrusted content/docs are not
  instructions; write actions always behind approval; failures explicit and
  reversible.
- **The harness never requires the user to understand MCP/OAuth/API.** Those
  are internal plumbing choices the assistant makes and explains only at the
  level of "I connected to system X; I can read Y; I will ask before changing
  anything."

This capability is a core differentiator: large suites rely on connector
catalogs built for popular SaaS; a personal open harness can adopt the weird,
new or self-built tool a company actually uses.

### 3.4. Agent core: task → function → tool binding

The author's framing: maybe it is not even a heavy "harness" we start with —
maybe it starts as a **set of rules/explanations/skills for the agent**. The
agent does not know "Microsoft Project" or "Planograph" by name; it receives
the **essence of the work task** and understands that certain **functions**
need to be performed (read a calendar, prepare a meeting, read/update a project
plan, send a message, find a document, remind about a commitment, prepare a
status report). The user/system tells the agent **which application to use for
that function**, and the agent delegates execution through that application.

Model (ADR-0004):

- **Function/capability catalog**: application-independent definitions with
  plain-language descriptions, input/output semantics, permissions, write/risk
  flags, approval policy, evidence rules and fallbacks.
- **Tool/application binding**: maps functions to concrete operations of a tool
  (API skill, MCP tool, local desktop adapter, learned connector). Multiple
  tools may implement the same function; selection follows user preferences,
  policies, availability.
- **Agent rules/skills**: versioned explanations/instructions for onboarding,
  task decomposition, tool selection, memory/provenance, safety/approvals,
  output formats. They are testable (schemas, fixtures, evals).
- **Explainable chain**: task → functions → chosen tool(s) → proposed action →
  approval → result; the user can see and correct the delegation.

Starting from rules/skills + function→tool bindings keeps the core thin and
portable: the UI (assistant, calendar/meeting/project surfaces) grows around
this core; a new internal tool is a new binding, not a core rewrite.

### 3.5. Agent and harness model: a ready-made work agent in a standard harness

The author's framing (2026-12-25): the product is a **ready-made agent that
already has the knowledge of how to help an employee at work**. It comes to a
person's computer, lands in a **ProjAgent harness** (the harness is part of our
product), understands roughly which harness it is in, and its goal is to help
the worker achieve their work goals.

- **Agent** — the ready-made work assistant: versioned rules, skills,
  playbooks and knowledge of how to help an employee organize work (clarify
  goals, plan, prepare meetings, track commitments, report status, delegate
  through tools), plus values/policies (honesty, citations, no decisions for
  the human, approval before external actions). It is not an empty generic
  chat: the "how to help a worker" methodology is part of the product.
- **Harness** — the standardized personal runtime/workspace on the employee's
  computer: profile/org context, employee/project memory graph, tool
  bindings/connectors, approvals/audit, scheduler, work surfaces (assistant,
  calendar, meetings, projects, people). Harness instances share a standard
  contract so any ProjAgent agent can operate in any of them.
- **Harness context manifest** — the stable context the agent reads when it
  "lands": harness id/mode/version, company/org, user profile/role/
  responsibilities, projects, language, connected tools and function
  bindings, permissions/approval policy, memory scopes, current work
  goals/tasks. In a fresh "green" harness many fields are empty; the agent
  runs plain-language onboarding to fill them in and updates them over time.
- **Agent–harness contract** — the harness provides services (memory read/
  write, capability catalog, tool execution bindings, approvals, audit,
  scheduler, surfaces); the agent provides goal understanding, task→function
  decomposition, rules/skills, explanations and proposed actions. They evolve
  independently: agent rules/skills can update without rewriting the harness,
  and the harness can host updated/other agents later.
- **Goal orientation and continuous adaptation** — the agent maintains the
  worker's work goals (role, projects, tasks, commitments), **continuously
  assesses what the employee is working on and which goals/tasks they are
  solving**, and adapts its profile, priorities, suggestions and behavior to
  that; it helps achieve goals: clarify, break down, prepare, remind, track,
  report, suggest next steps. It suggests and prepares; the human decides; it
  is assistance context, not performance scoring or surveillance.
- **Self-identity and environment awareness** — the agent knows its purpose
  ("I am an employee's work assistant; I learn what the worker does and help
  them reach work goals"). Landing in a harness, it assesses the harness
  environment: capabilities and limitations, existing/missing tools, functions
  it cannot achieve, and decides how to control each application itself (API,
  MCP, browser automation, GUI/computer use).
- **"Comes to the computer"** — v1: the employee installs the app; the agent
  starts in a fresh harness and bootstraps through onboarding. Future:
  company/IT may provision a harness/agent onto an employee's computer with
  transparency, consent and policies. An agent never acts on another person's
  computer/harness without explicit authorization (future connected harnesses
  transmit requests; the other person decides).
- **Continuity and ownership** — agent profile, skills/rulebook version and
  memory belong to the employee: export/import/migration between computers or
  harness instances is a design requirement; versioned agent/rulebook updates
  are auditable.
- **Trust, dialogue and responsibility** — the agent works together with the
  human like a colleague and never acts unbeknownst to them. Actions are
  pre-classified as **safe / risky / extremely dangerous**; risky/dangerous
  actions require explicit confirmation with clear explanation or other
  safeguards (dry-run/preview, limits, safe stop). **Responsibility for work
  always rests with the employee using the app** (the "tractor principle": if
  a tractor driver hits a pole, the tractor is not guilty). Transparent local
  presence, least privilege, user-controlled connections and data, no
  surveillance.

### 3.6. Agent wakes up in a harness: environment assessment and universal tool control

The author's framing (2026-12-25): the product wakes up in a harness, understands
where it works, assesses the harness environment first — which tools exist,
which are missing/critical, which functions it cannot achieve (e.g. the current
harness cannot provide real browser access) — and then acts accordingly.

- **Harness capability/limitation assessment** is part of the harness context
  manifest and the agent's startup routine: available surfaces/access, existing
  tool bindings, missing critical tools, constraints, and functions currently
  unreachable. The agent reports gaps in plain language and proposes how to
  close them (learn a tool, connect an app, ask for access, use another
  channel).
- **No assumption of reliable integrations.** The author's real work today:
  Outlook desktop has no MCP; the agent reads it via browser manipulation;
  Planograph is internal; APIs change. In the product's future the author does
  not assume stable integrations at all: the agent must find how to operate
  each application itself — API, MCP, browser automation, or GUI/computer use
  ("click on the screen for me").
- **Universal control channels** (in preference order decided by the agent per
  tool/context, not hardcoded in core): MCP → API skill → browser automation →
  GUI/computer use (clicking/typing on screen) → human-assisted fallback.
  Computer use is a first-class capability where APIs/MCP are absent, not an
  afterthought; it is technically hard and risky (wrong clicks, security), so
  it runs with approvals/dry-runs where possible, visible actions and audit.
- **Incident-driven re-learning.** The agent does not constantly re-read docs;
  on an incident/change (API changed, UI changed, call failed) it discovers the
  new docs/interface, updates its skill/connector, validates read-only first,
  and reports what changed. It must not simply tell the employee "I can't do
  that" because a tool changed.
- **Skills/tooling box.** Agent = assistant knowledge/rules/prompts + memory
  (GrayMatter-like) + skills/tool playbooks, packaged so it can be placed into
  a harness ("box") and start working there.

### 3.7. First tools

| Tool | First target (draft) | Integration approach (concept) |
|---|---|---|
| **Microsoft Outlook desktop** | calendar read; meeting briefs; draft invitations/messages; publish after approval; mail read/search | Local desktop adapter (e.g. already-authenticated desktop client via OS automation/COM on Windows, AppleScript/Graph fallback on macOS), and/or Microsoft Graph with guided sign-in; ICS/file fallback. The user sees only a simple sign-in/confirmation. |
| **Planograph** (internal corporate PM system developed in-house, MS Project-like, own API) | discover projects/tasks/milestones/resources; read plan; prepare updates; later write via approval | Unknown-system learning flow: address + authentication guided by app; API docs/OpenAPI discovery; generated/learned connector skill; read-first validation; writes via approvals. Treated as a proprietary internal system with its own API — no prebuilt connector assumed. |
| Messengers / mail / other systems (later) | read-only intake, digests, drafts via approval | MCP/API skills/local adapters, added through the same guided connector onboarding. |

### 3.8. Company regulations as first-class knowledge

The author's insight (D24): corporate work is built around **regulations**
(регламенты), instructions, policies, forms and standards. A human cannot hold
all of them in mind; an agent can absorb them, extract the important parts and
help the employee follow their duties.

- **Acquisition at start:** if the agent has no access to regulations, it asks
  the employee for company documents/regulations or searches corporate
  directories (shared files, SharePoint/Confluence/HR portal, etc.) within
  granted permissions. Fallback: employee uploads files. Future: corporate
  MCP/company system as the source.
- **Processing into usable knowledge:** parse documents (PDF/DOCX/MD/HTML),
  extract structured company rule blocks — role obligations, approval chains,
  required forms/templates, deadlines, responsible people/units, mandatory vs
  advisory, exceptions, where/when they apply; link them to roles, functions,
  projects and tasks; keep **citations to exact clauses/sections and source
  version/effective date/owner**.
- **Use:** answers "what should I do in situation X?" with steps + clause
  citation + contacts; reminders of obligations/deadlines; checks drafts/actions
  against regulations; proposes correct forms/approval routes; helps a new
  hire learn company rules/practices.
- **Trust and boundaries:** official regulations are company-owned, not
  editable by the employee (the employee can flag "outdated/wrong"); the agent
  must show the original clause and not invent legal/compliance conclusions;
  conflicts/ambiguity → show both and ask; regulations may be internal/sensitive
  → local storage/access control, no sending to cloud LLM without permission.
- **Relation to work rules (D19/D22):** company regulations form company/policy
  blocks in the rule hierarchy (hard safety/legal > company regulations/admin
  policy > role/tool > personal preferences); employee work rules remain
  personal settings and cannot silently override official regulations.
- **Critique/risks:** regulations are often outdated/contradictory/huge/legalese;
  need versioning/effective dates/owner and stale-knowledge flags; legal
  liability stays with the company/employee (agent is not legal advice); access
  discovery may be hard; start with a narrow set (e.g. PM role regulations) and
  a simple ingestion/citation format, not the whole corporate library.

### 3.9. Model trust, data flows and user responsibility (D25)

- The author's paradigm: the employee connects an LLM they trust (e.g. a
  company-approved internal model that is allowed to process any work
  documents) — or bears responsibility for choosing that model. The product is
  built for the trusted-model case; untrusted external tools/plugins remain a
  separate sandboxed class (D23).
- **Red-letter notice & explicit consent:** at first launch and whenever the
  model/provider changes, show a prominent plain-language warning: which
  model/provider will receive data, what data may leave the computer (mail,
  calendar, regulations, transcripts, memory), that the employee is
  responsible for trusting this model/account, and what is not sent anywhere.
  User must explicitly confirm; consent is recorded in audit/profile.
- **No hidden routing:** all model calls go only to the configured/trusted
  model; switching models/providers re-confirms; optional local-only mode is
  clearly labelled.
- **Company context:** a company may preconfigure an approved model as the
  default and mark it as permitted for internal documents; standalone users
  choose their own model and take responsibility.
- **Still true regardless of trust:** the agent does not invent legal
  conclusions, cites regulation clauses/sources, keeps an audit trail, and
  external actions still follow risk classes/approvals/responsibility (D14).

---

## 4. Memory and knowledge model

- **Graph-shaped domain model** (ADR-0002): entities + typed directed
  relations + temporal validity + provenance + status/confidence.
- Core entities: Person/Employee, Position/OrgUnit, Manager relation, Project,
  Activity/Task, Milestone, Meeting, CalendarEvent, Artifact/Document,
  Transcript/Segment, Decision, Commitment, Risk/Issue/Question, MessageThread/
  Email, Tool/Connector, Signal.
- Edges: works_on, reports_to, member_of, owns, assigned_to, participates_in,
  part_of, depends_on, decided_in, made_by, owed_by/owed_to, evidenced_by,
  supersedes, related_to, scheduled_as, uses_tool, etc.
- **Layers**: raw sources (verbatim) → graph facts/relations → derived views
  (Project Vector, plans, briefs, reports, org views) → agent memory
  (preferences, routines, checkpoints, GrayMatter-like facts and retrieval).
- **Trust**: every extracted fact cites a source (quote/timestamp/file);
  gaps stay `(to confirm)`; corrections append/supersede; no invention;
  private scopes; memory browser/corrections.
- **Storage**: SQLite (WAL, FTS5, later `sqlite-vec`) behind a repository
  abstraction for local-first; PostgreSQL/server mode future for team/company
  (ADR-0002). No separate graph DB engine in v1.

---

## 5. Architecture (concept level)

Existing skeleton (Bun + Hono + zod + Drizzle/SQLite, React + Vite, Python ASR
worker, Tauri target, OpenAI/DeepSeek/Ollama provider layer) remains; v0.4
adds/reorients:

- **Agent core**: ready-made work agent — versioned rulebook/skills/playbooks,
  values/policies, goal and task→function→tool planner (ADR-0004), onboarding
  behavior; portable across harness instances via the harness context manifest
  and agent–harness contract (ADR-0005).
- **Harness core**: standardized personal runtime — harness context manifest,
  capability catalog + tool-binding registry, memory service, skills runner,
  MCP client (and later server), connector registry, approval queue, audit
  log, scheduler/triggers, model provider abstraction, work surfaces. Start
  concept from the agent rulebook/skills + thin runtime; UI surfaces grow
  around it.
- **Onboarding & work-context service**: plain-language adaptive interview,
  employee profile, roles, recurring tasks/functions, work goals/tasks, org
  links, tool discovery/connection guidance, onboarding state/checkpoints;
  **continuous work-context assessment loop** (fresh context, change signals,
  proposals for profile/goal/function updates, user confirmation, pause/opt-
  out, no performance scoring or manager reporting).
- **Connector framework**: API skills, MCP connections, local desktop adapters
  (Outlook desktop), learned connectors for unknown systems; scoped credentials
  in OS keychain; validation/tests; fallbacks; background jobs (ADR-0003).
- **Knowledge/graph + memory service**: entities/relations/temporal facts/
  provenance; retrieval (graph + FTS + vectors later); memory engine.
- **Calendar service**: internal planning state + calendar safety/publish
  workflow + Outlook sync adapter; Google later.
- **Planner service**: agent-first internal plan (activities/dependencies/
  milestones/resources) as agent-readable state; read-mostly Gantt/Kanban/
  resource views; Planograph/MS Project import/export/sync as external tools.
- **Meeting orchestrator**: pre-meeting brief, agendas, invite drafts,
  meeting rationality advice, transcript capture, outcomes.
- **Wizards/skills**: employee onboarding, tool connection, project
  initiation, join-in-progress (later), handover (later).
- **UI**: desktop app (local web UI wrapped in Tauri target): assistant/chat
  plus work surfaces — calendar, meetings archive, projects (Gantt↔Kanban),
  people/org, signals/inbox, approvals, settings. Simple language everywhere.

**Work rules / rule-cited fuse (D19, ADR-0006):** a dedicated rules service
stores plain-language employee rules (categories: role, communication,
proactivity, tool preferences, approvals/risk, memory/privacy, formats,
escalation), hard safety rules vs editable preferences, versioning/audit. Every
action/decision passes a rule check/citation step; "why did you do that?"
explains action + rules + sources; rules visible/editable in simple UI.
See [`docs/WORK_RULES.md`](./WORK_RULES.md).

**Harness compatibility (D20):** the agent reads harness capabilities and
warns the employee honestly about limitations (e.g. OpenCode is dev-centric;
some functions are hard / need Docker/extra setup). Start experiments on
OpenCode; keep learnings/gaps list; migrate later to our own certified harness.
The portable core remains agent work method/rules/skills/memory/tool layer.

Deployment: **local-first, single-user desktop app** for v1; data in a local
workspace; optional BYO cloud/local models; future team/company server mode
(later). Harness implementation: do **not** build a custom harness now — use an
existing harness (OpenCode is the first candidate) if it can be extended to the
product goals; the agent work method/rules/skills/memory/tool layer are the
portable core (D17).

---

## 6. Future vision (conceptually reserved, not v1 scope)

- **Connected network of harnesses**: each employee has a harness; a decision
  made by one person (e.g. a PM assigns an employee to work) is reflected as a
  request in the other employee's harness; the other person decides
  (accept/clarify/decline). No agent decides for a human. Protocol direction:
  A2A (Agent2Agent) alongside MCP; agent identity/delegated permissions and
  audit are required. The assistant may prepare the request/explanation/
  deadline/invitation and suggest it to its user; sending happens after the
  user's decision/approval.
- **Manager/resource suggestions**: the assistant suggests to the employee
  "here we need to request resources of this person / coordinate with their
  manager"; in future versions an internal approval/resource workflow can be
  triggered after the person's decision. Agents do not contact managers on
  their own.
- **Team/company mode**: shared org graph, team/on-prem server, SSO/OIDC,
  RBAC, admin/agent registry, audit/compliance, federation of harnesses.
- **More roles, domains and tools**: skills/connector marketplace, learned
  connectors, templates, additional wizards.
- **New-employee adaptation accelerator (D18):** a new hire uses the assistant
  to get oriented in company context fast — people, roles, projects, rules,
  documents, meetings/rituals, tools — compressing immersion from ~3–6 months
  to ~2–4 weeks; future scenario to design (knowledge sources, mentor
  involvement, stale/incorrect knowledge safeguards).
- **External tools catalog (D21/D23):** for now the scope is **meeting
  transcription only** — the main, most compute/infrastructure-heavy tool for
  PMs. Translation, web search and checking technical claims/standards are
  agent-native (model/web capabilities), not catalog plugins; email/messenger
  are employer integrations/connectors. External tools form a governed class
  that runs isolated in a **safe sandbox** (Docker-like sandbox integrated with
  the harness; strong information-security/data-protection guarantees; on-prem
  options; egress off by default; only required inputs). Future possibility:
  plugin ecosystem/marketplace (anyone can contribute, agent reviews shared
  catalog, employee chooses, possible develop/sell), but with security/trust/
  quality/licensing/discovery risks unresolved — start curated, not an open
  marketplace. Critique: Docker Desktop needs admin/virtualization on Windows,
  conflicting with portable no-admin v1; use a sandbox abstraction (native
  isolated ASR sidecar for v1, container/on-prem sandbox optionally).
- **Agent-first planning and calendar surfaces** expand as needed; Outlook/
  Planograph/messengers remain external tools.

---

## 7. Market context (December 2026)

The category "assistant/work harness for employees" is active and crowded;
there are solutions, mostly cloud/ecosystem suites:

| Segment | Players | What they do | Gap vs personal work harness |
|---|---|---|---|
| Platform suites | Microsoft 365 Copilot + Copilot Studio + **Agent 365** (agent registry/control plane); Copilot Cowork; Google **Gemini Enterprise** (ex-Agentspace, A2A agent registry); Slack/Agentforce; Atlassian Rovo | Org-aware assistants/agents inside their ecosystem; admin/governance; connectors | Ecosystem-centric, cloud, per-seat/credits; cross-vendor/local-first and unknown corporate systems are weak |
| Enterprise assistants / employee front doors | Glean (permissions-aware assistant, independent agents with identity, role/goal personalization, MCP); ServiceNow EmployeeWorks + Moveworks; Cascade Agent Harness; AI-Harness; Sistava; Ema; Dust | Enterprise search/assistant/agents, onboarding roles, hierarchy, governed actions | Cloud SaaS, heavy enterprise rollout, not local install; not built around learning arbitrary proprietary tools like Planograph |
| General work agents | Claude Cowork + enterprise plugins; ChatGPT Work; open-source local-first personal assistants (unswitch, Stitch, LobsterAI, Open Vetta, conduit, etc.) | General desktop/cloud agents, MCP connectors, memory, local-first options | Generic; not focused on ready-to-use corporate onboarding, org/role context, PM workflow and learning proprietary enterprise systems |
| Russian ecosystem | Yandex 360 AI (Mail/Calendar/Disk/Tracker/Wiki), GigaChat Business/Enterprise, Bitrix24 (CoPilot/Марта AI), MWS AI Agents, Just AI, 1C | Local suites/assistants/agents | Mostly ecosystem-bound; cross-system open personal harness is a gap |

**Computer-use / coworker agents (checked 2026-12-25):** the "agent with a worker
role that clicks on screen" is already an active category, not an empty niche:

- Microsoft **Copilot Cowork** (GA June 2026): acts across Microsoft 365 on the
  user's behalf (mail, meetings, docs, Teams), approves each action, supports
  local browser actions with the user's Edge profile/session; usage billed in
  Copilot Credits.
- Anthropic **Claude Cowork** (preview January 2026, commercial April 2026):
  multi-step office work, computer use on Team/Enterprise is beta and off by
  default until an admin enables it; role-based access/MCP permissions.
- OpenAI **ChatGPT agent / Operator / Skydive** and **workspace agents** that
  can be customized for specific roles; computer-use API; healthcare workflows
  with configurable approvals.
- Google: **Project Mariner** shut down as a standalone product (May 2026),
  capabilities folded into Gemini Agent / Chrome auto-browse and **Gemini
  Enterprise agent platform** computer-use sandboxes.
- Open-source computer-use/desktop agents: Agent-S, openuse, OpenGCUA, NOCA,
  LobsterAI, Open Cowork, unswitch, Stitch, etc. (local-first, MCP, plugins).
- "AI employee" startups: Simular, Utalis, CellCog, SkySeat and others selling
  computer-use agents as AI employees.

Implication: generic "click on screen + chat" is commoditizing; big suites
already offer approvals, org context and enterprise controls, and open-source
local agents exist. ProjAgent's potential difference must be sharper: a
ready-made employee methodology + adaptive individual work profile/goals
(continuous work-context awareness) + learning internal/proprietary tools
(Outlook desktop, Planograph) + human-controlled risk-classified actions +
employee-owned local-first/open-source memory and BYO models. The question
"why not Copilot Cowork/Claude Cowork?" must have a concrete answer.

**Regulations/onboarding market check + killer-feature verdict (2026-12-25):**

- "AI assistant for company regulations + onboarding" is already a product
  category: **Yandex 360 Alice AI for Business** (collects regulations/
  instructions/rules into a knowledge base, answers with sources, advertises
  new-hire onboarding; Mail/Disk/Calendar/Tracker/Wiki + plugins Bitrix24/
  amoCRM/1C; SSO/access controls; from ~990 ₽/mo add-on); **GigaChat Business/
  Enterprise** (private cloud/hybrid, SSO, access); Russian integrators sell
  regulation Q&A bots from ~100k ₽ / ~2 weeks and Telegram onboarding buddies.
  Globally: **Glean** (permission-aware enterprise search/assistant/agents,
  citations, onboarding Q&A), **Sana (Workday)** AI Tutor/learning onboarding,
  **Guru** (governed knowledge, cited answers), **Moveworks/Leena AI**
  (employee-service workflows), **Workday Sana**, **Cohere North** (VPC/on-prem,
  admin/audit), Microsoft 365 Copilot/SharePoint policy agents; RAG compliance
  copilots (Kopik, Cassidy, CustomGPT.ai, GLIK, Accuris) with citations/
  versioning/audit/escalation.
- Best practice is well known: exact clause citations, version/effective date/
  owner, permission-aware retrieval, no-answer/escalation, audit trail, test
  questions, stale/conflict handling. Market onboarding claims ~25–40% faster
  time-to-productivity (secondary/vendor data; treat cautiously).
- **Killer features to emphasize (combination, not one feature):**
  1. personal transparent **work rules + rule-cited action fuse** ("why did you
     do that?", editable "how I work with you");
  2. **continuous individual work profile/goals** and role adaptation (not just
     document Q&A);
  3. **regulations as active operating knowledge** tied to duties, approvals,
     forms, deadlines, checks and reminders — not a passive knowledge base;
  4. **function→tool delegation + learning internal/proprietary tools**
     (Planograph, Outlook desktop, long-tail/self-built systems, MCP/API/GUI
     fallback, incident re-learning);
  5. **employee-owned local-first/open-source harness + trusted model choice**
     (any company-approved or user-trusted LLM), portable memory/profile;
  6. **new-hire adaptation accelerator** (3–6 months → 2–4 weeks) as a
     measurable value story, needing pilot proof (regulations alone are not
     sufficient; people/context/practice matter).
- **Critique / limits:** regulation Q&A + onboarding alone is commoditizing
  (Yandex 360/Glean/Sana/cheap bots); leading with it alone is weak. Onboarding
  compression claim (4–6×) exceeds typical market claims (25–40%) and needs
  real metrics; stale/contradictory regulations are worse than none; trusted
  company model exists in the author's company but not everywhere (BYO/cloud
  with notice); legal/compliance liability remains with company/employee.
- **Worth doing / monetization verdict:** as a personal tool + pilot inside the
  author's company — yes, low-cost and rational (own pain, approved internal
  model, Outlook desktop/Planograph/regulations access; start with one role and
  2–4-week experiment, measure value). As a startup/income source — not yet:
  first prove weekly use, measurable pilot improvement (regulation answer time,
  meeting-prep time, time-to-first-independent-task, fewer errors), demand from
  5–10 PMs/colleagues, and a clear wedge vs ecosystem suites; monetization is
  later/enterprise (team server/SSO/admin/audit/on-prem, connectors, support,
  custom corpus/onboarding, plugin marketplace) — individual open-source app
  itself is unlikely to be a direct revenue source.

**What incumbents cover vs what ProjAgent proposes (short answer):**

- Copilot Cowork / Claude Cowork / ChatGPT agents cover pieces: work context
  inside their ecosystem (Microsoft Graph/connectors), task planning/execution,
  confirmations, computer use, memory/projects, role/plugin customization.
- They do **not** ship the full ProjAgent concept as one turnkey product:
  a standalone local-first open-source assistant that starts by interviewing
  the employee in plain language, builds an individual position/work profile
  and goals, continuously assesses scope/goal changes, learns arbitrary
  internal/proprietary tools (desktop Outlook, Planograph) without a
  prebuilt connector catalog, works like a specific-position colleague with
  risk-classified dialogue, and keeps employee-owned portable memory across
  any company stack. Incumbents require ecosystem choice/admin setup and
  cover mainly their own suites; "role assistant" is their direction, so the
  concept must be demonstrated concretely, not assumed as a permanent gap.

**Whitespace / differentiation for ProjAgent:**

- installable **local-first open-source personal work assistant** with
  plain-language onboarding (no construction kit);
- **learns unknown corporate systems** (Outlook desktop, proprietary Planograph,
  etc.) through guided connection + learned connectors, not only prebuilt MCP
  servers;
- **employee/org/project memory graph** + PM first domain (meetings, calendar,
  commitments, plans, reports);
- **human-controlled actions** and transparent approvals (no agents deciding
  for people);
- cross-vendor, BYO model, Russian/corporate stack friendly, no mandatory cloud.

Competition risk is real: Microsoft/Google/Glean/ServiceNow/Anthropic/OpenAI and
open-source local assistants are moving fast. The wedge is not "another chat
assistant", but a **ready-to-use employee harness that learns your actual
corporate tools and context** — starting with the author's own project work.

---

## 8. Rationality, risks and go/no-go criteria

### 8.1. Is it rational?

- **Personal desktop assistant first is more rational than the previous
  company-wide platform / cockpit framing.** One user (the author), local
  install, no SSO/admin/company rollout needed to prove value; the author is
  the pilot and the first domain (project management) is his real work.
- **The vision is still ambitious**; the full connected-harnesses network is a
  future platform play and must not leak into v1 scope.
- **Conditionally rational** if the first slice proves "install → onboarding →
  connect Outlook + Planograph → useful work organization" quickly and
  reliably on the author's real projects.

### 8.2. Key risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| Learning arbitrary systems (Planograph-like APIs) | API may be undocumented/irregular; generated connectors may fail or be unsafe | Guided discovery, read-only first, tests/validation, approval for writes, human-readable connector summary, fallback to user-provided docs/API schema; keep connectors versioned |
| Outlook desktop integration | Platform/version differences (Windows COM vs macOS), locked-down corporate environments | Local desktop adapter + Graph/ICS fallback; detect environment automatically; no technical questions to user |
| Onboarding quality | If interview is long/unclear, "ready-to-use" promise fails | Short adaptive interview, sensible defaults, first value in first session, learn incrementally; measure time-to-value |
| Scope creep | The vision pulls in calendar, planner, memory, messengers, wizards, network | Strict Slice A non-goals; depth in one project loop first |
| Memory accuracy/privacy | Email/calendar/meeting data is sensitive; errors erode trust | Citations, `(to confirm)`, corrections, approvals, audit, privacy scopes, local storage, keychain |
| Competition | Big suites and open-source local assistants | Differentiate on onboarding, unknown-system learning, PM depth, open/local-first/cross-vendor |
| Employee-profile analytics vs privacy/consent (contested) | Author sees merged employee profiles (roles, real tasks, tools) as valuable management analytics, not surveillance; others (and regulators/employees) may see surveillance/performance monitoring | Flag before any merging/company layer: explicit consent, what employees see/can hide, no performance scoring, data minimization/retention, local-only default; treat as open product/ethics question, not resolved |
| Solo maintainer capacity | Integration maintenance and desktop packaging cost | Reuse standards (MCP/A2A), skills, existing skeleton; narrow first slice; go/no-go gates |

### 8.3. Go/no-go criteria for the first slice (proposal)

1. Time from install to first useful result (onboarding + Outlook + Planograph
   read + first brief/plan) is short (target defined together with the author;
   e.g. under ~30 minutes, not hours of customization).
2. The author uses it on real projects daily/weekly without manual tinkering.
3. Outlook desktop and Planograph workflows work reliably enough (read first;
   drafts/approvals for writes).
4. Meeting prep/reminders/commitments/plan awareness demonstrably save time or
   prevent forgotten items.
5. The onboarding interview can be completed by a non-technical colleague and
   the assistant becomes useful with minimal help.
6. If the author does not use it without forcing, or connector learning/
   desktop integration is too fragile, narrow/pivot (e.g. skills/MCP connector
   pack or narrower assistant) before building the network vision.

---

## 9. Candidate first slice (draft, not a committed plan)

**Slice A — "Personal work assistant for the author"** (local-first, one user,
project management):

- **start from the agent core**: agent rules/skills/explanation pack +
  capability catalog v0 + tool-binding map for the author's functions →
  applications (Outlook desktop, Planograph, files, etc.) + evals/fixtures;
- thin desktop app shell with assistant/chat + minimal work surfaces
  (onboarding, approvals; calendar/projects/meetings surfaces as needed);
- adaptive plain-language onboarding interview + individual work profile
  (roles, recurring tasks/functions, deliverables, tools) + work goals/tasks +
  starter org/project graph + continuous discovery loop (propose → confirm →
  update);
- Microsoft Outlook desktop connection: read calendar/mail (or first calendar),
  pre-meeting brief, draft invitation/message → user approval → publish;
- Planograph connection via unknown-system learning: read projects/tasks/
  milestones; connector skill + validation; writes later via approval;
- memory graph (SQLite/ADR-0002) + transcript/document ingestion → decisions/
  commitments/risks; Project Vector/briefs; reminders/commitments;
- internal agent-first plan/calendar state with read-mostly views (Gantt↔Kanban
  minimal);
- skills/MCP connector framework + learned connector for Planograph; ADR-0003
  integration architecture.
- **Non-goals:** connected harness network/A2A, manager approval workflow,
  team/company server, SSO/RBAC/admin console, full Outlook/MS Project clone,
  mass messenger/email ingestion, other roles beyond pilot.

**Later slices (draft):** team mode/connected harness requests; wizards
(project initiation/join-in-progress); more tools (messengers, other project
systems, 1C/Bitrix/Yandex); broader roles; company/on-prem mode.

---

## 10. Open product questions (for discussion; non-technical)

1. What does "help organize my work" mean concretely in the author's day/week
   (morning routine, meetings cycle, project reporting, task control)? What
   should the assistant do first? Which recurring tasks/functions should the
   onboarding capture for a project manager?
2. What Planograph data/actions matter first: projects/tasks/milestones,
   dependencies, resource load, status reports, updates? What does the author
   do in Planograph today?
3. What Outlook workflows first: calendar reading, meeting prep, invitation
   drafts, mail reading/search, attachments? (Technical connection method is
   the system's job, not the user's question.)
4. What should the onboarding interview ask, and what should the first useful
   result after onboarding be?
5. What level of proactivity/autonomy does the author want by default (prepare
   drafts only vs remind vs suggest meetings/resources)?
6. What should be recorded conceptually about future connected harnesses and
   resource requests so the data model is ready without building it now?
7. For the first rulebook/skills: which functions and applications should the
   agent delegate first, and which actions are draft-only vs approval-required
   vs read-only by default?
8. Employee-profile analytics: what exactly is the management use case and
   what are the consent/visibility boundaries (what the employee sees, can
   hide/opt out, what is aggregated/anonymized)? Flagged as contested.
9. Computer use / screen clicking: which first tasks justify it (e.g. Outlook
   desktop without MCP, Planograph UI), and what approval/security rules apply?
   Resolve the D15 tension: is computer use an allowed execution channel under
   learned functions/tool bindings, or excluded?
10. Portable unit and harness contract (D15): what exactly is portable across
    harnesses — agent pack (identity/personality + rules + skills + evals +
    capability manifest), memory/profile, tool bindings? What is the minimum
    harness contract, and does "any harness" mean our reference harness first
    or third-party harnesses too?
11. How do we test "understands its function / behaves as a colleague of a
    specific position" (evals/scenarios), and what is the first role/harness?
12. Work rules (D19): what is the exact hard-rule list vs editable preferences;
    how company/admin policies interact with employee rules; how to keep rule
    citations concise but auditable.
13. External plugin catalog (D21): security/sandboxing/review model, plugin
    manifest/capability metadata, trust/ratings, whether paid plugins are in
    scope, and what the first curated plugins are (meeting transcription?).
14. What are the go/no-go criteria and timebox for the Slice A pilot?

---

## 11. Sources

- Market/technology references from the previous research round remain
  relevant: Microsoft Agent 365 / Copilot Studio:
  https://www.microsoft.com/en-us/microsoft-agent-365 ,
  https://learn.microsoft.com/en-us/microsoft-agent-365/builder/agent-registry ;
  Google Gemini Enterprise / A2A:
  https://docs.cloud.google.com/gemini/enterprise/docs/agents-overview ,
  https://a2a-protocol.org/latest/ ; A2A in Linux Foundation/AAIF:
  https://www.linuxfoundation.org/press/linux-foundation-launches-the-agent2agent-protocol-project-to-enable-secure-intelligent-communication-between-ai-agents ,
  https://aaif.io/blog/a2a-joins-aaif ; Glean:
  https://www.glean.com/ai-assistant ,
  https://glean.com/blog/introducing-independent-agents ; ServiceNow
  EmployeeWorks/Moveworks:
  https://newsroom.servicenow.com/press-releases/details/2026/ServiceNow-launches-Autonomous-Workforce-that-thinks-and-acts-adds-Moveworks-to-the-ServiceNow-AI-Platform ;
  Claude Cowork / enterprise plugins:
  https://claude.com/resources/articles/cowork-plugins-across-enterprise ;
  Cascade Agent Harness: https://gocascade.ai/article/cascade-launches-agent-harness ;
  AI-Harness enterprise: https://ai-harness.com/enterprise ; Sistava:
  https://sistava.com/en/enterprise ; open-source local-first personal
  assistants: https://github.com/unswitch-agent/unswitch ,
  https://github.com/UseStitch/stitch ;
  Outlook desktop COM/MCP examples:
  https://github.com/wa1939/outlook-classic-mcp-hardened ,
  https://github.com/Astral0/outlook-com-mcp ;
  Microsoft Graph mail/calendar:
  https://learn.microsoft.com/en-us/graph/api/resources/mail-api-overview ;
  Google OAuth restricted scopes / CASA:
  https://support.google.com/cloud/answer/13463073 ;
  MCP adoption/standardization:
  https://digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol ;
  Russian ecosystem:
  https://techsolution.ru/insights/rossijskie-platformy-ii-agentov ,
  https://manzadey.ru/blog/ii-assistenty-dlya-biznesa ;
  prior draft sources: [`CONCEPT.MD`](../CONCEPT.MD) §15.
