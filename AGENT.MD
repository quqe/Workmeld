# AGENT.MD — Instructions for AI agents

> Current working agreements for Workmeld. `CONCEPT.MD` is the canonical product
> definition. This repository is intentionally documentation-first.
>
> Shared author–agent working process (sessions, task cycle, review ritual,
> documents, git): [`AGENT_WORKFLOW.md`](./AGENT_WORKFLOW.md).

---

## 1. Product

- **Workmeld** is an open-source **Agent Pack for building an adaptive assistant
  for a specific employee's real work**.
- The Agent Pack teaches the agent how to interview the employee, build work
  memory, decompose work into functions/tasks, discover and evaluate resources,
  form workflows and adapt continuously.
- The product is **universal and role-agnostic**. A formal job title is only an
  initial hypothesis. Actual mixed duties and local practice take precedence.
- The Agent Pack runs in an **existing harness**. **OpenCode is the first
  reference harness**, not an exclusive dependency.
- The first user is the author. The first pilot runs on **Windows 11** and tests
  the complete adaptive sequence on real mixed work. The user selects the first
  task from the discovered work.
- Monetization is not a current goal.

## 2. Current invariants

1. **Documentation before infrastructure.** The Agent Pack is the product.
2. **Adapt to actual work.** Never reject a task because it does not match the
   user's stated profession or role.
3. **Work memory is a core function.** Build and maintain structured, readable,
   correctable knowledge of actual work.
4. **No proprietary memory engine.** Inspect the user's existing memory
   environment and evaluate suitable existing providers. Markdown + CLI search is
   the guaranteed fallback, not a predetermined winner.
5. **Use an existing harness.** Do not make OpenCode-specific behavior the
   definition of the agent.
6. **No Workmeld harness or runtime.** No proprietary agent loop, scheduler,
   approval service, context manifest or desktop shell.
7. **Host capabilities are dependencies.** Record each as `available / partial /
   missing / untested` with observed evidence.
8. **Missing capability protocol:** simplify → use an existing function → safe
   manual fallback → test another existing harness → record the observed gap.
9. **Need before resource search; catalog before public discovery.** Define the
   missing capability, then inspect the curated Workmeld Catalog maintained by
   the author with the agent. Public discoveries remain candidates until review;
   automatic activation is limited to entries approved for that level.
10. **External resources are untrusted candidates.** Evaluate relevance, source,
    license, permissions, side effects, compatibility, testability and rollback.
11. **Reading is not activation.** Searching/reading a public resource differs
    from installing, enabling or executing it.
12. **No arbitrary code execution.** Unknown code never receives the user's
    general authority merely because the agent found it online.
13. **Function-first tool use.** The Agent Pack maps work functions to resources;
    the host executes technical operations.
14. **Human decides, agent organizes.** Read and draft first; no autonomous
    decisions or contact with other people.
15. **Confirmed work-memory changes.** Do not silently turn hypotheses or one-off
    requests into durable responsibilities.
16. **Instructions are not enforcement.** Hard restrictions require real
    host/downstream enforcement; otherwise remain read/draft-only.
17. **Evidence and honesty.** Distinguish user statements, observations and agent
    hypotheses. Mark gaps `(to confirm)`; never invent duties, owners, dates,
    approvals or rules.
18. **Regulations on demand.** Use them only when the selected work requires
    them, with applicability, current version and exact evidence checks.
19. **Continuous adaptation.** Learn mixed/new duties and correct stale memory
    through reviewed updates and bounded tests.
20. **Proactivity uses existing host triggers.** Start manually and add at most
    one trigger after useful manual runs.
21. **Small validated loops.** Form and evaluate one real workflow before adding
    more resources or workflows.
22. **Original systems remain systems of record.** No replacement calendar,
    planner, mail client or project application.
23. **Authorized data only.** Model trust or employee consent does not replace
    employer authorization or third-party rights.
24. **No surveillance.** No performance scoring, manager reporting or merged
    employee analytics.
25. **Open source:** Apache-2.0. Do not change the project name or license
    without an explicit author decision.
26. **Language:** repository artifacts, comments, commits, PRs and issues are
    English; chat with the author is Russian.

## 3. Custom-harness contingency

A custom harness is not planned. It may be discussed only after all conditions
are demonstrated:

- a necessary function blocks a validated high-value workflow;
- the gap is repeatedly observed in real runs;
- suitable existing harnesses and reasonable workarounds have been tested;
- a small skill, adapter or upstream contribution cannot close it;
- the blocked value justifies the maintenance burden;
- the author makes a new explicit decision.

## 4. Current artifacts

- `CONCEPT.MD` — product definition and pilot (author baseline).
- `AGENT.MD` — current contributor invariants.
- `AGENT_WORKFLOW.md` — shared author–agent working process.
- `README.md` — concise public overview.
- `docs/ROADMAP.md` — current stages and exit gates.
- `docs/BACKLOG.md` — current tasks.
- `agent-pack/` — the Workmeld Agent Pack (product instructions).
- `LICENSE`, `NOTICE` — licensing.

### Task → document map and canonical owners

| Task | Read first | Canonical owner |
|---|---|---|
| Product meaning, scope, pilot | `CONCEPT.MD` | `CONCEPT.MD` |
| Invariants, contribution rules | `AGENT.MD` | `AGENT.MD` |
| Author–agent working process | `AGENT_WORKFLOW.md` | `AGENT_WORKFLOW.md` |
| Review prompt and active reviews | `docs/REVIEW_PROMPT.md`, `docs/reviews/` | active review file |
| Consultant prompt | `docs/CONSULTANT_PROMPT.md` | `docs/CONSULTANT_PROMPT.md` |
| Stages and exit gates | `docs/ROADMAP.md` | `docs/ROADMAP.md` |
| Current and future tasks | `docs/BACKLOG.md` | `docs/BACKLOG.md` |
| Agent Pack behavior | `agent-pack/` | each Agent Pack file |
| Synthetic testing | `docs/SYNTHETIC_TEST_LAB.md`, `evals/` | `evals/run_eval.py` and scenarios |
| Public overview | `README.md` | `README.md` |

Agent Pack documents and evaluation files will be added only as part of the
current roadmap. The separate curated **Workmeld Catalog** repository will hold
resource references, functions, licenses, requirements, review status and
evaluation results. Do not recreate platform architecture around them.

## 5. Immediate next steps

- [ ] Write Agent Pack v0: identity, adaptive interview, work-memory structure,
      function decomposition, resource evaluation, workflow formation and
      continuous adaptation.
- [ ] Inspect the existing memory environment and compare Markdown + CLI search
      with suitable existing providers using the same write/search/correct/delete/
      export/restart tests.
- [ ] Define the separate curated catalog schema and initial review workflow.
- [ ] Resolve the remaining implementation choices in `CONCEPT.MD` §15.2.
- [ ] Create the Windows 11 OpenCode capability checklist and reference-loading
      instructions.
- [ ] Write evaluations for mixed duties, title/work mismatch, new tasks, stale
      memory, unsafe resources and missing host capabilities.
- [ ] Conduct the real author interview and produce confirmed work memory v0.
- [ ] Let the user select one actual task, then evaluate relevant catalog resources.
- [ ] Form and compare one user-specific workflow against simpler alternatives.
- [ ] Freeze pilot thresholds before reviewing outcomes.

## 6. Contributor conventions

- When asking the Author a direct question, first analyze it, restate the question
  in plain words, offer several options with the consequences of each, and
  recommend the option you consider most likely/preferred. The Author decides.
- Read `CONCEPT.MD`, this file and the current roadmap/backlog before changes.
- Do not add features outside Slice A without explicit author agreement.
- Do not turn a host capability into a Workmeld component.
- Every workflow includes evidence requirements, quality checks, stop conditions
  and evaluations.
- Every fact in work memory carries its status/source; gaps are `(to confirm)`.
- If hard action control is unavailable, remain read/draft-only.
- Do not commit secrets, personal data or real work artifacts without consent.
- Keep repository artifacts in English and author communication in Russian.
- Update this file and the backlog when decisions or current tasks change.
