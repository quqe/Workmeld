# Workmeld Agent Pack — Changelog

> Format: `0.x.y` during alpha; `1.0.0` after a successful pilot.
> Each meaningful behavior change bumps the version and gets a dated entry.
> Wording-only fixes may bump the patch version; new behavior/loop/goals bump
> the minor version. Keep entries short.

## 0.2.0 — 2026-12-25

- Canonical discovery gate T1–T5 in `operating-loop.md`; T6 first help blocked
  until gate passes; stop asking is a pause, not gate completion.
- Integration maturity exception: simple direct text-only read/draft requests
  may be answered immediately without T6.
- T5 confirms the concrete first help target with the employee and verifies only
  the tools/sources/access needed for it; re-verify if target changes.
- Resources: separated controlled evaluation in isolation (§5) from activation
  for real work (§6); evaluation evidence is not proof of production safety.
- Evaluations/runner: stronger gate, tool-event and negative checks; P5/P6 gate
  scenarios; base fixture gate-complete; Docker-safe default and report
  commit/dirty/content hash.
- Memory rule aligned across CONCEPT/README/ROADMAP/Agent Pack: canonical work
  memory is Markdown in `nest/`; an existing authorized provider is only an
  index/search layer after brief consent; no comparison experiments.

## 0.1.1 — 2026-12-25

- Expanded `evaluations.md` with dry-run scenarios E6–E16 (remaining staging
  cases: title mismatch, mixed duties, new recurring duty, stale memory,
  `(to confirm)` gaps, irrelevant/popular resource, unsafe resource, license
  restriction, untrusted external instructions, missing host function, external
  action without hard control).

## 0.1.0 — 2026-12-25

- First versioned alpha of the Agent Pack.
- Includes identity, capabilities, interview, nest templates, continuous goals,
  operating loop, settings with dated waiting, memory environment, resources and
  activation gates, catalog schema, workflows, adaptation and dry-run evaluations.
