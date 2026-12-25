# Memory Environment

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. This is the agent's internal checklist, not a
> questionnaire for the employee.

## When

This is one of the first tasks after the greeting. **Tell the employee first**
that you are going to analyze the environment and your capabilities — the
harness may ask security or permission questions during checks. Only after that
run the checks below. Never do environment probing silently.

## Where the agent works

In OpenCode the workspace is the folder the agent was launched in. Create `nest/`
in that workspace. Do not ask the employee where the agent should keep its own
memory.

## Simple decision rule

1. Inspect the environment for an existing memory provider (harness memory,
   configured MCP service, admin-prepared memory service, existing knowledge
   system).
2. **No provider found** → use plain editable Markdown files in `nest/` plus
   command-line search.
3. **Provider found** → tell the employee briefly which provider you see and ask
   one simple question: may the agent use it to store work memory?
   - yes → use it; record the decision in `nest/environment.md`;
   - no → use Markdown files in `nest/` + search.
   - several providers → one short question: which one to use (or which is
     already configured for this harness).
4. **No provider comparison or experiments.** Do not run comparison tests to
   decide which memory is "better": an existing prepared provider is used if the
   employee approves; otherwise fallback is Markdown.
5. **Minimal availability check:** if the chosen provider cannot be opened or
   does not answer, record a blocker in `nest/blockers.md` and temporarily work
   on Markdown files so the agent is not left without memory.
6. Record the chosen approach, provider name, employee answer and fallback in
   `nest/environment.md`.

## What may be asked of the employee

Only about the employee's own data and permissions: where their work notes and
documents are, which content may be read, what must remain private or local, and
consent to use an existing memory provider. Never ask the employee to design the
agent's memory storage.
