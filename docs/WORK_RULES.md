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

## 8. Composable rule blocks ("puzzle pieces") — author idea 2026-12-25

The author notes that work differs by position; there may be no single
universal rule set. Rules should be composed from **blocks/puzzle pieces**
depending on the role and the person. The author finds it hard to invent rules
from scratch; it is easier to describe **how he works now and what help he
expects**, and the assistant drafts rules from that description; the author then
reviews/corrects them.

Block model (draft):

- **Core blocks (all employees):** assistant identity and honesty/sources;
  human-in-the-loop dialogue; action risk classes / confirmations; memory &
  privacy; "why did you do that?" / rule citations; communication preferences;
  responsibility on the employee; no surveillance. Core hard safety blocks are
  not removable; preferences are editable.
- **Role packs (suggested, editable):** e.g. Project Manager pack, Accountant
  pack, HR pack. Suggested during onboarding from role description; only
  hypotheses until the employee confirms; roles can be combined (multiple packs).
- **Tool blocks:** per connected tool/function (Outlook desktop, Planograph,
  transcription, etc.): what to use it for, allowed/forbidden actions, risk
  class, confirmations, fallbacks, local data rules.
- **Personal blocks:** tone/language, working hours, proactivity level,
  reminder timing, preferred formats/templates, private scopes, opt-outs.
- **Project/context blocks (later):** specific project rules (e.g. "for project
  X reports go to Y template").
- **Precedence (draft):** hard safety/consent rules > company/admin policy
  (future) > role/tool rules > personal preferences. Conflicts are shown to the
  employee, never resolved silently. Blocks are versioned/audited and can be
  enabled/disabled; agent proposes block updates from observed work, employee
  confirms.

## 9. Draft PM starter rule blocks (from the author's early workflow description)

These are **draft blocks to review**, based on what the author described at the
start of the session (PM in IT infrastructure projects; calendar is the main
tool; meetings, email, messengers, MS Project-like Planograph; Outlook desktop
first; meeting recordings/transcription; meeting prep; invitations; rational
meeting timing; deferred calendar sync; reports/commitments). The employee does
not have to author them from scratch — the assistant proposes and edits them
together with the employee.

- **Role block — Project Manager (PM):** regular work = meetings (prep, agenda,
  minutes, follow-ups), project plan/milestones/tasks (Planograph),
  commitments/reminders, status reports, stakeholder communication, resource
  requests/suggestions.
- **Meetings block:** before a meeting give a short brief (what to discuss,
  open items, previous decisions/commitments, who is involved, suggested
  agenda); after a meeting capture transcript/decisions/commitments/risks and
  follow up; keep past meetings archive with transcripts.
- **Calendar block:** internal planning calendar is the planning surface;
  external Outlook publication only after confirmation (calendar safety:
  agent proposes change/draft → user confirms → publish/invite); do not send
  invitations without approval; evaluate whether/when a meeting is rational
  (not just find a free slot) and suggest alternatives when useful.
- **Project plan block:** read projects/tasks/milestones from Planograph; use
  an internal agent-readable plan/views where useful; do not edit the plan
  without confirmation; show changes as draft/diff before writing.
- **Commitments/reminders block:** capture promises ("I will do X by Y"), track
  owners/dates, remind the employee before due dates, include them in briefs;
  mark overdue/`(to confirm)` where missing.
- **Reports/artifacts block:** minutes, meeting briefs, status reports, recaps
  in the user's templates, with source citations; drafts first, final after
  confirmation.
- **People/org block:** use org/employee context to identify participants,
  managers, roles; suggest resource requests ("here we need to request
  resources for X") without contacting anyone automatically; no performance
  scoring/manager reporting.
- **Tool blocks:** Outlook desktop — read calendar/mail, draft messages/
  invitations, publish/send only after confirmation; Planograph — learn its
  API, read first, write via approval; transcription — local/isolated external
  tool (see D23), recordings/transcripts stored locally, consent confirmed.
- **Communication style block:** concise, Russian language, structured briefs,
  ask when uncertain, cite sources, explain "why did you do that?" using rules.
- **Privacy/memory block:** local-first storage; personal/private notes
  isolated; no telemetry; retention controls.

These blocks are a starting draft, not a final universal rule set. Each role
pack is assembled like puzzle pieces and adapted to the specific employee.

## 10. Company regulations vs employee work rules (D24)

- **Company regulations** (регламенты, instructions, policies, standards) are
  official company knowledge, not employee-editable settings. The agent ingests
  them (employee-provided files / corporate directories / future MCP/system
  source), extracts structured company rule blocks (obligations, approval
  chains, forms/templates, deadlines, responsible people, mandatory vs
  advisory) and keeps citations to exact clauses + source version/effective
  date/owner.
- The agent uses regulations to answer "what should I do here?" with steps +
  clause citation, check drafts/actions, remind of obligations/deadlines, and
  help new hires learn company rules.
- Employee work rules (this document) stay personal settings; company
  regulations form company/policy blocks in precedence: hard safety/legal >
  company regulations/admin policy > role/tool > personal preferences. The
  employee cannot silently override regulations; they can flag an outdated/
  wrong clause; conflicts/ambiguity are shown, not resolved silently.
- The agent is not a lawyer; it shows the original clause and does not invent
  compliance conclusions. Internal documents stay local/access-controlled and
  are not sent to cloud models without explicit permission.
