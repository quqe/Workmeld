# Employee Work Rules ("How I work with you") — Concept

**Status:** working concept, 2026-12-25
**Related:** [`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md),
[`docs/ADR-0006-WORK-RULES.md`](./ADR-0006-WORK-RULES.md),
[`docs/ADR-0005-AGENT-HARNESS.md`](./ADR-0005-AGENT-HARNESS.md)

---

## 1. What it is

Work Rules are the **employee-facing, plain-language settings of the
assistant** — "как я работаю с тобой". They describe how the agent should
behave with this employee, what it may and may not do, when it must ask, what
it remembers, which tools it uses for which functions, and how it communicates.

- Not a legal contract, not technical config, not OAuth/MCP jargon.
- A visible, readable, editable part of the product (settings page), plus
  in-dialog explanations.
- If the employee feels an agent action did not match expectations, they can
  open the rules, read why it happened, and correct the rule.
- The employee can also simply ask the agent "why did you do that?" and get an
  answer based on the applicable rules + data/sources.

## 2. Rule categories (examples)

| Category | Examples (plain language) |
|---|---|
| Role and work profile | "Я руководитель проекта; мои регулярные задачи — ...; совмещаю роли ..." |
| Communication style | "Пиши кратко; сначала вывод, потом детали; обращайся на «ты»/на «вы»; язык — русский" |
| Proactivity | "Утром присылай сводку; напоминай за день до срока; не отвлекай после 19:00" |
| Tool preferences (function→tool) | "Почта и календарь — Outlook; проектный план — Планограф; встречи — записывать и расшифровывать через ..." |
| Approvals and risk | "Письма только показывай и отправляй после моего «да»; изменения в Планографе — только с подтверждением; удаление — всегда спрашивать" |
| Memory and privacy | "Помни мои проекты и обещания; личные заметки не используй в рабочих сводках; хранить данные локально" |
| Output formats | "Минуты встречи — в шаблон компании; отчёт — на одну страницу; ссылки на источники обязательны" |
| Escalation / ask-first cases | "Если не уверен — спроси; если задача новая для моего профиля — предложи добавить её" |

Rules are created initially during onboarding (with sensible defaults and role
hints), can be changed by the employee at any time, and can be proposed by the
agent (employee confirms).

## 3. Hard rules vs soft preferences

- **Hard safety/consent rules** (system-level): no external action without
  confirmation for risky/dangerous classes, no surveillance/performance
  reporting, no hidden access, responsibility on the employee, no secrets in
  logs. These are visible to the employee but cannot be silently disabled;
  product policies/company admin settings (future) may restrict them further.
- **Soft preferences** (employee-editable): tone, proactivity, format, tool
  choice, working hours, memory scope, reminders, etc.
- If a user request conflicts with a hard rule, the agent explains the rule and
  proposes an allowed alternative; it does not silently bypass it.

## 4. Rule-cited decisions and safety fuse

Before executing a decision/action, the agent must:

1. Find the applicable rule(s) for this employee/context (or state that no rule
   applies and ask).
2. Check that the proposed action complies with the rule and risk class
   (safe / risky / extremely dangerous).
3. Cite the rule in plain language in the proposal/confirmation: e.g. "Я
   подготовил письмо, но не отправляю без твоего «да» (правило: «Письма —
   только после подтверждения»)".
4. For risky/dangerous actions, request confirmation with a clear explanation
   of what will change; show rule + data/sources used.
5. If rules conflict or are ambiguous, surface the conflict and ask the
   employee; never guess silently.
6. Record the action, rule(s) referenced, confirmation and result in the audit
   log (detailed trace available in "why did you do that?").

**"Why did you do that?"** answers with: the decision/action, the rule(s)
applied (plain text + link to edit), the context/data/sources used, and the
alternative if the rule is changed. Editing a rule applies to future actions
and is versioned/audited; the employee sees what changes.

## 5. Rule model (concept fields)

`id`, `title` (plain language), `text` (plain language), `scope` (employee /
project / tool), `category`, `type` (hard safety / preference / risk policy /
tool preference), `value`/parameters, `editable_by` (user / agent-proposed /
admin), `status` (active / disabled / proposed), `version`, `created_at`,
`updated_at`, `source` (onboarding / user / agent proposal / template).
Rules are stored locally with the employee profile; exports/imports preserve
them; changes are audited.

## 6. UX principles

- Settings shown as a short, readable list of "как я работаю", grouped by
  categories, with examples/toggles — not raw JSON.
- One-click "открыть правило" from an explanation/action/confirmation.
- Agent proposals ("Хочешь, чтобы я впредь сам готовил черновик отчёта по
  пятницам?") create a proposed rule; user confirms.
- Keep the list small and meaningful; avoid rule explosion; the agent summarizes
  and points to the relevant rule instead of dumping all rules.
- All rules visible; no hidden rules. If the system enforces something, it is
  shown and explained.

## 7. Boundaries and open questions

- Rules are settings, not a legal liability contract; responsibility remains
  with the employee ("tractor principle", D14).
- What belongs to hard rules vs editable preferences (exact list) — to define.
- How rules interact with future company/admin policies and templates.
- How to keep rule citations concise in dialog while keeping a full audit trace.
