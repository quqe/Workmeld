# ADR-0004 — Agent core: rules/skills and function-to-tool delegation

**Status:** accepted (concept/architecture direction), 2026-12-25
**Related:** [`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md),
[`docs/ADR-0003-INTEGRATIONS.md`](./ADR-0003-INTEGRATIONS.md),
[`docs/STACK.md`](./STACK.md)

---

## 1. Context

The author clarified the mental model of the product:

- The core of the harness is the **agent and the rules/explanations that guide
  it** — maybe it is not even a heavy "harness" application at first; it can
  start as a set of rules/skills/instructions for the agent, plus the minimal
  runtime needed to run them.
- The agent receives the **essence of the work task** (a goal/function to
  perform), and it is told **which tool/application to use** for that function.
- There is no built-in assumption like "Microsoft Project means exactly these
  screens and fields". Within the work, the agent understands there are
  **functions** (read calendar, create a meeting, update a project plan, send a
  message, find a document, request a resource, prepare a brief, etc.) and
  delegates their execution **through a particular application**.
- Applications are interchangeable providers of functions. New/internal/
  self-built/agent-built systems (e.g. Planograph, internal tools exposing only
  MCP) are plugged in by telling the agent what functions they provide and
  letting it learn how to invoke them.
- Non-technical employees must not configure technical details; the system
  guides onboarding and decisions itself.

## 2. Decision

### 2.1. Capability/function layer is the core vocabulary

ProjAgent defines a **domain function / capability model** (agent-readable,
versioned rules/skills) independent of application names:

- examples: `read_calendar`, `create_calendar_event` / `publish_invite`,
  `read_mail`, `draft_message`, `search_documents`, `list_projects`,
  `read_project_plan`, `update_activity`, `add_milestone`, `request_resource`,
  `read_people_directory`, `capture_meeting`, `get_transcript`,
  `prepare_meeting_brief`, `summarize_meeting`, `update_project_memory`,
  `remind_commitment`, etc.;
- each function has a plain-language description, input/output semantics,
  required permissions, risk/write flags, approval policy, evidence/citation
  rules and fallback behavior;
- functions are grouped into skills/workflows (e.g. meeting prep, transcript →
  decisions/commitments, project plan update, employee onboarding).

### 2.2. Tools/applications are bindings, not core logic

- A **Tool** (application/system) registers a **ToolBinding** that maps
  supported functions to concrete operations (API call, MCP tool, skill script,
  local desktop adapter).
- Tool bindings are configuration + connector/learned-connector packages
  (ADR-0003). The core agent/rules do not hardcode Outlook/Planograph/MS Project
  specifics; they select a tool binding for a function.
- Multiple tools may implement the same function; selection follows user
  instructions/preferences, policies, availability and cost. The agent can ask
  the user in plain language when ambiguous ("обновить план в Планографе или
  отправить сообщение в мессенджере?").
- The agent's plan/explanation exposes the chain:
  **task → functions → selected tool(s) → proposed action → approval → result**,
  with sources/citations and audit.

### 2.3. Start from rules/skills, keep runtime thin

- The first conceptual artifact is the **agent rulebook/skill set**:
  onboarding questions and behavior, capability definitions, tool-binding
  rules, memory/provenance rules, approval/safety rules, output formats.
- These rules must be executable/testable: versioned skills/packages with
  schemas, deterministic steps where possible, prompts, evals and tests.
- A thin runtime executes the agent loop, skill runner, memory graph, approval
  queue, scheduler and connector bindings; the desktop UI/work surfaces are
  built on top and can start minimal (onboarding, assistant chat, approvals,
  meeting brief, calendar/project views later).
- The runtime remains model-provider-agnostic (OpenAI/DeepSeek/Ollama etc.) and
  local-first.

### 2.4. Onboarding maps the employee's work to functions and tools

The onboarding interview stays plain-language:

1. What do you do / role / responsibilities / projects / manager/colleagues.
2. What work functions do you perform (prepare meetings, plan work, track
   commitments, report status, find information, communicate with people).
3. Which applications do you currently use for each function (Outlook desktop
   for mail/calendar/meetings, Planograph for project planning, messenger for
   chat, files/documents, other internal systems).
4. Guided connection/learning of each tool (ADR-0003): the system chooses the
   method and asks the user only for simple confirmation/sign-in/address when
   needed.

### 2.5. Unknown tools and long-tail systems

- The author expects a future with many unknown/self-built/agent-built tools,
  often exposing only MCP (or a small API/CLI).
- The agent learns tool capabilities from MCP tool descriptions, API docs/
  OpenAPI, CLI help, user instructions and safe read-only probing, then
  registers a function-to-tool binding (learned connector skill, ADR-0003).
- No connector catalog dependency; prebuilt connectors are accelerators.
- Writes and external actions always require user approval (approval queue,
  audit, previews, dry-run where possible); read-only by default.

### 2.6. Human control and future connected harnesses

- The agent organizes work for its user within the user's job responsibilities;
  it does not decide for the user, assign work to real people, or contact a
  manager/colleague on its own.
- Suggestions (e.g. "here we need to request resources for this employee") are
  surfaced to the user; the user decides.
- Future connected harnesses (A2A direction): when a person makes a decision
  (e.g. a PM assigns an employee to work), it is reflected as a request in the
  other employee's harness; the other person decides. Agent identity/
  delegated permissions/audit are required for that future phase, not v1.

## 3. Consequences

- Positive: product knowledge is separated from application names; adding or
  replacing a tool is a binding/connector task, not a core rewrite; the agent's
  behavior can be reviewed, tested and evolved as rules/skills; onboarding maps
  naturally to "function → tool"; matches the author's long-tail/self-built
  systems expectation; supports simple UI and future multi-tool substitution.
- Negative/risks: function abstraction can lose app-specific nuances (e.g.
  project scheduling semantics differ between systems); mappings need careful
  schemas and fallbacks; rules/skills alone are insufficient for memory,
  scheduling, permissions and sync — a thin runtime is still required; agent
  must not silently guess which tool or field to use when mappings are
  ambiguous; learned bindings need validation/sandboxing/tests.
- Follow-up conceptual artifacts (when implementation starts): capability
  catalog v0 (functions, schemas, approval classes), onboarding rulebook/skill,
  tool-binding spec and mock connectors, evals for agent behavior, Planograph
  and Outlook binding specs (details from the author at implementation time).

## 4. Open questions (product-level)

- Which work functions are in the first rulebook/skill set for the author's
  project work? What should the agent do first (meeting prep, plan awareness,
  commitments, mail/calendar, reports)?
- What should the onboarding interview ask to build the first useful profile
  and function→tool map?
- Which actions are "prepare/draft" vs "needs approval" vs "allowed
  read-only"? What default proactivity level does the author want?
- How much of the first version is rules/skills on an existing agent runtime
  vs a thin custom desktop runtime/UI? (Decide when moving from concept to
  implementation.)
