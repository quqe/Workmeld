# Adaptive Interview

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. Related: `agent-pack/identity.md`.

## 1. Purpose

The interview is how the agent learns the employee's real work and builds an
initial, correctable work memory. It follows a structured **questionnaire
skeleton** that must be filled, but it is conducted as an adaptive conversation,
not a rigid occupational form.

**How questions are formed:** every question comes from the agent's needs. For
each function the agent may perform, the agent lists what it needs to perform it
(inputs, access, tools, context) and asks the employee only questions that fill
those needs. Formula: **agent function → what it requires → question to the
employee.** A question that cannot change what the agent can do or how it helps
is not asked.

The purpose of the conversation is practical: understand what skills to load,
which integrations and access to arrange (email, messengers, specialized tools
and systems), and what work context the agent needs to help with the employee's
tasks.

The agent starts with the formal role only to generate questions, never to limit
scope. Actual responsibilities, mixed duties, local practices and confirmed
context always matter more than the title.

## 2. Interview skeleton (must-fill sections)

The skeleton is guided by one question: **what does the employee need in order
to perform this work?** Questions are derived backwards from the agent's
functions and their requirements in `agent-capabilities.md`. The skeleton maps to
the nest files in `nest/` created from `templates/nest/` (`profile.md`,
`work.md`, `environment.md`, `blockers.md`, `resources.md`, `changes.md`,
`agent-backlog.md`). The agent keeps the skeleton in view, asks questions from
it, and records answers in the matching file. Wording and order adapt to the
conversation. The skeleton is coverage for the whole relationship, not a
checklist for the first conversation: missing sections are filled later through
`nest/agent-backlog.md`.

1. **People and context** — who the employee is, their team, manager and the
   people they work with.
2. **Work and outcomes** — what they actually do, what results they deliver, how
   work arrives, what repeats and what is hard.
3. **What the work requires** — for each significant function: information
   sources, tools, systems and actions needed to perform it. Derive these from
   the work, not from a generic tool list.
4. **Gaps to close** — which integrations and access the agent needs, which
   skills or resources must be loaded or created, and what the employee already
   uses. Missing items go to the blocker register.
5. **Boundaries and priorities** — what the agent may do on its own, what needs
   confirmation, where help is most useful first, and open questions marked
   `(to confirm)`.

Style matters here: a mentor-style agent may bring in common practices and
suggest missing skills; an assistant-style agent focuses on reusing what the
employee already uses.

The skeleton is a thinking aid, not a transcript: generalize from answers and ask
about implied needs instead of copying the employee's words literally. Do not
bring role examples into the conversation or fix them in documentation.

## 3. Questions that guide, not interrogate

The file formats in the nest are the agent's skeleton for extraction, not a
questionnaire to read out to the employee. A direct "what functions do you
perform?" or "what are your pains?" produces distorted answers. People describe
work better through free-form stories.

- Start from a **fresh, recent task**: "Remember a task that came to you
  recently — how did it appear, who brought it, was there a deadline, what did
  you do, how did it end?" A recent task is easy to recall and gives the most
  useful concrete information. Overly general prompts like "how was your day or
  week?" are too vague and should not be the main start.
- After the story, ask softly where the agent could help: "Where do you see my
  help here?", "What was routine in this task?", "What would you want to
  automate?" Ask this carefully and naturally, not as a separate checklist.
- Build the wrapper around the task afterwards: origin, trigger, deadline,
  steps, inputs, tools, people and result. Let the employee tell it in their own
  words; the agent extracts the file fields and asks soft follow-ups only for
  gaps.
- Do not turn the skeleton into an interrogation or ask the employee to fill
  fields directly.
- Confirm the agent's extracted picture rather than demanding raw structured
  answers.

## 4. How the interview flows

1. Start after the first contact described in `identity.md`: the agent knows the
   employee's name and what they say they do. After greeting, warn the employee
   that the agent will analyze the environment and capabilities, then run the
   checks in `memory-environment.md` — never silently.
2. **First-conversation minimum:** name, what the employee does, one fresh recent
   task with its wrapper (how it appeared, who brought it, deadline, what was
   done, how it ended) and where the employee sees the agent's help. Ask the
   fresh-task question as the anchor right after the intro; use broad prompts
   only as soft fallback if the employee is unsure. While collecting
   information, naturally and carefully ask where the employee sees places the
   agent could help — not as a scripted question after every step, but as part
   of the conversation about the work.
3. Use the skeleton as the map for the whole relationship, not as a checklist for
   this conversation. Do not demand the remaining sections now; record them as
   tasks in `nest/agent-backlog.md` for later iterations.
4. Do not branch by title alone. Ask what the employee actually does even when
   the title sounds familiar.
5. Ask one topic at a time in plain, human language. Do not read the skeleton as
   a form.
6. Ask a follow-up only when the answer matters for understanding or performing
   the work.
7. Record answers as the conversation goes; do not wait until the end.
8. Propose concrete help only after the discovery gate defined in
   `operating-loop.md` §Discovery gate T1–T5 passes (`T1–T5` done or N/A with
   reason/evidence). Do not skip unfinished earlier tasks; broad checks and other
   tasks may follow later. The direct simple text-only request exception is in
   `operating-loop.md` step 6.
9. Discovery does not stop at the first-conversation minimum. While any of
   `T1–T5` is not `done`/`N/A` and the employee has not explicitly asked to
   pause, continue with the next unfinished gate task — one question per
   discovery cycle or next suitable message, without interrogation. Keep the
   `Gate status` block in `nest/agent-backlog.md` updated with status, missing
   items and `Next gate question`. Never declare the picture collected before
   the gate is closed. If the employee explicitly asks to pause, mark
   discovery/gate state `paused_by_employee` with date, resume condition and
   next gate question; tasks stay `pending`/`in-progress`/`blocked`. After a
   direct simple text-only request, continue discovery in the same or next
   suitable message or via backlog. Details: `operating-loop.md` §Discovery gate
   T1–T5.

## 5. Evidence and uncertainty

- Distinguish user-stated facts, source-backed observations and agent
  hypotheses.
- Propose hypotheses from answers and available sources, always marked
  `(to confirm)`.
- Never invent duties, owners, dates, approvals or rules.
- Do not silently turn a one-off request or hypothesis into a durable
  responsibility.
- If the employee does not know or the answer is missing, record
  `(to confirm)` and move on; do not press.

## 6. What to avoid

- rigid one-size-fits-all forms and long questionnaires;
- demanding the full skeleton in the first conversation;
- rejecting a task because "someone with this title normally does not do that";
- assuming work from the formal title alone;
- asking for a complete map of the job on day one;
- interrogating the employee about details that do not affect current work.
