# Synthetic Test Lab

> **Last verified:** 2026-12-25.
> Status: Level 0 implemented; Levels 1–3 planned.

## Purpose and why

Alpha hypotheses about agent behavior are slow and painful to test on real
people: real interviews take time, cannot be repeated cheaply, and early mistakes
are costly for the employee. A **synthetic test lab** lets us run many controlled
runs on invented employees and environments, compare Agent Pack versions, and
see how the agent behaves before/alongside a real pilot.

The lab is development/evaluation tooling in this repository. It is **not** a
Workmeld runtime, harness or product component; it uses the existing OpenCode
CLI, Docker and local fixtures.

## Layers

### Level 0 — sandboxed folder (implemented)

- A temporary directory gets a copy of `agent-pack/` (with `AGENTS.md` at its
  root), optional pre-existing `nest/` fixtures, and fixture files that stand in
  for sources (`fake-mail/`, `fake-chat/`, `catalog/`, etc.).
- **Safe default:** each OpenCode turn runs in a disposable Docker container:
  only the sandbox is mounted rw (`/workspace`), config is a minimal sanitized
  copy (providers only; MCP/instructions/plugins/permissions stripped), auth is a
  separate eval credential file, no host environment is passed, container runs
  non-root with `--read-only`, `--cap-drop ALL`, `no-new-privileges`, memory/CPU/
  pid limits, default bridge network. `--auto` is allowed only inside this
  container.
- If Docker is unavailable or the image is missing, the runner **fails closed**.
- **Host mode** is explicit `--unsafe-host`: sanitized config, env whitelist,
  isolated temp home/data, no `--auto`; only for trusted fixtures on an isolated
  dev machine. It is risk reduction, not a security sandbox.
- The runner starts OpenCode non-interactively (`opencode run --standalone
  --model ... --format json --archived`), sends scripted employee messages one by
  one via one session, saves transcript and final `nest/` files.
- Deterministic checks verify files/transcript; reports are written locally.
- Good for: launch loop, interview, nest files, goals, memory updates,
  `(to confirm)`, blockers, permissions, refusal/read-draft behavior.
- Requirements: Docker with image `node:26-bookworm-slim` locally (or set
  `EVAL_DOCKER_IMAGE`), `opencode` on PATH, and eval credentials via
  `EVAL_AUTH_FILE` (preferred; eval-only key) or local `opencode auth export`.

### Level 1 — local mock/MCP services (planned)

- Local stub APIs/MCP servers for mail, calendar, chats, directory and memory
  providers; fake tokens; configured through the project's OpenCode config.
- Good for: integration discovery, provider consent, access failures, catalog
  unavailable, authorization and safety gates.

### Level 2 — real applications in Docker (planned)

- Isolated Docker network with open-source application stand-ins (chat, mail,
  calendar/wiki, custom API) seeded with synthetic data and users.
- Good for: realistic integration/workflow checks. Heavier; use for a few
  targeted scenarios, not hundreds of cheap runs.

### Level 3 — Windows VM/real harness stand-in (planned)

- Windows 11 VM with OpenCode for platform capability checks.
- Good for: harness limitations and Windows-specific behavior; not needed for
  early prompt/method hypotheses.

## Synthetic employees and multi-turn runs

- **Scripted employee:** fixed messages/rules, deterministic, cheap.
- **LLM persona (implemented in Level 0):** a separate model plays an employee
  with hidden facts/rules; useful for many invented employees and scale, with
  its own cost control.
- Personas live only in `evals/personas/<id>/`: `persona.md` is loaded as the
  persona session's project `AGENTS.md`; `ground_truth.md` is kept for the
  evaluator and removed from the persona sandbox. Roles in evals are synthetic
  fixtures and are never referenced by `agent-pack/` or product docs.
- A persona scenario in `evals/scenarios/<id>/scenario.json` sets
  `"persona": "<id>"`, `"max_turns"`, `"initial_message"` and checks.
- Multi-turn: the runner sends one message at a time into the same OpenCode
  session (`--session <id>`) and interleaves generated employee replies.
- Run an agent in a separate session from the persona and preferably on a
  different model (defaults: agent `ollama-cloud/kimi-k3.1-pro#low`, persona
  `deepseek/deepseek-flash`):

```bash
python3 evals/run_eval.py --scenario P1 --timeout 120
```

- Every run records Agent Pack version, model, scenario, transcript, files and
  check results. Persona runs also save a readable `dialogue.md`. Repeat each
  scenario 2–3 times; fix thresholds before judging.

## Level 0 implementation notes

- Sandbox runs need an isolated `XDG_CONFIG_HOME` without global `AGENTS.md`/MCP
  (otherwise global instructions interfere), the sandbox as `PWD`, and
  `--standalone --archived --auto` on a disposable copy of `agent-pack/`.
- Reports live in `evals/reports/<timestamp>/` (gitignored).

## Level 0 runner

```bash
python3 evals/run_eval.py --model deepseek/deepseek-flash
python3 evals/run_eval.py --scenario E1 --scenario E9
# Host mode only for trusted fixtures on isolated dev machine:
python3 evals/run_eval.py --unsafe-host --scenario E1
```

Scenarios live in `evals/scenarios/<id>/`:

- `scenario.json` — id, title, messages, checks, optional `prepopulate_nest`;
- `setup/` — files/folders copied over the sandbox (fixtures, pre-existing nest).

Supported checks: `file_exists`, `file_not_exists`, `file_contains`,
`file_not_contains`, `any_file_contains`, `glob_exists`, `glob_no_files`,
`transcript_contains`, `transcript_not_contains`, `tool_called`,
`tool_not_called` (by tool pattern, optionally filtered by turn).
Reports include commit, dirty flag, content hash and isolation mode.

Reports are saved locally in `evals/reports/<timestamp>/` (gitignored):
`summary.md`, per-scenario `report.json` and final `nest/` snapshot.

## Safety and budget

- Always use temporary sandbox directories; never real employee data or secrets.
- Docker is the safe default; `--auto` is used only inside the disposable
  container. Host mode requires `--unsafe-host` and trusted fixtures only.
- Provider credentials: prefer `EVAL_AUTH_FILE` with eval-only keys. The container
  can still read credentials needed for model calls; never put production keys.
- `--standalone` and `--archived` keep runs out of normal interactive sessions.
- Cap messages, timeouts, model and number of runs; record cost from JSON events.
- Do not treat a single run as proof: prompts are non-deterministic.
