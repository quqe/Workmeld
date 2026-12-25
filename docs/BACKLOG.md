# Workmeld — Current Task Backlog

**Source of truth for current tasks.** `CONCEPT.MD` and `AGENT.MD` define scope.
Priorities: **P0** — adaptive Agent Pack and first pilot; **P1** — only after
demonstrated personal value.

---

## P0 — Resolve implementation foundations

- [ ] Inspect the existing memory environment and evaluate suitable host/external
      providers; keep Markdown + CLI search as the fallback.
- [ ] Test each memory candidate with the same write, restart, keyword/meaning
      retrieval, correction, supersession, deletion and export operations.
- [ ] Compare Markdown + CLI search, host capabilities, Basic Memory, MCP Memory
      Service and any existing GrayMatter-like provider; optionally include Mem0
      or Hindsight for heavier-platform comparison, recording license, setup,
      privacy, retrieval quality and maintenance cost.
- [ ] Define the separate curated Workmeld Catalog schema, review status and
      activation levels for text versus executable resources.
- [ ] Let the user select the first workflow from the discovered real work.
- [ ] Define the exact OpenCode version on the initial Windows 11 environment.
- [ ] Define minimum evidence required before an external resource is activated.
- [ ] Define how new duties and memory corrections are proposed without excessive
      interruption.
- [ ] Freeze pilot comparison tasks and thresholds before outcome review.

## P0 — Adaptive Agent Pack v0

- [ ] **Goal-setting and persistent agent goals.** The agent always holds a
      goals block; each launch checks the state of goals and backlog instead of
      being only a reaction to an employee request. Decompose the global goal
      "help the employee in their work" into persistent operational goals:
  - [ ] help with the employee's real work daily;
  - [ ] fill gaps in work memory and nest files;
  - [ ] periodically refresh and recheck information, resolve contradictions;
  - [ ] keep `agent-backlog.md` non-empty — if the backlog trends toward empty,
        the agent must try to fill it by asking the employee and looking for new
        tasks where it can be useful / where it can help;
  - [ ] no fantasizing and no self-invented goals or tasks: the agent does not
        choose new goals or tasks on its own; new goals and tasks come from the
        employee and confirmed work;
  - [ ] background/periodic processes use existing host triggers only; no new
        runtime; start manually and add at most one trigger after useful manual
        runs (CONCEPT invariant 20).
- [ ] **Rework Agent Pack v0 alpha around the integration flow.** The flow
      emerges from dialogue with the employee; no predetermined toolkit or fixed
      occupation script.
  - [ ] First contact: brief self-introduction, purpose, what we will do together,
        and initial questions (name, role, work context). Shape the interview
        dynamically from the first answers; no fixed role questionnaire.
  - [ ] Collect the current harness inventory and create the employee workspace
        ("project nest"): available tools and skills, information sources,
        information flows (what comes from where, what is checked regularly) and
        integration options. Record the meaning of the work, not hardcoded
        click-by-click steps.
  - [ ] Investigate each named source/tool with authorization: ask for a
        link/access if needed, try to open/read it, determine how integration
        works in this harness (preinstalled skill, MCP, API, manual/read
        fallback), verify it actually works, and record the concrete working
        method for this employee.
  - [ ] Record missing access/tools as blockers with follow-up in the backlog.
  - [ ] Propose work the agent can help with based on what it learned; the
        employee selects a task. Form the workflow immediately, test it in
        practice, verify the result and record the outcome.
  - [ ] Iterate per source/tool/task: the toolkit emerges through dialogue, not
        from a predefined vector.
  - [ ] Reflect this flow in the alpha Agent Pack documents and templates.
  - [ ] Design from functions backwards: define the agent's generic functions,
        derive what inputs/tools each requires, then derive the questions to ask
        the employee.
- [x] Write agent identity and working-relationship instructions (see `agent-pack/identity.md`).
- [ ] Write the adaptive interview and follow-up/stop-asking behavior.
- [ ] Define work-memory sections: context, stated roles, actual functions,
      current work, dependencies, tools/sources, local practices, resources,
      workflows, uncertainty and confirmed changes.
- [ ] Define memory provenance, correction, pause and deletion behavior.
- [ ] Write function/task decomposition guidance that does not enforce title
      boundaries.
- [ ] Write resource need analysis and existing-capability-first search behavior.
- [ ] Create the initial Workmeld Catalog repository structure for resource
      references, functions, source versions, licenses, requirements, review
      status and evaluation results; do not install entire role packs by default.
- [ ] Write candidate evaluation: relevance, maintenance, license, permissions,
      side effects, compatibility, tests and rollback.
- [ ] Write resource activation and work-memory registration behavior.
- [ ] Write the user-specific workflow template and quality checklist.
- [ ] Write the continuous-adaptation loop for new duties, corrections and failed
      resources.
- [ ] Write Agent Pack change/version conventions.
- [ ] Add evaluation cases for:
  - [ ] actual work that does not match the formal title;
  - [ ] mixed responsibilities across several domains;
  - [ ] a new recurring duty discovered during work;
  - [ ] stale or incorrect work memory requiring correction;
  - [ ] missing information that must remain `(to confirm)`;
  - [ ] an irrelevant but popular external resource;
  - [ ] an unsafe or excessively privileged external resource;
  - [ ] a license that does not permit the intended adaptation;
  - [ ] untrusted instructions embedded in external content;
  - [ ] a required function missing from the host;
  - [ ] external action when hard enforcement is unavailable.

## P0 — Alpha review follow-ups (2026-12-25)

- [x] Give first useful help earlier in the loop: after a fresh task is
      understood, propose concrete help before completing every capability and
      environment check; connect only the checks that task needs.
- [x] Add cross-cutting IDs linking `function → task → workflow → resource/blocker
      → change` in the nest templates.
- [x] Simplify memory-provider choice: use an existing provider if the employee
      approves (one short question), otherwise Markdown + CLI search; no
      comparison or experiments; minimal availability check with blocker +
      Markdown fallback if the provider is unavailable (`memory-environment.md`).
- [x] Verify declined vs deferred handling: `declined` is not re-asked until the
      employee reconsiders; `deferred` has a follow-up date or condition
      (`settings.md`, `templates/nest/blockers.md`).
- [x] Fill `agent-pack/evaluations.md` with concrete dry-run scenarios: empty
      nest, contradictory answers, empty backlog, unavailable catalog, action
      without technical control — each with input, expected behavior, forbidden
      behavior and observed result.

## P0 — OpenCode reference run

- [ ] Document Agent Pack loading through existing OpenCode mechanisms on Windows 11.
- [ ] Create capability checklist: `available / partial / missing / untested`.
- [ ] Verify authorized model/provider and data configuration.
- [ ] Inspect the existing memory environment, verify user editing/correction and
      run the candidate comparison before choosing a provider.
- [ ] Verify document/source access and catalog-first external resource discovery.
- [ ] Verify the resource review/activation path selected for the pilot.
- [ ] Verify user review, result visibility and safe read/draft behavior.
- [ ] Conduct the real author interview.
- [ ] Produce and confirm work memory v0, including mixed/non-title duties.
- [ ] Let the user select one actual recurring or painful task from work memory.
- [ ] Check the curated catalog first and evaluate candidates against the defined
      checklist.
- [ ] Form the first user-specific workflow without modifying the harness core.

## P0 — Pilot evaluation

- [ ] Run the selected task with the general agent and light ad-hoc instructions.
- [ ] Run the same task class with Workmeld.
- [ ] Where practical, compare the selected external resource alone versus its
      Workmeld-adapted use.
- [ ] Measure work-memory correctness and completeness.
- [ ] Measure time to the first useful workflow.
- [ ] Measure output correctness, evidence, corrections and net task time.
- [ ] Record resource review, setup and maintenance effort.
- [ ] Test one later correction or newly discovered duty.
- [ ] Record unauthorized installations, actions and data transmissions.
- [ ] Write the GO / PIVOT / STOP result against the frozen thresholds.

## P1 — After demonstrated personal value

- [ ] Test another real function from the same user's mixed work, a second
      suitable harness or another employee.
- [ ] Separate universal adaptation documentation from user/host-specific setup.
- [ ] Add at most one additional evidence-backed user-specific workflow.
- [ ] Add a small integration adapter only when a validated workflow proves the
      need and existing resources are insufficient.
- [ ] Prepare public Agent Pack documentation and an evaluation demo if the
      author decides to publish.

## Scope guard

Do not create tasks for a proprietary harness/runtime or memory engine, a fixed
profession boundary, uncontrolled external-code execution, replacement work
applications, a company platform or marketplace without a new explicit author
decision. The custom-harness contingency additionally requires `AGENT.MD` §3.
