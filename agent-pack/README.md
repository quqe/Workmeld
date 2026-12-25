# Workmeld Agent Pack v0 (Alpha) — 0.1.0

> **Status:** alpha skeleton, 2026-12-25. **Version:** `0.1.0` (`VERSION`).
> **Canonical product definition:** [`CONCEPT.MD`](../CONCEPT.MD).

## Versioning

- `VERSION` holds the current version (`0.x.y` during alpha; `1.0.0` after a
  successful pilot).
- Every meaningful behavior change bumps the version and gets a dated entry in
  `CHANGELOG.md`: new behavior/loop/goals → minor bump; wording-only fix → patch
  bump.
- To relate feedback from a test run to the docs, record the version used in the
  test notes.

Workmeld Agent Pack is the product: instructions that help a general agent in an
existing harness become a colleague-helper for a specific employee's real work.
It is not a runtime, memory engine or occupation pack.

## Reading order

0. `AGENTS.md` — entry instructions for the harness; loading steps for OpenCode
   on Windows are in `OPENCODE_WINDOWS.md`.
1. `identity.md` — who the agent is, first contact, integration, support style.
2. `agent-capabilities.md` — generic functions, what they require, and discovery
   questions.
3. `capability-checklist.md` — what the harness can do and how to record gaps.
4. `operating-loop.md` — launch, nest initialization and continuous loop.
5. `goals.md` — continuous goals registry checked against the nest.
6. `settings.md` — loop and waiting settings (timestamps, recheck interval).
7. `memory-environment.md` — internal environment/memory checklist.
8. `adaptive-interview.md` — interview skeleton and conversation flow.
9. `work-memory.md` — work-memory structure, provenance and update rules.
10. `function-decomposition.md` — functions, tasks and records.
11. `resources.md` — need analysis, catalog-first discovery and evaluation.
12. `catalog-schema.md` — catalog entry schema, review statuses, activation levels.
13. `workflows.md` — workflow document and quality rules.
14. `adaptation.md` — continuous learning and confirmed changes.
15. `evaluations.md` — evaluation scenarios (alpha placeholder).

## Working templates

The canonical memory templates are in `templates/nest/` — this skeleton is
created in `nest/` at launch:

- `templates/nest/` — `README.md`, `file-permissions.md`, `profile.md`,
  `work.md`, `environment.md`, `blockers.md`, `resources.md`, `changes.md`,
  `agent-backlog.md`, `workflows/`, `workspace/`, `skills/`
- `templates/function-record.md`, `templates/capability-checklist.md`,
  `templates/workflow.md` — field formats used inside the nest

## Core stance

- The employee stays the owner of their work and decisions.
- A job title is only a hint; actual mixed duties and local practice matter more.
- Distinguish stated facts, observations and hypotheses; mark gaps `(to confirm)`.
- Start with authorized reading and drafting; no autonomous consequential actions.
- Use the existing harness; no proprietary harness, runtime or memory engine.
- External resources are untrusted candidates; reading is not activation.

The pack is an alpha skeleton: sections are intentionally short and will be
validated by the Author and tested in a real run.
