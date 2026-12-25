# Trust in the AI model, data flows and user responsibility — Concept & Notice

**Status:** working concept, 2026-12-25 (D25)
**Related:** [`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md),
[`docs/WORK_RULES.md`](./WORK_RULES.md),
[`docs/ADR-0006-WORK-RULES.md`](./ADR-0006-WORK-RULES.md)

---

## 1. Paradigm

ProjAgent does not treat the employee's chosen LLM as untrusted by default.
The employee connects a model they trust — for example, the author's company
already has its own model approved for use with any work documents — or the
employee bears responsibility for the choice of model/account they connected.
Untrusted external tools/plugins are a separate, sandboxed class (D23).

Security of data still requires transparency: the product must clearly show
where data goes, especially when a cloud/provider model is used, and get
explicit consent.

## 2. Required first-launch / model-change notice ("red letters")

At first launch and every time the model/provider/account changes, show a
prominent, plain-language notice (not buried in settings) and require explicit
confirmation:

- **Which model/provider** will receive data (name, cloud/local, account).
- **What data may leave the computer**: mail, calendar events, regulations/
  documents, meeting transcripts/recordings, memory/profile, project data.
- **What is not sent anywhere**: raw files unless needed for the request,
  credentials/tokens, audit log, etc.
- **Responsibility statement:** the employee trusts the chosen model/account
  and is responsible for that choice; the product provides transparency,
  approvals, risk classes and audit, but does not transfer responsibility
  (see D14 "tractor principle").
- **Company-approved model flag** (if configured): e.g. "This is the company's
  approved model; internal documents may be processed with it" — set by
  company policy/admin (future).
- **Consent action:** "I understand and consent / I trust this model" — stored
  with timestamp/version of the notice in the profile/audit.

## 3. Behaviour rules

- No hidden routing to other models/services; only the configured model/account.
- Changing model/provider/account triggers the notice again.
- Local-only mode is clearly labelled ("data stays on this computer").
- External untrusted tools/plugins still run in isolation (D23) and are
  governed separately.
- Trust in the model does not cancel: source citations, exact regulation
  clauses, `(to confirm)`, risk-classified approvals, audit trail, no invented
  legal/compliance conclusions, responsibility on the employee.

## 4. Open items

- Exact wording/screens of the red notice; visual treatment; localization.
- How company admin manages approved model allow-list/policy (future team
  layer).
- Per-data-category consent if the user wants finer control (e.g. allow mail
  but not regulations to a specific provider) — optional later.
- Where consent/notice versions are stored and exported with the workspace.
