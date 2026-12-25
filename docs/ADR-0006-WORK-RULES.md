# ADR-0006 — Transparent work rules and rule-cited action gate

**Status:** accepted (concept/architecture direction), 2026-12-25
**Related:** [`docs/WORK_RULES.md`](./WORK_RULES.md),
[`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md),
[`docs/ADR-0005-AGENT-HARNESS.md`](./ADR-0005-AGENT-HARNESS.md)

---

## 1. Context

- The author confirmed that transparent work rules are a core product
  feature: the employee works with the assistant, and if an action does not
  match expectations, they open the plain-language rules ("настройка правил
  сотрудника"), read them to understand why the agent acted that way, and edit
  them.
- The employee can also ask the agent "why did you do that?" and the agent must
  answer based on the rules.
- The author's key requirement: before executing a decision, the agent must
  reference/check the applicable rules — a **safety fuse**: every time the
  agent verifies whether the proposed action matches the current configured
  rules.
- Rules are the employee-facing settings of the product (plain language, not
  technical/OAuth/MCP config).

## 2. Decision

1. **Work Rules are a first-class product object** (see `docs/WORK_RULES.md`):
   visible, readable, editable plain-language settings grouped by category
   (role/profile, communication, proactivity, tool preferences, approvals/risk,
   memory/privacy, output formats, escalation).
2. **Separate hard safety/consent rules from employee preferences.** Hard rules
   (approval gate for risky/dangerous actions, no surveillance/performance
   reporting, no hidden access, responsibility on the employee, no secrets in
   logs) are visible but cannot be silently disabled. Soft preferences are
   freely editable by the employee.
3. **Rule-cited decision/action gate:** before executing an action/decision the
   agent finds applicable rule(s), checks compliance and risk class, references
   the rule in plain language in the proposal/confirmation, asks when rules
   conflict/are ambiguous, and records rule(s) + confirmation + result in the
   audit log. If no rule applies, the agent says so/asks instead of guessing.
4. **"Why did you do that?"** returns the rule(s) applied (plain text + link to
   edit), context/data/sources, and what would change if the rule is edited.
5. **Rule lifecycle:** created by onboarding/defaults/role hints; edited by the
   employee; proposed by the agent (requires user confirmation); versioned and
   audited; changes apply to future actions; exports/imports preserve rules.
6. **Plain-language UX:** the rules page looks like a short "как я работаю"
   list with examples/toggles, one-click rule access from explanations, no raw
   JSON/jargon; rules stay small and meaningful.
7. **Composable rule blocks (D22):** no single universal rule set. Rules are
   assembled from blocks — core safety/honesty/dialogue/memory/privacy blocks,
   role packs (PM, accountant, HR...), tool blocks, personal blocks, later
   project/context blocks; roles can be combined. Precedence (draft): hard
   safety/legal > company regulations/admin policy > role/tool > personal;
   conflicts are surfaced. The employee does not invent rules from scratch:
   they describe how they work and what help they expect; the assistant drafts
   the rules; the employee reviews/corrects. Draft PM starter blocks are in
   `docs/WORK_RULES.md` §8–§9.
8. **Company regulations as a non-editable knowledge/policy source (D24):**
   official regulations/instructions/policies from the company are ingested
   (employee-provided files / corporate directories / future MCP source),
   converted into structured company rule blocks with exact clause citations,
   source version/effective date/owner, and used to answer/check/remind/onboard.
   Employees cannot silently override them; they can flag outdated clauses;
   conflicts/ambiguity are shown; the agent does not invent legal conclusions
   and keeps internal documents local/access-controlled.

## 3. Consequences

- Positive: transparency, user control, predictability, explainability,
  debuggability, trust; the employee can fix behavior by editing rules instead
  of arguing with the agent; supports risk classes/responsibility paradigm;
  creates a concrete product surface and differentiator.
- Negative/risks: rule explosion/complexity; hard vs soft boundary must be
  designed carefully; rule citations can become noisy if not concise; rules
  must stay consistent with memory/facts (policy vs facts separation); future
  admin/company policies add precedence questions; tests/evals must verify the
  agent actually checks and cites rules.
- Follow-up concept artifacts: rules schema v0; default rule pack for
  onboarding/PM role; hard-rule list v0; action risk register v0; UX copy for
  "как я работаю" and "почему ты так сделал"; eval scenarios for rule
  compliance/conflicts.

## 4. Open questions

- Exact split between hard safety rules and editable preferences.
- How company/admin policies (future) override or constrain employee rules.
- How to keep dialog citations short while keeping a full audit trace.
- How rules are proposed/updated continuously without annoying the employee.
