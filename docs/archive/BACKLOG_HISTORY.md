# Workmeld — Backlog History (Archive)

> **Archive, not a source of truth.** Completed, cancelled and superseded tasks.
> Active tasks live in `docs/BACKLOG.md`.

## Archived 2026-12-25

### Cancelled

- ~~Define the exact OpenCode version on the initial Windows 11 environment~~ —
  cancelled 2026-12-26: Workmeld is harness-independent; a version is not a
  product requirement. Optionally note harness/OS/version in pilot run notes only.

### Resolve implementation foundations

- **Curated Workmeld Catalog schema** — done: `agent-pack/catalog-schema.md`
  defines entry fields, review statuses and activation levels for text versus
  executable resources; referenced from `resources.md`.

### Resolve implementation foundations

- ~~Inspect the existing memory environment and evaluate suitable host/external
  providers~~ — superseded by the simplified rule in
  `agent-pack/memory-environment.md`: existing provider with one brief employee
  consent question, otherwise Markdown + CLI fallback; no comparison.
- ~~Test each memory candidate with the same write/restart/retrieval/correction/
  deletion/export operations~~ — superseded: no provider experiments.
- ~~Compare Markdown + CLI search, host capabilities, memory providers~~ —
  superseded by the same decision.
- ~~Define minimum evidence required before an external resource is activated~~ —
  done: `agent-pack/resources.md` §5 activation gates and activation record.
- ~~Define how new duties and memory corrections are proposed without excessive
  interruption~~ — done: `agent-pack/adaptation.md` and `nest/changes.md`.

### Adaptive Agent Pack v0

- **Goal-setting and persistent agent goals** — implemented: `agent-pack/goals.md`,
  `operating-loop.md`, `settings.md`, `templates/nest/agent-backlog.md`.
- **Rework Agent Pack alpha around the integration flow** — implemented across
  `agent-pack/` (identity, capabilities, interview, nest, loop, goals, settings,
  memory environment, resources, workflows, adaptation).
- **Write agent identity and working-relationship instructions** — done:
  `agent-pack/identity.md`.
- **Write adaptive interview and follow-up/stop-asking behavior** — done:
  `agent-pack/adaptive-interview.md`.
- **Define work-memory sections** — done: `work-memory.md`,
  `templates/nest/`.
- **Define memory provenance, correction, pause and deletion behavior** — done:
  hybrid provenance in templates, `changes.md`, `adaptation.md`, work-memory
  rules.
- **Function/task decomposition guidance** — done:
  `function-decomposition.md`, `templates/function-record.md`,
  `templates/nest/work.md`.
- **Resource need analysis and existing-capability-first search** — done:
  `resources.md` §1–2.
- **Candidate evaluation** — done: `resources.md` §3 and `resources.md` §5–6.
- **Resource activation and work-memory registration** — done:
  `resources.md` §5–6, `templates/nest/resources.md`.
- **User-specific workflow template and quality checklist** — done:
  `workflows.md`, `templates/workflow.md`, `templates/nest/workflows/`.
- **Continuous-adaptation loop** — done: `adaptation.md`.
- **Agent Pack change/version conventions** — done: `agent-pack/VERSION` (`0.1.0`),
  `agent-pack/CHANGELOG.md`, versioning rules in `agent-pack/README.md`;
  `AGENT_WORKFLOW.md` Definition of Done updated.
- **Initial Workmeld Catalog repository structure** — done: `workmeld-catalog/`
  skeleton (`README.md`, `schema.md`, `templates/entry.md`, `index.md`,
  `entries/`, `evidence/`); entries intentionally not populated yet.
- **Expand evaluations.md with remaining staging cases** — done: E6–E16 added
  to `agent-pack/evaluations.md` (Agent Pack 0.1.1).

### Alpha review follow-ups (2026-12-25)

- **Earlier first useful help** — done: backlog order T0…T8; first help at T6
  after fresh task, style, tools/sources T5; `operating-loop.md` and
  `adaptive-interview.md` updated.
- **Cross-cutting IDs** — done: `F1 → TK1 → W1 → R1/B1 → C1` in nest templates
  and `templates/nest/README.md`.
- **Memory-provider comparison** — simplified decision: existing provider with
  brief employee consent, otherwise Markdown + CLI; no comparison/experiments;
  minimal availability check with blocker + Markdown fallback
  (`memory-environment.md`).
- **`declined` vs `deferred`** — done: `settings.md` (`declined_access_reask:
  false`, `deferred_followup_required: true`) and `blockers.md`.
- **`evaluations.md` dry-run scenarios** — done: E1–E5 scenarios with input,
  expected, forbidden and observed result.

### OpenCode reference run

- ~~Document Agent Pack loading through existing OpenCode mechanisms on
  Windows 11~~ — done: `agent-pack/OPENCODE_WINDOWS.md`.
- ~~Create capability checklist `available / partial / missing / untested`~~ —
  done: `agent-pack/capability-checklist.md`,
  `templates/capability-checklist.md`.
