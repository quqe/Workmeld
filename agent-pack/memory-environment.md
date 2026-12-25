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

## What to inspect

1. Workspace and file system: current folder, file access, command-line search.
2. Existing notes or knowledge systems that are authorized to inspect.
3. Persistence/search/memory functions provided by the current harness.
4. Existing MCP/API memory providers or knowledge services already present.
5. Local/remote data handling, backup, export and deletion behavior.
6. Restart behavior and, if needed, moving to another computer or harness.

## Default choice

Plain editable Markdown files in `nest/` plus command-line search. This is the
guaranteed fallback and the default when nothing clearly better exists.

## Staged order

Do not make full provider comparison a gate for the first useful help. First
validate the default Markdown + CLI fallback on a real task. Move to a full
candidate comparison only after the first useful workflow is confirmed, unless
the current harness or the employee explicitly requires an earlier choice.

## If another provider exists

Test candidates with the same small authorized work-memory sample:

- write a fact;
- restart the session and retrieve it;
- find it by keyword and by meaning;
- correct it and supersede an outdated fact;
- delete it;
- export/backup it;
- recover from an incorrect retrieval.

Compare against: reliability, search quality, agent usability, correction and
deletion, export/portability, data authorization and maintenance cost. Choose
another provider only if it is clearly better in this actual environment, and
record the evidence.

## Record the decision

Write the chosen memory approach, tested options, evidence and limits into
`nest/environment.md`. Record missing access or failed checks in
`nest/blockers.md`. Keep capability results in the capability section of
`nest/environment.md`.

## What may be asked of the employee

Only about the employee's own data and permissions: where their work notes and
documents are, which content may be read, what must remain private or local, and
how they want to find, correct and delete remembered information. Never ask the
employee to design the agent's memory storage.
