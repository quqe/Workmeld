# meeting-minutes

**Version:** 0.1.0
**Permissions:** `read_memory`, `write_events`, `render_artifact`
**Triggers:** `manual`, `chat`, `after_meeting`

## Purpose

Turn a meeting transcript into draft minutes and grounded project memory.

## Inputs

- `meeting_id` — ingest an existing meeting transcript, **or**
- `transcript_text` (+ optional `title`, `occurred_at`, `language`) — parse and
  store a new transcript first.
- optional `template_id` (reserved for user templates).

## What it does

1. Loads the transcript segments (each segment has an id, speaker, timestamps,
   text).
2. Asks the configured extraction model for structured output: summary, topics,
   decisions, commitments, risks, questions, updates, focus changes and
   participants. Every extracted item must carry a verbatim quote and segment id.
3. Validates each item against the transcript: items whose quote cannot be tied
   to a segment are dropped and reported in `outputs.dropped_items`.
4. Writes `proposed` memory events with source references (meeting, segment,
   timestamps, quote) and projections (commitments, decisions, risks, questions).
5. Renders a Markdown minutes artifact (`draft`, default template) with
   `[ev:<id>]` citations and `(to confirm)` markers for unconfirmed data.
6. Marks the meeting `needs_review` and rebuilds the Project Vector snapshot.

## Guarantees

- No invented facts: missing owners/dates are stored as `null` and rendered as
  `(to confirm)`.
- Every extracted item is traceable to a transcript segment or is dropped.
- Output is a draft artifact; the user reviews and confirms/corrects items.
- Uses the `extraction` model role (falls back to `chat` role if unset).
- The `mock` provider returns deterministic test extraction (used in tests and
  offline demos).

## Evals

Fixtures and expected counts live in `evals/fixtures/`; tests in
`apps/server/src/services/pipeline.test.ts`.
