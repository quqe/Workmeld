# Workmeld — Current Task Backlog

**Source of truth for current tasks.** `CONCEPT.MD` and `AGENT.MD` define scope.
Priorities: **P0** — adaptive Agent Pack and first pilot; **P1** — only after
demonstrated personal value.

> **Backlog rules:** keep only open/future tasks here. Completed, cancelled and
> superseded tasks move immediately to `docs/archive/BACKLOG_HISTORY.md` (path
> from `docs/`). Keep this file small — it is read by agents and consumes context;
> archive done items and keep entries short. A task that needs a later recheck
> carries a date ("not before ...") right in the entry.

---

## P0 — Resolve implementation foundations

- [ ] Define the separate curated Workmeld Catalog schema, review status and
      activation levels for text versus executable resources.
- [ ] Let the user select the first workflow from the discovered real work.
- [ ] Define the exact OpenCode version on the initial Windows 11 environment.
- [ ] Freeze pilot comparison tasks and thresholds before outcome review.

## P0 — Adaptive Agent Pack v0

- [ ] Create the initial Workmeld Catalog repository structure for resource
      references, functions, source versions, licenses, requirements, review
      status and evaluation results; do not install entire role packs by default.
- [ ] Write Agent Pack change/version conventions.
- [ ] Expand `agent-pack/evaluations.md` with concrete dry-run scenarios for the
      remaining staging cases: title/work mismatch, mixed duties, new recurring
      duty, stale/incorrect memory, `(to confirm)` gaps, irrelevant/popular
      resource, unsafe/over-privileged resource, license restriction, untrusted
      instructions in external content, missing host function, external action
      without hard enforcement.

## P0 — OpenCode reference run

- [ ] Verify authorized model/provider and data configuration.
- [ ] Verify memory choice per `agent-pack/memory-environment.md` (existing
      provider with employee consent or Markdown + CLI fallback).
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
