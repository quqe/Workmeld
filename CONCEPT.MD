# Workmeld — Adaptive Work Assistant Concept

> **Status:** current documentation-first product definition, December 25, 2026.
> This is the single canonical concept document.
>
> Workmeld develops the documentation and methods that let a general agent
> become a personal assistant for a specific employee's real work. It runs in an
> existing harness. **OpenCode is the first reference harness.** Workmeld does
> not develop a proprietary harness, runtime, memory engine or desktop
> application.

---

## 1. Product in one paragraph

A user loads Workmeld into an agent on their work computer. The agent interviews
the user, builds a memory of what they actually do, decomposes that work into
functions and tasks, finds relevant skills, tools and knowledge, and organizes
them into useful workflows. It keeps learning as the user's work changes.

**Workmeld is a universal, role-agnostic work assistant method.** A job title is
only an initial hint. Actual responsibilities, mixed duties, local practices and
confirmed user context always matter more than the title.

The product is not a project-management assistant, a profession-specific skill
library or a fixed collection of occupation playbooks. If a user does project
management, PM resources may be useful. If the same user also handles procurement,
hiring, reporting, infrastructure, vendor coordination or an unnamed recurring
duty, the assistant must understand and support that work too.

The central hypothesis is:

> **A documentation-driven discovery and adaptation method can turn a general
> agent into a useful assistant for a specific employee, without building a new
> harness and without assuming in advance what that employee's job contains.**

---

## 2. The intended user experience

### 2.1. Load and begin

1. The user opens OpenCode on their work computer and loads Workmeld.
2. The agent explains its purpose: understand the user's work and become useful
   in that work, not merely answer generic questions.
3. It checks which technological functions the current harness provides and
   which model/data configuration is authorized.
4. It starts an adaptive interview instead of presenting a fixed occupational
   questionnaire.

### 2.2. Understand the person and their work

The agent asks about:

- organization and working context;
- stated position and any combined responsibilities;
- what the user actually does during a week and month;
- recurring and ad-hoc tasks;
- expected outcomes and deliverables;
- current goals and commitments;
- stakeholders and dependencies;
- tools used for different functions;
- sources of information and authority;
- local practices, constraints and frequent mistakes;
- how proactive the assistant may be and which actions require confirmation.

The agent proposes hypotheses from the answers and available sources, but marks
them `(to confirm)`. It asks follow-up questions only when the answer matters for
understanding or performing the work.

### 2.3. Build and confirm work memory

The interview produces a structured, readable memory of the user's work. The
user can inspect and correct it. This memory becomes the context for selecting
resources, forming workflows and adapting later.

### 2.4. Find what the assistant needs

For the discovered work, the agent determines what it currently cannot do well.
It then looks for relevant resources:

- skills and instruction packs;
- occupation and domain knowledge;
- workflow examples and playbooks;
- existing tools and connectors;
- document templates and checklists;
- public or company-approved knowledge sources.

A PM skill repository is one possible resource for a PM-related function, not the
definition of Workmeld. Another function may require a completely different
resource or a small custom workflow built from the user's own practice.

### 2.5. Form a useful workflow

The agent selects a real task from work memory and organizes help around it:

- desired outcome;
- trigger and inputs;
- required information and authority;
- steps and decision points;
- tools and resources;
- applicable internal regulations if needed;
- evidence and quality checks;
- human confirmation points;
- fallback when a capability is missing.

The first result should be a concrete source-backed work artifact or draft, not a
description of what the assistant might do someday.

### 2.6. Continue learning

As the employee works, the agent notices and proposes updates when it encounters:

- a task that does not fit the stated position;
- a new recurring responsibility;
- a new tool or information source;
- a change in an existing workflow;
- an incorrect or stale assumption in work memory;
- a repeated correction or failure;
- a useful new resource or a resource that no longer works.

The agent does not reject work because "someone with this title normally does not
do that". It asks, confirms and adapts.

---

## 3. Two-layer product model

### 3.1. Layer 1 — Workmeld Agent Pack

The Agent Pack is the product: versioned, human-readable documentation and
supporting skill definitions that describe how the agent should:

- establish its purpose and working relationship with the employee;
- conduct adaptive discovery;
- build and maintain work memory;
- decompose work into functions, tasks and outcomes;
- assess current harness capabilities;
- discover and evaluate external resources;
- form and document workflows;
- use tools and regulations when needed;
- verify output and behavior;
- correct its understanding through confirmed changes;
- evaluate itself against real work.

The Agent Pack is not an LLM, agent loop, standalone runtime or fixed occupation
pack.

### 3.2. Layer 2 — Existing harness

The harness supplies technological functions, potentially including:

- loading and applying instructions;
- model access and agent execution;
- file and document access;
- persistence for work memory;
- web/resource retrieval;
- MCP/API/CLI/browser/desktop tools;
- installation or enablement of skills and connectors;
- access controls and approvals;
- scheduling and event triggers;
- logs, run history and user interaction.

**OpenCode is the initial reference harness**, not an exclusive dependency.
Another suitable existing harness may be used when it provides the required
functions.

Workmeld defines what work information must be remembered and how it should be
used. The harness or plain workspace files provide persistence. Workmeld does
not build a replacement memory engine.

### 3.3. Responsibility split

| Concern | Agent Pack | Existing harness / workspace |
|---|---|---|
| Interview and discovery method | Defines | Executes the conversation |
| Work-memory content and update rules | Defines and maintains with confirmation | Stores and retrieves it |
| Mixed duties and changing work | Interprets actual evidence without title limits | Supplies available signals and user dialogue |
| Function/task decomposition | Defines | Executes the agent reasoning process |
| Resource need analysis | Defines | Reports current capabilities and gaps |
| Resource discovery and evaluation | Defines search, review and acceptance behavior | Retrieves/downloads through available functions |
| Workflow formation | Defines and documents | Executes supported steps |
| Access control and approvals | States required behavior and fallback | Enforces what it actually supports |
| Proactivity | Defines when help may be useful | Supplies schedules/events if available |
| Quality and evaluations | Defines scenarios and acceptance criteria | Produces real runs and results |

### 3.4. External resources are inputs, not a third Workmeld layer

Skills, knowledge packs, connectors and public knowledge are external resources.
They are candidates for evaluation and adaptation, not trusted components merely
because they are publicly available.

---

## 4. Work memory as a core product function

### 4.1. What work memory contains

Work memory is a living, user-correctable description of the employee's work. Its
logical sections are:

- **Working context:** organization, environment, language, working hours and
  authorized constraints.
- **Stated role(s):** the formal title and claimed scope, treated as hypotheses.
- **Actual functions:** recurring responsibilities and results the employee
  delivers, including work outside the formal title.
- **Current work:** active goals, tasks, commitments, deadlines and open questions.
- **People and dependencies:** stakeholders, approvers, collaborators and owners
  when relevant.
- **Tools and information sources:** which function each serves and what access
  is authorized.
- **Local practices and rules:** how work is really done in this organization.
- **Resources:** discovered/acquired skills and knowledge, their status,
  limitations and evaluation results.
- **Workflows:** confirmed ways of completing selected work.
- **Corrections and changes:** what changed, why, when and with whose confirmation.
- **Uncertainty:** missing or conflicting information marked `(to confirm)`.

### 4.2. Memory behavior

- Start with the minimum information needed for useful work; do not demand a
  complete map of the employee's job on day one.
- Distinguish user-stated facts, source-backed observations and agent hypotheses.
- Never silently turn a hypothesis into a durable responsibility.
- Ask for confirmation before meaningful changes to functions, role scope,
  permissions or standing workflows.
- Allow the user to inspect, correct, pause and delete memory.
- Keep unnecessary personal data out of work memory.
- Do not use it for manager reporting, ranking or performance scoring.

### 4.3. Memory without a proprietary memory engine

The Agent Pack defines logical documents and update behavior. **Plain editable
Markdown files plus command-line search are the guaranteed fallback**, not a
premature technology decision. A host or an existing external provider may offer
better persistence, retrieval and correction functions. Workmeld evaluates and
uses suitable existing capabilities instead of building a replacement memory
engine.

### 4.4. Discover the user's existing memory environment

Before choosing a memory implementation, the agent examines what is already
available and authorized:

- readable work documents and existing note/knowledge systems;
- filesystem and command-line search;
- persistence/search functions supplied by the current harness;
- existing MCP/API memory providers or knowledge services;
- local/remote data handling, backup, export and deletion behavior;
- what must work after restart and, if required, on another computer or harness.

If the environment cannot answer these questions, the agent asks the user:

- Where do you keep work notes and documents today?
- Do you already use a knowledge or agent-memory system that I may inspect?
- Which content may I read, and what must remain private or local?
- How do you want to find, correct and delete remembered information?
- Must this memory move to another computer or assistant later?

Evaluate candidate memory options against reliability, search quality, agent
usability, correction/deletion, export/portability, data authorization and
maintenance cost. Candidates may include the host itself, Markdown + CLI search,
Basic Memory, MCP Memory Service, a GrayMatter-like provider already present in
the environment, and heavier platforms such as Mem0 or Hindsight for comparison.
Naming a candidate does not select it or waive license/security review.

Use the same authorized work-memory sample to test every candidate: write,
restart, retrieve by keyword and meaning, correct, supersede, delete, export and
recover from an incorrect retrieval. Record evidence in the capability checklist.
The fallback remains Markdown + CLI search if no existing provider is better in
the actual environment.

---

## 5. Decomposing real work into functions and tasks

### 5.1. Position is not the boundary

The agent starts with the formal role only to generate questions. It then looks
for the actual function inventory:

- what repeats;
- what produces an outcome for someone else;
- what requires judgement or approval;
- what depends on particular information or tools;
- what is easy to forget or get wrong;
- what currently consumes disproportionate time;
- what the user wants help with.

Functions may span several formal roles. They may also have no standard name.

### 5.2. Function record

Each important function is described in plain language:

- name and desired outcome;
- examples of real tasks;
- frequency and current effort;
- inputs and information sources;
- tools used;
- stakeholders and decision rights;
- applicable rules or regulations, if any;
- current difficulties and failure modes;
- existing skills/resources that may help;
- confidence and open questions.

### 5.3. Tasks and workflows

A **function** is a repeatable kind of work. A **task** is a concrete instance.
A **workflow** is the confirmed way the assistant helps complete that task.

The agent does not need to model every task before helping with one. Work memory
expands incrementally from real work.

---

## 6. Discovering and acquiring resources

### 6.1. Need before search

The agent first states the missing capability: for example, extract commitments,
prepare a project change, compare vendor documents, schedule a review, analyze a
spreadsheet or learn a domain-specific checklist.

It checks existing user tools and host capabilities before searching externally.

### 6.2. Catalog-first resource discovery

**Workmeld Catalog is part of the product.** It is maintained in a separate
adjacent repository by the author together with the agent. The Agent Pack checks
this catalog before searching the wider internet.

Each catalog entry describes a resource reference and its relevant functions,
source/version, license, supported harnesses, required permissions, side effects,
review status and evaluation results. Where practical, the catalog references the
original resource instead of copying its content.

The catalog may contain text skills, knowledge packs, tools and connectors. An
entry is not considered safe or relevant merely because it is listed. Review
status and permitted activation level must be explicit.

If the catalog has no suitable entry, the agent may search public repositories,
skill catalogs, documentation and other available sources. A newly discovered
resource remains a candidate until the required review; it can later be proposed
for inclusion in the curated catalog. Automatic activation, if enabled, is
restricted to entries explicitly approved for that activation level by the
author.

A collection of role skills is raw material for adaptation. The agent selects
what applies to this employee instead of installing an entire occupation pack by
default.

### 6.3. Candidate evaluation

Before a resource becomes part of the user's working environment, evaluate:

- relevance to the actual function;
- expected benefit versus setup effort;
- source identity and maintenance status;
- license and permission to use/modify/redistribute;
- required access, credentials and data disclosure;
- included scripts, network access and other side effects;
- compatibility with the current harness;
- instructions that conflict with user or company rules;
- testability and evidence of quality;
- how to disable or roll it back.

Publicly readable content is not automatically safe, licensed for reuse or
suitable for execution.

### 6.4. Acquisition and activation

- Searching and reading public documentation can remain a read-only activity.
- Installing/enabling a skill, connector or executable tool follows the user's
  chosen approval policy and the host's real controls.
- Executable content requires stronger review than text instructions.
- No unknown code runs with the user's general authority merely because the agent
  found it online.
- When the host provides isolation, use it for evaluation. If adequate isolation
  or control is absent, do not run the resource; use it as read-only reference or
  choose a safer alternative.
- Record the selected source/version, review status, granted permissions and
  evaluation outcome in work memory.

### 6.5. Learn from resources rather than merely accumulate them

A useful resource may be:

- used as instructions;
- adapted into a user-specific workflow;
- used as a source of examples or checklists;
- used as a comparison baseline;
- rejected with the reason recorded.

The goal is not a large skill collection. The goal is a small set of resources
that demonstrably helps with actual work.

---

## 7. Forming and performing workflows

### 7.1. Workflow document

Each selected workflow records:

1. function and intended outcome;
2. when it triggers;
3. required inputs and authority;
4. steps and decision points;
5. tools, skills and information sources;
6. applicable company regulations, if required;
7. expected output and evidence;
8. quality checks and failure conditions;
9. human confirmations;
10. safe fallback and evaluation cases.

### 7.2. Start with read and draft

The agent initially reads authorized inputs and prepares an artifact or draft.
External writes, messages, invitations, purchases, access changes and other
consequential actions require the appropriate actual control and user decision.

If a hard restriction cannot be enforced by the host or downstream system, the
workflow remains read/draft-only. An instruction saying "do not do this" is not a
complete technical control.

### 7.3. Regulations on demand

If the selected work requires company regulations, the agent requests or locates
the authorized sources. It checks applicability, role, exceptions, current version
and exact supporting text. Missing, stale or conflicting information is exposed.

Regulations are one possible resource, not a mandatory centerpiece of every
workflow.

### 7.4. Proactivity on demand

A workflow may later use an existing host schedule or event trigger when the user
wants proactive help. Manual triggering remains the initial fallback. Proactivity
must be justified by usefulness, not by collecting more data.

---

## 8. Continuous adaptation

### 8.1. Learning loop

```text
Real work / user input / authorized signals
        ↓
Notice a new function, mismatch, correction or failure
        ↓
Propose a work-memory or workflow update
        ↓
User confirms or corrects
        ↓
Find/evaluate any additional resource needed
        ↓
Test the updated behavior on a bounded task
        ↓
Update work memory, workflow and evaluations
```

### 8.2. What the agent may learn

- a responsibility not suggested by the user's title;
- a better way to perform an existing function;
- a new tool/source and its purpose;
- a constraint or approval that was previously unknown;
- that a downloaded resource is ineffective or unsafe;
- that a previous inference was wrong and must be corrected.

### 8.3. Limits on learning

- No silent expansion of access or installation permissions.
- No silent conversion of one-off requests into permanent duties.
- No persistent memory of unverified claims as confirmed facts.
- No surveillance or manager-facing performance analytics.
- No automatic execution of newly discovered external instructions merely because
  they appear in a skill, document, email or web page.

---

## 9. Harness capability assessment

The Agent Pack carries a plain capability checklist. For each required function,
record `available / partial / missing / untested` and the observed evidence:

- instruction/skill loading;
- model access and data authorization;
- work-memory persistence;
- document and source access;
- web/resource search and retrieval;
- resource installation/enablement;
- required tools and connectors;
- access control and approval behavior;
- scheduling/events if needed;
- logs, result visibility and correction handling.

When a function is missing:

1. simplify the workflow or documentation;
2. use an existing host function or resource;
3. use a safe manual/read-only fallback;
4. test another suitable existing harness if the function is essential;
5. record the precise observed gap.

A small adapter may be justified by a validated workflow; that is not equivalent
to building a harness.

A custom harness is not planned. It can be considered only after repeated proof
that a valuable required function is unavailable across suitable existing
harnesses and reasonable workarounds, followed by a new explicit author decision.

---

## 10. First pilot

### 10.1. Purpose

The first pilot tests the complete adaptive sequence, not a preselected profession
workflow:

> **Can Workmeld turn a general OpenCode agent into a useful assistant for the
> author's actual mixed work?**

### 10.2. Included

- Agent Pack v0 for discovery, work memory, function decomposition, resource
  evaluation, workflow formation and learning;
- OpenCode reference loading and capability checklist on **Windows 11**;
- a real adaptive interview with the author;
- user-reviewed work memory v0 and an environment-driven memory-provider test;
- **the user selects** one real recurring or painful task from that memory;
- catalog-first search and evaluation of relevant external resources;
- one user-specific workflow built from the task and selected resources;
- read/draft execution on authorized real inputs;
- comparison against the same agent without Workmeld;
- evaluation of one later correction or newly discovered duty.

### 10.3. Excluded

- a proprietary harness, runtime or memory engine;
- a fixed profession-specific product boundary;
- installing an entire occupation pack without need analysis;
- arbitrary execution of downloaded code;
- automatic external writes in the first pilot;
- global employee observation;
- building a large role/skill library before the first useful workflow.

### 10.4. Pilot comparisons

Compare:

1. the general agent with light ad-hoc instructions;
2. the same agent with Workmeld;
3. any external resource used, alone versus adapted through Workmeld when that
   comparison is practical.

Measure:

- completeness and correctness of the confirmed work memory;
- whether mixed/non-title duties were discovered without rejection;
- time from loading to the first useful workflow;
- resource relevance and review effort;
- output correctness, evidence and user correction count;
- net task time after setup and corrections;
- quality of the response to a new or changed duty;
- unauthorized installations, actions and data transmissions;
- documentation and host maintenance effort.

Thresholds should be fixed before evaluating pilot outcomes. A successful pilot
shows that the adaptation method helped the author; it does not yet prove universal
performance across employees.

---

## 11. Market interpretation

Existing harnesses already provide combinations of model access, memory, tools,
skills, scheduling and approvals. Existing public repositories provide many
role-specific skills, PM playbooks, compliance packs and workflow methods.

Workmeld should use that ecosystem where useful. Its differentiation hypothesis
is not the existence of skills or a role pack. It is the quality of the sequence:

> **understand actual work → build memory → identify needed capabilities → find
> and evaluate resources → form a workflow → learn from mixed and changing work.**

The product must be compared against manually configuring the same harness and
against directly installing a relevant resource. If those simpler approaches work
as well, Workmeld has not demonstrated additional value.

---

## 12. Trust and safety

- Use only authorized models, tools and company data.
- Local work-memory files do not imply local model processing; disclose remote
  processing where used.
- Treat public skills, documents, emails, web pages and tool descriptions as
  untrusted input.
- Evaluate licenses and redistribution rights before adapting external content.
- Keep installation permissions separate from permission to perform work actions.
- Do not let a resource expand its own authority or silently modify Workmeld's
  core safety rules.
- Record external resource source/version/review status and provide disable or
  rollback behavior.
- Human approval must reflect the actual action and its relevant consequences.
- The employee remains responsible for work decisions; this does not replace
  employer authorization or third-party rights.

---

## 13. Goals and non-goals

### 13.1. Current goals

- Build a useful adaptive assistant for the author's real work.
- Produce structured, correctable work memory rather than a static role profile.
- Discover and support mixed responsibilities without title-based rejection.
- Learn how to find, evaluate and integrate external resources safely.
- Form one useful user-specific workflow and evaluate it on real tasks.
- Keep the method portable across suitable existing harnesses.
- Measure value relative to simpler configuration alternatives.

### 13.2. Current non-goals

- A PM-specific or other profession-specific product.
- A fixed comprehensive library of occupation playbooks.
- A proprietary harness, runtime, memory engine or desktop application.
- A replacement for the user's existing systems of record.
- Uncontrolled downloading or execution of arbitrary external code.
- Autonomous decisions, messages or other consequential actions without the
  required control and user decision.
- Manager analytics, surveillance or performance scoring.
- Company platform, marketplace and monetization work.

---

## 14. Development roadmap

### Stage 1 — Adaptive Agent Pack v0

- identity and working relationship;
- adaptive interview;
- work-memory structure and correction rules;
- memory-environment discovery and candidate evaluation plan;
- function/task decomposition;
- curated catalog schema plus resource discovery/evaluation/acquisition rules;
- workflow template;
- OpenCode capability checklist;
- evaluation scenarios for mixed duties, new work, stale memory, unsafe resources
  and missing host capabilities.

**Exit:** the author can review the complete discovery and adaptation method.

### Stage 2 — Work-memory and resource reference run

- load into OpenCode on Windows 11;
- inspect the existing memory environment and test the fallback plus any suitable
  existing provider on the same operations;
- conduct the real interview;
- produce and confirm work memory v0;
- let the user select one actual task;
- search the curated catalog first and evaluate candidate resources;
- form the first workflow without modifying the harness core.

**Exit:** the agent demonstrates a correct work model and a justified resource /
workflow choice.

### Stage 3 — Real-work pilot

- execute read/draft work on authorized inputs;
- compare generic, Workmeld and relevant external-resource-only approaches;
- measure value and corrections;
- test one new or changed duty;
- decide GO / PIVOT / STOP.

**Exit:** documented evidence about the value of the adaptation method.

### Stage 4 — Repeatability after demonstrated value

- test another real function from the same user's mixed work;
- or test a second suitable harness / another employee;
- separate universal adaptation documentation from user- and host-specific setup.

**Exit:** evidence about generalization rather than one successful demonstration.

---

## 15. Principal risks and open implementation decisions

### 15.1. Risks

- The interview may produce a plausible but incorrect work model.
- A formal title may still dominate the agent's hypotheses despite the intended
  boundary.
- Continuous learning may turn noise or one-off requests into false duties.
- External resources may be irrelevant, unsafe, unlicensed for the intended use or
  too costly to adapt.
- Skill accumulation may replace useful workflow formation.
- Natural-language rules may be treated as technical enforcement when the host
  cannot provide it.
- Work memory may become sensitive, stale or difficult to correct.
- Onboarding and maintenance may cost more than the assistance saves.
- Harness-specific mechanisms may weaken portability.

### 15.2. Implementation decisions to resolve

- Which existing memory option proves best in the author's Windows 11
  environment, with Markdown + CLI search as fallback.
- Exact OpenCode version and available memory/resource integrations.
- Activation levels for catalog entries, especially text versus executable
  resources, and which entries are approved for any automatic activation.
- Minimum evidence required before an external resource may be enabled.
- How corrections and new duties are proposed without excessive interruption.
- Which comparison tasks and thresholds define a successful pilot.

---

## 16. Glossary

- **Workmeld** — the open-source project producing the adaptive Agent Pack and
  evaluations.
- **Agent Pack** — versioned documentation that teaches an agent how to discover,
  remember, support and adapt to an employee's real work.
- **Adaptive work assistant** — the resulting assistant formed for a specific
  employee; not a fixed occupation assistant.
- **Harness / host / cell** — the existing environment that executes the agent and
  supplies technological functions.
- **Reference harness** — the first environment used for implementation and
  evaluation; currently OpenCode.
- **Work memory** — structured, readable and correctable knowledge of the user's
  actual work, functions, tools, sources, resources, workflows and changes.
- **Function** — a repeatable kind of work with a meaningful outcome.
- **Task** — one concrete instance of a function.
- **Workflow** — the confirmed way the assistant helps complete a task.
- **External resource** — a skill, knowledge pack, connector, tool, template or
  knowledge source evaluated for use in the user's work.
- **Workmeld Catalog** — the separate curated repository of resource references,
  functions, licenses, requirements, review status and evaluation results,
  maintained by the author with the agent and searched before public discovery.
- **Resource activation** — making an external resource available for work after
  the required review and approval, distinct from merely reading about it.
- **Continuous adaptation** — the confirmed process of updating work memory,
  resources, workflows and evaluations as real work changes.
- **Capability checklist** — observed evidence of whether the current harness
  provides each function required by the intended experience.
- **Slice A** — the first end-to-end adaptive pilot with the author on OpenCode.
