# ProjAgent — Working Concept v0.3 (Draft for Discussion)

> **Status:** working draft v0.3 — updated December 25, 2026 — **author
> decisions recorded; concept still evolving.**
>
> **Basis:** the author's verbal vision captured on 2026-12-25 and the follow-up
> decisions in §11.0.
>
> **Relationship to v0.2:** this document supersedes the conflicting parts of
> [`CONCEPT.MD`](../CONCEPT.MD) (v0.2): the product shifts from a chat-first
> meeting assistant to a **calendar-first, agent-native project cockpit and
> project harness**. Confirmed author decisions are recorded in §11.0 and in
> [`AGENT.MD`](../AGENT.MD); storage is fixed in
> [`docs/ADR-0002-GRAPH-STORAGE.md`](./ADR-0002-GRAPH-STORAGE.md).
>
> **Related:** [`CONCEPT.MD`](../CONCEPT.MD), [`AGENT.MD`](../AGENT.MD),
> [`docs/STACK.md`](./STACK.md), [`docs/BACKLOG.md`](./BACKLOG.md).

---

## 0. TL;DR

ProjAgent v0.3 is a **calendar-first, memory-backed project cockpit and
project harness for project managers** (IT infrastructure implementation is the
first design scenario, not a product limitation):

- the **calendar is the home screen** — a full internal calendar (comparable to
  Outlook/Google Calendar) that is the PM's planning surface, synchronized with
  external Outlook/Google calendars;
- the calendar has a **safety mechanism**: tentative meetings and changes are
  planned internally and published to Outlook/Google only after the user
  confirms. This **deferred sync** protects against inaccurate or erroneous
  agent decisions; it is a calendar mechanism, not a model of how the whole
  system works;
- **projects** have an internal MS Project/Gantt-like planner that is
  **agent-first**: the agent creates and maintains activities, dependencies and
  milestones; the PM mostly views them, occasionally edits by hand with minimal
  controls, and switches between Gantt and Kanban views on the same data, plus
  a **human resources** view built from the organization graph, roles, tasks
  and calendars;
- **inputs** include meetings and video recordings/transcripts, email and
  messenger messages; everything is linked to projects, people and artifacts in
  a **graph-shaped knowledge model**;
- the product is a **project harness**: external systems (Microsoft Outlook
  first, plus other information systems) connect through API skills or MCP
  servers, so new systems can be added without rebuilding the core;
- **memory** is a first-class subsystem (GrayMatter-like: atomic facts with
  provenance, confirmation, supersession, validity intervals, checkpoints,
  hybrid retrieval) that powers meeting prep, Q&A and outputs;
- the assistant **prepares the PM before meetings**, suggests what to discuss,
  proposes whether/when a meeting is actually worthwhile (not just a free slot),
  prepares invitations with required/optional participants, and publishes them
  to Outlook/Google after approval;
- two **wizards** guide the PM: **project initiation** and **joining an ongoing
  project**;
- the system gets **employee data** (search, positions, managers, org
  relationships) and can read colleagues' calendars (free/busy by default) to
  plan meetings and resources.

This is a much broader product than v0.2. The draft separates what is
conceptually strong from what must be narrowed for a realistic first release.

### Confirmed author decisions (2026-12-25)

| # | Decision |
|---|---|
| D1 | **Not an IT-only product.** ProjAgent targets project managers broadly; IT infrastructure PM is the first design scenario, not a limitation. |
| D2 | **Cockpit-first, not chat-first.** Move to the cockpit (calendar-first) with an embedded copilot/chat; the v0.2 "chat-first" and "not a tracker / no Gantt/Kanban" statements are retired and old wording is corrected. |
| D3 | **Agent-first internal planner.** The system has its own MS Project/Gantt-like planner (activities, dependencies, milestones, resources); the agent is its primary author/maintainer. The PM mainly views data (Gantt↔Kanban, resources) and occasionally makes minimal manual edits. |
| D4 | **Deferred calendar sync is a calendar mechanism**, not the operating model of the whole system: it prevents the agent from making inaccurate/erroneous commitments; the user reviews/confirms before events/invitations go to Outlook/Google. |
| D5 | **Storage is an architect decision (delegated by the author).** Chosen: graph-shaped domain model on SQLite for local-first MVP with repository abstraction; PostgreSQL/server for team mode later — [`ADR-0002`](./ADR-0002-GRAPH-STORAGE.md). |
| D6 | **Integration backbone = API skills + MCP.** Local-first app; Microsoft Outlook and other information systems connect via API skills or MCP servers; the product is a project harness where new systems plug in without core changes. |
| D7 | **Start with a thin draft/vertical slice** and use it to test whether building the product is rational; develop the concept iteratively. |

---

## 1. What the author described (structured restatement)

### 1.1. Role and context

- The user is a **project manager** leading IT projects, mainly related to the
  **development and implementation of IT infrastructure**.
- The main working tool is the **calendar**: current and upcoming meetings,
  planning what to do and when.
- Daily work revolves around **meetings**, **email**, **messenger messages**,
  and working with systems such as **Microsoft Project**.

### 1.2. Calendar

- The product must have its **own internal calendar** that is rich in
  information — comparable to Microsoft Outlook or Google Calendar.
- The system must **synchronize** this internal calendar with external systems
  such as Microsoft Outlook and Google Calendar.
- Planned items live in the internal calendar first; external publication
  happens later, when the time comes / after confirmation.

### 1.3. Inputs

- Incoming signals: **emails**, **messenger messages**, **video recordings of
  meetings**, transcripts.

### 1.4. Data model

- The author asks for a **non-standard database that accounts for entity
  relationships**: a database that connects two entities and describes the
  relationship between them.
- Main entities: **project activities**.
- Related entities: **company employees**, **artifacts** (documents, meeting
  videos, meeting transcripts, etc.).
- The proposed reading: this is a **graph-shaped domain model** (nodes + typed
  edges + temporal facts + provenance), not necessarily a particular graph
  database engine (see §5.4).

### 1.5. People and organization

- The system must **obtain data about company employees** where the PM works.
- Capabilities: search the employee base, get **positions**, get **managers**
  (reporting line / org structure), and **read employees' calendars** in
  Microsoft Outlook or Google.
- Implied: an organization graph with people, roles, departments, reporting
  lines, project involvement and availability.

### 1.6. Wizards

- **Project initiation wizard**: helps the PM collect the necessary information
  at the start of a project and not forget to fix or ask anything.
- **Joining a project wizard**: helps a PM who is brought onto an already
  running project.

### 1.7. Memory

- The system must have **memory** — a technology similar to **GrayMatter**
  (durable facts, session continuity, retrieval, checkpointing).

### 1.8. Interface

- **Calendar** — required, the primary surface.
- **Projects** — **Gantt** with a switch to **Kanban**.
- **Past meetings summary** — list/archive of past meetings where a meeting can
  be opened and its transcript viewed.
- **Human resources** section — people involved in projects, workload,
  availability, org data.

### 1.9. Proactive behavior

- **Before a meeting**: give the PM a short summary of the upcoming meeting —
  what to discuss, what needs to be talked through.
- **Meeting invitation**: create an invitation with the required participants in
  Outlook or Google.
- **Work planning / meeting rationality**: not just find free slots — evaluate
  **when it is actually rational** to hold a particular project meeting; plan
  work and meetings in advance, but **sync the calendar only when the time
  comes**. Internal calendar is the planning surface; after confirmation items
  move to Outlook/Google.

### 1.10. What the author wants from this session

- Feedback on the concept.
- A market scan: is there something similar?
- A documented, saved concept in the repository to work with further, followed
  by a plan.

---

## 2. Feedback: why this direction is strong — and what needs sharpening

### 2.1. Strengths

1. **A concrete, painful ICP.** IT infrastructure PMs live in a specific tool
   zoo: Outlook/Google calendar, email, Teams/Slack/Telegram, MS Project,
   corporate directory, meeting recordings. Generic PM tools assume a single
   tracker; this niche is underserved by cross-tool, calendar-centric tooling.
2. **The calendar is genuinely the PM's primary interface.** For a PM, the
   calendar is not a side view — it is where meetings, commitments, deadlines
   and work blocks collide. Making calendar the home screen matches real
   behavior better than a chat-first or board-first shell.
3. **Controlled calendar publishing is a strong differentiator.** Outlook/Google
   conflate planning with commitment: anything placed in the calendar
   immediately becomes visible to others. Motion/Reclaim auto-schedule into the
   external calendar. An internal planning layer that publishes to
   Outlook/Google only on user confirmation solves real calendar noise,
   "what-if" planning, tentative meeting design and — most importantly —
   protects the user from erroneous agent decisions. This is an important
   calendar safety mechanism of v0.3, not the whole product model.
4. **Graph-shaped domain model fits PM work.** Projects, activities,
   dependencies, people, org lines, roles, meetings, decisions, commitments,
   risks, documents and transcripts are naturally a graph. It enables context
   assembly, impact analysis ("if this slips, who and what are affected?"),
   meeting prep and resource views.
5. **Org directory + colleague calendars unlock real utility.** Meeting
   rationality and resource planning are impossible without people, roles,
   managers, time zones and availability. Reading free/busy is also much more
   realistic than reading full calendars (see §6).
6. **Wizards encode tacit PM knowledge.** Project initiation and "join a
   running project" are two moments where PMs lose context and forget to ask
   critical questions. They fit the existing "ironclad skill" idea and the
   memory model.
7. **Cross-source memory (meetings, email, messengers) is the real gap.**
   Meeting note-takers stop at the meeting; trackers stop at tasks; enterprise
   tools stop at their own silo. A memory that connects all signals to project
   entities is defensible.
8. **The existing foundation is reusable.** The append-only events/views model,
   Project Vector, skills runner, approval queue, audit log, scheduler,
   providers and bilingual UI remain useful. The walking skeleton is small
   enough that changing direction now is cheap.

### 2.2. What needs sharpening (risks and tensions)

1. **Scope explosion.** The vision currently combines at least four products:
   (a) Outlook/Google Calendar-class calendar, (b) project workspace with
   Gantt/Kanban/resources, (c) meeting/email/messenger AI memory, (d) org
   directory and resource planning, plus wizards. Trying to build all of this in
   one MVP will stall. A narrow first end-to-end loop is required.
2. **Conflict with v0.2 invariants.** v0.2 explicitly says: *chat-first*, *not a
   tracker*, *no built-in kanban/Gantt*, *calendar connector later*, *broad PM
   audience (not necessarily IT)*, *SQLite events/views*. v0.3 reverses several
   of these. This must be an explicit author decision, not a silent drift
   (§11).
3. **Graph model vs graph database.** "Non-standard DB that connects entities"
   is conceptually right, but a separate graph DB engine is not automatically
   required. For a local-first, portable, Apache-2.0 product, a graph-shaped
   schema in SQLite (nodes, typed edges, temporal facts, FTS + vectors) is
   simpler and keeps the stack; Kùzu was archived in October 2025; SurrealDB is
   multi-model/embeddable but uses BSL (license needs review); Neo4j/Memgraph/
   FalkorDB are servers for team mode. Separate the model from the engine.
4. **Enterprise integration reality.** Reading colleagues' calendars and org
   data requires tenant/admin consent, sharing/delegation or application
   permissions, security review and often DPO/works-council approval in the EU.
   Teams transcript access via Microsoft Graph got tenant admin controls in
   2026. Russian companies may run Yandex 360/VK instead of Microsoft 365 or
   Google Workspace. The design needs permission levels (own calendar full,
   colleagues free/busy by default, full details only when shared), graceful
   degradation and manual/CSV fallbacks.
5. **Local-first vs company data.** Storing company email, chat messages,
   transcripts, org data and colleague availability on a personal laptop has
   security and privacy implications. It can work with delegated OAuth and
   privacy scopes, but the existing team/on-prem chapter becomes more relevant
   earlier for enterprise adoption. The deployment question should be decided
   with the author's real environment in mind.
6. **"Rational meeting" is socially sensitive.** Meeting need is not purely
   computable: politics, urgency, relationship-building and decision readiness
   matter. Present it as **explainable advice** (hold / shorten / async /
   delegate / postpone, with reasons and trade-offs), never as an opaque score
   of people. PM decides; feedback improves recommendations.
7. **Deferred sync needs a crisp formal model.** What exactly is deferred, who
   can see drafts, what triggers publication (manual/time-based/readiness),
   how external edits, RSVP, cancellations, time zones and recurring events are
   reconciled, and how duplicate invitations are avoided. This is a state
   machine and sync protocol problem, not just a UI toggle.
8. **Memory trust.** Adding email/messenger data increases extraction errors and
   sensitive content. Preserve v0.2's guarantees: citations, `(to confirm)`,
   proposed/confirmed states, temporal validity/supersession, no invention,
   private scopes, retention controls. A memory the PM cannot inspect/correct is
   a liability.
9. **MS Project is not a light integration.** If the product tries to replace
   MS Project's scheduling engine, WBS, resource leveling and earned value, it
   becomes an enterprise PPM project. Recommendation: own lightweight planning
   layer + import/export/sync with MS Project/Planner/Jira; make the "system of
   record" configurable per project.
10. **Inputs: full email/messenger client is a trap.** Two-way email/chat
    clients are enormous. Start read-only ingestion/triage + linking + draft
    generation via approval queue; pick a small number of connectors first.
11. **Competitive bundling.** Microsoft 365 Copilot and Google Gemini bundle
    meeting notes, scheduling and planning inside their suites. The defensible
    wedge remains cross-vendor, open/self-hosted, on-prem/local models,
    cross-tool memory + the planning calendar + governance, aligned with
    CONCEPT.MD §11.4.

### 2.3. Tension table: v0.2 vs v0.3 vision

> **Resolution (2026-12-25):** the v0.3 direction is confirmed (see §11.0).
> This table is kept as a record of the delta; the v0.2 statements listed in
> the "Decision needed" column are superseded and are being corrected in
> `CONCEPT.MD` and `AGENT.MD`.

| Area | CONCEPT.MD v0.2 (superseded where conflicting) | v0.3 vision (confirmed 2026-12-25) | Decision needed |
|---|---|---|---|
| Primary surface | Chat-first; chat is the control surface | Calendar-first cockpit; copilot/chat embedded across views | Confirm pivot (§11 Q2) |
| Trackers / planning | "Not a tracker"; no kanban, boards, Gantt | Projects with Gantt↔Kanban, activities, resources | Confirm new positioning ("not a replacement enterprise tracker, but an own planning layer") |
| Target user | PM at a large company, not necessarily IT, worldwide | IT PM, IT infrastructure implementation | Narrow ICP or keep broad |
| Calendar | Connector later (Phase 2) | Core internal calendar + Outlook/Google sync in MVP | Confirm |
| Storage | SQLite events/views + FTS | Graph-shaped entities/relations + memory | Confirm model now, engine later (§5.4) |
| Inputs | Meetings/transcripts/notes/documents first | + email, messengers, meeting videos | Prioritize connectors |
| People/org | People mentioned in sources; aliases | Company directory, positions, managers, colleague calendars | Scope of enterprise data |
| Memory | Raw sources → events → views, Project Vector | + GrayMatter-like temporal graph memory, checkpoints | Merge the two models |
| Deployment | Individual-first local app; team/on-prem future | Enterprise directory/calendar integration early; team/on-prem more relevant | Decide first deployment mode |
| Wizards | Skills `meeting-minutes`, `project-vector`, etc. | + project initiation wizard, join-in-progress wizard | Add to skill set |
| Core loop | Capture → Structure → Remember → Recall → Prepare/Remind → Artifact → Follow-up | Signals → Remember/Plan → Prepare → Publish → Capture → Follow-up | Confirm updated loop |

---

## 3. Proposed product framing (for discussion)

### 3.1. Working thesis

> **ProjAgent is a calendar-first, memory-backed project cockpit and project
> harness for project managers.** It connects projects, people, meetings,
> email, chats and recordings into one knowledge graph; maintains an
> agent-first internal plan (Gantt/Kanban/resources) and planning calendar;
> prepares the PM for every meeting; publishes confirmed invitations and events
> to Outlook/Google; and helps start a project or join one mid-flight without
> losing context.

### 3.2. Target audience (confirmed 2026-12-25)

- **Primary audience:** project managers at mid-size/large companies across
  domains — **not IT-only**. The engine and product are domain-agnostic.
- **First design scenario:** IT infrastructure projects (deployment, migration,
  network/data center/cloud/workplace rollouts), used for templates, demo and
  validation first, not as a limitation.
- **Environment:** Microsoft Outlook/365 and/or Google Workspace; email;
  Teams/Slack/Telegram or corporate messenger; MS Project/Planner/Jira/Kaiten
  or other information systems; many meetings and stakeholders. External
  systems connect via API skills or MCP servers.
- **User mode:** individual PM first (works with their own accounts and
  delegated access); company/team/server mode later (on-prem, SSO, shared
  memory).

### 3.3. Core loop (proposal)

```
Signals (calendar, email, messengers, recordings, project systems)
        ↓
Remember & structure (entity graph + events + artifacts + provenance)
        ↓
Plan (project activities, Gantt/Kanban, internal planning calendar)
        ↓
Prepare (meeting brief, agenda, rational-meeting recommendation, pre-read)
        ↓
Publish / act (PM approval → Outlook/Google invite, tasks, updates)
        ↓
Capture outcome (transcript, decisions, commitments, risks)
        ↓
Follow-up & re-plan (reminders, commitments, Project Vector, status)
```

### 3.4. Principles (carried over and extended)

1. **Calendar-first cockpit, agent-native everywhere.** The UI is a PM cockpit
   (calendar, projects, meetings, people), with an embedded copilot/chat and
   background skills.
2. **Planning layer ≠ commitment layer.** Internal calendar is the PM's
   thinking space; external calendars receive only confirmed, publishable items.
3. **Graph-shaped project memory.** Entities and typed relationships with
   temporal validity and provenance; raw evidence kept verbatim.
4. **Human in the loop.** External actions (invites, emails, task updates,
   publishing to calendars) happen only after explicit approval or configured
   rules; everything is audited.
5. **Evidence and honesty.** Every extracted fact links to a source; gaps are
   marked `(to confirm)`; no invented owners, dates or decisions.
6. **Not another silo.** Complement Outlook/Google, MS Project/Planner/Jira,
   email and messengers; integrate rather than replace. Own lightweight
   planning layer where it adds value (meetings, milestones, activities,
   resources).
7. **Explainable automation.** Recommendations (meeting timing, attendees,
   priorities) show reasons and allow overrides.
8. **Local-first, self-hosted, BYO model, open source (Apache-2.0).** Preserve
   the ability to run locally/on-prem with local models and no mandatory cloud.
9. **Privacy by design.** Free/busy by default for colleagues; private scopes;
   retention; least-privilege connectors; no telemetry.
10. **Ironclad skills.** Versioned, schema-validated, testable, cited, reversible.

---

## 4. Core concepts and workflows

### 4.1. Calendar safety layer: internal planning calendar and controlled publishing

> **Author clarification (2026-12-25):** deferred sync is **not** the operating
> model of the whole system. It is a calendar mechanism that protects the user
> from inaccuracies and erroneous decisions by the agent: the agent proposes
> calendar changes internally; the user reviews/confirms; only then do events
> and invitations go to Outlook/Google.

**Internal calendar** (system of intent) is the canonical planning surface. It
shows:

- mirrored external events from Outlook/Google (own calendars full; colleagues'
  calendars as free/busy or shared details according to permissions);
- **planning items**: proposed meetings (tentative slot, agenda, participants,
  readiness), task/work blocks, milestones, deadlines, reminders;
- project-linked events and meeting outcomes.

**External calendars** (system of commitment) receive only approved items:
Outlook/Google events, invitations to participants, updates and cancellations.

#### Suggested lifecycle for a planned meeting/event

| State | Meaning | Visible externally? |
|---|---|---|
| `idea` / `candidate` | Captured need or suggested meeting from project context | No |
| `planned` / `draft` | Slot, duration, participants, agenda being designed internally | No (PM-private by default) |
| `confirmed` | PM approved the plan; ready to publish | No, until published |
| `published` / `synced` | Created in Outlook/Google; invitations sent | Yes |
| `external` | Imported/created outside and mirrored internally | Yes (it is the source) |
| `updated` | Changed after publication; change propagation state tracked | Yes after sync |
| `cancelled` | Cancelled internally/externally; cancellation propagated | Yes / propagated |
| `conflict` / `sync_failed` | External drift or API failure needing attention | Attention required |

#### Deferred sync rules (proposal)

- Draft/planned items never leak to external calendars or attendees.
- Publication triggers: **manual approve/publish** (default); optional rules
  such as "publish N hours before the meeting if agenda is ready" or "send
  invitations when project milestone enters next phase". Rules are opt-in and
  visible.
- Invitations are created via Microsoft Graph / Google Calendar API with
  required/optional attendees; RSVP and external changes are read back.
- Two-way drift policy: external side wins for time/RSVP/cancellation; internal
  side wins for project linkage, agenda and notes; conflicts are surfaced for
  review. Idempotency via external event IDs/sync tokens; no duplicate invites.
- Privacy: internal drafts are visible only to the PM (or permitted project
  members in team mode); colleagues expose free/busy by default.

**Why this matters:** Motion/Reclaim auto-place tasks and meetings directly
onto the external calendar; Outlook/Google treat every entry as a commitment.
A planning layer with explicit publication state gives the PM room to think,
compare options, prepare agenda and attendees before committing anyone's time
— and acts as a safety gate for agent-proposed calendar actions. It is one
mechanism of the product, not its entire architecture or operating philosophy.

### 4.2. Meeting orchestration and "is this meeting rational?" advice

The product supports the full meeting lifecycle:

1. **Need detection / capture** — from project plan, open questions, blockers,
   commitments, email threads, chat messages, past meeting follow-ups, or PM
   request.
2. **Pre-meeting brief** — what happened last time, open items and mutual
   commitments, decisions needed, risks, suggested agenda, who should attend,
   what can wait; links to sources/transcripts.
3. **Meeting rationality recommendation** — not just "find a free slot":
   - *Objective & readiness:* is there a clear decision/outcome, agenda,
     pre-read, prerequisites?
   - *Participants:* required vs optional; roles/seniority; time zones; current
     workload; cost of their time; alternatives (async update, smaller huddle,
     delegate).
   - *Timing:* urgency/deadline, milestone proximity, dependencies, optimal
     window, proposed duration, buffer for preparation.
   - *Output:* `hold` / `shorten` / `async first` / `delegate` / `postpone`,
     with reasons, suggested attendees, agenda, pre-read and candidate slots.
   - *Guardrails:* explainable advice; PM decides; no opaque person scoring; no
     surveillance; configurable factors; learn from outcomes (e.g. did the
     meeting produce decisions).
4. **Invitation preparation** — draft with title, agenda, participants,
   attachments/pre-read; publish to Outlook/Google only after approval.
5. **Outcome capture** — recording/transcript, decisions, commitments, risks,
   follow-ups; update project graph and planning calendar.

MVP realism: start with rule-based/heuristic + LLM explanations (availability,
roles, urgency, open items), not an optimization engine; collect feedback to
calibrate later.

### 4.3. Project activities: Gantt, Kanban, resources

- One canonical **Activity** entity (project task/WBS item) with hierarchy,
  owner(s), planned/actual dates, duration, dependencies, milestone flag,
  progress, status, priority, description, links to sources/decisions and
  external refs (MS Project/Planner/Jira/Kaiten).
- **Agent-first internal planner (author decision 2026-12-25).** The planner is
  an MS Project/Gantt-like model that the **agent creates and maintains**
  through skills/MCP tools. The PM's UI is primarily a read/inspect surface
  (Gantt, Kanban, resources) with minimal manual actions for exceptions
  (drag/move date, change status/owner, quick edit). A full MS Project-level
  scheduling UI is not a goal; the author rarely edits manually.
- **Views are lenses on the same data**, not separate datasets:
  - **Gantt**: timeline, phases, dependencies, milestones, progress,
    resource assignment overlay;
  - **Kanban**: status columns, WIP, drag-and-drop;
  - **Calendar**: activities/time blocks on the internal calendar;
  - **Table/list** and **Project Vector** (living summary).
- **Resources section**: people involved, roles on projects, allocation vs
  capacity, availability from calendars (free/busy), overload/gap signals,
  org hierarchy context; meeting load can be shown alongside task load.
- **MS Project / external planning systems**: import/export/sync (MSPDI XML for
  MS Project; Graph/Planner/Jira/Kaiten connectors later). Per-project source
  of truth setting: ProjAgent-led, external-led, or mirrored. Do not clone MS
  Project's full scheduling/EVM engine in MVP.
- Planning rules (e.g. "plan activities ahead; publish time blocks to external
  calendar only when confirmed") reuse the same deferred-sync model.

### 4.4. Inputs: email, messengers, meeting recordings

- **Unified Signal Inbox**: incoming emails, chat messages, meeting
  recordings/transcripts, documents; each signal can be linked to a project,
  activity, person, meeting, decision or commitment.
- **Meeting capture**: upload/record video or audio, import transcript;
  existing ASR pipeline; diarization; timestamps; consent.
- **Email**: read-only ingestion first (Outlook via Microsoft Graph, Gmail via
  Google API) — thread/project linking, extracted commitments/decisions/risks,
  drafts via approval queue. Not a full mail client in MVP.
- **Messengers**: start with 1–2 corporate-relevant connectors (e.g. Microsoft
  Teams, Slack, Telegram); others later (VK Teams, Bitrix24, WhatsApp — assess
  demand). Read-only ingestion + digest + draft via approval; privacy scopes.
- **Processing pipeline** (extends v0.2 §3.2): receive → dedupe/idempotency →
  link/assign → transcribe/extract → validate with citations → propose facts →
  update graph/views → surface in inbox/review.
- **Privacy**: messages and recordings can be personal/private; retention and
  workspace boundaries; explicit consent for recording; no raw transcript
  bodies in logs by default.

### 4.5. People, org graph and colleague calendars

- **Person profile**: name/aliases, email, position/title, department/org unit,
  manager (`reports_to`), timezone, working hours, project roles, contacts.
- **Sources**:
  - Microsoft Graph: user profile, manager (`manager` navigation), directory
    search, calendars (own + shared/free-busy), mail, Teams transcripts;
  - Google Workspace: Directory API (users, org units, managers via
    relations), Calendar API (own + ACL/free-busy), Gmail, Meet artifacts;
  - HR/1C/other HRIS import later; CSV/manual fallback always available.
- **Colleague calendars**: default **free/busy only**; detailed titles/agendas
  only when explicitly shared/delegated or admin policy allows; cached with
  TTL; never exposed beyond allowed scope.
- **Permissions reality**: reading one's own calendar uses delegated OAuth;
  reading colleagues' calendars requires sharing (`Calendars.Read.Shared` or
  equivalent) or admin-consented application permissions; org-wide directory
  access typically needs admin consent. Design fallbacks: manual participant
  entry, CSV org import, ICS/free-busy links, "ask attendee availability via
  email" later.
- **Org graph supports**: meeting planning (attendees, managers, escalation),
  resource views (people, roles, load), project roles/RACI, search
  ("who is the manager of X?", "who worked on Y?"), wizard autofill.

### 4.6. Wizards: project initiation and joining a project in flight

Both are **guided skills/workflows** with checkpoints, validation, citations,
`(to confirm)` gaps and resumable state; they update the project graph and
produce artifacts. They do not impose a methodology; they ask what the PM's
practice requires.

#### A. Project initiation wizard

Purpose: at project start, collect the minimum viable project definition and
not forget critical questions.

- Inputs: PM answers, charter/emails/docs, org directory, templates, existing
  project systems.
- Steps (proposed): goal & success criteria → scope in/out → stakeholders &
  roles/RACI → team & org context → deliverables/milestones & high-level plan →
  constraints/assumptions → risks → governance (meetings cadence, reporting,
  communication channels) → initial project calendar & meeting plan → confirm &
  create project.
- Outputs: project profile, Project Vector/charter artifact, initial activity
  plan (Gantt-ready), stakeholder/people links, risks/open questions, suggested
  first meetings (in internal planning calendar, not published), checklist of
  gaps `(to confirm)`.

#### B. Join-in-progress project wizard

Purpose: a PM joins an ongoing project and must become productive fast without
losing history.

- Inputs: project artifacts (docs, plans, MS Project exports, emails, meeting
  transcripts), existing project/calendar, org directory, interviews/questions.
- Steps: connect/import existing sources → reconstruct timeline and current
  state → discover people/roles/stakeholders and org context → extract active
  decisions, open commitments, risks, blockers, open questions → compare
  planned vs actual → identify unknowns and questions to ask → propose first
  week/30-60-90 plan and meetings → confirm and establish ongoing memory.
- Outputs: onboarding brief ("where we are, what changed, who is who, what is
  at risk"), stakeholder map, open commitments/decisions ledger, question list,
  suggested first meetings in the planning calendar, initial plan/Project
  Vector, gaps `(to confirm)`.

#### C. Later wizards (not MVP)

Project handover/exit, status report pack, steering committee pack, change
request with impact analysis, retrospective/lessons learned.

### 4.7. Memory (GrayMatter-like) and knowledge graph

Memory is a first-class subsystem, not just chat history:

1. **Raw evidence layer** — original emails, messages, recordings, transcripts,
   documents, calendar events (verbatim, hashed, access-controlled).
2. **Graph/fact layer** — entities and typed relationships with temporal
   validity, confidence, status (`proposed` / `confirmed` / `superseded`) and
   provenance links to raw evidence.
3. **Derived views** — Project Vector, plans, briefs, reports, resource views,
   timelines; reproducible and versioned.
4. **Agent memory** — preferences, routines, session checkpoints, learned
   project/people context; durable atomic facts with pin/decay/forget;
   GrayMatter-style checkpointing and retrieval.

Mechanisms:

- atomic facts and relations, not transcripts stuffed into context;
- confirmation and supersession (never silent rewrite), validity intervals
  (`valid_from` / `valid_to`), audit trail;
- hybrid retrieval: graph traversal + FTS/keyword + vector embeddings, scoped
  by project/permissions;
- memory browser and corrections in UI/chat; `(to confirm)` for gaps;
- privacy scopes: personal, project, private (1:1), organization;
- integration with MCP for interoperability; GrayMatter (MCP) remains the
  development-agent memory, while the product embeds its own memory engine for
  end users (or an optional adapter if the author prefers reuse).

---

## 5. Domain model and graph concept

### 5.1. Nodes (entities)

| Entity | Key fields (essential) | Notes |
|---|---|---|
| `Project` | name, goal, status, phase, timezone, source-of-truth settings | Top-level scope |
| `Activity` | title, status, owner(s), planned/actual start/end, dependencies, progress, milestone flag | WBS/task/activity |
| `Milestone` | title, target date, status | Could be Activity subtype |
| `Meeting` | title, start/end, participants, agenda, status, recording/transcript refs, external event ref | Planned or past |
| `CalendarEvent` | title, time, participants, visibility, sync state, external id | Internal planning item or external mirror |
| `Person` | name, email, position, timezone, working hours | Includes PM and colleagues |
| `OrgUnit` / `Position` | name, parent unit, manager | Org structure |
| `Role` / `Assignment` | role on project, allocation %, period | Links Person↔Project/Activity |
| `Artifact` | type, title, version, file/content ref | Documents, minutes, reports, pre-reads |
| `Source` | kind, origin, mime, hash, storage, sensitivity | Email, chat thread, recording, transcript, doc |
| `Transcript` / `Segment` | speaker, timestamps, text | Citations |
| `Decision` | statement, rationale, decider(s), date, status | First-class memory object |
| `Commitment` | what, owner, owed-to, due date, status, reminders | First-class memory object |
| `RiskItem` | kind (risk/issue/dependency/question), severity, owner, status | RAID |
| `MessageThread` | channel, participants, subject, messages refs | Email/messenger thread |
| `Signal` | incoming raw item awaiting triage/linking | Inbox item |
| `SkillRun` / `Job` / `Approval` / `AuditEntry` | operational records | Existing concepts |

### 5.2. Edges (typed relationships)

Examples:

- Project structure: `Project —has→ Activity`, `Activity —parent_of→ Activity`,
  `Activity —depends_on→ Activity`, `Activity —milestone_of→ Project`.
- People/org: `Person —reports_to→ Person`, `Person —member_of→ OrgUnit`,
  `Person —holds→ Position`, `Person —assigned_to→ Activity`,
  `Person —participates_in→ Meeting`, `Person —owns→ Commitment`.
- Evidence/memory: `Decision —decided_in→ Meeting`, `Decision —made_by→ Person`,
  `Commitment —owed_by→ Person`, `Commitment —owed_to→ Person`,
  `Fact —evidenced_by→ Source/Segment`, `Event —supersedes→ Event`,
  `Signal —mentions→ Entity`, `MessageThread —relates_to→ Project/Activity`.
- Calendar/sync: `CalendarEvent —scheduled_as→ ExternalEvent`,
  `Meeting —realized_as→ MeetingRecord`, `Meeting —produced→ Artifact`.
- Artifacts: `Artifact —about→ Project/Activity/Meeting`,
  `Artifact —derived_from→ Source`.

### 5.3. Temporal facts, provenance, confirmation

- Relationships and facts carry validity (`valid_from`, `valid_to`), status
  (`proposed` / `confirmed` / `superseded`), confidence, source refs (quote,
  timestamp, file/segment), `created_by` (human/skill/connector), timestamps.
- Append-only history: corrections create new versions/events with
  `supersedes` links; old state remains auditable.
- Views are projections of the graph (as in v0.2 raw → events → views), never
  independent sources of truth.
- Deletion/retention respects source deletion, consent and privacy scopes;
  audit log records significant actions.

### 5.4. Graph model vs graph database (storage options)

The user's request for "a database that connects entities and describes the
relationship" is best treated as a **data model requirement**, then evaluated
against engines.

| Option | Fit | Pros | Cons |
|---|---|---|---|
| **SQLite + graph-shaped schema** (nodes/edges tables or domain tables + typed relations, recursive CTEs, FTS5, sqlite-vec, JSON) | Recommended for local-first MVP | Keeps existing Bun/Drizzle/SQLite stack; embedded, single file, backup/export, Apache-2.0; transactions; offline; enough for single-user volumes | Multi-hop queries need careful SQL/CTE; no native Cypher; graph visualization/query tooling custom |
| **SurrealDB embedded** (`@surrealdb/node` on Node/Bun, SurrealKV/memory) | Candidate if native graph queries become essential | Multi-model (document+graph+vector+time-series), embedded, graph traversal, SDKs, MCP server | BSL license (not OSI open source; review compatibility with Apache-2.0 project/distribution); newer operational risk; Bun support must be spiked |
| **Server graph DB** (Neo4j, Memgraph, FalkorDB, Postgres + Apache AGE) | Team/on-prem server mode later | Native graph/Cypher, scale, multi-user, analytics | Extra service for desktop; licensing/ops; conflicts with local-first portable app |
| **Kùzu** | Not recommended | Embedded property graph, Cypher, vector/FTS | Repository archived October 2025, unmaintained; avoid new dependency |

**Decision (2026-12-25, architect; author delegated the technical choice):**
adopt the **graph-shaped domain model on SQLite** for the local-first MVP
(entities/relations/temporal facts + existing events/sources/artifacts;
recursive CTEs, FTS5, later `sqlite-vec`), behind a repository/service
abstraction so the engine can change without rewriting skills/UI. No separate
graph DB engine in the MVP. For future team/on-prem server mode, use
PostgreSQL (optionally Apache AGE) and revisit the engine against concrete
latency/scale triggers. Details and rejected alternatives (SurrealDB BSL,
server graph DBs, archived Kùzu) are in
[`docs/ADR-0002-GRAPH-STORAGE.md`](./ADR-0002-GRAPH-STORAGE.md).

---

## 6. Integration map and feasibility constraints

| External system | Integration | Access / permissions | Key constraints / notes | Fallback |
|---|---|---|---|---|
| Microsoft Outlook calendar | Microsoft Graph Calendar API (read/write, delta sync, webhooks/subscriptions) | Delegated OAuth: `Calendars.ReadWrite` (own), `Calendars.Read.Shared` for shared/delegated; app permissions + admin consent for org-wide | Tenant app registration, consent/verification, throttling, change notifications lifecycle | ICS import/export; manual publish |
| Microsoft Outlook mail | Microsoft Graph Mail API (read-only first; draft creation via approval) | Delegated `Mail.Read` (+ `Mail.ReadWrite` for drafts) | Admin policies, sensitivity/labels, privacy | Export `.eml` / upload |
| Microsoft Teams meetings/transcripts | Microsoft Graph online meetings / transcripts / recordings | Delegated/application permissions; tenant admin controls for transcript API access (introduced 2026) | Admin toggles/policies; recording/transcript availability varies | Upload recording/transcript; export from Teams |
| Microsoft org directory | Microsoft Graph users, manager, directory | `User.Read.All` / directory scopes; often admin consent | HR data privacy; sync/caching; partial data quality | CSV/manual import; HRIS later |
| Google Calendar | Google Calendar API (events, ACL, free/busy, watch channels) | OAuth scopes; domain-wide delegation/admin for org | Google OAuth verification for sensitive/restricted scopes; quotas | ICS import/export; manual |
| Gmail | Gmail API (read-only first; drafts via approval) | OAuth scopes; restricted scope verification for public app | Similar mail privacy constraints | `.eml`/Takeout import |
| Google Meet recordings/transcripts | Drive API (Meet artifacts), Meet API where available | OAuth scopes; Workspace admin policies | Availability depends on Workspace edition/settings | Upload/export |
| Google org directory | Admin SDK Directory API | Admin/OU scopes; domain-wide delegation | Admin setup; privacy | CSV/manual import |
| MS Project | MSPDI XML import/export; Project for the Web/Planner via Graph/Dataverse where available | File/token; connector-specific | Scheduling semantics differ; source-of-truth setting per project | XML/CSV export; manual sync |
| Microsoft Planner | Graph/Planner API, tasks in Outlook/Copilot (2026) | Delegated/app permissions | Microsoft deprecated Planner–Outlook Calendar integration in Jan 2026; API surface evolving | Manual/CSV |
| Jira / Kaiten / Yandex Tracker / Bitrix24 / OpenProject / Plane | REST APIs / MCP connectors (later) | API tokens/OAuth, per-user | Many trackers; pick by demand | CSV/import |
| Messengers (Teams, Slack, Telegram; later VK Teams, Bitrix24) | Bot/API read-only ingestion first; notifications/drafts via approval | Bot tokens/OAuth; workspace admin approval | Privacy, retention, rate limits; fragmentation | Export/forward to ingest email/upload |
| Meeting recordings (Zoom/TrueConf/etc.) | Upload/import; cloud connector later | File/API | ASR pipeline; consent | Upload video/audio |
| HR/1C | Import/export adapter later | Company-specific | Data sensitivity; ownership | CSV/manual |
| LLM / ASR | Existing BYO provider layer (OpenAI/DeepSeek/Ollama) + local ASR worker | API keys/keychain or local | Data leaving machine requires explicit choice | Local models/offline |

**Implications:**

- **Connector backbone = API skills + MCP (author decision 2026-12-25).** The
  product is a **project harness**: integrations are versioned skills (API
  calls) and/or MCP client connections; ProjAgent also exposes its own MCP
  server so external agents/tools can use project memory and tools. New
  corporate systems should plug in without core changes; connectors are
  permissioned, audited and run as background jobs.
- Build a **connector framework** (auth, sync cursor, job queue, rate limits,
  retries, idempotency, permission scopes, mock/demo adapter) instead of
  one-off integrations. First target environment: **Microsoft Outlook** (the
  author's current tool), plus other systems via skills/MCP.
- Design for **degraded modes**: read-only/free-busy, manual import, ICS/CSV
  fallback, offline demo.
- Enterprise/tenant consent and security review are adoption gates — the
  product must demonstrate least-privilege scopes and privacy controls.

---

## 7. Interface and information architecture (proposal)

**Home / primary navigation:**

1. **Calendar** (home): day/week/month; overlay internal planned items,
   external events, project milestones, task blocks; visual sync state badges
   (`planned` / `confirmed` / `published` / `conflict`); drag-and-drop
   planning; right-side meeting prep card; "new meeting" with rationality
   suggestion; publish/approve action.
2. **Projects**: portfolio/list + project workspace:
   - **Gantt ↔ Kanban** toggle (same activities), phases/milestones,
     dependencies, owners, progress, resource overlay;
   - project calendar/planning view; project memory/Project Vector; artifacts;
     project meetings.
3. **Meetings archive**: past meetings list/search/filters (project, person,
   date); meeting page with summary, decisions/commitments/risks, transcript
   and recording, citations; upcoming meetings with prep briefs.
4. **People / Resources**: org search, positions/managers, org chart; project
   involvement; workload/capacity vs availability; meeting load; free/busy.
5. **Inbox / Signals**: unassigned emails, messages, recordings, documents;
   suggested project/entity links; triage and extract.
6. **Copilot / chat**: persistent assistant panel or command bar available from
   calendar/project/meeting/people views; answers with citations, runs skills,
   proposes actions through approval queue.
7. **Wizards**: start a project; join an ongoing project.
8. **Approvals & audit**: queue of external actions (invites, emails, task
   updates, publishes) with preview/edit/approve/reject; audit log.
9. **Memory / Settings**: connectors, model providers, permissions/privacy,
   retention, notifications, memory browser/corrections, backup/export,
   language (EN/RU).

**UX principles:** calendar and project views stay calm and fast; every
automated suggestion shows why and is editable; `(to confirm)` and source
chips everywhere; empty states teach; keyboard-first for power users; desktop
(Tauri) for tray/notifications/global capture/drag-drop and local-first data.

---

## 8. Architecture implications (concept level)

Keep the existing skeleton where possible and add bounded modules:

- **Core daemon:** Bun + Hono + zod + SQLite/Drizzle (existing) with an added
  graph-shaped domain layer; SSE; skills runner; approvals; audit; scheduler.
- **Calendar service:** internal calendar store, planning item state machine,
  calendar safety/publish workflow (agent proposes → user confirms → publish),
  sync adapters (Microsoft Graph first, Google later), external ID/delta
  mapping, conflict resolution, outbox jobs, ICS fallback.
- **Connector framework:** API skills + MCP client connections, OAuth/account
  management, scoped tokens in OS keychain, sync cursors, webhooks/
  subscriptions, rate limiting, mock adapters, per-connector jobs.
- **MCP layer:** MCP client (external systems as tools/connectors) and MCP
  server (project memory/planning tools exposed to other agents), permissioned
  and audited.
- **Org directory service:** people/positions/managers/units sync, aliases,
  privacy levels, free/busy cache.
- **Knowledge/graph service:** entities/relations/temporal facts, provenance,
  FTS + vector + graph traversal on SQLite (ADR-0002), retrieval for
  chat/skills/briefs.
- **Planning service:** agent-first internal planner — activities,
  dependencies, milestones, Gantt/Kanban read-mostly views, minimal manual
  edits, resource allocation, MS Project import/export, tracker connectors.
- **Meeting orchestrator:** prep briefs, rationality heuristics/LLM
  explanations, agenda/invite drafts, approval/publish workflow, outcome
  capture.
- **Wizards:** skill-based guided workflows (initiation, join-in-progress,
  handover later) with checkpoints/state.
- **Memory engine:** internal GrayMatter-like store + MCP interoperability;
  separate from dev-agent GrayMatter usage.
- **Deployment:** local-first web/desktop app (MVP) working with the author's
  Outlook and external systems via skills/MCP; optional team/on-prem server
  (PostgreSQL + job queue + SSO/RBAC/audit, container) later.

Open architecture questions for ADRs: SQLite graph schema vs alternative engine;
sync conflict model; permission model for partial calendar/org access;
encryption at rest for email/chat/transcript data; plugin/connector sandboxing;
team-server database and auth.

---

## 9. Market scan (December 2026)

### 9.1. Categories and representative players

| Category | Players (examples) | What they do | Gap vs this vision |
|---|---|---|---|
| **AI calendar / auto-scheduling** | Motion, Reclaim.ai, (Clockwise — shut down Mar 27, 2026 after team joined Salesforce), Notion Calendar, Akiflow, Sunsama, Morgen, Amie, Cal.com/Calendly, Lindy | Auto-schedule tasks/habits/meetings on Google/Outlook; calendar productivity; scheduling links; AI assistants | Calendar-centric but not project graph/org memory; auto-publish to external calendar rather than a private planning layer; no email/chat/meeting memory or Gantt/resources depth |
| **AI meeting assistants / note-takers** | Granola, Otter, Fireflies, Fathom, Fellow, tl;dv, Avoma, Sembly, Circleback, Read.ai; built-in Teams Copilot, Zoom AI Companion, Gemini in Meet | Transcription, summaries, action items, search, some pre-meeting briefs | Meeting-scoped; weak project model, no planning calendar, no org graph/resource planning; action items don't close the loop across tools |
| **AI project management / PM copilots** | Motion (AI projects/tasks/Gantt/capacity), Altirya (idea→roadmap, Gantt/Kanban, calendar sync Google/Microsoft, risks/resources), Fibery (connected entities, Gantt/Kanban/calendar, AI/MCP), Huly (open-source all-in-one: tracker/calendar/HR, two-way Google Calendar sync), Plane/OpenProject agents, Coworked Harmony, Machinity, BotPM, Vertically; platform AI in Jira/Asana/monday/ClickUp/Linear/Planner | AI-generated plans, views, status updates, scheduling, integrations | None combine internal planning calendar + deferred publish + cross-source memory + org/colleague calendars + wizards; Fibery cloud-only; Huly AI/memory depth modest; platform agents siloed |
| **Enterprise PPM / resource planning** | Planview, ServiceNow SPM, Broadcom Clarity, Smartsheet, OnePlan, Meisterplan, Resource Guru, GanttPRO | Portfolio, Gantt, capacity/resource management, reporting | Heavy, expensive, cloud, no cross-tool meeting/email memory or PM cockpit; often reporting-centric |
| **Cross-tool work memory / org memory (emerging)** | DecimaWorks Nexus (Gmail/Outlook/Teams/Slack → knowledge base of clients/projects/commitments), Attrove (Gmail/Outlook/Slack/Calendar/Meet), Spark Memory, Tana, ThreadWeave, plus Microsoft Copilot / Google Gemini | Build searchable memory/context across workplace tools | New/early, mostly cloud SaaS; usually no calendar cockpit/project planning/deferred sync; validates cross-tool memory demand |
| **Open-source trackers / suites** | Plane, Huly, OpenProject, Taiga, Leantime; Russian market: Kaiten, Yandex Tracker, Bitrix24 | Self-hosted/affordable project management, some AI/MCP, Huly calendar/HR | No unified calendar-first PM cockpit with cross-source memory; enterprise connectors vary |
| **AI memory infrastructure** | GrayMatter (MCP), Mem0, Zep/Graphiti, Cognee, Letta | Persistent agent memory: facts, graphs, temporal validity, retrieval | Infrastructure, not an end-user PM product; confirms memory-as-graph direction |
| **Graph/multi-model databases** | Neo4j, Memgraph, FalkorDB, SurrealDB, SQLite-based graph schemas; K��zu (archived Oct 2025) | Graph storage/query/vector/graph RAG | Engine choice is implementation detail; local-first favors embedded SQLite (or SurrealDB with license review) |

### 9.2. Closest analogues (and why none is a full match)

- **Motion** — closest "AI calendar + tasks/projects/Gantt/capacity" product;
  syncs Google/Outlook/iCloud; meeting notes. Missing: private planning layer
  vs external publishing, email/messenger memory, org graph/colleague
  calendars, wizards, open/self-hosted.
- **Altirya** — closest "AI PM copilot with Gantt/Kanban + calendar sync";
  generates plans, risks, resources. Missing: internal/external calendar
  staging, cross-source meeting/email memory, org directory, deep project
  memory.
- **Fibery** — closest "connected entities + Gantt/Kanban/calendar + AI/MCP"
  data model. Missing: own calendar/meeting/email ingestion, org directory and
  colleague calendars, deferred sync, open/self-hosted (cloud only).
- **Huly** — closest open-source all-in-one with own calendar, projects, HR
  and two-way Google Calendar sync. Missing: Outlook parity, cross-source AI
  memory/pre-meeting intelligence, rational meeting planning, wizards.
- **Fellow** — closest meeting prep/action-item workflow integrated with
  Google/Outlook/Teams. Missing: project graph, planning calendar, Gantt/
  resources, deferred sync.
- **DecimaWorks Nexus / Attrove** — validate cross-tool memory
  (projects/people/commitments from Gmail/Outlook/Teams/Slack/Calendar).
  Missing: calendar cockpit, project planning views, org calendars, wizards;
  early-stage, likely SaaS.
- **Microsoft 365 (Outlook+Teams+Planner+Copilot)** and **Google Workspace
  (Gmail+Calendar+Meet+Gemini)** — bundled incumbents; strong inside their
  silo, not cross-vendor, not open/on-prem, limited configurable workflow/
  governance. Microsoft's Planner–Outlook Calendar integration was deprecated
  in Jan 2026 and Teams transcript Graph access got tenant admin controls in
  2026 — both show integration surfaces are volatile.

### 9.3. What is unique / whitespace

No reviewed product combines all of:

1. **internal planning calendar with deferred external sync** (planning vs
   commitment);
2. **cross-source project memory**: meetings + recordings + email + messengers
   + project systems, linked to a graph;
3. **org graph + colleague availability** for meeting and resource planning;
4. **meeting rationality advice** (not just free-slot search);
5. **Gantt↔Kanban + resources + wizards** in one PM cockpit;
6. **open-source, local-first/self-hosted, BYO model, governance** (audit,
   approvals, privacy scopes, on-prem later).

Feature-level novelty is moderate (each block exists somewhere); the
**combination and the planning-calendar + memory-graph core** are novel.

### 9.4. Competitive assessment (proposal)

- Relevance/demand for the IT PM ICP: **9/10** — painful, frequent, cross-tool.
- Novelty of the category "AI PM assistant": **4/10** — crowded.
- Novelty of the specific combination: **8/10** — strongest around deferred
  calendar publishing + cross-source graph memory + org-aware meeting
  planning.
- Differentiation durability: **medium-high** if integration depth, trust/
  governance and open/self-hosted stance are executed; **low** if it becomes
  just another meeting note-taker or a shallow calendar wrapper.
- Main competitive threats: Microsoft/Google bundling; Motion/Altirya moving
  toward PM orchestration; well-funded meeting-AI incumbents expanding into
  projects; enterprise PPM incumbents adding AI.
- Complexity: **high** — calendar sync, email/messenger connectors, org
  permissions, graph memory, planning views, wizards.

### 9.5. Is it rational to build this? (architect assessment, 2026-12-25)

**Short answer:** building the **full vision as one product** is not rational
for a solo/AI-assisted open-source project. Building a **focused project
harness / cockpit vertical slice** is rational as a staged experiment — provided
scope and go/no-go criteria are explicit. The author's goal is a useful open
tool + professional recognition, not monetization; "rational" is therefore
measured by real usefulness, time to a working alpha, maintainability by one
maintainer + AI, and differentiation — not by venture-scale ROI.

**Why the full scope is irrational**

- It combines four products: an Outlook/Google-class calendar client, an
  MS Project-like planning suite, meeting/email/messenger AI memory, and an
  org/HR directory + connector platform. That is years of product work and
  continuous connector maintenance for a solo maintainer.
- The market is crowded and bundling is accelerating: Microsoft 365 Copilot and
  Google Gemini include meeting prep/scheduling/planning; Motion, Altirya,
  Fibery, Huly, Fellow, ProjectManager/Asana/monday/Jira MCP servers and AI
  Gantt tools cover slices. PMs will not switch tools without a sharp 10x wedge.
- Enterprise integration friction consumes most effort and is outside the
  author's control: Google restricted scopes (Gmail/Calendar/Drive) require
  OAuth verification and a CASA security assessment; Microsoft tenant policies
  increasingly require admin consent/publisher verification (including
  secure-by-default Exchange API consent changes reported for 2026); Teams
  transcripts have tenant admin toggles; colleague-calendar access depends on
  sharing/delegation. A public open-source app cannot assume these are available.
- Maintenance surface (Outlook/Google APIs, calendar sync edge cases, desktop
  packaging, ASR models, connector drift) is large; without monetization or a
  team, support burden can kill the project and fail the recognition goal too.

**Why a focused slice is rational**

- The differentiated core — **graph project memory across sources + agent-first
  internal planner + calendar safety/approval + skills/MCP project harness** —
  is not available as one open-source product and builds on the existing
  skeleton (events/views, skills runner, approvals, scheduler, providers).
- **Agent-first planner removes the biggest UI cost:** no need to replicate MS
  Project's full scheduling/EVM interface; the agent manipulates the plan, the
  PM reads Gantt/Kanban/resources and edits exceptions minimally.
- **MCP is now a standard:** supported by OpenAI, Google and Microsoft, moved to
  the Linux Foundation's Agentic AI Foundation (December 2025), and PM tools are
  shipping MCP servers (e.g. ProjectManager, Asana, monday, Jira, Linear). This
  validates the "project harness + skills/MCP connectors" architecture and lets
  integrations be pluggable instead of hard-coded. It also commoditizes simple
  connectivity, so the value must be in memory, orchestration, planning and
  trust — not in "having an MCP server".
- The **calendar safety mechanism** (agent plans → user reviews → only approved
  items go to Outlook/Google) is easy to explain and demo, and directly
  addresses agent reliability concerns.
- Professional recognition can come from a sharp wedge, public engineering
  notes and a useful alpha, not from a full suite.

**Recommended strategy: "personal harness first, open-source byproduct"**

1. **Thin vertical slice (2–4 weeks of work, to be refined):** one PM, one real
   project, local-first. Graph memory + transcript/document ingestion;
   agent-first internal plan (activities/milestones) with read-mostly Gantt↔
   Kanban; internal calendar overlay + Outlook calendar read (or ICS/mock
   fallback); meeting prep brief; draft meeting/invitation → approve → publish
   to Outlook; skills/MCP connector pattern; meeting transcript → decisions/
   commitments/risks → memory graph. Explicit non-goals: email/messenger
   ingestion, org-wide directory, resource leveling, full calendar client,
   full MS Project UI, multi-user.
2. **Use it yourself weekly for 4–6 weeks** on real projects; measure time
   saved, errors/duplicates prevented, decisions captured, meeting prep quality,
   trust, and whether you open it without forcing yourself.
3. **Go/no-go gates:** if the author does not use it weekly, or integration/
   maintenance friction dominates, pivot to a narrower artifact (e.g. a
   skills/MCP pack for existing tools, or a meeting/calendar copilot) or stop.
   If it is used and a demo resonates with 5–10 PMs, expand Slice B (wizards,
   read-only email/messenger intake, org directory connector) and prepare the
   open-source alpha.

**Alternatives considered**

- *Contribute skills/MCP servers to existing open-source tools* (Plane,
  OpenProject, Huly, Fibery/other MCP clients): cheaper, but less control,
  no unified calendar/memory cockpit, less product-recognition upside.
- *Build only a meeting/calendar planning copilot*: smaller scope, but weaker
  moat and closer to Motion/Fellow/Reclaim.
- *Build the full platform*: highest risk; not recommended now.

**Red flags that would make it irrational**

Replicating Outlook/MS Project UI; requiring org-wide admin access for first
value; building many connectors before one loop works; no real-project usage;
no stop/go criteria; ignoring the MCP/agent ecosystem and re-implementing
commodity connectors; expanding scope before the first slice is trusted.

**Preliminary verdict:** **conditional GO** for a thin project-harness vertical
slice; **NO-GO** for the full-scope platform at this stage. The experiment is
rational if it is time-boxed, used on a real project, and judged by explicit
gates.

---

## 10. Risks and constraints (summary)

| Risk / constraint | Why it matters | Mitigation / decision |
|---|---|---|
| Scope explosion | Four products in one; MVP stalls | Narrow first loop (§12); depth first |
| v0.2 invariant conflicts | Docs/code inconsistency | Explicit decisions (§11 Q1–Q3); update CONCEPT/AGENT after confirmation |
| Enterprise permissions | Colleague calendars/org data need consent/sharing; Teams transcripts admin toggles; Google restricted scopes | Least-privilege connectors, free/busy default, fallbacks, privacy scopes, mock demo |
| Local-first vs company data | Email/chat/org data on laptop; compliance (GDPR/152-FZ) | Delegated OAuth, scopes, encryption-at-rest consideration, optional on-prem server |
| Calendar sync complexity | Conflicts, duplicates, RSVP, cancellations, recurring events | Formal state machine/sync protocol; external IDs/delta tokens; conflict queue |
| Meeting rationality subjectivity | Social/political sensitivity, opaque scoring | Explainable suggestions, PM decision, configurable factors, no person surveillance |
| Memory errors/privacy | Extraction mistakes, sensitive email/chat | Citations, `(to confirm)`, confirmation/supersession, retention, memory browser |
| Integration maintenance | Microsoft/Google API changes, many messengers/trackers | Connector framework, mock adapters, 2–3 integrations per phase, demand-driven |
| MS Project replacement trap | PPM scheduling engine is huge | Import/export/sync + configurable source of truth, not full clone |
| Vendor bundling/competition | Copilot/Gemini/Motion/Altirya | Cross-vendor/open/on-prem, graph memory, planning calendar, IT-PM workflows, wizards |
| Graph DB choice | Unmaintained/BSL engines risk; stack churn | Graph model on SQLite first; ADR before any engine change |
| Russian market realities | Microsoft/Google availability/policies may vary; local stack (Yandex 360, VK, Bitrix24, Kaiten, 1C) | Decide ICP geography/connectors; keep connector abstraction; ask author's actual environment |

---

## 11. Decisions and open questions

### 11.0. Confirmed by the author (2026-12-25)

| # | Decision |
|---|---|
| D1 | **Audience is not IT-only.** ProjAgent targets project managers broadly; IT infrastructure PM is the first design scenario, not a product limitation. Old v0.2 wording ("not necessarily in IT") needs no narrowing; the draft's earlier IT-first ICP proposal is rejected. |
| D2 | **Cockpit-first, not chat-first.** Move from chat-first to a calendar-first cockpit with an embedded copilot/chat. The v0.2 "chat-first" and "not a tracker / no Gantt/Kanban" statements are retired; old concept wording is corrected. |
| D3 | **Agent-first internal planner.** The system has its own MS Project/Gantt-like planner (activities, dependencies, milestones, resources). The agent is the primary author/maintainer of the plan; the PM mostly views it (Gantt↔Kanban, resources) and occasionally edits manually with minimal functionality. |
| D4 | **Deferred calendar sync is a calendar safety mechanism**, not the operating model of the whole system: it prevents the agent from making inaccurate/erroneous commitments; the user reviews/confirms before events/invitations go to Outlook/Google. |
| D5 | **Storage is an architect decision (delegated).** Chosen: graph-shaped domain model on SQLite for local-first MVP with repository abstraction; PostgreSQL/server mode later. Recorded in [`docs/ADR-0002-GRAPH-STORAGE.md`](./ADR-0002-GRAPH-STORAGE.md). |
| D6 | **Integration backbone = API skills + MCP.** Local-first app; Microsoft Outlook and other information systems connect via API skills or MCP servers; the product is a project harness where new systems plug in without core changes. |
| D7 | **Start with a thin draft/vertical slice** and use it to test whether building the product is rational; develop the concept iteratively. |

### 11.1. Remaining open questions (for the next discussions)

1. **First vertical slice scope.** Confirm §12 Slice A: which Outlook
   operations first (read calendar; create/publish invite), whether first
   external calendar sync is read-only or publish-tested, and whether ICS/mock
   fallback is acceptable for the first alpha.
2. **Meeting rationality scope.** Which factors matter first (open items/agenda
   readiness, required vs optional participants, roles, free/busy, time zones,
   urgency/deadlines, async alternative); what belongs in Slice A vs later?
   *Recommendation:* explainable heuristic advice only; PM decides; no people
   scoring.
3. **Wizard content.** Real templates/checklists/artifacts the author uses for
   project initiation and joining a running project; what the "join" wizard
   must output to be immediately useful.
4. **Planner depth.** Which MS Project-like capabilities the agent needs first
   (activity hierarchy, dependency types, milestones, resource assignment,
   baselines?), and which can wait; priority of MS Project import/export.
5. **People/org data.** Manual/CSV first vs Microsoft Graph directory in
   Slice A/B; what access is actually available in the author's tenant (admin
   consent, shared calendars, Teams transcripts policy).
6. **Memory approach.** Confirm embedded GrayMatter-like memory layer (graph +
   temporal facts + retrieval + checkpoints) vs reusing GrayMatter directly;
   what it must remember across sessions/projects first.
7. **Language / market.** Keep English-first docs/UI with Russian as second
   language; whether Russian enterprise connectors (Yandex 360/VK/Bitrix24/
   Kaiten/1C) are near-term or later.
8. **Success criteria / go-no-go gates** for the rational-build experiment:
   weekly real-project use, time saved, caught errors, demo feedback from PMs,
   alpha timeline.

---

## 12. Candidate delivery slices (draft, to be refined)

> Draft for discussion; not a committed plan. The goal is to test the
> rationality/value of the project on a narrow vertical slice before building
> the full vision.

- **Slice 0 — Concept decisions & ADRs (started):** author decisions §11.0
  recorded; ADR-0002 (graph on SQLite) accepted; correct old v0.2 wording in
  `CONCEPT.MD`/`AGENT.MD`/`README`; next ADRs: calendar sync/publish state
  machine, connector/MCP permissions, planner data model.
- **Slice A — "Project harness vertical slice" (draft):** one PM, one real
  project, local-first; graph memory + transcript/document ingestion;
  agent-first internal plan (activities/milestones) with read-mostly Gantt↔
  Kanban views; internal calendar overlay + Microsoft Outlook calendar read
  (ICS/mock fallback); pre-meeting brief; draft meeting/invitation → user
  approval → publish to Outlook; skills/MCP connector pattern; meeting
  transcript → decisions/commitments/risks → memory graph. **Explicit
  non-goals:** email/messenger ingestion, org-wide directory, resource
  leveling, full calendar client, full MS Project UI, multi-user.
  **Purpose:** use it on a real project and decide go/no-go before Slice B.
- **Slice B — "Project cockpit":** project initiation wizard,
  join-in-progress wizard, meeting rationality recommendations, read-only
  email/messenger intake, org directory/colleague availability connector,
  MS Project import/export, resource/workload view, planner depth.
- **Slice C — "Enterprise team mode":** on-prem server, SSO/OIDC, RBAC,
  shared memory/artifacts, org-wide policies, admin/audit/compliance,
  additional connectors (trackers, corporate messengers, HR/1C).

---

## 13. Sources (market and technical references checked for this draft)

Market:

- Motion — AI Gantt / AI project manager / pricing and reviews:
  https://usemotion.com/ , https://usemotion.com/features/ai-gantt-chart ,
  https://usemotion.com/blog/ai-project-management-tools.html ,
  https://lindy.ai/blog/motion-app-pricing
- Reclaim.ai — AI calendar: https://reclaim.ai/ ;
  Clockwise shutdown note: https://reclaim.ai/blog/clockwise-shutdown-news
- Clockwise shutdown coverage:
  https://finance.yahoo.com/sectors/technology/articles/salesforce-recruits-team-behind-calendar-103000806.html
- Altirya — AI PM copilot: https://altirya.com ,
  https://www.altirya.com/blog/en ,
  https://marketplace.microsoft.com/en-us/product/aipromanagement.altirya-saas
- Fibery — connected entities / views / Gantt / self-hosting:
  https://fibery.io/features , https://fibery.io/features/dependency-management ,
  https://fibery.io/101-questions-about-fibery
- Huly — open-source all-in-one / Google Calendar sync:
  https://huly.io , https://docs.huly.io/integrations/google-calendar
- Fellow — meeting prep briefs and calendar integrations:
  https://fellow.ai/ , https://help.fellow.app/en/articles/8461666-fellow-ai-features ,
  https://fellow.app/integrations/google-calendar ,
  https://fellow.app/integrations/office-365-calendar
- Meeting assistant landscape:
  https://fellow.ai/blog/ai-meeting-assistants-ultimate-guide ,
  https://sentra.app/articles/best-ai-meeting-brief-tools
- Cross-tool memory examples: https://decimaworks.com/ ,
  https://attrove.com/llms-full.txt
- Microsoft Planner / Outlook / Copilot 2026 updates:
  https://techcommunity.microsoft.com/blog/plannerblog/whats-new-in-microsoft-planner--september-2026/4560866 ,
  https://learn.microsoft.com/en-us/answers/questions/6028643/planner-and-outlook-calendar-integration
- Enterprise PPM / resource tools comparison:
  https://resourceguruapp.com/blog/project-management/best-project-scheduling-software
- Existing CONCEPT.MD §15 sources remain relevant (Plane, OpenProject, PMI,
  Gartner, Coworked, Numal, etc.).

Technical:

- Microsoft Graph shared/delegated calendars:
  https://learn.microsoft.com/en-us/graph/outlook-get-shared-events-calendars
- Microsoft Graph permissions reference:
  https://learn.microsoft.com/en-us/graph/permissions-reference
- Microsoft Teams transcripts via Graph:
  https://learn.microsoft.com/en-us/microsoftteams/platform/graph-api/meeting-transcripts/overview-transcripts
- Microsoft Teams transcript API access controls (2026):
  https://learn.microsoft.com/en-us/microsoftteams/meeting-transcript-api-access
- Google Calendar API: https://developers.google.com/calendar/api/guides/overview
- Gmail API: https://developers.google.com/gmail/api/guides
- Google Workspace Admin SDK Directory API:
  https://developers.google.com/admin-sdk/directory/v1/guides
- Kùzu repository archived (October 2025):
  https://github.com/kuzudb/kuzu
- SurrealDB embedded engines / license:
  https://surrealdb.com/docs/reference/javascript/concepts/embedded-engines ,
  https://surrealdb.com/license
- Agent memory landscape (Mem0, Zep/Graphiti, Cognee, Letta):
  https://mem0.ai/library/agent-memory/graph-memory-solutions-ai-agents ,
  https://cognee.ai/best-ai-memory-layers-in-2026
- MCP adoption/standardization (OpenAI/Google/Microsoft support; Agentic AI
  Foundation at the Linux Foundation, December 2025):
  https://digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol ,
  https://cloud.google.com/discover/what-is-model-context-protocol
- Project-management MCP servers / AI Gantt landscape:
  https://onplana.com/best-mcp-project-management-tools ,
  https://www.projectmanager.com/blog/mcp-server ,
  https://storyflow.so/blog/best-mcp-servers-for-project-management-2026 ,
  https://ganty.app/es/blog/best-ai-gantt-chart-tools-2026
- Google OAuth verification & CASA for restricted scopes:
  https://support.google.com/cloud/answer/13463073 ,
  https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification ,
  https://developer.nylas.com/docs/provider-guides/google/google-verification-security-assessment-guide/
- Microsoft Entra consent / publisher verification / secure-by-default
  Exchange API consent changes (2026):
  https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/user-admin-consent-overview ,
  https://learn.microsoft.com/en-us/entra/identity-platform/publisher-verification-overview ,
  https://mc.merill.net/message/MC1304287
- AI project management market/adoption context (secondary summaries; verify
  primary sources before citing publicly):
  https://ainformat.com/detail/2394 ,
  https://kanbanian.com/blog/ai-pm-2026-state ,
  https://breeze.pm/articles/ai-project-management-statistics
