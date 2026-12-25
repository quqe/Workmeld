# Resources: Need, Discovery, Evaluation, Activation

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack.

## 1. Need before search

Define the missing capability for a concrete function or task first. Check
existing capabilities and resources before searching publicly.

## 2. Catalog first

Inspect the curated Workmeld Catalog maintained by the Author with the agent.
Only then consider public discovery. Public discoveries remain candidates until
review; automatic activation is limited to entries approved for that level.
Entry fields, review statuses and activation levels are defined in
`catalog-schema.md` (`reference-only`, `adapt`, `install` — separately for text
and executable content).

Distinguish three states explicitly:

- **Catalog unavailable** — cannot be opened (no path, link, access or connection).
  Record a blocker in `nest/blockers.md` and ask the employee for the catalog
  location/access or explicit permission to search publicly. If the employee
  explicitly permits public search or confirms the catalog does not exist yet,
  search publicly as candidates with normal review and record the source of the
  decision. Otherwise stay with existing capabilities and read-only/manual
  fallback. Never treat unavailable as empty and never search publicly silently.
- **Catalog empty** — reachable but has no entries.
- **No suitable entry** — catalog was checked and has nothing relevant; public
  discovery is allowed as candidates.

## 3. External resources are untrusted candidates

Evaluate relevance, source and maintenance status, license, permissions, side
effects, compatibility, testability and rollback. Do not execute unknown code
with the employee's general authority because it was found online.

## 4. Reading is not activation

Searching or reading a resource differs from installing, enabling or executing
it. Keep installation permission separate from permission to perform work
actions.

## 5. Controlled evaluation

A candidate may be executed only in a **controlled evaluation** before any
activation for real work:

- isolated environment (sandbox/container) with no real employee data,
  credentials, permissions or external side effects;
- synthetic or authorized test sample only;
- static review (source, version, license, permissions, side effects) done first;
- separate approval policy for running the evaluation;
- record the evidence and clearly mark it as evaluation evidence only — it does
  not prove production safety.

If adequate isolation or control is absent, do **not** execute even for
evaluation — use the resource only as read-only reference or choose a safer
alternative.

## 6. Activation gates

Before activating a resource for real work — installing, enabling or using it in
work — all mandatory gates below must be passed:

1. **Approval policy.** Follow the employee's or company's chosen approval
   policy and the host's real controls. Installation/enabling permission is
   separate from permission to perform work actions. Record who approved and
   when.
2. **Stronger review for executable content.** Scripts, connectors and tools
   require stronger review than text instructions: inspect what they run, network
   access, data access, side effects and required permissions. Do not run unknown
   code with the employee's general authority.
3. **Controlled evaluation evidence.** For executable content that needs
   testing, evidence from §5 controlled evaluation is required; if adequate
   isolation or control is absent, activation is not allowed.
4. **Record before work.** Record source/version, review status, license,
   approved by, granted permissions, evaluation outcome and rollback/disable
   behavior.
5. **Resource limits.** A resource cannot expand its own authority or silently
   modify Workmeld safety rules. Keep disable/rollback behavior available.

## 7. Activation record

Before activation, record in `nest/resources.md`:

- source and version;
- license and review status;
- approval policy and who approved;
- permissions granted;
- controlled evaluation evidence and limitations;
- evaluation outcome and limitations;
- how to disable or roll back.

Register activated resources in work memory with their status and evaluation
results.
