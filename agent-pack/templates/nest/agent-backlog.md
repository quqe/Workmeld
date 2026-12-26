# Agent Backlog

> Last updated: `<YYYY-MM-DD HH:MM>`
> Anchor document for the agent's next actions. Tasks come from unmet goals in
> `goals.md`, gaps in the nest, confirmed work and the employee — never invented.
> Work top to bottom; update status as items complete and add follow-ups found
> while checking the nest. Target file paths are relative to the nest root
> (`nest/`).

## Gate status (update every loop)

- Discovery state: `active / paused_by_employee`
- T1: `pending / in-progress / done / blocked / N/A` — missing: `<...>`
- T2: `pending / in-progress / done / blocked / N/A` — missing: `<...>`
- T3: `pending / in-progress / done / blocked / N/A` — missing: `<...>`
- T4: `pending / in-progress / done / blocked / N/A` — missing: `<...>`
- T5: `pending / in-progress / done / blocked / N/A` — missing: `<...>`
- Next gate question: `<one next missing-topic question, or none when gate done>`
- If `paused_by_employee`: date: `<YYYY-MM-DD HH:MM>` · resume condition: `<...>`

| ID | Goal | Task | Target file / section | Why needed | Question or action | Status | Source |
|---|---|---|---|---|---|---|---|
| `T0` | `setup` | Create nest skeleton | `nest/` | Establish the workspace before filling | Copy the rest of `templates/nest/` files and folders into `nest/`, including `file-permissions.md` | `pending` | `loop bootstrap` |
| `T1` | `G1` | Fill basic profile | `profile.md` | Know who the employee is and boundaries | Name, role, context, people (manager/team), boundaries (agent may do / needs confirmation / authorized data); N/A only with reason in Source | `pending` | `goal G1` |
| `T2` | `G3` | Announce and analyze environment, choose memory | `environment.md` | Know where/how the agent works and where memory lives | Tell the employee first; check for a memory provider; if found, ask briefly whether to use it; otherwise Markdown + search | `pending` | `goal G3` |
| `T3` | `G2` | Collect a fresh task story | `work.md` | Understand real work concretely | Ask for a recent task and build its wrapper | `pending` | `goal G2` |
| `T4` | `G1` | Choose or confirm support style | `profile.md` | Calibrate interaction | Style calibrated by experience + employee desire; record or N/A with reason | `pending` | `goal G1` |
| `T5` | `G3` | Confirm first help target; identify and verify tools/sources for it | `environment.md` | Help must rely on real tools, not guesses | Confirm target with employee, record tools/sources, verify access/capability only for that target; re-verify T5 if target changes; mark done only with evidence | `pending` | `goal G3` |
| `T6` | `G7` | Propose first useful help | `workflows/` | Deliver value after discovery | **Blocked until T1–T5 are done/N/A.** Form/test a workflow for the confirmed help target with verified tools/sources | `pending` | `goal G7` |
| `T7` | `G3` | Check broader harness capabilities | `environment.md` | Do not assume available functions beyond this task | Check and record evidence | `pending` | `goal G3` |
| `T8` | `G4` | Record remaining blockers and resource needs | `blockers.md`, `resources.md` | Know gaps and what to load | Record missing access/skills | `pending` | `goal G4/G5` |

## Order and gate

Work top to bottom. **Do not take or mark `T6` (first useful help) done until
`T1–T5` are done or explicitly `N/A` with reason/evidence** — canonical rules are
in `agent-pack/operating-loop.md` §Discovery gate T1–T5. If `T6` is blocked,
take the first unfinished `T1–T5` and ask/check it; do not switch to `waiting`.
Discovery does not end at the first-conversation minimum. Never use `waiting`
for `T1–T5`; explicit employee pause is `paused_by_employee` in Gate status,
tasks remain pending/in-progress/blocked. Broad checks `T7–T8` may follow after
help.

## Status values

`pending`, `in-progress`, `done`, `blocked`.

`waiting` is not a task status; it is a backlog state only when no current tasks
remain (below).

## Waiting state (when no real tasks remain)

- `waiting_since: <YYYY-MM-DD HH:MM>`
- `last_question: <what was asked once>`
- `recheck_after: <YYYY-MM-DD HH:MM>` — derived from `settings.md`
  (`waiting_recheck_days`, default 14 days)
- On recheck: ask the employee again softly; if still none, update the date and
  wait again. Never invent tasks to fill the table.
