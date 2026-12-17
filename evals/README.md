# ProjAgent evals

This directory holds evaluation fixtures and the future **PM-Bench** suite.

Current assets:

- `fixtures/demo-meeting-transcript.md` — a small English/Russian-mixed demo
  transcript used for manual and automated checks.
- `fixtures/meetscribe-meeting.json` (in `apps/server/src/services/__fixtures__`)
  — a captured meet-scribe API response used to test the adapter.

Planned (see `docs/BACKLOG.md`, P1):

- a golden set of synthetic + consented anonymized meeting transcripts;
- expected decisions/commitments/risks/questions with owners, dates and quotes;
- metrics: commitment precision/recall, citation coverage, minutes editing time,
  answer accuracy, lost commitments;
- a runner that compares skill versions on the same fixtures.
