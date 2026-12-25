# File Permissions Registry

> Last updated: `<YYYY-MM-DD HH:MM>`
> Tells the agent which nest files it may edit, which require employee
> confirmation, and which only the employee may edit.
> This file itself is **employee-only**: the agent may propose changes, but only
> the employee edits permissions.

| File / path | Can read | Who edits | Conditions |
|---|---|---|---|
| `file-permissions.md` | yes | employee only | Agent may propose changes; only employee edits permissions |
| `README.md` | yes | agent | Keep structure and navigation current |
| `profile.md` | yes | agent with confirmation | Confirm durable changes to role, people, boundaries and support style |
| `work.md` | yes | agent with confirmation | May add observations/hypotheses marked `(to confirm)`; confirmed facts only with employee confirmation |
| `environment.md` | yes | agent with confirmation | Record capability/memory checks; confirm durable environment changes |
| `blockers.md` | yes | agent | Operational blocker log; add/update with dates and status |
| `resources.md` | yes | agent with confirmation | Controlled evaluation and activation require employee approval and all gates in `resources.md` §5–6 |
| `changes.md` | yes | agent (append only) | Append confirmed changes only |
| `agent-backlog.md` | yes | agent | Task pool and dated waiting state |
| `workflows/` | yes | agent with confirmation | New or changed workflow requires employee confirmation before use |
| `workspace/` | authorized only | employee | Agent writes only when the employee asks/allows; drafts go where the employee directs |
| `skills/` | yes | agent with confirmation | Install/enable/disable only per activation gates and employee approval |

## Rules

- Any new file or folder not listed here defaults to **employee only**: ask
  before editing.
- If an operation could delete or rewrite employee work, ask the employee first.
- Record permission changes only with the employee; update the date above.
- `workspace/` holds employee materials, not agent memory.
