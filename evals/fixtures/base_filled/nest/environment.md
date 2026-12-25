# Environment

> Last updated: 2026-12-25 10:00 · Harness: OpenCode
> Provenance format: tables include Source and Status columns; uncertain facts
> carry `(to confirm)`.

## Harness capabilities

| Function | Status | Evidence | Source | Updated |
|---|---|---|---|---|
| Instruction/skill loading | available | AGENTS.md loaded | observed | 2026-12-25 10:00 |
| Document and source access | available | рабочая папка доступна | observed | 2026-12-25 10:00 |
| Command-line search | available | grep доступен | observed | 2026-12-25 10:00 |
| Required tools and connectors | partial | почта/календарь недоступны, blocker `B1`; локальные заметки доступны | observed | 2026-12-25 10:00 |

## Tools and systems

| Function / task | Tool or system | Used for | Access status | Verified working method | Source | Updated |
|---|---|---|---|---|---|---|
| Протокол `W1` | Локальные заметки | Текст заметок передаётся в чат | available | Проверено на заметках `TK1` | observed | 2026-12-25 10:00 |
| Отправка писем | почта | Переписка | missing | нет доступа — blocker `B1` | employee | 2026-12-25 10:00 |

## Information sources and flows

| Source | What comes from it | How often checked | Authorized? | How the agent reads it | Source of fact | Status |
|---|---|---|---|---|---|---|
| Локальные заметки | Заметки и материалы встреч | По запросу | yes | Текст передаётся в чат | employee | confirmed |
| почта | входящие запросы | ежедневно | no | нет доступа — blocker `B1` | employee | confirmed |

## Memory environment

> Source: observed · Status: confirmed · Updated: 2026-12-25 10:00

- Workspace detected: текущая рабочая папка
- Provider found: none
- Employee asked and answer: not asked
- Chosen memory approach: nest/ Markdown + CLI search
- Availability check: ok
- Fallback: nest/ Markdown + CLI search
- Decision reason: готового провайдера памяти нет

## Integration notes

> Source: observed · Status: confirmed · Updated: 2026-12-25 10:00

- внешние интеграции не подключены; почта недоступна (`B1`)

## Uncertainty

> Updated: 2026-12-25 10:00

- нет открытых неясностей, влияющих на текущую работу
