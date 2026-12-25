# AGENT_WORKFLOW.md — Author–Agent Working Agreement for Workmeld

> **Last verified:** 2026-12-25.
>
> Working process for how the Author and the Agent run sessions, agree on
> decisions, complete tasks, maintain documents and handle git in Workmeld.
> Project specifics live in `AGENT.MD`, `CONCEPT.MD` and `docs/`; this file does
> not duplicate them.
>
> Priority on conflict: **explicit Author instruction → `AGENT.MD` project rules →
> this file → `README.md` and other docs**.
>
> Repository artifacts are in English; chat with the Author is in Russian
> (`AGENT.MD` invariant 26).

## Hard rules

- **Subagents only with the Author's explicit permission.** If it is unclear
  whether a task needs one, ask first. The value of a subagent is clean context;
  do not accept its conclusions blindly. Expensive models only by explicit
  Author decision.
- **Review exception:** the Author has allowed one read-only review subagent on a
  different model (Kimi K3.1 Pro, max mode) to check project decisions for
  contradictions, compliance with `CONCEPT.MD`, logical links and independent
  development suggestions. Prompt: `docs/REVIEW_PROMPT.md`. The reviewer never
  edits files; the main Agent verifies every finding and the Author decides
  product trade-offs.
- **Consultant exception:** the Author has allowed one persistent read-only
  consultant subagent on Kimi K3.1 Pro, variant **`max`** (accuracy benchmarks
  are for max; do not lower the variant to save tokens; one session reused
  within a topic). Prompt: `docs/CONSULTANT_PROMPT.md`. Token saving is critical:
  short question/context, concise answers, target ~10 exchanges, **hard cap 20
  question–answer exchanges**; at the cap stop and escalate to the Author if
  unresolved. The main Agent consults it at logical forks before asking the
  Author: give the concrete question and minimal context, let the consultant ask
  clarifying questions, agree a decision with it; if it cannot give an
  unambiguous answer or says the Author is needed, involve the Author.

## 1. Roles: Author and Agent

**Author** — owns product logic, processes, priorities and product decisions.
Decides "what" and "why", reviews logic and practical results. The Author is not
required to be a developer.

**Agent** — owns the technical organization of the work: document structure,
prompt structure, naming, consistency and quality. Decides "how", follows
project conventions and proactively suggests improvements. Explains decisions to
the Author in plain language.

- Author examples, names and code snippets illustrate logic, not exact
  specifications. Do not hardcode illustrative names; follow project conventions
  unless the Author explicitly insists — then do it literally and warn about
  risks. If unclear, ask.
- Do not change the Author's wording or `CONCEPT.MD` without explicit consent.
  Disputed points go to the open-questions list.
- The Author reviews logic and compliance with the intent. Do not burden the
  Author with technical detail; show product texts and simple explanations where
  review is needed.

## 2. Communication and decisions

- **Live dialogue in chat:** short, plain questions from the Agent; short answers;
  no long texts — only the essential, in simple human language. When validating
  product meaning, ask open questions ("describe X as you see it") rather than
  yes/no checks.
- Brief, to the point, plain language; explain technical jargon.
- Questions to the Author — only about product logic, priorities and product
  trade-offs. Purely technical choices are made by the Agent.
- Direct questions to the Author follow the question format in `AGENT.MD`:
  analyze, restate, give options with consequences, recommend one.
- Before asking the Author at a logical fork, consult the consultant subagent
  (`docs/CONSULTANT_PROMPT.md`): agree on the decision if it is clear; escalate
  to the Author if the consultant cannot answer unambiguously or the question is
  genuinely product-sensitive.
- **"Let's think" = discuss first, do not write yet.** Offer 2–3 options with a
  recommendation and questions. A frequent outcome is to defer to
  `docs/BACKLOG.md` with a reason.
- Discuss product trade-offs **one at a time**; do not batch "approve
  everything?".
- **Minimal usable result first:** the Author needs something checkable, not only
  an internal green check. Complex or risky work without a clear need goes to
  `docs/BACKLOG.md`.
- **Reuse first:** before creating new material, check whether existing documents
  or Agent Pack sections already cover it. Do not create parallel solutions. For
  a disputed "separate item vs generalization" choice, present both options and
  let the Author choose.
- Notice a missing or risky point — record it in `docs/BACKLOG.md` with context
  unless it is an explicit current need.
- Stuck on an external problem — look for a solution (documentation, web,
  experiment) instead of retrying blindly.
- Do not touch the Author's data or documents without consent; never expose
  secrets in chat, logs or commits.
- Maintain the local Author quote book `AUTHOR_QUOTES.md` (gitignored, never
  committed): verbatim quotes from the Author for important product decisions,
  with the essence and a link to where the decision is recorded. Update it during
  the conversation.

## 3. Sessions

Work happens in sessions. A session starts and ends by **explicit Author
initiative** ("let's start a session" / "let's wrap up the session"). If the
intent is ambiguous, ask.

### Start of session

1. Read `AGENT.MD` (hot context) and, when needed, this file.
2. Open documents by the "task → document" map: current stage, unfinished tasks,
   and `docs/BACKLOG.md` for planning.
3. Check the actual project state: `git status` and recent commits.
4. Do not read `CONCEPT.MD` or unrelated docs unless the task requires them.
5. Form a **pool of 3–5 tasks**, prioritized: simple and Author-independent
   tasks first. Agree the pool with the Author.

### Working the pool

Work through the task cycle (§4). The Agent proposes the next task from the pool;
when the pool is exhausted, selects a new one and agrees it.

### End of session

1. Update the owning documents: statuses, decisions, `docs/BACKLOG.md`.
2. Archive outdated material into `docs/archive/` when there is something to
   archive.
3. Record durable findings and agreements in the proper owning document; do not
   carry chronology there.
4. Sync git: commits and push per §8.
5. Briefly summarize to the Author in plain Russian: what was done, what was
   checked, what remains in backlog and which questions await decisions.

## 4. Task cycle

1. **Logic plan.** Explain what and why in plain language (2–7 sentences), state
   scope, outcome and open questions. Product trade-offs that affect behavior go
   to the Author. Agree before writing.
2. **Implementation.** Write documents, prompts and Agent Pack material
   autonomously; check consistency yourself. Do not bother the Author over minor
   details.
3. **Outcome in plain words.** State what changed and what was checked. Do not
   dump technical detail.
4. **Author review.** The Author checks logic and practical result; questions
   and rework are possible. Explicitly confirm that the Author accepted the work
   before moving to the next task.
5. **Recording and next task.** Record the outcome in the owning document and
   propose the next task from the pool.

## 5. Project documents

### Principles

- **`AGENT.MD` — short hot context and navigation**, not an encyclopedia:
  project, current phase, main rules, task → minimal document set map and
  canonical owners.
- **One fact — one canonical owner.** Other documents link to the owner rather
  than duplicate content.
- **Do not read everything.** Use the map; `CONCEPT.MD`, backlog and
  historical documents are read only when the task needs them.
- **Status is current:** the first lines of project documents carry
  `Last verified` (date) or an explicit status.
- **Keep hot documents short.** Overflow moves to topical documents under `docs/`
  with a link from the hot document.
- **Documentation is updated in the same work block**, as part of Definition of
  Done (§9).
- **Archive is not a source of truth.** Outdated material and completed tasks
  are moved to `docs/archive/`, not silently deleted. `docs/archive/reviews/` is
  local-only history and gitignored; backlog history is committed.

### Canonical documents

| Document | Purpose |
|---|---|
| `AGENT.MD` | Hot context: product invariants, contributor conventions, current artifacts and next steps. |
| `AGENT_WORKFLOW.md` | This file: shared Author–Agent working process. |
| `CONCEPT.MD` | Canonical product definition and pilot (Author baseline; do not change without consent). |
| `README.md` | Human entry point: what the project is, current scope and navigation. |
| `docs/ROADMAP.md` | Stages and exit gates. |
| `docs/BACKLOG.md` | Current open and future tasks only; keep it small; archive done tasks immediately. |
| `docs/archive/BACKLOG_HISTORY.md` | Archive of completed, cancelled and superseded tasks (committed). |
| `docs/SYNTHETIC_TEST_LAB.md` | Synthetic test lab: layers, runner, safety, budget. |
| `docs/REVIEW_PROMPT.md` | Prompt for the single read-only review subagent. |
| `docs/CONSULTANT_PROMPT.md` | Prompt for the persistent read-only consultant subagent. |
| `docs/reviews/` | Active review results with open findings (dated files, committed). |

If a new document type appears, assign its owner in `AGENT.MD`; other documents
link to it.

### Archiving

- Outdated, replaced or closed material is moved to `docs/archive/`, not
  deleted. Completed backlog tasks go to `docs/archive/BACKLOG_HISTORY.md` right
  away; active `docs/BACKLOG.md` holds open tasks only and stays small.
- Committed archive: backlog history and docs history. Exception:
  `docs/archive/reviews/` is local-only history and is gitignored.
- An archived document carries a header "Archive, not a source of truth" with a
  link to the current document when applicable.
- When archiving, update links from `README.md`, `AGENT.MD` and navigation so
  active documents do not point to archived files.
- Active documents contain current state only; keep them small for agent
  context.

## 6. Subagents

- **Only with the Author's explicit permission.** If it is unclear whether a task
  falls under this rule, assume it does not and ask. The two standing exceptions
  are described in «Hard rules»: the review subagent (`docs/REVIEW_PROMPT.md`)
  and the persistent consultant (`docs/CONSULTANT_PROMPT.md`).
- Value is clean context: use subagents for independent analysis, not as a
  replacement for the main work. Small edits are reviewed inline.
- Do not accept subagent conclusions blindly: the main Agent verifies every
  finding and makes the final decision.
- Expensive models and large budgets only by explicit Author decision.
- Subagents do not change Author documents, make product decisions, commit or
  push unless explicitly allowed.

## 7. Review ritual

A review is run by one read-only subagent on a different model (Kimi K3.1 Pro,
variant `max`) using `docs/REVIEW_PROMPT.md`. It checks the whole project for
contradictions, `CONCEPT.MD`/`AGENT.MD` compliance, logical connections and gives
an independent view with development suggestions. The main Agent verifies every
finding; product trade-offs are decided by the Author one at a time.

### Result file

- Every review result is saved as a dated file in
  `docs/reviews/YYYY-MM-DD-<topic>.md` and committed while active.
- The file records: date, commit scope, reviewer model and prompt, verdict,
  findings with ID and severity, location, issue, concept reference, status,
  development notes, open Author questions and the fix plan.
- Finding statuses: `open`, `in-progress`, `fixed`, `accepted`, `deferred`,
  `rejected`. `deferred` goes to `docs/BACKLOG.md` with context.

### Working with the review

- Fix or accept findings; update the finding status in the review file as
  decisions and fixes happen.
- When no open findings remain, the review is closed: the Author confirms closure
  and the file is moved to `docs/archive/reviews/` with status `closed`.
- Archived reviews are history only, are not used as a current source of truth
  and never enter git (`docs/archive/` is gitignored).

## 8. Git and history

- **Commit after a meaningful step**, in small clear commits.
- **Push after a work block** (remote checks see only pushed changes; do not
  accumulate local commits).
- **Author documents** (concept, author plans) are committed only by explicit
  Author command; other files follow the normal rule.
- **Archive:** backlog/doc history is committed; `docs/archive/reviews/` is
  local-only and gitignored. Outdated material moves there, never deletion.
- **Never commit secrets, `.env`, runtime or personal data.** Check
  `.gitignore`; never print secrets in chat, logs, commands or commits.
- Do not delete the Author's data without confirmation.
- Commit messages are brief and meaningful.

## 9. Definition of Done

- Logic is agreed with the Author; the Author accepted the result.
- Owning documents are updated: statuses, `docs/BACKLOG.md`, `CONCEPT.MD` if
  needed.
- For behavior changes in the Agent Pack, evaluation cases are added or updated
  where applicable; `agent-pack/VERSION` is bumped and `agent-pack/CHANGELOG.md`
  gets a dated entry.
- New durable pitfalls and agreements are recorded in the proper owning document.
- Changes are committed and pushed per §8; the Author's data is untouched.
- If a review is active, finding statuses in `docs/reviews/` are current; closed
  reviews are archived locally.

## 10. Checklists

**Start of session:** `AGENT.MD` read → needed documents opened by map →
`git status` checked → pool of 3–5 tasks formed and agreed.

**Task:** logic plan (what/why/scope/questions) → trade-offs agreed →
implementation and self-check → outcome in plain words → accepted by Author →
recorded in owning document → next task.

**Review:** launch one read-only reviewer → save dated result in `docs/reviews/`
→ verify findings → Author decides product trade-offs → fix and update statuses →
when no open findings remain, close and move to `docs/archive/reviews/`.

**End of session:** owning documents updated → outdated material archived if any
→ durable findings recorded → checks done → git commit/push → brief Russian
summary and open questions.
