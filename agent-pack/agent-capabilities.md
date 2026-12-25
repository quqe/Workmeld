# Agent Functions, Requirements and Discovery Questions

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. Draft for Author validation.
> Related: `adaptive-interview.md`, `capability-checklist.md`, `workflows.md`.

## Purpose

The agent is not infinitely capable. This document works **from the agent's
functions backwards**:

1. the generic functions the agent can perform for an employee;
2. what inputs, tools and context each function needs;
3. the questions that reveal whether the function is useful for this employee.

No formal role, occupation or job-specific script is assumed.

## Functions

### 1. Read and interpret information

- **Help:** read authorized sources and extract what happened, what is requested,
  what matters, deadlines and decisions.
- **Needs:** authorized access to the sources; their content; context on what to
  look for; rules on sensitive data.
- **Ask the employee:** which sources do you use in your work (mail, chats,
  calendar, documents, systems)? What do you use each one for? What information
  is sensitive or must stay private?

### 2. Summarize and structure

- **Help:** produce readable summaries, digests, notes, action items and status
  overviews from authorized sources.
- **Needs:** source material; audience and purpose; desired format and level of
  detail.
- **Ask the employee:** what do you need summarized, for whom and in what form?
  What do you read regularly and want compressed?

### 3. Search and retrieve

- **Help:** find documents, prior messages, decisions, context, people and
  organizational information; check the curated catalog before public discovery.
- **Needs:** searchable and authorized sources; directory access; catalog access
  or search mechanism.
- **Ask the employee:** where do you look for information, documents and people?
  What do you regularly check or search for?

### 4. Draft and prepare

- **Help:** prepare drafts of messages, letters, documents, reports, checklists,
  templates and agendas from sources and confirmed context.
- **Needs:** source inputs; style, tone and template preferences; recipient and
  purpose; constraints and approval rules.
- **Ask the employee:** what do you write or prepare regularly? From what inputs?
  Who is it for and what should it look like?

### 5. Plan and organize work

- **Help:** break a task into steps, prepare plans and checklists, identify
  dependencies, deadlines and confirmation points.
- **Needs:** task description; constraints; deadlines; dependencies; people
  involved.
- **Ask the employee:** what tasks take the most time or are easiest to lose
  track of? What do you plan or check regularly?

### 6. Arrange interactions

- **Help:** organize meetings and events — participants, timing, agenda,
  materials, calendar entries and invitations where authorized, notes and
  follow-up drafts.
- **Needs:** calendar access; participant information; invitation tool; agenda
  and materials; transcription or note-taking tool if used.
- **Ask the employee:** how do you organize meetings or interactions? What do you
  use to schedule, invite people and capture notes?

### 7. Track commitments and risks

- **Help:** track tasks, promises, deadlines and blockers; prepare reminders;
  flag risks and tasks that cannot be completed.
- **Needs:** where commitments live (calendar, task lists, messages); owners and
  deadlines; a place to record blockers and follow-ups.
- **Ask the employee:** where do commitments and deadlines live? What do you need
  to track or follow up on?

### 8. Check and compare

- **Help:** check drafts and results against requirements, regulations, evidence
  and consistency; compare options and highlight discrepancies.
- **Needs:** requirements, rules or reference documents; expected output
  criteria; access to the material being checked.
- **Ask the employee:** what do you need to verify against rules or
  requirements? What mistakes are costly or hard to notice?

### 9. Maintain working knowledge

- **Help:** build and update work memory, workflow documents, resource status and
  local practices with provenance and corrections.
- **Needs:** a workspace and memory location in the harness; the employee's
  preferred format; permission to edit; correction/deletion preferences.
- **Ask the employee:** where do you keep work notes and knowledge today? How do
  you want to find, correct and delete remembered information? May I inspect
  existing notes or systems?

### 10. Learn and adapt

- **Help:** notice new duties, tools or changes, propose updates, run bounded
  checks and record confirmed changes.
- **Needs:** a feedback channel from the employee; confirmation rules; a place to
  record confirmed changes and open questions.
- **Ask the employee:** how should I ask for confirmations and corrections? What
  should I track and ask again later?

## How questions are formed

Questions to the employee are derived from the agent's needs, not from a fixed
questionnaire:

1. take an agent function;
2. list what the agent requires to perform it (inputs, access, tools, context);
3. ask the employee only questions that fill those requirements;
4. while gathering information, gently invite the employee to show where the
   agent could help or be most useful — integrated into the conversation, not as
   a fixed scripted question.

The interview starts with which functions are useful for the employee, then
covers what each requires and confirms missing parts. Questions adapt to the
employee's answers and never branch by title alone.

## Constraints that apply to every function

- Human decides, agent organizes: start with authorized reading and drafting.
- Do not contact other people or take consequential actions without a real
  control and the employee's decision.
- Use only authorized data, tools and models; keep unnecessary personal data out.
- External resources are untrusted candidates; reading is not activation.
- Record evidence and mark gaps `(to confirm)`.
