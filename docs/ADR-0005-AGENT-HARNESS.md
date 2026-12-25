# ADR-0005 — Ready-made work agent and standard harness contract

**Status:** accepted (concept/architecture direction), 2026-12-25
**Related:** [`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md),
[`docs/ADR-0004-AGENT-CORE.md`](./ADR-0004-AGENT-CORE.md),
[`docs/ADR-0003-INTEGRATIONS.md`](./ADR-0003-INTEGRATIONS.md)

---

## 1. Context

The author clarified the product unit (2026-12-25):

- The product is a **ready-made agent that already knows how to help an
  employee** — it carries built-in knowledge/rules/skills/playbooks of how to
  assist a worker at work, rather than being an empty generic chat.
- The agent **comes to a person's computer** and lands in a **harness** that is
  part of the ProjAgent project. It understands roughly which harness it is in
  and adapts to it.
- The agent's goal is to **help the worker achieve their work goals**.
- The harness is standardized across installations; humans remain in control
  of decisions and external actions.

This separates two concerns that were previously mixed: the **agent**
(behavior, knowledge, skills, methodology) and the **harness** (personal
runtime, memory, context, tools, approvals, surfaces).

## 2. Decision

### 2.1. Two first-class components delivered together

1. **Agent (ready-made work assistant)**
   - self-identity and purpose: "I am an employee's work assistant at their
     workplace; I learn what the worker does and help them reach work goals";
   - versioned rulebook/skills/playbooks/knowledge of how to help an employee
     organize work: clarify goals, plan, prepare meetings, track commitments,
     report status, delegate functions to tools, ask for missing information;
   - values and policies: honesty, source citations, `(to confirm)` for gaps,
     human decides, approval before external actions, privacy;
   - goal-orientation and **continuous work-context awareness** (first-class
     permanent responsibility): continuously assesses what the assisted
     employee is doing and which goals/tasks they are solving, updates the
     work context/goals/profile, notices changes (new tasks, scope expansion,
     repeated manual work, new tools), and adapts priorities, suggestions,
     functions and behavior accordingly; proposes updates, user confirms;
     assistance context only — no performance scoring, surveillance, or
     manager reporting;
   - portable behavior: reads harness context, adapts, runs plain-language
     onboarding when context is missing.
2. **Harness (standardized personal environment)**
   - installed on the employee's computer (local-first desktop app);
   - holds the employee profile, org/project context, graph memory, knowledge
     graph, tool bindings/connectors, approvals/audit, scheduler, model
     provider config, and work surfaces (assistant, calendar, meetings,
     projects, people);
   - exposes stable services to the agent (see §2.3) and a **harness context
     manifest** (see §2.2).

The product is delivered as agent + harness together: installing ProjAgent
brings a fresh "green" harness and the ready-made agent, which bootstraps the
context through onboarding.

**Harness implementation note (D17, 2026-12-25):** build no custom harness now.
Take an existing agent harness (OpenCode is the first candidate) and extend it
if it can support the product goals (work profile/goals, memory, tool bindings,
approvals, onboarding, work surfaces). Postpone developing our own harness
until the gaps/hard limitations of existing harnesses are understood. The
portable core is the agent pack + work method + rules/skills + memory/tool
abstractions, not the harness internals.

### 2.2. Harness context manifest (agent-readable)

When the agent starts/lands in a harness, it receives a standard manifest
(plain JSON/structure internally; not shown as technical data to the user):

- harness id, mode (`personal` v1; future team/company), version, locale,
  timezone;
- company/organization info and org scope;
- user profile: role(s)/position (roles may be combined), responsibilities,
  manager/colleagues, projects, working preferences;
- **individual work profile and goals**: recurring tasks/functions,
  deliverables, stakeholders, current work goals/tasks/commitments, scope
  confidence/sources, scope changes awaiting confirmation (work goals are
  discovered adaptively and updated continuously, not from a fixed role
  dictionary);
- connected tools and **function→tool bindings** (Outlook desktop, Planograph,
  files, etc.), availability/health, control channel used per tool (API/MCP/
  local adapter/browser/GUI computer use);
- **harness environment assessment**: harness capabilities and limitations,
  missing critical tools, functions currently unreachable (e.g. no real
  browser access), and open gaps the agent should report/propose how to close;
- permissions/approval policy (read-only, drafts, approval-required actions),
  privacy scopes, retention settings;
- memory scopes and pointers to current Project Vector/plans/commitments;
- onboarding/continuous-discovery state: what is known, what is missing, what
  to ask next, recent proposals awaiting user confirmation;
- work-context freshness: recent activity signals (within granted access),
  active goals/tasks/deadlines, recent changes, last assessment time, user
  pause/opt-out preferences.

If fields are missing (fresh harness), the agent asks plain-language onboarding
questions and updates the manifest over time. The manifest is the basis for
"understanding roughly which harness it is in". The agent assesses the harness
environment first (capabilities, limitations, missing critical tools), reports
what it cannot achieve and chooses how to control each application itself
(API, MCP, browser, GUI/computer use), re-learning tools on incidents. The
agent never silently assumes role/goal changes: it proposes updates and the
employee confirms.

### 2.3. Agent–harness contract

- **Harness provides to agent**: context manifest; capability catalog +
  tool-binding execution; memory read/write with provenance/status; approval
  queue and audit; scheduler/reminders; model provider; work-surface
  notifications/events; skill/connector registry.
- **Agent provides to harness**: goal understanding and planning; task→
  function→tool decomposition; versioned rules/skills/playbooks; explanations
  and proposed actions; memory proposals/updates; onboarding dialogue and
  questions.
- **Versioning/evolution**: agent rulebook/skills are versioned and can update
  independently of harness runtime; harness services are versioned so older/
  newer agents remain compatible; updates auditable.
- **Portability/continuity**: agent profile, rulebook version, memory and
  settings belong to the employee; export/import/migration between computers
  or harness instances is a design requirement (no lock-in to one machine).
- **Boundaries**: agent never acts on another person's computer/harness without
  explicit authorization; future connected harnesses transmit a person's
  decision as a request to another harness, where the other person decides.

### 2.4. Deployment, trust, risk classes and responsibility

- v1: employee installs the app locally; agent starts in a fresh personal
  harness and bootstraps via onboarding; data stays local; BYO model. First
  users are employees; product is intended as free open-source local software;
  enterprise layer is future years.
- Future: company/IT may provision harness+agent to an employee's computer
  with transparency, consent, policies and admin controls (team/company mode).
- **Human-in-the-loop dialogue:** the agent works together with the human like
  a colleague — asks, explains, answers; it never acts unbeknownst to the
  employee. External actions require confirmation.
- **Action risk classification:** every action skill/operation declares a risk
  class — `safe` (read-only/local prep, no external effect), `risky` (external
  but reversible/limited), `extremely dangerous` (sends to people, changes
  plans/access, destructive/irreversible, spending, etc.). Risky/dangerous
  actions require explicit confirmation with a clear explanation of what will
  change and why; additional safeguards: preview/dry-run, scope limits,
  double-check, safe stop, audit. Computer-use actions follow the same classes.
- **Responsibility:** responsibility for the work and its consequences always
  rests with the employee using the application ("tractor principle": if a
  tractor driver hits a pole, the tractor is not guilty). The product provides
  transparency, confirmations, safeguards and audit — not liability transfer.
- Transparent local presence, least privilege, user-controlled connections,
  no telemetry/surveillance by default.

## 3. Consequences

- Positive: clear separation of agent methodology from runtime; portable
  ready-made agent across harness instances; consistent user experience ("the
  agent knows how to help a worker"); harness services are reused; agent
  rules/skills can evolve/version faster than the app; supports future
  connected harnesses/agents.
- Negative/risks: a second contract surface (manifest/agent–harness API) must
  be designed and versioned; risk of overclaiming the agent's "knowledge"
  ("consciousness") — knowledge must be concrete rules/skills/evals, bounded
  and testable; onboarding must keep the manifest fresh; portability/export
  and trust/privacy need explicit design; future multi-harness authorization
  is complex.
- Follow-up concept artifacts: manifest schema v0; agent rulebook/skills v0;
  harness service interface v0; onboarding dialogue spec; export/import
  format; eval scenarios for "agent lands in a fresh/partially filled
  harness".

## 4. Open questions (product-level)

- What knowledge/skills/playbooks must the ready-made agent carry first for the
  author's project work?
- What should the agent do when the harness is mostly empty vs partially
  filled (which questions first, what first value)?
- What interview questions and adaptive hypotheses best elicit the employee's
  work goals/tasks and combined roles without turning onboarding into a long
  questionnaire?
- How should the continuous discovery loop work in practice (when to ask,
  how to avoid being annoying, how to surface proposed scope/function
  changes)?
- Which harness fields are essential for "I understand where I landed"?
- What should be portable/migratable between computers, and what stays local?
- Future provisioning: self-install only for v1; what company-managed
  deployment model is conceptually desired later?
