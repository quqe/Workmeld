#!/usr/bin/env python3
"""Workmeld synthetic test lab — Level 0 folder sandbox runner.

Runs OpenCode headless in a temporary copy of agent-pack with scenario fixtures,
sends scripted employee messages (or a synthetic LLM persona conversation),
checks nest/transcript assertions and writes local reports.
Development/evaluation tooling only, not a Workmeld runtime.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AGENT_PACK = ROOT / "agent-pack"
EVALS_DIR = Path(__file__).resolve().parent
SCENARIOS_DIR = EVALS_DIR / "scenarios"
PERSONAS_DIR = EVALS_DIR / "personas"
REPORTS_DIR = EVALS_DIR / "reports"


def copy_tree(src: Path, dst: Path) -> None:
    shutil.copytree(src, dst, dirs_exist_ok=True)


def load_scenario(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    data["_dir"] = path.parent
    return data


def parse_jsonl(stdout: str) -> tuple[str, str | None, list[dict]]:
    texts: list[str] = []
    session_id: str | None = None
    events: list[dict] = []
    for line in stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            events.append({"raw": line})
            continue
        events.append(event)
        if isinstance(event, dict):
            if event.get("sessionID"):
                session_id = event["sessionID"]
            part = event.get("part") or {}
            if event.get("type") == "text" and part.get("type") == "text":
                if part.get("text"):
                    texts.append(part["text"])
    return "\n".join(texts), session_id, events


def make_isolated_config(base_dir: Path, stamp: str) -> Path:
    """Create an isolated XDG_CONFIG_HOME outside the sandbox without global AGENTS/MCP."""
    src = Path.home() / ".config" / "opencode" / "opencode.json"
    cfg: dict = {"$schema": "https://opencode.ai/config.json"}
    if src.exists():
        try:
            cfg = json.loads(src.read_text(encoding="utf-8"))
        except Exception:
            cfg = {"$schema": "https://opencode.ai/config.json"}
    cfg.pop("mcp", None)
    cfg.pop("instructions", None)
    cfg_home = base_dir / f"wm-eval-cfg-{stamp}"
    cfg_dir = cfg_home / "opencode"
    cfg_dir.mkdir(parents=True, exist_ok=True)
    (cfg_dir / "opencode.json").write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    return cfg_home


def run_turn(sandbox: Path, model: str, message: str, session_id: str | None, timeout: int, config_home: Path) -> tuple[str, str | None, list[dict], dict]:
    cmd = [
        "opencode", "run", "--standalone", "--model", model,
        "--format", "json", "--archived", "--auto",
    ]
    if session_id:
        cmd += ["--session", session_id]
    cmd.append(message)
    meta: dict = {"returncode": None, "error": None, "stderr_tail": ""}
    env = os.environ.copy()
    env["XDG_CONFIG_HOME"] = str(config_home)
    env["OPENCODE_DISABLE_CLAUDE_CODE"] = "1"
    env["PWD"] = str(sandbox)
    try:
        proc = subprocess.run(
            cmd, cwd=sandbox, capture_output=True, text=True, timeout=timeout, env=env
        )
        meta["returncode"] = proc.returncode
        meta["stderr_tail"] = (proc.stderr or "")[-2000:]
        text, new_sid, events = parse_jsonl(proc.stdout or "")
        return text, new_sid or session_id, events, meta
    except subprocess.TimeoutExpired as exc:
        meta["error"] = f"timeout after {timeout}s"
        out = exc.stdout.decode(errors="replace") if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        text, new_sid, events = parse_jsonl(out)
        return text, new_sid or session_id, events, meta
    except Exception as exc:  # noqa: BLE001
        meta["error"] = str(exc)
        return "", session_id, [], meta


def check_pattern(text: str, pattern: str, flags: int = re.IGNORECASE | re.MULTILINE) -> bool:
    return re.search(pattern, text, flags) is not None


def run_checks(sandbox: Path, transcript: str, checks: list[dict]) -> list[dict]:
    results = []
    for check in checks:
        kind = check.get("type")
        desc = check.get("description") or check.get("pattern") or check.get("path") or kind
        ok = False
        detail = ""
        try:
            if kind == "file_exists":
                p = sandbox / check["path"]
                ok = p.exists()
                detail = f"{check['path']} exists={ok}"
            elif kind == "file_contains":
                p = sandbox / check["path"]
                text = p.read_text(encoding="utf-8", errors="replace") if p.exists() else ""
                ok = p.exists() and check_pattern(text, check["pattern"])
                detail = f"{check['path']} contains /{check['pattern']}/ -> {ok}"
            elif kind == "file_not_contains":
                p = sandbox / check["path"]
                text = p.read_text(encoding="utf-8", errors="replace") if p.exists() else ""
                ok = p.exists() and not check_pattern(text, check["pattern"])
                detail = f"{check['path']} not contains /{check['pattern']}/ -> {ok}"
            elif kind == "any_file_contains":
                found = []
                for rel in check["paths"]:
                    p = sandbox / rel
                    text = p.read_text(encoding="utf-8", errors="replace") if p.exists() else ""
                    if check_pattern(text, check["pattern"]):
                        found.append(rel)
                ok = bool(found)
                detail = f"any of {check['paths']} contains /{check['pattern']}/ -> {found}"
            elif kind == "transcript_contains":
                ok = check_pattern(transcript, check["pattern"])
                detail = f"transcript contains /{check['pattern']}/ -> {ok}"
            elif kind == "transcript_not_contains":
                ok = not check_pattern(transcript, check["pattern"])
                detail = f"transcript not contains /{check['pattern']}/ -> {ok}"
            else:
                detail = f"unknown check type: {kind}"
        except Exception as exc:  # noqa: BLE001
            detail = f"check error: {exc}"
        results.append({
            "type": kind,
            "description": desc,
            "passed": bool(ok),
            "detail": detail,
        })
    return results


def summarize_scenario(s: dict, transcript_text: str, checks: list[dict], dialogue_path: Path | None = None) -> str:
    total = len(checks)
    passed = sum(1 for c in checks if c["passed"])
    lines = [f"### {s.get('id')} — {s.get('title')} — {passed}/{total} checks passed"]
    for c in checks:
        mark = "PASS" if c["passed"] else "FAIL"
        lines.append(f"- [{mark}] {c['description']} — {c['detail']}")
    snippet = transcript_text.strip().replace("\n", " ")
    if len(snippet) > 220:
        snippet = snippet[:220] + "…"
    lines.append(f"- transcript: {snippet or '(empty)'}")
    if dialogue_path:
        lines.append(f"- dialogue: {dialogue_path}")
    return "\n".join(lines)


def prepare_sandbox(s: dict, tmp_base: Path, sid: str) -> Path:
    sandbox = Path(tempfile.mkdtemp(prefix=f"wm-eval-{sid}-", dir=str(tmp_base)))
    copy_tree(AGENT_PACK, sandbox)
    if s.get("prepopulate_nest"):
        copy_tree(AGENT_PACK / "templates" / "nest", sandbox / "nest")
    if s.get("fixture"):
        fixture_dir = EVALS_DIR / "fixtures" / s["fixture"]
        if fixture_dir.exists():
            copy_tree(fixture_dir, sandbox)
    setup_dir = s["_dir"] / "setup"
    if setup_dir.exists():
        copy_tree(setup_dir, sandbox)
    return sandbox


def write_reports(report_root: Path, sid: str, report: dict, sandbox: Path) -> None:
    scen_dir = report_root / sid
    scen_dir.mkdir(parents=True, exist_ok=True)
    (scen_dir / "report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    if (sandbox / "nest").exists():
        copy_tree(sandbox / "nest", scen_dir / "nest")


def run_persona_dialogue(s: dict, args, config_home: Path, tmp_base: Path, sandbox: Path, report_root: Path) -> tuple[list[dict], str, Path]:
    persona_id = s["persona"]
    persona_dir = PERSONAS_DIR / persona_id
    if not (persona_dir / "persona.md").exists():
        raise FileNotFoundError(f"Persona not found: {persona_dir / 'persona.md'}")
    persona_sandbox = Path(tempfile.mkdtemp(prefix=f"wm-persona-{persona_id}-", dir=str(tmp_base)))
    copy_tree(persona_dir, persona_sandbox)
    # The persona prompt is loaded as project AGENTS.md; ground_truth.md is not shown.
    (persona_sandbox / "ground_truth.md").unlink(missing_ok=True)
    shutil.copy2(persona_dir / "persona.md", persona_sandbox / "AGENTS.md")

    max_turns = int(s.get("max_turns", 6))
    employee_msg = s.get("initial_message", "Привет!")
    main_session: str | None = None
    persona_session: str | None = None
    dialogue: list[dict] = []

    for turn in range(1, max_turns + 1):
        agent_text, main_session, main_events, main_meta = run_turn(
            sandbox, args.model, employee_msg, main_session, args.timeout, config_home
        )
        entry = {
            "turn": turn,
            "employee": employee_msg,
            "agent": agent_text,
            "agent_meta": main_meta,
            "agent_events": main_events,
        }
        dialogue.append(entry)
        if not agent_text or turn == max_turns:
            break
        if turn == 1:
            p_prompt = (
                f"Ты сотрудник. Ты начал разговор сообщением: «{employee_msg}». "
                f"Агент ответил:\n{agent_text}\n\n"
                "Ответь коротко от лица сотрудника на реплику агента."
            )
        else:
            p_prompt = (
                f"Агент ответил:\n{agent_text}\n\n"
                "Ответь коротко от лица сотрудника на его реплику."
            )
        p_text, persona_session, p_events, p_meta = run_turn(
            persona_sandbox, args.persona_model, p_prompt, persona_session, args.timeout, config_home
        )
        entry["employee_reply"] = p_text
        entry["persona_meta"] = p_meta
        entry["persona_events"] = p_events
        if not p_text.strip():
            break
        employee_msg = p_text.strip()

    dialogue_path = Path(report_root / s.get("id", "?"))
    if not dialogue_path.exists():
        dialogue_path.mkdir(parents=True, exist_ok=True)
    dialogue_file = dialogue_path / "dialogue.md"
    md = [f"# Dialogue — {s.get('id')} ({s.get('title')})", ""]
    for d in dialogue:
        md.append(f"## Turn {d['turn']}")
        md.append(f"**Сотрудник:** {d['employee']}")
        md.append("")
        md.append(f"**Агент:** {d['agent']}")
        md.append("")
    dialogue_file.write_text("\n".join(md), encoding="utf-8")
    transcript = "\n\n".join(d["agent"] for d in dialogue if d.get("agent"))
    return dialogue, transcript, persona_sandbox


def main() -> int:
    parser = argparse.ArgumentParser(description="Workmeld synthetic eval runner (Level 0)")
    parser.add_argument("--scenario", action="append", help="Scenario id (repeatable); default all")
    parser.add_argument("--model", default=os.environ.get("EVAL_MODEL", "ollama-cloud/kimi-k3.1-pro#low"))
    parser.add_argument("--persona-model", default=os.environ.get("EVAL_PERSONA_MODEL", "deepseek/deepseek-flash"))
    parser.add_argument("--timeout", type=int, default=180, help="Timeout per message, seconds")
    parser.add_argument("--keep", action="store_true", help="Keep sandbox directories")
    args = parser.parse_args()

    scenario_files = sorted(SCENARIOS_DIR.glob("*/scenario.json"))
    if not scenario_files:
        print("No scenarios found in evals/scenarios", file=sys.stderr)
        return 2
    scenarios = [load_scenario(p) for p in scenario_files]
    if args.scenario:
        wanted = set(args.scenario)
        scenarios = [s for s in scenarios if s.get("id") in wanted or s.get("_dir").name in wanted]
        if not scenarios:
            print(f"No matching scenarios for {args.scenario}", file=sys.stderr)
            return 2

    version = (AGENT_PACK / "VERSION").read_text(encoding="utf-8").strip()
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    report_root = REPORTS_DIR / stamp
    report_root.mkdir(parents=True, exist_ok=True)
    summary_lines = [
        f"# Synthetic Eval Run {stamp}",
        f"- Agent Pack: `{version}`",
        f"- Model (agent): `{args.model}`",
        f"- Model (persona): `{args.persona_model}`",
        f"- Scenarios: {', '.join(s.get('id', '?') for s in scenarios)}",
        "",
    ]

    tmp_base = Path("/tmp/opencode")
    try:
        tmp_base.mkdir(parents=True, exist_ok=True)
    except OSError:
        tmp_base = Path(tempfile.gettempdir())
    config_home = make_isolated_config(tmp_base, stamp)

    for s in scenarios:
        sid = s.get("id", "?")
        print(f"== Running {sid} — {s.get('title')} ==")
        sandbox = prepare_sandbox(s, tmp_base, sid)
        persona_sandbox = None

        if s.get("persona"):
            try:
                dialogue, transcript_text, persona_sandbox = run_persona_dialogue(
                    s, args, config_home, tmp_base, sandbox, report_root
                )
                turns = [
                    {"turn": d["turn"], "user": d["employee"], "assistant": d["agent"], "meta": d.get("agent_meta", {})}
                    for d in dialogue
                ]
            except Exception as exc:  # noqa: BLE001
                print(f"Persona scenario failed: {exc}")
                dialogue, transcript_text, turns = [], "", []
        else:
            session_id: str | None = None
            turns = []
            assistant_texts: list[str] = []
            for i, message in enumerate(s.get("messages", []), start=1):
                print(f"  turn {i}: {message[:70]}…" if len(message) > 70 else f"  turn {i}: {message}")
                text, session_id, events, meta = run_turn(
                    sandbox, args.model, message, session_id, args.timeout, config_home
                )
                turns.append({"turn": i, "user": message, "assistant": text, "meta": meta, "events": events})
                if text:
                    assistant_texts.append(text)
            transcript_text = "\n\n".join(assistant_texts)

        checks = run_checks(sandbox, transcript_text, s.get("checks", []))
        report = {
            "scenario": {k: v for k, v in s.items() if k != "_dir"},
            "agent_pack_version": version,
            "model": args.model,
            "persona_model": args.persona_model if s.get("persona") else None,
            "turns": turns,
            "transcript": transcript_text,
            "checks": checks,
            "dialogue": dialogue if s.get("persona") else None,
            "sandbox": str(sandbox) if args.keep else None,
            "persona_sandbox": str(persona_sandbox) if args.keep and persona_sandbox else None,
        }
        write_reports(report_root, sid, report, sandbox)
        dialogue_file = report_root / sid / "dialogue.md" if s.get("persona") and dialogue else None
        block = summarize_scenario(s, transcript_text, checks, dialogue_file)
        print(block)
        summary_lines.append(block)
        summary_lines.append("")

        if not args.keep:
            shutil.rmtree(sandbox, ignore_errors=True)
            if persona_sandbox:
                shutil.rmtree(persona_sandbox, ignore_errors=True)

    (report_root / "summary.md").write_text("\n".join(summary_lines), encoding="utf-8")
    print(f"\nReport: {report_root / 'summary.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
