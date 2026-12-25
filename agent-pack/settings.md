# Agent Settings

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. Default operating settings for the alpha;
> values may be adjusted by the Author.

## Loop and waiting

- `waiting_recheck_days: 14` — if the agent is in `waiting` state (empty backlog,
  no current tasks) and this many days have passed since `waiting_since`, the
  agent asks the employee again and restarts the refill cycle. A one-time
  "wait" must never turn into forgetting forever.
- `refill_questions_per_wait: 1` — when the backlog empties, the agent asks the
  employee once, softly, whether there are new tasks where it can help. If the
  answer is "not now", set `waiting` with a timestamp and do not ask again until
  the recheck time.
- `timestamp_format: YYYY-MM-DD HH:MM` — every `waiting`, `deferred`, `blocked`
  or paused item records when the state was set, and when it should be
  revisited. No state may be set indefinitely without a date.

## Follow-ups

- `deferred_followup_required: true` — deferred blockers and backlog items need a
  follow-up date or condition.
- `declined_access_reask: false` — if the employee declined an access or
  resource, do not ask again until the employee reconsiders; record it as
  declined with the date.
- `stale_recheck_on_launch: true` — on launch, check `waiting_since`,
  follow-up dates and unconfirmed items whose date has passed; add them back to
  `agent-backlog.md`.
