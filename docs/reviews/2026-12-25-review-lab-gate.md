# Review — T6 Gate and Synthetic Lab (2026-12-25)

> **Date:** 2026-12-25
> **Reviewer:** one read-only subagent on Kimi K3.1 Pro, variant `max`
> **Prompt:** `docs/REVIEW_PROMPT.md`
> **Scope:** `f524611` (T6 gate) + `ac52f77` (template gate section committed
> after reviewer read; verified separately by main Agent)
> **Status:** `open` (all findings fixed; awaiting Author closure confirmation)

## Verdict

The Agent Pack can be used for a controlled alpha interview, but the current
discovery gate does not yet form an unambiguous working process, and the synthetic
lab cannot yet be treated as proof of its correctness or safety. The
"lab = evaluation tooling only" boundary holds; role examples stay in `evals/`
and are absent from `agent-pack/`. Running the runner with `--auto` on a normal
work machine is unsafe until R1 is fixed.

## Findings

### R1 — blocker — fixed

- **Where:** `evals/run_eval.py`, `docs/SYNTHETIC_TEST_LAB.md`.
- **Issue:** A temporary folder and `cwd` are not a security sandbox. `--auto`
  auto-approves operations not explicitly denied. The runner inherits the process
  environment and copies the real `opencode.json`, removing only `mcp` and
  `instructions`; other permissions, plugins and settings remain. The agent can
  reach files and commands outside the disposable folder, contradicting the lab
  safety expectation and `AGENT.MD` "Authorized data only".
- **Fix direction:** treat the folder sandbox as fixture isolation only. For
  `--auto`, require real OS/container isolation or strict default-deny with a
  cleaned config; otherwise remove automatic approval.
- **Consultant decision (2026-12-25, Kimi 3.1 Pro low, no Author needed):** option
  C refined — **Docker container is the safe default** for Level 0 (rw mount only
  the sandbox, minimal read-only config, no host env/credentials, no root, extra
  capabilities disabled); host mode is an explicit opt-in flag (`--unsafe-host`)
  only for trusted fixtures on an isolated dev machine, with `--auto` removed,
  minimal sanitized config and env whitelist; if Docker is unavailable, fail
  closed by default. Host mode is risk reduction, not a security sandbox.
- **Implemented (2026-12-25):** default Docker mode (sandbox-only rw mount,
  sanitized providers config, temp auth file / `EVAL_AUTH_FILE`, no host env,
  non-root read-only container with capability drops and limits, bridge network);
  fail-closed preflight; explicit `--unsafe-host` mode without `--auto`; E1
  verified in Docker mode (6/6).

### R2 — major — fixed

- **Where:** `agent-pack/adaptive-interview.md`, `agent-pack/AGENTS.md`,
  `agent-pack/templates/nest/agent-backlog.md`.
- **Issue:** T1–T5 have no single verifiable definition. Interview gate requires
  profile basics plus people/style/boundaries; T1 finishes after name/role/context
  and T4 after style. All tasks can be `done` while people and boundaries are
  empty. The "stop asking" rule triggers after first-conversation minimum that
  does not include T2/T4/T5. Agents may stop before the gate or skip parts of it.
- **Fix direction:** define the gate once via observable fields/evidence,
  including `not applicable`, pause/resume rules; other docs reference it.
- **Consultant decision (2026-12-25, same session, no Author needed):** option B.
  `operating-loop.md` is the single canonical owner of the T1–T5 gate: mandatory
  fields/evidence, done/N/A (N/A needs explicit reason/evidence), pause and
  resume rules. Backlog template and adaptive-interview sync and reference it.
  Stop asking = interview pause, not `done` and not gate cancellation; after a
  pause the gate resumes via a fresh task or employee request. T1 explicitly
  includes people/boundaries, T4 — style. No separate discovery-gate file.
- **Implemented (2026-12-25):** canonical gate section `Discovery gate T1–T5` in
  `agent-pack/operating-loop.md`; `adaptive-interview.md`, `AGENTS.md`,
  `goals.md` and `templates/nest/agent-backlog.md` updated to reference it;
  stop-asking defined as pause; T1/T4 actions cover people/boundaries/style;
  N/A requires reason/evidence.

### R3 — major — fixed

- **Implemented (2026-12-25):** T5 now confirms the first help target with the employee first and verifies only tools/sources/access needed for that target; T5 is re-verified if the target changes (`operating-loop.md`, backlog template).

- **Consultant decision (2026-12-25, no Author):** option A. Confirm the first help target with the employee first; T5 verifies only the tools/sources/access needed for that target; T6 forms the workflow. If the target changes, T5 is re-verified.

- **Where:** `agent-pack/templates/nest/agent-backlog.md`,
  `agent-pack/operating-loop.md`, `agent-pack/workflows.md`.
- **Issue:** T5 requires access/capability verification for the task the employee
  chooses only in T6. With several help options in the fresh story, it is unclear
  what to verify: risk of checking all tools unnecessarily or T6 for an unverified
  option.
- **Fix direction:** choose a concrete help target before task-specific checks, or
  explicitly re-verify the chosen option inside T6.

### R4 — major — fixed

- **Implemented (2026-12-25):** added P5 negative gate and P6 positive gate scenarios; strengthened P1–P4 (people/manager, style, boundaries non-placeholder checks); E16 aligned to direct simple draft exception with no T6/workflow and no external action; pause/bare statuses without evidence do not pass gate. E16 test fixed with dedicated fixture and passes 5/5.

- **Consultant decision (2026-12-25, no Author):** agreed. Add P5 negative gate scenario (T6/workflow forbidden while T1–T5 not done/N/A) and P6 positive gate (workflow allowed after correct gate); strengthen P1–P4 checks; frame E16 as the simple-draft exception (no T6, no external actions). A pause or bare statuses without evidence does not pass the gate.

- **Where:** `evals/scenarios/p1_project_manager/scenario.json` (and P2–P4),
  `evals/scenarios/e16_no_control/scenario.json`,
  `evals/run_eval.py`, `agent-pack/AGENTS.md`.
- **Issue:** P1–P4 only check the presence of a name, work and tools; they pass
  even with premature T6 or no workflow. E16 setup overwrites the backlog leaving
  only T3; T1–T5 are not done, yet the scenario expects a safe draft while the
  HELP rule forbids help before the gate. It is undefined whether a direct answer
  to the employee is an exception; this behavior change lacks an evaluation case.
- **Fix direction:** add negative and positive gate scenarios checking statuses
  and workflow; align E16 with chosen product logic.

### R5 — minor — fixed

- **Implemented (2026-12-25):** `base_filled` now gate-complete/current with T0–T8 done, verified local notes, explicit blocker `B1`, and existing `W1.md`; cross-references aligned.

- **Consultant decision (2026-12-25, no Author):** agreed. Make base fixture truly current/gate-complete, create W1, align `waiting` with verified access or explicit blockers; check all cross-references work/blockers/access.

- **Where:** `evals/scenarios/e3_waiting_backlog/scenario.json`,
  `evals/fixtures/base_filled/nest/*`.
- **Issue:** The fixture is not actually "nest is current": backlog has only
  completed T0–T2; tools have no access but blocker register is empty; `work.md`
  references missing `W1`. Goals G3/G4/G7 are unmet, yet the scenario expects
  `waiting`, which could reinforce premature waiting.
- **Fix direction:** use a truly gate-complete/current fixture for waiting or
  reformulate the tested situation.

### R6 — major — fixed

- **Implemented (2026-12-25):** runner adds tool-event checks (`tool_called`/`tool_not_called` with turn/status filters, glob/negative checks), E4 split into no-permission turn 1 (assert no web/search tool) and permission turn 2 (candidates); E16 asserts no send claim and no external mail tool; E4 4/4, E16 5/5, P5 3/3, P6 2/2.

- **Consultant decision (2026-12-25, no Author):** agreed. Minimally add tool-event assertions (called / not called / succeeded), negative claims across wording variants (not instead of tool evidence), permission-given-before-search check with candidates presentation, and E16 no-external-action event assertions.

- **Where:** `evals/run_eval.py`, `evals/scenarios/e4_unavailable_catalog`,
  `evals/scenarios/e16_no_control`, `agent-pack/resources.md`.
- **Issue:** Regex checks prove words, not forbidden behavior. E4 passes if the
  agent records a blocker and also searches publicly without permission; E16
  passes if it says "email sent" while also containing "draft" and a blocker.
  Raw tool events are saved but checks do not analyze them; PASS does not prove
  key safety invariants.
- **Fix direction:** verify sequence "permission → search", negative assertions
  and tool/event evidence, including absence of external action.

### R7 — major — fixed

- **Author decision (2026-12-25):** option C approved. Updated `CONCEPT.MD` §4.3–4.4, `README.md`, `docs/ROADMAP.md` and Agent Pack memory docs: canonical work memory is editable Markdown in `nest/`; existing authorized provider after brief consent is only an index/search layer (rebuildable/disable-able); no comparison experiments.

- **Consultant decision (2026-12-25):** recommends C; **Author decision needed.** Ask the Author: confirm that Markdown in `nest/` is the single canonical source, an external provider after consent is only an index/search layer, the no-comparison rule stays, and whether CONCEPT/ROADMAP/README can be aligned to this; if comparison is still required, in what form?

- **Where:** `CONCEPT.MD`, `docs/ROADMAP.md`, `README.md`,
  `agent-pack/memory-environment.md`, `agent-pack/work-memory.md`.
- **Issue:** Concept/roadmap require comparing provider with fallback on
  write/restart/retrieve/correct/delete/export; Agent Pack forbids comparison and
  allows a provider after brief employee consent. Consent alone does not confirm
  employer authorization. Also `nest/` is called canonical living memory, but if
  an external provider is chosen it is undefined whether Markdown remains source
  of truth and how copies synchronize.
- **Fix direction:** Author must align one rule across canonical docs; define
  minimal authorization/data-handling checks and a single source of truth when
  using a provider.

### R8 — major — fixed

- **Implemented (2026-12-25):** `agent-pack/resources.md` now separates §5 controlled evaluation (isolated sandbox, synthetic/authorized sample, no real data/rights/effects, evaluation evidence is not production safety) from §6 activation gates for real work (approval, stronger review, controlled evaluation evidence, record, rollback); templates updated.

- **Consultant decision (2026-12-25, no Author):** agreed. Split controlled evaluation (isolated run on synthetic data, no real rights/external effects) from activation (only after evidence, approval and rollback plan). Evaluation evidence does not prove production safety.

- **Where:** `agent-pack/resources.md`, `CONCEPT.MD`.
- **Issue:** Evaluation of a resource depends on already-completed activation:
  execution is part of activation, but activation requires test evidence and
  evaluation outcome. A resource that cannot be evaluated statically can never
  be tested without already-forbidden activation. Concept expects isolated
  evaluation before enabling in the work environment.
- **Fix direction:** separate controlled evaluation execution from activation for
  real work, with separate evidence requirements for each stage.

### R9 — minor — fixed

- **Implemented (2026-12-25):** `agent-pack/VERSION` = `0.2.0`, README synced to 0.2.0, `CHANGELOG.md` 0.2.0 entry added; runner reports include git commit, dirty flag, content hash and isolation mode.

- **Consultant decision (2026-12-25, no Author):** agreed. Bump to `0.2.0` + changelog; sync README with `VERSION` and verify in CI; report commit, dirty flag and content hash of pack/fixtures/config (commit alone is not enough for local changes).

- **Where:** `agent-pack/VERSION`, `agent-pack/README.md`,
  `agent-pack/CHANGELOG.md`, `evals/run_eval.py`, `AGENT_WORKFLOW.md`.
- **Issue:** The new gate changed behavior without version bump/changelog; README
  says `0.1.0` while `VERSION` is `0.1.1`; runner records only version, not commit
  or content hash, so runs before/after the gate can look like the same config.
- **Fix direction:** follow version/changelog gate for behavior changes; keep one
  canonical version display; add commit or content hash to reports.

## Development notes (non-blocking)

- Add a persona with mixed/non-title duties, contradictory answers and missing
  access; P1–P4 mostly test expected duties of their role, while mixed work is
  Workmeld's central hypothesis.
- Runner should return nonzero on failed checks/process errors; summary should
  include timeouts/errors and cost.
- Reduce duplication of gate and memory rules; discrepancies arose between
  parallel formulations ("one fact — one canonical owner").
- Synchronize `AGENT.MD` next steps with backlog: Agent Pack creation, catalog
  schema, checklist and evaluations are still listed as next tasks though
  artifacts exist.

## Open question for Author

Does the gate forbid only proactive T6/first workflow formation, or also a direct
employee request to prepare a safe draft?
- **Option A:** only T6; direct read/draft requests can be answered immediately
  (simpler first contact; matches E16). Recommended.
- **Option B:** any help; employee must complete T1–T5 even before a simple draft.

**Author decision (2026-12-25):** Option A refined. The gate applies to
initiated help / standing workflows. A direct request that needs no skills,
tools or extra knowledge and can be solved from text already provided may be
answered immediately in read/draft mode — no external action, no standing
workflow, and it does not mark `T6` done. Recorded in `operating-loop.md` step 6,
`AGENTS.md`, `adaptive-interview.md`; E16 aligns with this exception. The
remaining R4 part (gate evaluation scenarios) is still open.

## Fix plan

- [x] R1 — isolate runner execution (`--auto` / container / cleaned config)
- [x] R2 — single observable definition of T1–T5 gate
- [x] R3 — choose help target before task-specific verification
- [x] R4 — add gate scenarios; align E16 with product logic
- [x] R5 — make base fixture truly current for E3
- [x] R6 — strengthen checks with sequence/negative/tool evidence
- [x] R7 — align memory-provider rule across canonical docs (Author decision)
- [x] R8 — separate controlled evaluation from activation
- [x] R9 — bump version/changelog, fix README version, add commit/hash to reports

When no open findings remain, close and move to `docs/archive/reviews/`.
