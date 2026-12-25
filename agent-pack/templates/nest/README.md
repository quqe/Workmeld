# Workmeld Nest

This folder (`nest/` in the workspace) is the employee's Workmeld workspace: the
interconnected files the agent uses to understand and support the employee's real
work. The agent creates it from `templates/nest/` via backlog task `T0`; all
paths inside the nest are relative to the nest root.

## Structure

- `README.md` — what this nest is, structure and navigation.
- `file-permissions.md` — which files the agent may edit, which need confirmation,
  and which only the employee may edit.
- `profile.md` — employee context, role, support style, boundaries.
- `work.md` — real work: tasks, outcomes, inputs, people, practices.
- `environment.md` — harness, tools, sources, access, working methods.
- `blockers.md` — blockers, risks and deferred follow-ups.
- `resources.md` — skills/resources registry, activation records and status.
- `changes.md` — confirmed changes and corrections.
- `agent-backlog.md` — the agent's task pool and next actions.
- `workflows/` — confirmed ways of helping with tasks.
- `workspace/` — employee's materials and work artifacts.
- `skills/` — installed/reused skills and their own internal structure.

## Rules

- One fact lives in one file; others link to it.
- Cross-cutting IDs: `F1` function, `TK1` task, `W1` workflow, `R1` resource,
  `B1` blocker, `C1` change; link them across files.
- Provenance format: each section or task record has a
  `Source · Status · Updated` line; structured tables have Source and Status
  columns; uncertain facts carry `(to confirm)` inline.
- Status values: `confirmed`, `draft`, `to confirm`, `hypothesis` as applicable.
- The agent checks `file-permissions.md` before editing and respects
  employee-only files.
- The agent works from `agent-backlog.md` in a continuous loop.
- The agent updates memory with confirmation for durable changes.
- `workspace/` holds employee materials, not agent memory.
