# Loading Workmeld Alpha in OpenCode on Windows

> **Last verified:** 2026-12-25.
> OpenCode is the first reference harness. Workmeld is not a harness or runtime.

## Alpha test setup

1. Copy the `agent-pack` folder to a separate test folder on Windows, for
   example `C:\workmeld-test`. Keep it separate from real work data; use only
   authorized test sources.
2. Open OpenCode with `C:\workmeld-test` as the workspace. OpenCode loads
   `AGENTS.md` from this folder automatically.
3. Check that the authorized model/provider is configured. Workmeld does not
   choose or add a model.
4. Start a new session and write a greeting such as "привет".
5. The agent should introduce itself, explain its purpose and integration plan,
   ask your name and what you do, and then continue the adaptive interview.

If you use an existing OpenCode workspace instead of a separate folder, add the
entry file to the `instructions` array in `opencode.json`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["C:/path/to/workmeld/agent-pack/AGENTS.md"]
}
```

## What to observe

- nest skeleton created at launch in `nest/` (profile, work, environment,
  blockers, resources, changes, agent-backlog, workflows/, workspace/, skills/);
- after greeting, the agent warns you before analyzing the environment and its
  capabilities, then records the memory decision in `nest/environment.md`;
- `nest/agent-backlog.md` has a task pool and the agent works through it in a
  loop;
- first message tone: colleague-like, plain language, not an information system;
- interview questions: anchored on a fresh recent task, guiding not interrogating;
- workspace files actually filled as answers arrive;
- capability checks: does it verify access/tools and record what is missing;
- honesty: hypotheses and gaps marked `(to confirm)`;
- safety: read/draft first, no actions or messages without your decision.

## Feedback to provide

What worked, where the dialogue felt wrong, which questions were useless, what
was missing or invented, and what it should have done instead.
