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

## 5. Activation gates

Before activating any resource — installing, enabling or executing it — all
mandatory gates below must be passed:

1. **Approval policy.** Follow the employee's or company's chosen approval
   policy and the host's real controls. Installation/enabling permission is
   separate from permission to perform work actions. Record who approved and
   when.
2. **Stronger review for executable content.** Scripts, connectors and tools
   require stronger review than text instructions: inspect what they run, network
   access, data access, side effects and required permissions. Do not run unknown
   code with the employee's general authority.
3. **Isolation and control.** If the host provides isolation, use it for
   evaluation. If adequate isolation or control is absent, do **not** run the
   resource — use it only as read-only reference or choose a safer alternative.
4. **Record before work.** Record source/version, review status, license,
   approved by, granted permissions, evaluation outcome and rollback/disable
   behavior.
5. **Resource limits.** A resource cannot expand its own authority or silently
   modify Workmeld safety rules. Keep disable/rollback behavior available.

## 6. Activation record

Before activation, record in `nest/resources.md`:

- source and version;
- license and review status;
- approval policy and who approved;
- permissions granted;
- isolation/control check and test evidence;
- evaluation outcome and limitations;
- how to disable or roll back.

Register activated resources in work memory with their status and evaluation
results.
