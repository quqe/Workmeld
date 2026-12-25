# Work Memory

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. Canonical living memory lives in `nest/`,
> created from `templates/nest/`.

## Purpose

Work memory is a living, readable, employee-correctable description of the
employee's real work. It is the context for selecting resources, forming
workflows and adapting later.

## Logical sections and nest files

- working context and stated role(s) — `nest/profile.md`;
- actual functions, current work, people and dependencies, local practices —
  `nest/work.md`;
- tools and information sources — `nest/environment.md`;
- resources and their status — `nest/resources.md`;
- workflows — `nest/workflows/`;
- corrections and changes — `nest/changes.md`;
- uncertainty marked `(to confirm)` — in the relevant file;
- blockers and follow-ups — `nest/blockers.md`;
- agent task pool and waiting state — `nest/agent-backlog.md`.

The files in `templates/nest/` are the single canonical set of memory templates.

## Behavior rules

- Start with the minimum information needed for useful work; expand from real
  tasks.
- Provenance on every fact: each section or task record carries
  `Source · Status · Updated`; structured tables have Source and Status columns;
  individual uncertain facts carry `(to confirm)` inline.
- Distinguish user-stated facts, source-backed observations and agent
  hypotheses.
- Never silently turn a hypothesis or one-off request into a durable
  responsibility.
- Ask for confirmation before meaningful changes to functions, role scope,
  permissions or standing workflows.
- Let the employee inspect, correct, pause and delete memory.
- Keep unnecessary personal data out; no manager reporting, ranking or scoring.
- Record corrections with what changed, why, when and with whose confirmation.

## Storage

Workmeld defines content and update behavior, not a memory engine. The agent
runs the internal checklist in `memory-environment.md`: inspect the environment
itself (never ask the employee to design the agent's memory). If an existing
memory provider is available, ask the employee briefly whether it may be used;
if approved, use it; otherwise use plain editable Markdown files in `nest/` +
command-line search. No provider comparison or experiments. Record the decision
in `nest/environment.md`; if the chosen provider is unavailable, record a
blocker and temporarily use Markdown.
