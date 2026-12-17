# project-vector

**Version:** 0.1.0
**Permissions:** `read_memory`, `render_artifact`
**Triggers:** `manual`, `after_meeting`, `event`

## Purpose

Rebuild the living Project Vector from project memory and store a new immutable
snapshot.

## Inputs

- optional `trigger_event_ids: string[]` — events that triggered this rebuild
  (recorded in the snapshot).

## What it does

1. Loads active (non-superseded) project-scope events, commitments, decisions and
   risk items for the project.
2. Deterministically builds the structured vector:
   - goal and success criteria (from the project description or a goal note),
   - milestones,
   - focus buckets `now` / `next` / `later` / `not_now` (latest explicit
     `focus_change` per item; falls back to commitments needing attention),
   - decisions, commitments, people, risks, open questions,
   - changes since the last meeting (recent events),
   - `needs_confirmation` (proposed items and commitments missing owner/due date).
3. Renders Markdown with `[ev:<id>]` references.
4. Writes a new `vector_snapshots` row (version = previous max + 1) and mirrors
   the view to `projects/<project_id>/views/project-vector.md` and
   `views/snapshots/v<version>.md`.
5. Records an audit entry `vector.rebuilt`.

## Guarantees

- Deterministic: no LLM call; the same events produce the same structured view.
- Snapshots are append-only; rollback creates a new snapshot.
- No event is deleted; superseded/proposed states are reflected in the output.

## Evals

Snapshot and projection expectations are covered in
`apps/server/src/services/pipeline.test.ts`.
