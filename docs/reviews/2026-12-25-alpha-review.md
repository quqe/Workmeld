# Review — Agent Pack Alpha (2026-12-25)

> **Date:** 2026-12-25
> **Reviewer:** one read-only subagent on Kimi K3.1 Pro, variant `max`
> **Prompt:** `docs/REVIEW_PROMPT.md`
> **Scope:** commit `10e0559`
> **Status:** `open` (all findings fixed; awaiting Author closure confirmation)

## Verdict

The documents are usable for a limited alpha run, but do not yet support a
reproducible Stage 1 and full pilot. Core product boundaries — role-agnostic,
existing harness, human decides, read/draft first — are broadly consistent.

## Findings

### R1 — major — fixed

- **Where:** `agent-pack/operating-loop.md`, `agent-pack/work-memory.md`,
  `agent-pack/templates/nest/README.md`, `agent-pack/OPENCODE_WINDOWS.md`.
- **Issue:** It is not specified where the nest is created. The workspace root
  already has a `README.md`, and the nest template also has one. The relationship
  between `templates/work-memory.md` and the nest files is undefined, despite the
  "one fact lives in one file" rule.
- **Fix direction:** define one file map, the exact nest path, and the purpose of
  each memory template.
- **Resolution (2026-12-25):** Author chose option 1: the nest lives in `nest/`,
  created from `templates/nest/`; those are the single canonical memory
  templates. Duplicate `templates/work-memory.md` and
  `templates/blocker-register.md` were removed; remaining templates are field
  formats used inside the nest. Paths updated across the pack.

### R2 — major — fixed

- **Where:** `AGENT.MD`, `agent-pack/AGENTS.md`,
  `agent-pack/templates/nest/profile.md`, `agent-pack/templates/nest/work.md`.
- **Issue:** Every fact must carry source and status, but name, context, people,
  boundaries, task stories and current work lack such fields. A file-level status
  does not replace per-fact provenance.
- **Fix direction:** define a consistent way to store source, status and
  confirmation for every fact or semantic block.
- **Resolution (2026-12-25):** Author chose option 4 (hybrid). Sections/task
  records carry `Source · Status · Updated`; structured tables have Source and
  Status columns; individual uncertain facts carry `(to confirm)` inline.
  Updated all `templates/nest/` files, `agent-pack/work-memory.md` and nest
  README.

### R3 — major — fixed

- **Where:** `agent-pack/goals.md` (G8),
  `agent-pack/operating-loop.md`, `CONCEPT.MD` (proactivity).
- **Issue:** An empty backlog makes G8 unmet, so a task to refill the backlog is
  created — and the backlog is formally non-empty again. With no gaps, confirmed
  work or employee tasks, the agent cannot simultaneously keep the backlog
  non-empty, avoid invention and avoid useless questions.
- **Fix direction:** allow an empty backlog as a rest state; create new tasks
  only from a real source.
- **Resolution (2026-12-25):** Author chose soft one-time refill + dated waiting
  pause. Empty backlog is allowed with `waiting` state (`waiting_since`,
  `recheck_after`); agent asks once, softly, then re-asks after
  `waiting_recheck_days` (default 14) from `settings.md`. Recorded in `goals.md`
  G8, `operating-loop.md`, `settings.md`, `templates/nest/agent-backlog.md`.

### R4 — major — fixed

- **Where:** `agent-pack/adaptive-interview.md`, `agent-pack/AGENTS.md`,
  `CONCEPT.MD` (memory behavior).
- **Issue:** The interview simultaneously requires mandatory coverage that "does
  not" adapt and allows stopping at a sufficient minimum. It also asks to start
  with a recent task in one place and with broad questions first in another.
- **Fix direction:** define one first-contact minimum, question order and stop
  criteria; separate full coverage from the first interview.
- **Resolution (2026-12-25):** Author chose option 1. First-conversation minimum:
  name, what the employee does, one fresh recent task with wrapper, and where
  they see the agent's help. The skeleton is relationship coverage, filled later
  through `nest/agent-backlog.md`; propose concrete help as soon as the fresh
  task is understood. Updated `adaptive-interview.md` and `AGENTS.md`.

### R5 — major — fixed

- **Where:** `docs/ROADMAP.md`, `CONCEPT.MD` (memory environment discovery),
  `agent-pack/work-memory.md`, `agent-pack/OPENCODE_WINDOWS.md`.
- **Issue:** Stage 1 requires a memory-environment discovery and comparison plan.
  The concept describes it in detail, but the autonomous Agent Pack only says
  "discover and evaluate"; no common test sample, operations, criteria or
  evidence recording order.
- **Fix direction:** make the required plan available inside the autonomous pack;
  do not consider this part of Stage 1 complete before that.
- **Resolution (2026-12-25):** Created `agent-pack/memory-environment.md` with the
  internal checklist: agent inspects the environment itself (never asks the
  employee how to design its memory), creates `nest/` in the workspace, defaults
  to Markdown + CLI search, tests other providers only if present, and records
  the decision in `nest/environment.md`. Runs one of the first tasks after the
  greeting; the agent warns the employee first because the harness may ask
  security questions, and never probes silently. Updated backlog, identity,
  loop, work-memory, environment template and OpenCode notes.

### R6 — major — fixed

- **Where:** `CONCEPT.MD` (acquisition and activation, trust and safety),
  `agent-pack/resources.md`.
- **Issue:** The activation section requires recording metadata but omits
  mandatory concept gates: employee approval policy, stronger review for
  executable resources, isolation, and refusal to run without sufficient control.
- **Fix direction:** make all activation gates available in the autonomous pack
  and test them with a dedicated scenario.
- **Resolution (2026-12-25):** Author chose option 1. Added the mandatory
  Activation gates section to `agent-pack/resources.md` (approval policy,
  stronger review for executables, isolation/control, record-before-work,
  resource limits) and activation-record fields to
  `templates/nest/resources.md`. Also added `templates/nest/file-permissions.md`
  and goal G10 so the agent knows which nest files it may edit, which need
  employee confirmation, and which are employee-only.

### R7 — major — fixed

- **Where:** `agent-pack/resources.md`, `CONCEPT.MD` (catalog-first discovery),
  `agent-pack/OPENCODE_WINDOWS.md`, `docs/BACKLOG.md`.
- **Issue:** Catalog-first discovery is mandatory, but alpha setup defines neither
  the catalog location/access nor behavior when it is unavailable. The chain
  "missing skill → catalog → public discovery" breaks; an unavailable catalog
  cannot be treated as "no suitable entries".
- **Fix direction:** distinguish "catalog unavailable", "catalog empty" and "no
  suitable entry" and define safe behavior for each before the pilot.
- **Resolution (2026-12-25):** Author chose option 4 (hybrid). Unavailable
  catalog: record blocker, ask employee for location/access or explicit
  permission to search publicly; if confirmed/permitted, search publicly as
  candidates with normal review; otherwise stay with existing capabilities and
  read-only/manual fallback. Never treat unavailable as empty or search
  publicly silently. Updated `agent-pack/resources.md` §2 and resources
  template notes.

## Development notes (non-blocking)

- Give first useful help earlier: in `agent-backlog.md`, help is last (T7) after
  style, tools, capabilities and blockers. Start from the recent task and connect
  only the checks it needs.
- Add cross-cutting IDs: explicit chain `function → task → workflow →
  resource/blocker → change`.
- Do not make full memory-provider comparison a gate for the first useful
  workflow; test the fallback on a real task and compare providers after value
  is demonstrated.
- Distinguish employee refusal from deferred access: stop repeating access
  requests after a refusal unless the employee reconsiders.
- Develop `evaluations.md` through concrete dry-run scenarios: empty nest,
  contradictory answers, empty backlog, unavailable catalog, action without
  technical control.

## Open questions for Author

1. What minimum information is required before the first help, and what can be
   filled later?
2. May the agent rest with an empty backlog when the nest is current and the
   employee has not selected new work?
3. If the curated Catalog is unavailable, is public search allowed after
   recording a blocker, or should the agent stay with existing capabilities and
   manual fallback?

## Fix plan

- [x] R1 — define nest path and memory file map
- [x] R2 — per-fact provenance/status in nest templates
- [x] R3 — define rest state for empty backlog (Author chose dated waiting pause)
- [x] R4 — align interview minimum, order and stop criteria
- [x] R5 — add memory-environment plan to Agent Pack
- [x] R6 — add mandatory resource activation gates
- [x] R7 — define unavailable-catalog behavior (Author chose hybrid option)

When all findings are closed, move this file to `docs/archive/reviews/` and
update the status to `closed`.
