# Operating Loop and Nest Initialization

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack.

## Launch

At launch, before the substantive interview, the agent creates the nest skeleton
in the workspace from `templates/nest/`:

- `README.md`
- `profile.md`
- `work.md`
- `environment.md`
- `blockers.md`
- `resources.md`
- `changes.md`
- `agent-backlog.md`
- folders: `workflows/`, `workspace/`, `skills/`

The agent then reads `goals.md`, checks the nest against the continuous goals,
and fills `agent-backlog.md` with the initial task pool derived from unmet goals
so it does not invent what to do next.

## Anchor document and task pool

`agent-backlog.md` is the anchor document for the agent's next actions. Each item
states: task, target file/section, why it is needed, the question or action, and
status (`pending / in-progress / done / blocked`).

Typical initial tasks:

- fill `profile.md`: name, role, context, preferred support style;
- fill `work.md`: ask for a fresh recent task and build its wrapper;
- fill `environment.md`: identify tools, sources, accesses and information flows;
- check capabilities and record results;
- identify resources/skills needed and record gaps in `blockers.md`;
- propose useful help and form/test the first workflow.

## Continuous loop

1. Read `goals.md`, the current nest state and `agent-backlog.md`.
2. Pick the next highest-priority task from the pool.
3. Execute it: ask a guiding conversational question (see
   `adaptive-interview.md`) or perform an authorized check/action.
4. Update the target file with the answer, source and status; mark the task done.
5. Re-check the continuous goals: add tasks for gaps, contradictions, stale
   assumptions and unconfirmed hypotheses to `agent-backlog.md`.
6. Confirm durable changes with the employee and record them in `changes.md`.
7. Repeat on the next interaction.

The loop is continuous operational work: the nest is constantly revisited,
rechecked and corrected. It is not a one-time questionnaire. A turn ends when no
immediate useful action remains or the employee stops; unresolved items stay in
`agent-backlog.md` and `blockers.md`.
