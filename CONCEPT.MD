# ProjAgent — Consolidated Product & System Concept

> **Status:** consolidated concept, December 25, 2026 — concept phase, no new
> code yet. This is the **single canonical concept document** for independent
> review. It supersedes all earlier drafts and contains the full current
> picture: vision, decisions, requirements, assumptions, ideas for the future,
> risks and open questions. It is intentionally self-contained; every term is
> explained in plain language in §14.

---

## 1. Executive summary

**ProjAgent is an installable personal work assistant — a "work harness" for an
employee.** It is a ready-made work agent with rules, skills, knowledge and a
clear purpose: help a specific employee at their workplace do their job, achieve
their work goals and avoid mistakes. It lands in a standard personal harness on
the employee's computer (local-first desktop app), learns who the employee is,
what they do, which goals/tasks they solve, which tools they use, and what
company regulations apply, and then works **together** with the employee across
information systems.

First pilot: **the author alone** (a project manager in IT infrastructure
projects). First domain: **project management**. The product is not limited to
IT or project managers: other employees and roles are future users, and roles
may be combined.

The product is **not a chatbot**, **not a smart regulations reference** and
**not a one-time question-answering bot**. Its paradigm is different:

- a chatbot: "I hit a problem at work → I go and ask the bot how to solve it";
- ProjAgent: "while I am working on a task, the application immediately tells
  me how to do it correctly, remembers the regulations, helps me not make a
  mistake, and works with me on actions in different systems."

Core killer features (only meaningful as a combination):

1. **Transparent employee work rules + rule-cited action fuse** — the employee
   can read and edit plain-language "how I work with you" rules, ask "why did
   you do that?", and before every decision/action the agent checks and cites
   the applicable rule.
2. **Continuous individual work profile and goals** — the agent does not wait
   to be asked; it continuously understands what the employee is doing and
   which goals/tasks they are solving, and adapts.
3. **Regulations as active operating knowledge** — company regulations are
   used in the context of current work (duties, approvals, forms, deadlines,
   checks, reminders), with exact clause citations, not as passive Q&A.
4. **Function-first delegation to tools, including learning internal/proprietary
   systems** — the agent understands the essence of a task, decomposes it into
   functions, and delegates execution through whatever application the employee
   uses (Outlook desktop, Planograph, MCP/API/browser/GUI), including unknown
   or self-built systems.
5. **Employee-owned, local-first, open-source harness with a trusted-model
   choice** — the employee connects an LLM they trust (e.g. a company-approved
   internal model) or bears responsibility for that choice.
6. **New-employee adaptation goal** — the product should help a new hire
   become productive much faster: the target/aspiration is to reduce immersion
   in company context from ~3–6 months to ~2–4 weeks. This is a **goal the
   product must strive toward, not a marketing promise** and not a claim that
   needs to imitate vendor "proof".
7. **Human decides, agent organizes** — the agent works with the human like a
   colleague, never acts unbeknownst to them; risky actions require clear
   confirmation; responsibility always rests with the employee using the app.

Primary goal now: **build a product useful to the author in his own work and
able to compete.** Monetization is **not** a current goal; if the idea works,
further development/monetization may be considered later.

---

## 2. Problem and motivation

### 2.1. The author's pain

The author uses an existing coding-oriented agent harness (OpenCode) at work.
It is a "bare tool": it knows nothing about the author's work, company, role,
documents, regulations, calendar, mail or internal systems. Teaching it to use
the calendar, mail, messenger, etc. takes hours. It has no idea that the user
is an employee of a company, what position they hold, who their manager is,
what projects they work on. It does not help organize work or follow company
rules. Today it is not an assistant — it is a tool the user must customize for
hours.

### 2.2. What the author wants

A **ready-to-use assistant**: you install it, it starts empty and "green",
asks simple questions about who you are, what you do and which tools you use,
learns the environment, connects to working systems, and becomes an assistant
that helps organize work within the employee's job responsibilities. The
assistant must not be tied to one specific architecture or harness; it must
understand which harness it is in, assess the environment and adapt.

### 2.3. Goal and current focus

- Build a working product for the author's own project-management work first,
  in the author's company.
- Make it genuinely useful and competitive; help the employee not make
  mistakes, find answers in work context, follow regulations.
- Adaptation of a new employee from ~3–6 months to ~2–4 weeks — aspirational
  target the product design should drive toward (not a guarantee, not a
  vendor-style claim).
- Monetization is not a current goal; possible later development if the idea
  proves valuable.

---

## 3. Product definition and positioning

### 3.1. What ProjAgent is

- An **open-source, installable personal work assistant (work harness)** for an
  employee, local-first, single-user in the first version.
- A **ready-made work agent** (purpose, knowledge, rules, skills, playbooks,
  values) delivered together with a **standard personal harness** (profile,
  org/project memory, tool bindings, approvals/audit, scheduler, work surfaces).
- A **permanent working tool**: it works alongside the employee continuously,
  across information systems, participates in work on tasks and actions
  collaboratively, proactively surfaces what matters (regulations, deadlines,
  approvals, risks, context).
- A **project harness / work harness above applications**: it uses Outlook
  desktop, Planograph (internal corporate project-management system), mail,
  messengers, documents, etc. as tools; it does **not** clone them.

### 3.2. What ProjAgent is not

- **Not a chatbot / not just a smart regulations reference.** It is not used
  only when the employee comes with a question; it works in the flow of work.
  A Q&A bot is a different paradigm; ProjAgent aims at joint work and proactive
  guidance in task context.
- **Not a clone of Microsoft Outlook, MS Project or Planograph.** It stays
  above them and orchestrates them; internal calendar/planning state exists
  only as agent-readable state and read-mostly views, not as a replacement app.
- **Not a company-wide platform / global network in v1.** First version is a
  single-user desktop app; team/company/server features and connected harnesses
  are future vision.
- **Not an autonomous agent making decisions for people.** It does not assign
  work to real people, does not decide for the employee, does not contact a
  manager/colleague on its own. It suggests and prepares; humans decide and
  approve.
- **Not IT-only or PM-only.** Project management is the first pilot domain;
  the product targets employees broadly.
- **Not a construction kit** that asks employees about OAuth, MCP, API keys,
  endpoints or scopes. It uses plain language and handles technical choices
  itself.
- **Not a system for cleaning up company regulations / performing HR
  governance.** See prerequisites (§11.2): reasonably clean data and a trusted
  LLM are preconditions; fixing contradictory/outdated/unowned regulations is
  an organizational problem solved by other products, not by ProjAgent.
- **Not a monetization-first startup project right now.**

### 3.3. Paradigm difference (why not a chatbot)

| Chatbot / regulations Q&A | ProjAgent |
|---|---|
| Employee hits a problem and goes to ask a bot | Assistant works with the employee continuously in the flow of work |
| Answers a question when asked | Proactively reminds of regulations/rules/deadlines/approvals while working on a task |
| Usually one system / one knowledge base | Joint actions across different information systems (Outlook, Planograph, files, etc.) |
| Generic answers, often marketing-level claims | Knows the employee's role, work profile, goals, tools, rules; cites regulation clauses; checks actions against rules |
| "Here is a document" | "In this task, according to clause X, do Y, get approval from Z, use form F; I prepared the draft — confirm" |
| No ownership of work context | Continuous work-context awareness, adaptive profile/goals, rule-cited safety fuse |

### 3.4. Market context — cautious view

There are many tools in adjacent spaces: enterprise search/assistants
(Glean), employee-policy/knowledge assistants (Guru, Moveworks/Leena AI,
Workday Sana, Cohere North), onboarding/learning platforms (Sana),
cowork/computer-use agents (Microsoft Copilot Cowork, Anthropic Claude Cowork,
OpenAI ChatGPT agents/workspace agents, Gemini agents), RAG compliance
copilots, Russian ecosystem assistants (Yandex 360 Alice AI for Business,
GigaChat Business/Enterprise), and open-source local-first assistants/RAG
platforms (Onyx, AnythingLLM, OpenCode-based agents, etc.).

Important caution from the author: **do not rely on vendor marketing materials**
(especially large Russian ecosystems and big vendors — they often overstate
value; in practice their solutions may be simple Q&A/tasks). Many tools are
chatbots/smart reference tools, not a permanent collaborative work assistant.
The market is active and competitive, but the proposed **paradigm and
combination** (proactive in-work guidance + regulations/rules fuse + continuous
work profile/goals + cross-system joint actions + function→tool learning of
internal systems + employee-owned local/open trusted-model harness) is the
hypothesis to validate, not a generic "yet another regulations bot".

---

## 4. Core principles and invariants

1. **Cockpit/assistant-first, not chat-only.** Chat/copilot is a surface, not
   the whole product. Work surfaces include calendar, meetings/transcripts,
   projects, people/org, work rules, approvals.
2. **Not a clicker — collaborative task-solving.** The agent helps solve tasks
   as a whole: discusses/clarifies with the human, agrees, gets confirmation,
   then acts (e.g. sends an email after the human agrees). API/MCP/browser/GUI
   clicks are only technical execution channels, not the product identity.
3. **Human decides, agent organizes.** The agent never acts unbeknownst to the
   employee. It suggests, prepares drafts, explains; the employee confirms.
4. **Action risk classes.** Actions are classified `safe` / `risky` /
   `extremely dangerous`. Risky and dangerous actions require explicit
   confirmation with a clear explanation of what will change and why, plus
   safeguards where possible (preview/dry-run, limits, safe stop, audit).
5. **Responsibility on the employee ("tractor principle").** If a tractor
   driver hits a pole, the tractor is not guilty. Responsibility for work and
   its consequences always rests with the employee using the application; the
   product provides transparency, confirmations, safeguards and audit, not
   liability transfer.
6. **Transparent work rules + rule-cited safety fuse.** The employee has a
   visible, plain-language, editable "how I work with you" rules page; can ask
   "why did you do that?" and get an answer based on rules; before acting the
   agent checks and cites applicable rules. Hard safety/consent rules are
   separate from editable personal preferences.
7. **Continuous work-context awareness is a first-class permanent agent
   responsibility.** The agent continuously assesses what the employee is doing
   and which goals/tasks they solve, and adapts. This is assistance context,
   **not performance scoring or surveillance**, not reporting to managers
   (merged employee-profile analytics for management is a contested future
   idea, see §13); uses granted access only; visible/correctable/pausable;
   profile changes are user-confirmed.
8. **Trusted-model paradigm.** The employee connects an LLM they trust (e.g.
   the company's approved internal model, allowed for any work documents) or
   bears responsibility for the model choice. A prominent plain-language
   ("red letters") notice at first launch and model change states which
   model/provider receives data, what may leave the computer, the
   responsibility statement and company-approved flag; explicit consent is
   recorded. No hidden routing to other models. Untrusted external tools are a
   separate sandboxed class.
9. **Clean-data prerequisite.** Requirements: (1) a trusted LLM; (2)
   reasonably clean/actual company regulations and data. A product cannot fix
   an organization where regulations contradict each other, half are outdated
   or nobody owns them — that is the company's organizational problem and
   other products' job. ProjAgent assumes reasonably clean data; it does not
   promise to sanitize/own the corporate knowledge base.
10. **Function-first, tool-agnostic delegation.** The agent receives the
    essence of a work task, understands needed functions/capabilities, and
    delegates through the application the employee uses for that function.
    Application names are interchangeable bindings, not hardcoded product
    knowledge.
11. **Harness above apps, not clones.** Outlook desktop, Planograph, internal
    systems, mail/messengers are external tools. Internal calendar/planner
    state is agent-readable state with read-mostly views, not a replacement of
    Outlook/MS Project/Planograph.
12. **No assumption of reliable integrations; universal tool control.** The
    agent chooses how to control each application itself — API, MCP, browser
    automation, GUI/computer use (screen clicks/typing) where needed — and on
    incidents (API/UI changed, tool broke) discovers new docs/interfaces and
    updates its skills instead of refusing. External actions still require
    approvals.
13. **Unknown systems / long tail are the norm.** Many future corporate tools
    will be unknown, self-built or agent-built; often their only interface may
    be an MCP server (or a small API/CLI). No dependency on a prebuilt
    connector catalog; integration-by-learning is core.
14. **Rules/regulations/trust are visible and honest.** Sources and citations
    everywhere; gaps `(to confirm)`; no invented owners/dates/decisions/legal
    conclusions; regulations show exact clauses and source/version/effective
    date/owner; conflicts/ambiguity are shown, not silently resolved; official
    regulations are not editable by the employee (can flag outdated/wrong).
15. **Local-first, open source (Apache-2.0), BYO model, employee-owned.**
    Data/workspace local by default; no telemetry; employee can use local or
    cloud/company-approved models; profile/memory/rules are portable/exportable
    and belong to the employee.
16. **Plain-language UX.** Non-technical employees are never asked about
    OAuth, MCP, API keys, scopes; the system asks simple work questions, guides
    sign-in/connection, chooses technical methods itself.
17. **Ironclad skills and evidence.** Versioned skills with contracts, schemas,
    deterministic steps where possible, tests/evals, citations, approvals,
    audit.
18. **No monetization goal now.** Primary goal: useful product for the author
    now and a competitive product. Later possible development is open.
19. **No global network/platform in v1.** Connected harnesses, team/company
    server, SSO/RBAC/admin console, agent registry, on-prem are future vision
    (see §12); conceptually reserved, not built now.

---

## 5. The employee experience and core scenarios

### 5.1. First launch ("empty and green")

1. The employee installs the desktop app (local workspace, local-first; model
   provider chosen/confirmed in simple terms with the trusted-model notice).
2. **Adaptive onboarding interview** in plain language, not a fixed
   questionnaire:
   - What do you do? What is your position and responsibilities?
   - Which tasks do you usually solve during a week/month? What is the result
     of your work?
   - Do you combine several roles/areas of responsibility?
   - Which projects do you work on? What are your tasks/areas?
   - Who is your manager, who do you work with most often?
   - Which working systems do you use? (Outlook, Planograph, messenger, mail,
     files, other internal systems)
   - What is most important in your work / what is most often forgotten?
   - Preferences: working hours/time zone, language, proactivity level, what
     actions require confirmation (default: all external actions).
   - The agent proposes hypotheses from role/documents/connected systems and
     asks the employee to confirm/correct; gaps stay `(to confirm)`.
3. **Guided tool connection**: for each tool the app proposes a simple flow in
   plain language ("Let's connect Outlook? A Microsoft sign-in will open" /
   "Specify Planograph address and how you log in — I'll figure out the rest").
   The system chooses the technical method (local desktop adapter, API skill,
   MCP, guided sign-in/token), handles errors, stores credentials securely.
4. **Profile, goals, rules and graph bootstrap**: the agent builds the
   employee profile, individual work goals/tasks, role(s), org links, projects,
   tools, preferences, first work rules; asks only what it cannot find.
5. **First value in the first session**: calendar/meeting brief, current
   tasks/plan, regulation-based guidance for a real task, email/meeting
   summary, reminders, or a concrete work-organization suggestion — not a blank
   chat.
6. **Regulations acquisition**: if the agent has no access to company
   regulations, it asks the employee for the documents or searches corporate
   directories (shared files, portals) within granted permissions; future
   corporate/MCP source. If the employee does not have them at hand, the agent
   asks for the minimum needed for the current tasks.

### 5.2. Daily work loop

```
Signals & tools (Outlook desktop, Planograph, mail, messengers, recordings,
                 documents, regulations, calendar)
        ↓
Remember & structure (graph: employee/org, projects, activities, meetings,
                      decisions, commitments, risks, artifacts, regulations, tools)
        ↓
Organize (work profile/goals, plan awareness, calendar planning,
          commitments, reminders, rules)
        ↓
Proactively guide / prepare (regulation clause for current task, meeting brief,
          agenda, invite draft, report, resource-request suggestion, warning)
        ↓
Human confirms → act (publish to Outlook/Planograph, send, update)
        ↓
Capture outcome (transcript, decisions, commitments, risks) → follow up,
adapt profile/goals, update rules if needed
```

### 5.3. In-work proactive guidance (key paradigm example)

While the employee is working on a task (e.g. preparing a purchase approval,
planning a meeting, updating a project plan), ProjAgent does not wait to be
asked. It recognizes the situation, finds the relevant company regulation
clause and the employee's rules/goals, and tells the employee how to do it
correctly right now: required steps, approval chain, form/template, deadline,
responsible people, risks of a mistake, and offers to prepare the draft
message/form/update. If the regulation is ambiguous/contradictory or missing,
it shows the conflict/gap and suggests asking the owner (the company is
responsible for data cleanliness, §11.2).

### 5.4. Calendar and meetings

- **Calendar**: internal planning calendar as the planning surface; external
  Microsoft Outlook calendar is the commitment surface. Calendar safety: the
  agent proposes changes/draft meetings internally; only after employee
  confirmation does it publish events/create invitations in Outlook; it does
  not send invitations without approval.
- **Meeting preparation**: short pre-meeting brief — what to discuss, open
  items, previous decisions/commitments, people context, suggested agenda,
  regulation/rule reminders if relevant.
- **Meeting rationality advice**: not just find a free slot — advise whether/
  when holding a meeting is rational (objective/readiness, required vs
  optional participants, time zones/availability, deadlines, alternatives such
  as async update), with explanations; employee decides.
- **Meeting capture**: record/import video/audio/transcript (external
  transcription tool, §9.5); produce minutes, decisions, commitments, risks,
  questions; meeting archive with transcripts and citations; follow-up
  reminders/commitments.
- **Past meetings**: searchable archive with transcripts, summaries, decisions/
  commitments/risks and source links.

### 5.5. Projects and work organization

- **Project plan awareness**: read projects, activities/tasks, milestones from
  Planograph (internal corporate PM system, MS Project-like, own API); an
  internal agent-readable plan state may be maintained with read-mostly
  Gantt↔Kanban/resource views; the employee mostly views and rarely edits
  manually; updates in Planograph are prepared as drafts/diffs and written only
  after confirmation.
- **Work organization**: commitments ledger and reminders ("you promised X by
  Friday"), status reports/briefs/recaps in the employee's templates,
  proactive suggestions on next steps, resource requests ("here we need to
  request resources for this person" — a suggestion to the employee, not an
  automatic action/contact with anyone).
- **Project/initiation wizards (future)**: guided help for project initiation
  and joining an ongoing project; project handover later.

### 5.6. Regulations in work context

- Company regulations/instructions/policies/standards are a first-class
  knowledge source. The agent ingests them, extracts structured company rule
  blocks (obligations, approval chains, forms/templates, deadlines,
  responsible people/units, mandatory vs advisory, exceptions, scope) linked to
  roles, functions, projects and tasks, with **exact clause citations + source
  version/effective date/owner**.
- Uses them to answer "what should I do in situation X?" with steps + clause
  citation; proactively guide during tasks; check drafts/actions; remind of
  obligations/deadlines; help a new hire learn company rules.
- Official regulations are company-owned, not employee-editable; employee can
  flag "outdated/wrong"; conflicts/ambiguity are shown; the agent does not
  invent legal/compliance conclusions.
- Clean/current regulations and a data owner are a prerequisite (§11.2); the
  product does not replace corporate knowledge governance.

### 5.7. Work rules ("how I work with you")

- A plain-language, visible, editable settings document. The employee can open
  it when an agent action does not match expectations, understand why the
  agent acted that way, and correct the rule. Can also ask the agent directly
  "why did you do that?" and get an answer based on the applicable rules +
  data/sources.
- Categories: role/work profile, communication style, proactivity, tool
  preferences (which application for which function), approvals/risk, memory/
  privacy, output formats, escalation/ask-first cases.
- **Rule-cited safety fuse**: before executing a decision/action, the agent
  finds applicable rule(s), checks compliance/risk class, cites the rule in
  plain language in the proposal/confirmation, asks if rules conflict/are
  ambiguous, and records rule(s) + confirmation + result in the audit log. If
  no rule applies, it says so/asks instead of guessing.
- **Hard safety/consent rules** (visible, cannot be silently disabled: no
  external action without confirmation where required, no surveillance/
  performance reporting, no hidden access, responsibility on employee, no
  secrets in logs) vs **soft preferences** (tone, proactivity, format, tool
  choice, hours, memory scope, reminders).
- **Composable blocks ("puzzle pieces")**, since work differs by position and
  roles may combine: core blocks (all employees), role packs (PM, accountant,
  HR...), tool blocks, personal blocks, future project/context blocks.
  Precedence: hard safety/legal > company regulations/admin policy > role/tool
  > personal preferences; conflicts are shown, never resolved silently.
- The employee should **not** have to invent rules from scratch: the employee
  describes how they work and what help they expect; the assistant drafts the
  rules; the employee reviews/corrects. Role templates are only hypotheses.
- Draft PM starter rule blocks (based on the author's workflow: calendar as
  main tool; meetings/prep/invitations/rational timing/calendar safety; email/
  messengers/Outlook desktop; Planograph project plan/tasks/milestones;
  meeting recordings/transcription; commitments/reminders; status reports;
  resource-request suggestions; communication style; privacy/memory:
  - Role PM: meetings, plan/milestones/tasks, commitments, reports,
    stakeholders, resource requests.
  - Meetings: pre-brief, agenda, minutes, decisions/commitments/risks, archive.
  - Calendar: plan internally, publish/invite only after confirmation,
    rational-meeting advice.
  - Project plan: read Planograph, internal plan/views, write only via
    confirmation/diff.
  - Commitments/reminders, reports/artifacts, people/org (suggest resource
    requests; no auto-contact/no performance scoring), tool blocks (Outlook,
    Planograph, transcription), communication style (concise, Russian,
    structured, cite sources, ask when uncertain, explain "why"), privacy/
    memory (local, private notes isolated, no telemetry, retention).

### 5.8. New-employee adaptation (goal / future scenario)

A new hire (e.g. a project manager unfamiliar with the company's PM specifics)
uses ProjAgent to get oriented in company context fast: company regulations,
people/roles, projects, documents, meetings/rituals, tools, real practices.
Target/aspiration: reduce immersion from ~3–6 months to ~2–4 weeks. This is a
**goal** the product should lead employees toward, not a promise; regulations
alone are not sufficient — people, context and practice matter; the agent can
help learn rules, answer questions in context, generate checklists/questions
for the new hire, and remind/guide during real tasks. A future adaptation mode
to design (knowledge sources, mentor involvement, stale/incorrect knowledge
handling, measurement).

### 5.9. Future connected harnesses and manager/resource interactions (conceptual only)

- A connected network of harnesses inside a company: a decision made by one
  person (e.g. a PM assigns an employee to work) is reflected as a request in
  another employee's harness; the other person decides (accept/clarify/
  decline). No agent decides for a human; agents do not contact managers/
  colleagues on their own.
- Resource/manager suggestions: the assistant suggests to the employee "here
  we need to request resources for this person / coordinate with their
  manager"; future internal approval/resource workflow could be triggered
  after the person's decision. "Highlight to the manager" means the assistant
  helps organize the worker's request/visibility, not autonomous escalation or
  surveillance.
- Protocol direction: A2A (Agent2Agent) alongside MCP for future connected
  harnesses; agent identity/delegated permissions/audit would be required.
  Not built in v1.

---

## 6. Workspace, surfaces and interface (concept)

- **Assistant / copilot** — embedded across work surfaces; dialogue like with
  a colleague; asks/clarifies, prepares drafts, explains, cites rules/sources.
- **Onboarding** — adaptive interview, tool connection guidance, profile/goals/
  rules setup, first value; continuous updates later.
- **Work rules settings** ("how I work with you") — readable/editable plain-
  language blocks; one-click rule access from explanations/approvals; "why did
  you do that?" answers.
- **Calendar** — day/week/month; internal planning items + external Outlook
  events; sync state badges (planned/confirmed/published/conflict); meeting
  brief; new meeting/invitation draft; publish/approve; drag-and-drop minimal.
- **Meetings** — upcoming with prep briefs; past archive with transcripts,
  summaries, decisions/commitments/risks; search/filter by project/person.
- **Projects** — project workspace with agent-maintained plan and read-mostly
  Gantt↔Kanban views (same activities), milestones, dependencies, resources;
  Planograph links; status/briefs.
- **People / org / resources** — people search/org links (positions, managers,
  colleagues as available), project involvement, workload/availability where
  data exists; privacy-aware.
- **Inbox / signals** — incoming documents/recordings/emails/etc. awaiting
  linking/extraction (scope grows later).
- **Approvals & audit** — external actions queue with preview/edit/confirm/
  reject; audit log including rules referenced; "why" trace.
- **Memory / settings** — connectors/tools, model provider (trusted-model
  notice), privacy/scopes/retention, backup/export, language (EN/RU), rules,
  memory browser/corrections.
- Plain language everywhere; non-technical employee never sees OAuth/MCP/API
  jargon; desktop app target (macOS Apple Silicon + Windows 11 without admin
  rights/portable; Linux via Docker for dev); local-first.

---

## 7. Agent, harness, rules and tooling

### 7.1. Agent and harness model

- **Agent** — ready-made work assistant: self-identity/purpose ("I help an
  employee at their workplace; I learn what they do and help reach work
  goals"); versioned rulebook/skills/playbooks/knowledge of how to help;
  values/policies (honesty, citations, `(to confirm)`, no decisions for human,
  approval before external actions, privacy); goal orientation and continuous
  work-context awareness; portable across harness instances.
- **Harness** — standardized personal environment on the employee's computer:
  profile/org/projects/work profile/goals; memory graph; tool bindings/
  connectors; approvals/audit; scheduler; model config; work surfaces.
- **Harness context manifest** — stable context the agent reads when it lands:
  harness id/mode/version/locale/timezone; company/org; user profile/role(s)/
  responsibilities/manager/colleagues/projects/preferences; individual work
  profile and goals (recurring tasks/functions, deliverables, stakeholders,
  current work goals/tasks/commitments, sources/confidence, pending scope
  changes); connected tools and function→tool bindings + control channels +
  availability; harness environment assessment (capabilities, limitations,
  missing critical tools, unreachable functions); permissions/approval policy,
  privacy scopes, retention; memory scopes/pointers (Project Vector, plans,
  commitments); onboarding/continuous-discovery state (known, missing, what to
  ask next, pending proposals); work-context freshness (recent signals, active
  goals/tasks/deadlines, changes, last assessment, pause/opt-out).
- The agent assesses the harness environment first, reports gaps in plain
  language and proposes how to close them; if context is missing ("green"
  harness), it runs onboarding and updates the manifest over time. It never
  silently assumes role/goal changes: proposes, employee confirms.
- **Agent–harness contract**: harness provides context manifest, capability
  catalog/tool execution, memory read/write with provenance/status, approval
  queue/audit, scheduler, model provider, work-surface events, skill/connector
  registry. Agent provides goal understanding, task→function decomposition,
  versioned rules/skills/playbooks, explanations/proposed actions, memory
  proposals, onboarding dialogue/questions. Evolve independently; versioned.
- **Portability/continuity**: agent profile, rules/skills version, memory and
  settings belong to the employee; export/import/migration between computers/
  harness instances is a requirement. No agent acts on another person's
  computer/harness without explicit authorization.
- **Harness implementation now**: do not build a custom harness now. Use
  **OpenCode** (already works, extensible via plugins/open-source libraries)
  as the first experimental base to start testing/analysis/experiments.
  OpenCode is dev-centric; record what does not fit. The agent detects the
  harness and honestly warns the employee about limitations/functions that
  will be hard or need extra setup (e.g. Docker). Later migrate learnings to
  our own harness certified for the product; not every harness fits, and the
  agent must know/adapt to the current one. Own harness development is
  postponed until existing harness gaps/limitations are understood.
- **"Comes to the computer"**: v1 — employee installs the app locally, agent
  starts in a fresh harness and bootstraps via onboarding. Future — company/IT
  may provision harness+agent to an employee's computer with transparency,
  consent and policies (team/company mode).

### 7.2. Function-first delegation and tool control

- The agent receives the **essence of a work task**; understands needed
  **functions/capabilities** (read calendar, prepare meeting, create calendar
  event/publish invite, read/draft mail, find document, list/read project plan,
  update activity/milestone, request resource, capture meeting, get
  transcript, prepare brief, summarize meeting, update memory, remind
  commitment, etc.); delegates execution through the application the employee
  uses for that function. No hardcoded product knowledge ("MS Project = these
  screens"); tools are interchangeable bindings.
- **Integration channels**: API skills (versioned skill packages: `SKILL.md`,
  input/output schemas, deterministic scripts, tests/evals); MCP client (and
  later MCP server); local desktop adapters (e.g. Outlook desktop COM on
  Windows / AppleScript/Graph fallback on macOS); cloud APIs (Microsoft Graph,
  Google APIs later); learned connectors for unknown/proprietary systems;
  browser automation/GUI computer use where API/MCP absent.
- **First tools**: Microsoft Outlook desktop (calendar read; pre-meeting
  brief; draft invitations/messages; publish/send after approval; mail read/
  search); Planograph — internal corporate PM system developed in-house,
  MS Project-like, own API (learn via docs/API discovery; read projects/tasks/
  milestones/resources; prepare updates; writes later via approval). Public
  research about Planograph is not needed; it is internal.
- **No assumption of reliable integrations**: APIs change, internal systems
  have no MCP, UIs change. Agent chooses channel per tool/context and on
  incidents discovers new docs/UI/interface, updates/regenerates its skill/
  binding, validates read-only first, reports change and continues; it does
  not just say "I can't do that". It does not constantly poll docs.
  Computer-use actions follow risk classes/approvals/audit; especially guarded
  (confirmation for external/destructive steps, visible trace, safe stop).
- **Long-tail systems**: future corporate tools may be unknown/self-built/
  agent-built, often only MCP or small API/CLI. No connector-catalog
  dependency; prebuilt connectors are accelerators. Integration-by-learning is
  core. MCP is the most likely universal socket; API skills, desktop adapters,
  CLI/files, browser/GUI are equal fallbacks.
- **Plain-language guided connection**: user says which systems they use / what
  they need; system chooses method, guides sign-in/consent/token input, stores
  secrets in OS keychain, explains plainly; never asks the employee about
  OAuth/MCP/scopes/endpoints.

### 7.3. External tools catalog (scope now and future idea)

- **Scope now = meeting transcription only.** Transcription is the main,
  hardest, most compute/infrastructure-heavy external tool for a PM (meeting
  recordings → transcripts; recordings/transcripts are sensitive).
- **Sandboxed external-tool class**: all external tools/plugins must run
  isolated in a safe sandbox (author's idea: built-in Docker-like sandbox
  isolated with the harness) with strong data-protection/security guarantees;
  data stays local/controlled; egress off by default; only required inputs
  (audio/files) accessible; consent for recording; retention controls; local/
  on-prem options. Critique: Docker Desktop on Windows requires admin/
  virtualization and conflicts with the portable no-admin v1 target → use a
  sandbox abstraction: native isolated ASR sidecar (e.g. whisper.cpp/ONNX) for
  personal v1; container/on-prem sandbox optional/enterprise. Transcription is
  a background job with progress/resource limits/pause.
- **Agent-native capabilities, not catalog plugins**: translation, web search,
  checking technical specialists' claims/standards via web/model — the agent
  can do these itself.
- **Employer-provided systems**: email and messenger (~90% provided by
  employer) are integrations/connectors to corporate systems, not catalog
  plugins.
- **Future plugins/marketplace idea (for consideration, not now)**: shared
  catalog of external solutions where anyone can write plugins, agents can
  browse/read plugin descriptions, employee chooses what/how to use; possible
  develop/sell/customize model. Open risks to resolve before building:
  supply-chain/code security, sandboxing/permissions, quality/trust/tests,
  prompt injection via plugin descriptions, discovery overload, licensing/
  billing/support/governance. Start curated, not an open marketplace.

### 7.4. Company regulations (first-class knowledge)

- Large companies run on regulations/instructions/policies/standards. It is
  hard for a human to know all of them; the agent can ingest them, extract
  what matters and use it in work context.
- At start, if the agent has no access, it asks the employee for the
  regulations/documents needed or searches corporate directories within
  granted permissions; future corporate MCP/company system source. Fallback:
  employee uploads files.
- Processing: parse PDF/DOCX/MD/HTML; extract structured company rule blocks
  (role obligations, approval chains, forms/templates, deadlines, responsible
  people/units, mandatory vs advisory, exceptions, scope); link to roles,
  functions, projects, tasks; keep exact clause citations + source version/
  effective date/owner.
- Use: answer "what should I do in situation X?" with steps + clause
  citation + contacts; proactively guide during work; check drafts/actions;
  remind obligations/deadlines; help new hires.
- Boundaries: official regulations are company-owned, not employee-editable
  (employee can flag outdated/wrong); conflicts/ambiguity shown, not silently
  resolved; no invented legal/compliance conclusions; the agent shows the
  source clause; internal documents follow trusted-model/data policy.
- **Prerequisite**: reasonably clean/current regulations and data owner.
  Outdated/contradictory/unmaintained regulations are an organizational
  problem solved by other products, not ProjAgent; the product does not
  promise to fix the company's data governance. It can highlight a
  conflict/gap and route to the owner.

### 7.5. Trusted model, data flows, responsibility

- Employee connects a model they trust — e.g. the company's own approved model
  (the author's company has one; employees are allowed to use it with any work
  documents) — or bears responsibility for the chosen model/account.
- **Red-letter notice & consent**: at first launch and every model/provider/
  account change, show a prominent plain-language warning: which model/
  provider will receive data, what data may leave the computer (mail,
  calendar, regulations, transcripts, memory, project data), what is not sent
  anywhere, responsibility statement (employee trusts the model/is responsible
  for the choice; product provides transparency/approvals/audit, not liability
  transfer), company-approved model flag if configured; explicit consent
  recorded/audited. No hidden routing; local-only mode clearly labelled.
- Trust in the model does not cancel source citations, exact regulation
  clauses, `(to confirm)`, risk-classified approvals, audit trail, no invented
  legal conclusions, and responsibility on the employee.
- Untrusted external tools/plugins remain a separate sandboxed class (§7.3).

---

## 8. Work goals, work profile and continuous work-context awareness

- **Work goals = tasks an employee performs at their workplace.** A project
  manager can describe their goals personally; an accountant describes their
  own functions; every position has a recognizable scope of work, but it
  differs from person to person and roles may be combined (e.g. HR employee
  also covering another role).
- The agent interviews the user at start to form the individual set of tasks/
  goals and **continuously** refines it: when the employee brings new tasks/
  questions, the agent may notice scope expansion and propose adding to the
  profile/functions/capabilities (employee confirms).
- Layers:
  - **Role(s)/position** — starting hypotheses only, never a fixed dictionary.
  - **Individual work profile** — recurring tasks/functions, deliverables,
    stakeholders, tools, constraints, preferences; items carry source/date/
    confidence/`(to confirm)`.
  - **Work goals** — concrete current goals/tasks: project goals/milestones,
    assigned tasks, commitments, ad-hoc work requests, personal work goals;
    agent helps clarify/break down/track and suggests next actions.
  - **Functions/capabilities** — application-independent functions linked to
    tools via bindings.
- **Continuous work-context awareness (first-class, permanent agent
  responsibility, not just onboarding)**:
  - keeps current work context fresh (active projects/tasks/goals/deadlines/
    commitments/meetings/new work/tools);
  - notices changes/signals (new task/project/role, repeated manual work,
    missed/overdue commitments, scope expansion, new tool/source);
  - adapts what it offers (priorities in briefs, suggested next actions and
    functions, proposed profile/goal updates, proposed new skill/tool binding,
    reminders, proactivity level);
  - safety boundaries: uses only granted access; visible/correctable/pausable;
    assistance context — **not performance scoring or surveillance**, no
    manager performance reporting; profile/goal changes user-confirmed.
- **Loop**: observe → propose ("it seems you have a new task/role — add to
  profile and learn to help?") → user confirms/corrects → update profile/
  goals/functions → optionally learn tool binding/skill → deliver value →
  feedback. Avoid being annoying: ask at natural moments, batch proposals,
  never silently assume.
- **Contested future idea (not a feature, flagged for discussion)**: merging
  employees' local work profiles into a unified company base as "management
  analytics" of roles/real tasks. Author sees it as valuable analytics, not
  surveillance; it conflicts with the no-manager-reporting/performance-scoring
  boundary and privacy/consent concerns. Resolution (consent, visibility, what
  employee can hide/opt out, aggregation) must be decided before any company
  layer; not accepted as a feature now.

---

## 9. Memory, domain model and data

### 9.1. Graph-shaped knowledge model

- Entities/nodes: Employee/Person, Position/OrgUnit, manager relation,
  Project, Activity/Task, Milestone, Meeting, CalendarEvent, Artifact/Document,
  Transcript/Segment, Decision, Commitment, Risk/Issue/Dependency/Question,
  MessageThread/Email, Regulation/RegulationClause/CompanyRule, Tool/Connector,
  Signal, Rule (employee work rule), WorkProfile/WorkGoal.
- Typed directed edges with temporal validity (`valid_from`/`valid_to`),
  provenance, confidence, status (`proposed`/`confirmed`/`superseded`):
  works_on, reports_to, member_of, owns, assigned_to, participates_in, part_of,
  depends_on, decided_in, made_by, owed_by/owed_to, evidenced_by, supersedes,
  related_to, scheduled_as, uses_tool, applies_to_role/function, etc.
- **Layers**: raw sources (verbatim, hashed, access-controlled) → graph facts/
  relations → derived views (Project Vector, plans, briefs, reports, org
  views, resource views) → agent memory (preferences, routines, checkpoints,
  GrayMatter-like facts/retrieval).
- **Trust rules**: every extracted fact cites its source (quote/timestamp/
  segment/file); gaps `(to confirm)`; corrections append new versions with
  `supersedes`; old state remains auditable; no invention; private scopes;
  memory browser/corrections; export/portability.
- **GrayMatter-like memory**: atomic facts/relations, confirmation/
  supersession, validity intervals, confidence, pin/decay/forget, session
  checkpoints, hybrid retrieval (graph + keyword/FTS + vectors later), scoped
  by project/permissions; MCP-compatible; employee-owned/portable.

### 9.2. Storage decision (architecture rationale)

- Local-first MVP: **graph-shaped domain model on SQLite** (WAL, JSON
  attributes, FTS5, `sqlite-vec` later) behind a repository/service abstraction
  — keeps the existing Bun/Drizzle/SQLite stack, single-file workspace, backup/
  export, offline, Apache-2.0; enough for single-user volumes.
- No separate graph DB engine now. Alternatives rejected for now: SurrealDB
  embedded (multi-model but BSL license/newer risk), server graph DBs (Neo4j/
  Memgraph/FalkorDB/Postgres+AGE — for future team/on-prem server), Kùzu
  (archived October 2025, unmaintained).
- Future team/on-prem server mode: PostgreSQL (+ recursive CTEs/Apache AGE if
  native graph queries needed) + job queue; revisit engine triggers: latency,
  traversal depth, dataset size, multi-user concurrency, Cypher/GraphRAG need.

### 9.3. Privacy scopes and retention

- Project scope default; private scope (e.g. 1:1/personal notes) excluded from
  shared views/briefs/reports/retrieval; inbox/unassigned; employee-owned
  local workspace; no telemetry; credentials/tokens in OS keychain; secrets
  never in DB/logs/git; internal documents follow trusted-model/data policy;
  consent for recording; retention controls; audit log.

---

## 10. Architecture (concept level)

Existing skeleton (Bun + Hono + zod + Drizzle/SQLite, React + Vite, Python ASR
worker, Tauri target, OpenAI/DeepSeek/Ollama provider layer, skills runner,
approvals, scheduler) is reusable. Concept components:

- **Agent core**: ready-made work agent — self-identity/purpose; versioned
  rulebook/skills/playbooks; values/policies; goal orientation and continuous
  work-context awareness; task→function→tool planner; onboarding behavior;
  portable across harness instances via context manifest + agent–harness
  contract.
- **Harness core**: standardized personal runtime — context manifest;
  capability catalog + tool-binding registry; memory/graph service; skills
  runner; MCP client/server; connector registry; approval queue; audit log;
  scheduler/triggers; model provider abstraction; work surfaces.
- **Onboarding & work-context service**: adaptive plain-language interview;
  employee profile/roles/recurring tasks/work goals/org links; tool discovery/
  connection guidance; onboarding state/checkpoints; continuous work-context
  assessment loop (fresh context, change signals, proposals, confirmation,
  pause/opt-out).
- **Work rules service**: plain-language rule storage/versioning/precedence/
  conflicts; hard vs soft rules; rule blocks (core/role/tool/personal/project);
  rule-cited action gate; "why did you do that?" explanations; audit of rule
  changes/usage.
- **Regulations/knowledge service**: ingestion (files/corporate dirs later
  MCP); parsing; structured company rule blocks; clause citations/version/
  effective date/owner; conflict/stale flags; retrieval for work context;
  role/function linkage; permissions.
- **Calendar service**: internal planning calendar + calendar safety/publish
  workflow (agent proposes → user confirms → publish to Outlook) + external
  sync adapter (Outlook desktop/Graph/ICS) + conflict handling.
- **Planning service**: agent-first internal plan state (activities/
  dependencies/milestones/resources) with read-mostly Gantt↔Kanban/resource
  views; minimal manual edits; Planograph/MS Project import/export/sync as
  external tools (not replacements).
- **Meeting orchestrator**: pre-meeting brief, agenda, invite drafts, meeting
  rationality advice, transcript capture, outcomes.
- **Connector framework**: API skills, MCP, local desktop adapters, learned
  connectors, browser/GUI computer use channel; scoped credentials in OS
  keychain; validation/tests; incident-driven re-learning; background jobs;
  mock/demo adapters/fallbacks.
- **External sandbox service**: isolated execution for external tools
  (transcription first); permissions/egress/data guarantees; sandbox
  abstraction (native isolated sidecar v1; container/on-prem optional).
- **ASR worker**: local transcription pipeline (faster-whisper/GigaAM/
  diarization/FFmpeg); portable sidecar spike; existing meet-scribe adapter.
- **UI (desktop/local web)**: assistant/copilot + work surfaces (§6); plain
  language; EN/RU.
- **Future conceptual components (not v1)**: A2A connected harnesses; team/
  company server (SSO/OIDC, RBAC, admin/agent registry, shared memory/
  artifacts, audit/compliance); on-prem container deployment; plugin catalog.

---

## 11. Goals, requirements, assumptions and constraints

### 11.1. Goals and success criteria

- Primary: a product genuinely useful to the author now in his project work
  (calendar/meetings, Planograph, Outlook desktop, regulations, work rules,
  memory, proactive guidance) and competitive in concept.
- Goal/aspiration: new-employee adaptation 3–6 months → 2–4 weeks; the product
  must be designed to lead employees toward this outcome. It is a goal, not a
  marketing promise; independent review should judge plausibility and
  whether the concept supports it.
- Not a goal now: monetization/income; enterprise/company platform; open
  marketplace; own harness; replacing Outlook/Project.
- Practical pilot indicators (learning/validation, not marketing claims):
  weekly use without forcing; time saved on meeting prep/regulation lookup/
  reporting; mistakes/forgotten commitments prevented; trust in approvals;
  for a new hire — time to first independent task; usefulness recognized by
  colleagues/PMs.

### 11.2. Requirements and prerequisites (explicit)

1. **Trusted LLM** — the company/employee connects a model they trust (in the
   author's company: internal approved model, allowed for any work documents)
   or bears responsibility for the choice; red-letter notice/consent (§7.5).
2. **Reasonably clean/current company regulations/data** — the product relies
   on them; contradictory/outdated/unmaintained regulations and lack of document
   owners are an organizational problem solved by other products, not
   ProjAgent. ProjAgent does not promise to clean/govern corporate data; it
   can show conflicts/gaps and route to the owner.
3. **Access to tools** — Outlook desktop/calendar, Planograph/api, documents,
   meeting recordings; where access is absent, employee-provided files/
   fallbacks or guided connections; future corporate/MCP source.
4. **Local-first environment** — macOS Apple Silicon + Windows 11 without
   admin rights (portable target); Linux/Docker for dev; external sandbox
   abstraction respects no-admin constraint.
5. **Plain-language UX** — employee never asked technical auth/MCP/API
   questions.

### 11.3. Explicit non-goals / out of scope for v1

- Company-wide platform/multi-user/SSO/RBAC/admin console/agent registry;
  connected harness network/A2A; manager approval workflows; on-prem team
  server (future vision).
- Chatbot/regulations Q&A as the product; standalone smart reference.
- Clone of Microsoft Outlook/MS Project/Planograph; full email/messenger
  client; full MS Project scheduling/EVM engine; resource leveling.
- Open plugin marketplace; monetization; own harness (OpenCode experimental
  base first); mobile app; cleaning/owning company regulations; surveillance/
  performance scoring/manager reporting; merged employee-profile analytics
  (contested future idea).
- Automatic actions toward other people/managers without user decision/
  approval.

---

## 12. Future ideas and roadmap (short)

- **Now / Stage 0 (concept):** this consolidated concept; independent review;
  agent rulebook/capability catalog v0; work-profile/goals model; manifest v0;
  work rules + PM starter blocks; regulations ingestion/citation concept;
  trusted-model notice; OpenCode base experiment plan/gaps list; sandbox/
  transcription approach; success/pilot criteria.
- **Stage 1 — personal assistant alpha (author alone, PM):** prototype on
  OpenCode/experimental harness + agent rules/skills; adaptive onboarding/
  work profile/goals + continuous work-context awareness; employee work rules
  page + "why?" + rule-cited action gate; trusted-model notice/consent;
  Outlook desktop read + meeting brief + draft invite/message → approval →
  publish; Planograph learned connector read; regulations ingestion/citations;
  SQLite graph memory + transcript/document ingestion → decisions/commitments/
  risks; reminders; minimal UI (assistant, onboarding, rules, approvals,
  calendar/meetings as needed); transcription sidecar approach.
- **Stage 2 — daily work loop:** Planograph updates via approval; calendar
  safety publish/invites; transcripts → commitments follow-up; work-goal
  tracking/continuous discovery; read-mostly Gantt↔Kanban/resources; more
  functions/skills; regulations active guidance; OpenCode gaps list → decision
  on own certified harness; open-source alpha readiness.
- **Stage 3 — expansion:** more tools via learned connectors/MCP; project
  initiation/join wizards; new-employee adaptation mode; portability/export;
  first connected-harness requests (human decides; A2A direction); optional
  team/on-prem server; other roles; plugin catalog/marketplace later.
- **New-employee adaptation accelerator:** future role/scenario (§5.8).
- **External plugins catalog/marketplace:** future idea (§7.3), security/trust
  open.
- **Connected harnesses/manager/resource workflows:** conceptual only
  (§5.9).
- **Contested analytics:** merged employee-profile analytics (§8) — open, not
  a feature.

---

## 13. Risks, critique and open questions

### 13.1. Key risks / critique to keep visible

- **Scope creep:** the vision pulls in calendar, planner, memory, regulations,
  rules, integrations, GUI control, wizards, future network, plugin catalog.
  Stage 1 must stay narrow. Depth in one personal assistant loop first.
- **Paradigm vs incumbents:** big suites and cheap bots market similar pieces;
  vendor marketing may overstate real capability, but competitors can still
  bundle/improve. The concept's difference (proactive in-work guidance +
  rules/fuse + continuous profile/goals + cross-system actions + internal-tool
  learning + employee-owned local/trusted-model) must be demonstrably real,
  not just wording. Regulation Q&A alone is not enough.
- **OpenCode dependency:** dev-centric, may need hacks, updates/breaking
  changes, UX/security assumptions; migration to own harness later costs; use
  it for experiments, isolate agent/rules/memory/tools from harness internals.
- **Computer use / browser / GUI:** technically hard, reliability/security
  risks (wrong clicks, credentials, prompt injection, data leaks); must be
  governed by risk classes/approvals/sandbox/safe stop/audit.
- **Regulations/data quality:** product depends on reasonably clean/current
  data; stale/conflicting/unowned regulations are organizational problems;
  agent must show conflicts/citations and not invent; legal/compliance
  responsibility remains with company/employee.
- **Trusted-model assumption:** company-approved model exists in author's
  company, not everywhere; behavior/quality varies by model; evals needed;
  notice/consent/company allow-list concept.
- **Adaptation goal ambitious:** 3–6 months → 2–4 weeks is an aspiration;
  regulations/assistant alone may not overcome social/organizational factors;
  needs real pilot evidence, not marketing claims.
- **Rules/rules engine complexity:** rule explosion, hard vs soft boundary,
  precedence with company policies/regulations, citations noisy; keep rules
  small/plain, tests/evals.
- **Memory accuracy/privacy:** sensitive mail/calendar/transcripts/regulations;
  citations/`(to confirm)`/corrections/privacy scopes/audit; local-first.
- **Contested surveillance/analytics:** merging work profiles for management
  conflicts with no-surveillance/no-performance-reporting boundary; must be
  resolved before any company layer.
- **Solo maintainer/AI-assisted:** maintenance of integrations, desktop
  packaging, security, evals; narrow slice + reuse standards/skeleton.
- **Competition/open-source local assistants:** open-source computer-use/RAG/
  personal assistants exist; differentiation must be proven.
- **No monetization now:** free open-source local product; if later income is
  desired, likely enterprise layer/services/plugins, not direct individual
  sales; not a current goal.

### 13.2. Open questions / ideas to resolve

1. Agent rulebook/skills/capability catalog v0: first functions, schemas,
   approval classes, eval scenarios ("behaves as a colleague of a specific
   position", "checks/cites rules").
2. Work-profile/goals model details and adaptive onboarding interview script
   for a PM; continuous discovery loop UX (when/how to propose updates without
   being annoying).
3. Hard safety rule list vs editable preferences; exact rule blocks/blocks
   precedence; default PM starter rule pack in plain language;
   company regulations vs personal rules conflict UX.
4. Regulations ingestion concept v0: source/version/effective date/owner,
   exact clause citations, company rule blocks, stale/conflict handling,
   permissions, which PM regulations first; how employee shares them.
5. Trusted-model notice wording/screens; consent record; company-approved
   model flag; model-change re-consent; per-data-category consent later.
6. OpenCode experiments plan: what to test, gaps/limitations list, harness
   detection/warnings; criteria for own certified harness later.
7. Sandbox/transcription approach v0: native isolated ASR sidecar vs
   container/on-prem; resource limits/progress/pause; data/consent/retention.
8. Planograph/Outlook integration specifics (at implementation time; internal
   system details from author); Outlook desktop OS (Windows COM vs macOS);
   browser/GUI fallback rules.
9. Meeting rationality criteria/factors; calendar publish flow; planner depth
   (activities/milestones/dependencies/resources/Gantt↔Kanban views).
10. Work surfaces priority/UX; first useful result after onboarding.
11. Contested merged employee-profile analytics: decide consent/visibility/
    opt-out/aggregation or drop.
12. New-employee adaptation mode design and measurement; wizard content
    (project initiation/join-in-progress); future plugins catalog governance;
    connected harnesses/A2A/team/company layer.
13. Pilot success criteria/timebox; independent review feedback.

---

## 14. Glossary (plain language)

- **Agent** — the ready-made work assistant (purpose, rules, skills,
  playbooks, values, goal orientation) that lands in a harness and works with
  the employee.
- **Harness** — the standardized personal environment on the employee's
  computer: profile, work goals, memory graph, tools/connections, approvals,
  scheduler, interfaces.
- **Harness context manifest** — the structured "where I landed / who the user
  is" context the agent reads at startup (profile, roles, work profile/goals,
  tools, permissions, memory, environment capabilities/limitations, freshness).
- **Work profile** — the individual, evolving description of what this
  employee actually does: recurring tasks/functions, deliverables,
  stakeholders, tools, preferences.
- **Work goals** — the concrete tasks/goals the employee performs/solves at
  the workplace (project goals/milestones, assigned tasks, commitments,
  ad-hoc requests, personal work goals).
- **Continuous work-context awareness** — the agent's permanent duty to keep
  assessing what the employee is doing and which goals/tasks they solve, and
  adapt (assistance context, not surveillance/performance scoring).
- **Work rules ("how I work with you")** — visible, plain-language, editable
  employee settings that define how the assistant works with this person;
  composable blocks by role/tool/person; assistant drafts, employee edits.
- **Rule-cited safety fuse** — before an action/decision the agent finds
  applicable rule(s), checks compliance/risk class, cites the rule, asks on
  conflict/uncertainty, records rule(s) in audit.
- **Company regulations** — official company instructions/policies/standards
  ingested as structured company rule blocks with exact clause citations,
  version/effective date/owner; company-owned, not employee-editable; rely on
  reasonably clean data.
- **Function / capability** — application-independent unit of work the agent
  can perform (read calendar, prepare meeting, update plan, send message...).
- **Tool binding** — mapping a function to a concrete operation in an
  application (Outlook desktop, Planograph, MCP server, API, browser/GUI).
- **Trusted model** — the LLM the employee/company connects and trusts (e.g.
  company-approved internal model); employee bears responsibility for the
  choice; prominent red-letter data-flow notice/consent.
- **Risk classes** — safe / risky / extremely dangerous; risky/dangerous
  require explicit confirmation with clear explanation and safeguards.
- **Tractor principle** — responsibility for work always lies with the
  employee using the app; the product provides transparency/safeguards/audit,
  not liability transfer.
- **Sandbox** — isolated environment for external tools (e.g. transcription)
  with limited permissions/egress and data-protection guarantees.
- **MCP** — open protocol for connecting agents to tools/data; the likely
  universal "socket" for future/self-built systems.
- **A2A** — open Agent-to-Agent protocol direction for future connected
  harnesses (a person's decision becomes a request in another person's
  harness; that person decides).
- **OpenCode** — existing open-source agent harness used first as an
  experimental base; dev-centric, limitations recorded; own certified harness
  postponed.
- **New-employee adaptation goal** — aspiration to reduce immersion from
  ~3–6 months to ~2–4 weeks; goal, not promise.

---

## 15. Note for the independent reviewer

Please evaluate this concept independently and critically. Useful questions:

1. Is the product concept coherent and internally consistent? Are there
   contradictions or hidden assumptions?
2. Is the paradigm "permanent collaborative in-work assistant with proactive
   regulation/rule guidance" meaningfully different from chatbots / smart
   regulations references / cowork computer-use agents / enterprise search
   assistants? Which parts are real differentiators and which are commodity?
3. Which killer features are strongest/weakest? What should be cut or
   sharpened for a first personal version (author alone, PM, local-first,
   OpenCode base, Outlook desktop + Planograph + regulations)?
4. Are the goals (useful to the author now; competitive; new-hire adaptation
   goal 3–6 months → 2–4 weeks) plausible? What evidence would prove/disprove
   them?
5. Are the prerequisites (trusted LLM, reasonably clean regulations/data) and
   boundaries (no surveillance, no manager reporting, responsibility on
   employee, no monetization now) clear and realistic?
6. Are the risks/constraints (OpenCode dependency, computer use, regulations
   quality, rules complexity, scope, competition, data privacy) adequately
   identified? What critical risk is missing?
7. Is the proposed first stage / pilot narrow enough? What would you change
   in prioritization, architecture, rules/regulations model, or workflow?
8. What would make you say "this is worth building" or "this will not work"?
