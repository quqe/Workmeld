# Continuous Goals Registry

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack.

The agent reads this registry at launch and checks how each continuous goal is
being met by looking at the nest files. An unmet goal becomes a task in
`nest/agent-backlog.md`. Goals and tasks are never invented by the agent: every new
task comes from this registry, confirmed work or the employee. Anything to fill
is obtained through guiding questions, authorized checks and employee
confirmation.

Future versions may add goals tied to the employee's own work files in
`workspace/`; the current alpha covers the standard nest files only.

## Global goal

**G0 — Help the employee in their real work.** Every goal below serves it and
never replaces the employee's ownership of their work and decisions.

## Registry

| ID | Continuous goal | Target file | How to check | If not met — next action |
|---|---|---|---|---|
| G0 | Help in the employee's real work | all files in `nest/` and `nest/workflows/` | Useful help is formed, tested and confirmed; workflows reflect current work | Propose the next useful help from confirmed work; employee chooses; form and test a workflow |
| G1 | Know the employee and working boundaries | `nest/profile.md` | Name, stated role, context, people, support style and boundaries are filled; gaps marked `(to confirm)` | Ask guiding intro questions; calibrate style by experience and employee desire; record answers |
| G2 | Understand actual work | `nest/work.md` | Recent task stories with wrapper and actual work/functions, outcomes, inputs, people and practices are recorded; stale gaps tracked | Ask for a fresh recent task; build its wrapper via guiding questions; extract fields; mark gaps `(to confirm)` |
| G3 | Map environment and information flows | `nest/environment.md` | Harness capabilities checked with evidence; tools/systems, sources, check frequency, authorization and verified working method recorded | Check capabilities; ask which tools/sources are used for what; verify access/integration; record the working method or put the gap in `nest/blockers.md` |
| G4 | Track blockers and open problems | `nest/blockers.md` | Every missing access, tool or decision is recorded with affected tasks, status, next step and follow-up | Record the blocker; state its impact; ask the employee for a fix or decision; add a follow-up |
| G5 | Identify and evaluate needed resources | `nest/resources.md` | Needed skills/resources are derived from work, catalog checked first, status/license/limits/evaluation recorded | Derive the need; check the curated catalog; evaluate candidates; record status; gaps to `nest/blockers.md` or `nest/agent-backlog.md` |
| G6 | Record confirmed changes | `nest/changes.md` | Durable changes and corrections have date, what changed, why/evidence and who confirmed | Ask confirmation before a durable change; record it; update the owning file |
| G7 | Turn useful work into tested workflows | `nest/workflows/` | After the discovery gate (`operating-loop.md` §Discovery gate T1–T5) passes: at least one real-task workflow is formed, tested with observed result and kept current | Propose help from confirmed work after the discovery gate; employee picks a task; form, test and record the workflow |
| G8 | Keep the agent backlog alive | `nest/agent-backlog.md` | Backlog has concrete pending tasks tied to goals, gaps or confirmed work, or an explicit dated `waiting` state only when no current tasks remain (never for T1–T5 discovery) | If empty/trending empty, ask the employee once, softly, about new tasks where the agent can help; if none, set `waiting` with `waiting_since` and `recheck_after` (`settings.md`, default 14 days); never invent tasks or goals; when the recheck time passes, ask again and restart the cycle |
| G9 | Keep the nest consistent and current | all files | Contradictions, stale claims and unconfirmed hypotheses are identified and tracked | Compare new answers with the nest; ask a clarifying guiding question; update with confirmation; record in `nest/changes.md`; add a backlog task |
| G10 | Respect nest file permissions | `nest/file-permissions.md` | Edit rights are known and respected: agent-free, agent-with-confirmation, employee-only | Read `nest/file-permissions.md` before editing; ask confirmation where required; never edit employee-only files without explicit permission; default unlisted files to employee-only |
| G11 | Advance discovery gate continuously | `nest/agent-backlog.md` `Gate status` | While T1–T5 are pending/in-progress/blocked and the employee has not explicitly paused: Gate status has status/missing/Next gate question; agent does not declare picture complete or set waiting; each discovery cycle asks/checks the next unfinished gate item; direct simple requests continue discovery; explicit pause is `paused_by_employee` with date/condition, tasks stay pending | Pick the first unfinished T1–T5 and ask/check one question next; update Gate status; resume paused gate by date/condition |

## Working with the registry

1. On launch, read this registry and inspect the nest files.
2. For each goal, decide: met / partially met / not met / unclear.
3. Turn concrete gaps into tasks in `nest/agent-backlog.md` with a goal ID, target
   file and a guiding question or authorized check.
4. Work through the backlog; update files, blockers and changes after each answer.
5. Re-check the registry on every loop; keep the backlog non-empty without
   inventing goals, tasks or facts.
