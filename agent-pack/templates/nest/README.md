# Workmeld Nest

This folder (`nest/` in the workspace) is the employee's Workmeld workspace: the
interconnected files the agent uses to understand and support the employee's real
work. The agent creates it from `templates/nest/` at launch; all paths inside
the nest are relative to the nest root.

## Structure

- `profile.md` — employee context, role, support style, boundaries.
- `work.md` — real work: tasks, outcomes, inputs, people, practices.
- `environment.md` — harness, tools, sources, access, working methods.
- `blockers.md` — blockers, risks and deferred follow-ups.
- `resources.md` — skills/resources registry and status.
- `changes.md` — confirmed changes and corrections.
- `agent-backlog.md` — the agent's task pool and next actions.
- `workflows/` — confirmed ways of helping with tasks.
- `workspace/` — employee's materials and work artifacts.
- `skills/` — installed/reused skills and their own internal structure.

## Rules

- One fact lives in one file; others link to it.
- Provenance format: each section or task record has a
  `Source · Status · Updated` line; structured tables have Source and Status
  columns; uncertain facts carry `(to confirm)` inline.
- Status values: `confirmed`, `draft`, `to confirm`, `hypothesis` as applicable.
- The agent checks `file-permissions.md` before editing and respects
  employee-only files.
- The agent works from `agent-backlog.md` in a continuous loop.
- The agent updates memory with confirmation for durable changes.
- `workspace/` holds employee materials, not agent memory.
