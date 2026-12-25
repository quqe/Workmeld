# ProjAgent — Short Roadmap (one page)

**Updated:** 2026-12-25 · **Status:** concept phase, no new code yet
**Concept:** [`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md) · **ADRs:** 0002–0005

## Principle

Small steps, each with a clear goal and exit gate. Depth in one personal
assistant loop first; breadth and network later. No step starts before the
previous one proves value.

## Stage 0 — Concept core (now)

- **Goal:** turn the author's vision into a testable agent core.
- **Build (documents only):** work-profile & work-goals model; continuous
  work-context assessment loop spec (signals, adaptation, boundaries);
  Harness Context Manifest v0 incl. environment assessment/capability gaps;
  agent rulebook/skills + capability catalog v0; onboarding interview script;
  employee work rules ("how I work with you") + rule-cited action gate (D19,
  ADR-0006), composable rule blocks + draft PM starter pack (D22); company
  regulations ingestion/citation/company-rule blocks (D24); trusted-model
  notice/consent flow + red-letter data-flow wording (D25); sandboxed
  external-tool class, transcription only for now (D23); tool-binding/
  control-channel model (API/MCP/browser/GUI computer use, incident-driven
  re-learning); evaluate existing harnesses (OpenCode first) and gaps before
  any own-harness work; Slice A scope and go/no-go criteria; one-page roadmap.
- **Exit gate:** author confirms the concept and Slice A scope.

## Stage 1 — Personal assistant alpha (Slice A)

- **Goal:** the author uses a ready-made personal work assistant on real
  project work, local-first, single user.
- **Build:** prototype on existing harness (OpenCode candidate) + agent rules/
  skills; employee work rules page + "why did you do that?" + rule-cited action
  gate; adaptive onboarding (role, tasks, goals, tools) + continuous
  work-context assessment and profile/goal updates; environment assessment and
  control-channel choice (API/MCP/browser/GUI computer use where needed,
  approvals); Microsoft Outlook
  desktop read (calendar/mail) + meeting brief + draft invite/message →
  approval → publish; Planograph learned connector (read projects/tasks/
  milestones); SQLite memory graph + transcript/document ingestion → decisions/
  commitments/risks; reminders; minimal UI (onboarding, assistant, approvals,
  calendars/meetings views as needed).
- **Non-goals:** network of harnesses/A2A, team/company server, manager
  approval workflows, full Outlook/MS Project clone, mass email/messenger
  intake.
- **Exit gate:** used on real projects without manual tinkering; short
  time-to-first-value; Outlook/Planograph read reliable; useful meeting prep/
  reminders/plan awareness.

## Stage 2 — Daily work loop

- **Goal:** the assistant becomes part of the author's weekly work routine.
- **Build:** Planograph updates via approval; calendar safety publish/invites;
  transcripts → decisions/commitments follow-up; work-goal tracking and
  continuous role/goal discovery; read-mostly Gantt↔Kanban/resources views;
  more work functions and skills; open-source alpha readiness (docs, demo,
  evals).
- **Exit gate:** measurable time saved / forgotten items prevented; the author
  trusts and uses approvals; first external feedback from PMs/colleagues.

## Stage 3 — Expansion

- **Goal:** broaden tools, roles and collaboration without changing the core.
- **Build:** more tools via learned connectors/MCP; project wizards
  (initiation, join-in-progress); portability/export; first team/connected
  harness requests (human decides; A2A direction); optional team/on-prem
  server later; more employee roles.
- **Exit gate:** repeatable onboarding for non-author employees; demand for
  team/company features.

## Parked until proven later

Company-wide platform/SSO/RBAC/admin console, autonomous agents acting for
people, manager escalation workflows, full mail/messenger clients, full
planner/calendar clones, multi-tenant cloud.
