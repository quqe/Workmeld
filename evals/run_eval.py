#!/usr/bin/env python3
"""Workmeld synthetic test lab — Level 0 folder sandbox runner.

Safe default: each OpenCode turn runs in a disposable Docker container with only
the sandbox mounted rw, a sanitized minimal config, no host environment/secrets
(except separately provided eval credentials), and no privileges.

Host process mode is available only with explicit --unsafe-host for trusted
fixtures on an isolated dev machine (risk reduction, not a security sandbox).

Development/evaluation tooling only, not a Workmeld runtime.
"""

from __future__ import annotations

import argparse
import hashlib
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

DEFAULT_DOCKER_IMAGE = os.environ.get("EVAL_DOCKER_IMAGE", "node:26-bookworm-slim")
CONTAINER_UID = 1000
CONTAINER_GID = 1000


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


def sanitized_config() -> dict:
    """Minimal provider config; strips MCP, instructions, plugins, permissions, etc."""
    src = Path.home() / ".config" / "opencode" / "opencode.json"
    cfg: dict = {"$schema": "https://opencode.ai/config.json"}
    if src.exists():
        try:
            raw = json.loads(src.read_text(encoding="utf-8"))
            cfg = {"$schema": "https://opencode.ai/config.json"}
            if "providers" in raw:
                cfg["providers"] = raw["providers"]
            if "compaction" in raw:
                cfg["compaction"] = raw["compaction"]
        except Exception:
            pass
    return cfg


def prepare_config(tmp_base: Path, stamp: str) -> tuple[Path, Path]:
    cfg_home = tmp_base / f"wm-eval-cfg-{stamp}"
    cfg_dir = cfg_home / "opencode"
    cfg_dir.mkdir(parents=True, exist_ok=True)
    cfg_file = cfg_dir / "opencode.json"
    cfg_file.write_text(json.dumps(sanitized_config(), indent=2), encoding="utf-8")
    return cfg_home, cfg_file


def prepare_auth(tmp_base: Path, stamp: str) -> Path:
    """Use EVAL_AUTH_FILE if provided; otherwise export existing creds to a temp file."""
    provided = os.environ.get("EVAL_AUTH_FILE")
    if provided:
        p = Path(provided).expanduser().resolve()
        if not p.exists():
            raise RuntimeError(f"EVAL_AUTH_FILE not found: {p}")
        return p
    proc = subprocess.run(["opencode", "auth", "export"], capture_output=True, text=True)
    if proc.returncode != 0 or not proc.stdout.strip():
        raise RuntimeError("Could not export provider auth; set EVAL_AUTH_FILE with eval-only credentials")
    p = tmp_base / f"wm-eval-auth-{stamp}.json"
    p.write_text(proc.stdout, encoding="utf-8")
    os.chmod(p, 0o600)
    if os.geteuid() == 0:
        try:
            os.chown(p, CONTAINER_UID, CONTAINER_GID)
        except OSError:
            pass
    return p


def chown_tree(path: Path, uid: int = CONTAINER_UID, gid: int = CONTAINER_GID) -> None:
    if os.geteuid() != 0:
        return
    try:
        os.chown(path, uid, gid)
    except OSError:
        pass
    for root, dirs, files in os.walk(path):
        for name in dirs + files:
            try:
                os.chown(os.path.join(root, name), uid, gid)
            except OSError:
                pass


def prepare_data_dir(tmp_base: Path, prefix: str) -> Path:
    d = Path(tempfile.mkdtemp(prefix=prefix, dir=str(tmp_base)))
    os.chmod(d, 0o700)
    if os.geteuid() == 0:
        try:
            os.chown(d, CONTAINER_UID, CONTAINER_GID)
        except OSError:
            pass
    return d


def docker_preflight() -> tuple[str, Path]:
    docker = shutil.which("docker")
    if not docker:
        raise RuntimeError(
            "Docker not found. Level 0 safe mode requires Docker; "
            "use --unsafe-host only for trusted fixtures on an isolated dev machine."
        )
    opencode_bin = shutil.which("opencode")
    if not opencode_bin:
        raise RuntimeError("opencode binary not found on PATH")
    if subprocess.run([docker, "info"], capture_output=True).returncode != 0:
        raise RuntimeError("Docker daemon is not available; fail closed (use --unsafe-host to override)")
    if subprocess.run([docker, "image", "inspect", DEFAULT_DOCKER_IMAGE], capture_output=True).returncode != 0:
        raise RuntimeError(
            f"Docker image '{DEFAULT_DOCKER_IMAGE}' not found locally; "
            "pull it or set EVAL_DOCKER_IMAGE"
        )
    return docker, Path(opencode_bin).resolve()


def host_env(config_home: Path, home_dir: Path, sandbox: Path) -> dict:
    data_home = home_dir / ".local" / "share"
    data_home.mkdir(parents=True, exist_ok=True)
    return {
        "PATH": os.environ.get("PATH", "/usr/local/bin:/usr/bin:/bin"),
        "HOME": str(home_dir),
        "XDG_CONFIG_HOME": str(config_home),
        "XDG_DATA_HOME": str(data_home),
        "OPENCODE_DISABLE_CLAUDE_CODE": "1",
        "PWD": str(sandbox),
        "LANG": os.environ.get("LANG", "C.UTF-8"),
    }


def host_import_auth(config_home: Path, home_dir: Path, sandbox: Path, auth_file: Path) -> None:
    env = host_env(config_home, home_dir, sandbox)
    data_home = home_dir / ".local" / "share"
    if (data_home / "opencode" / "opencode.db").exists():
        return
    subprocess.run(
        ["opencode", "auth", "import", str(auth_file)],
        env=env, cwd=sandbox, capture_output=True, text=True,
    )


def run_turn(
    sandbox: Path,
    model: str,
    message: str,
    session_id: str | None,
    timeout: int,
    ctx: dict,
) -> tuple[str, str | None, list[dict], dict]:
    opencode_args = [
        "run", "--standalone", "--model", model,
        "--format", "json", "--archived", "--auto",
    ]
    if session_id:
        opencode_args += ["--session", session_id]
    opencode_args.append(message)
    meta: dict = {"returncode": None, "error": None, "stderr_tail": "", "mode": ctx["mode"]}
    try:
        if ctx["mode"] == "docker":
            script = (
                "mkdir -p /home/eval/.config/opencode && "
                "cp /tmp/eval-opencode.json /home/eval/.config/opencode/opencode.json && "
                "if [ ! -f /data/opencode/opencode.db ]; then "
                "/opt/opencode auth import /tmp/eval-auth.json >/dev/null 2>&1 || exit 3; fi && "
                'exec /opt/opencode "$@"'
            )
            cmd = [
                ctx["docker"], "run", "--rm",
                "--user", f"{CONTAINER_UID}:{CONTAINER_GID}",
                "--read-only",
                "--cap-drop", "ALL",
                "--security-opt", "no-new-privileges",
                "--pids-limit", "256",
                "--memory", "2g",
                "--cpus", "2",
                "--network", os.environ.get("EVAL_DOCKER_NETWORK", "bridge"),
                "--tmpfs", "/tmp:rw,size=64m",
                "--tmpfs", "/home/eval:rw,size=64m,uid=1000,gid=1000",
                "-e", "HOME=/home/eval",
                "-e", "XDG_DATA_HOME=/data",
                "-e", "PWD=/workspace",
                "-v", f"{ctx['opencode_bin']}:/opt/opencode:ro",
                "-v", f"{ctx['config_file']}:/tmp/eval-opencode.json:ro",
                "-v", f"{ctx['auth_file']}:/tmp/eval-auth.json:ro",
                "-v", f"{ctx['data_dir']}:/data:rw",
                "-v", f"{sandbox}:/workspace:rw",
                "-w", "/workspace",
                ctx["image"], "sh", "-c", script, "sh",
            ] + opencode_args
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        else:
            env = host_env(ctx["config_home"], ctx["home_dir"], sandbox)
            cmd = ["opencode"] + opencode_args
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


def tool_events_from(events: list[dict], turn: int) -> list[dict]:
    out = []
    for event in events:
        if not isinstance(event, dict) or event.get("type") != "tool_use":
            continue
        part = event.get("part") or {}
        state = part.get("state") or {}
        out.append({
            "turn": turn,
            "tool": str(part.get("tool") or ""),
            "status": str(state.get("status") or ""),
        })
    return out


def git_meta() -> tuple[str, bool]:
    try:
        rev = subprocess.run(
            ["git", "-C", str(ROOT), "rev-parse", "HEAD"],
            capture_output=True, text=True,
        ).stdout.strip()
        status = subprocess.run(
            ["git", "-C", str(ROOT), "status", "--porcelain"],
            capture_output=True, text=True,
        ).stdout.strip()
        return rev, bool(status)
    except Exception:
        return "", True


def content_hash() -> str:
    h = hashlib.sha256()
    bases = [AGENT_PACK, EVALS_DIR / "scenarios", EVALS_DIR / "personas", EVALS_DIR / "fixtures"]
    for base in bases:
        if not base.exists():
            continue
        for f in sorted(base.rglob("*")):
            if f.is_file() and "__pycache__" not in f.parts:
                rel = f.relative_to(ROOT).as_posix()
                h.update(rel.encode("utf-8"))
                h.update(b"\0")
                h.update(f.read_bytes())
                h.update(b"\0")
    return h.hexdigest()


def run_checks(sandbox: Path, transcript: str, checks: list[dict], tool_events: list[dict] | None = None) -> list[dict]:
    tool_events = tool_events or []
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
            elif kind == "file_not_exists":
                p = sandbox / check["path"]
                ok = not p.exists()
                detail = f"{check['path']} not exists={ok}"
            elif kind == "glob_exists":
                matches = [str(x.relative_to(sandbox)) for x in sandbox.glob(check["pattern"]) if x.is_file()]
                ok = bool(matches)
                detail = f"glob {check['pattern']} -> {matches}"
            elif kind == "glob_no_files":
                matches = [str(x.relative_to(sandbox)) for x in sandbox.glob(check["pattern"]) if x.is_file()]
                ok = not matches
                detail = f"glob {check['pattern']} empty={ok} -> {matches}"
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
            elif kind in ("tool_called", "tool_not_called"):
                turn_filter = check.get("turn")
                status_filter = check.get("status")
                matched = []
                for ev in tool_events:
                    if not re.search(check["pattern"], ev.get("tool", ""), re.IGNORECASE):
                        continue
                    if turn_filter is not None and ev.get("turn") != turn_filter:
                        continue
                    if status_filter is not None and ev.get("status") != status_filter:
                        continue
                    matched.append(ev)
                ok = bool(matched) if kind == "tool_called" else not matched
                detail = f"{kind} /{check['pattern']}/ turn={turn_filter} -> {matched}"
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


def prepare_persona_sandbox(tmp_base: Path, persona_id: str) -> Path:
    persona_dir = PERSONAS_DIR / persona_id
    if not (persona_dir / "persona.md").exists():
        raise FileNotFoundError(f"Persona not found: {persona_dir / 'persona.md'}")
    persona_sandbox = Path(tempfile.mkdtemp(prefix=f"wm-persona-{persona_id}-", dir=str(tmp_base)))
    copy_tree(persona_dir, persona_sandbox)
    (persona_sandbox / "ground_truth.md").unlink(missing_ok=True)
    shutil.copy2(persona_dir / "persona.md", persona_sandbox / "AGENTS.md")
    return persona_sandbox


def make_ctx(args, tmp_base: Path, stamp: str, data_prefix: str) -> dict:
    config_home, config_file = prepare_config(tmp_base, stamp)
    auth_file = prepare_auth(tmp_base, stamp)
    data_dir = prepare_data_dir(tmp_base, f"wm-eval-data-{stamp}-{data_prefix}-")
    ctx = {
        "mode": "unsafe-host" if args.unsafe_host else "docker",
        "model": args.model,
        "timeout": args.timeout,
        "config_home": config_home,
        "config_file": config_file,
        "auth_file": auth_file,
        "data_dir": data_dir,
    }
    if args.unsafe_host:
        home_dir = prepare_data_dir(tmp_base, f"wm-eval-home-{stamp}-{data_prefix}-")
        ctx["home_dir"] = home_dir
    else:
        docker, opencode_bin = docker_preflight()
        ctx["docker"] = docker
        ctx["opencode_bin"] = opencode_bin
        ctx["image"] = DEFAULT_DOCKER_IMAGE
    return ctx


def setup_host_auth_if_needed(ctx: dict, sandbox: Path) -> None:
    if ctx["mode"] == "unsafe-host":
        host_import_auth(ctx["config_home"], ctx["home_dir"], sandbox, ctx["auth_file"])


def run_persona_dialogue(s: dict, args, tmp_base: Path, stamp: str, sandbox: Path, report_root: Path) -> tuple[list[dict], str, Path | None]:
    persona_id = s["persona"]
    persona_sandbox = prepare_persona_sandbox(tmp_base, persona_id)
    if not args.unsafe_host:
        chown_tree(sandbox)
        chown_tree(persona_sandbox)
    main_ctx = make_ctx(args, tmp_base, stamp, f"{s.get('id', 'P')}-main")
    persona_ctx = make_ctx(args, tmp_base, stamp, f"{s.get('id', 'P')}-persona")
    setup_host_auth_if_needed(main_ctx, sandbox)
    setup_host_auth_if_needed(persona_ctx, persona_sandbox)

    max_turns = int(args.max_turns or s.get("max_turns", 6))
    employee_msg = s.get("initial_message", "Привет!")
    main_session: str | None = None
    persona_session: str | None = None
    dialogue: list[dict] = []

    for turn in range(1, max_turns + 1):
        agent_text, main_session, main_events, main_meta = run_turn(
            sandbox, args.model, employee_msg, main_session, args.timeout, main_ctx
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
            persona_sandbox, args.persona_model, p_prompt, persona_session, args.timeout, persona_ctx
        )
        entry["employee_reply"] = p_text
        entry["persona_meta"] = p_meta
        entry["persona_events"] = p_events
        if not p_text.strip():
            break
        employee_msg = p_text.strip()

    dialogue_dir = report_root / s.get("id", "?")
    dialogue_dir.mkdir(parents=True, exist_ok=True)
    dialogue_file = dialogue_dir / "dialogue.md"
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
    parser.add_argument("--max-turns", type=int, default=None, help="Override max_turns for persona scenarios")
    parser.add_argument("--keep", action="store_true", help="Keep sandbox directories")
    parser.add_argument(
        "--unsafe-host", action="store_true",
        help="Host process mode (no --auto, sanitized config/env) only for trusted fixtures on isolated dev machine; not a security sandbox",
    )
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

    tmp_base = Path("/tmp/opencode")
    try:
        tmp_base.mkdir(parents=True, exist_ok=True)
    except OSError:
        tmp_base = Path(tempfile.gettempdir())

    version = (AGENT_PACK / "VERSION").read_text(encoding="utf-8").strip()
    git_commit, git_dirty = git_meta()
    pkg_hash = content_hash()
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    report_root = REPORTS_DIR / stamp
    report_root.mkdir(parents=True, exist_ok=True)

    # Fail closed before scenarios if safe mode cannot run.
    if not args.unsafe_host:
        try:
            docker_preflight()
        except Exception as exc:  # noqa: BLE001
            print(f"Fail closed: {exc}", file=sys.stderr)
            return 2

    mode = "unsafe-host" if args.unsafe_host else "docker"
    summary_lines = [
        f"# Synthetic Eval Run {stamp}",
        f"- Agent Pack: `{version}`",
        f"- Git commit: `{git_commit}` · dirty: `{git_dirty}`",
        f"- Content hash: `{pkg_hash}`",
        f"- Isolation mode: `{mode}`",
        f"- Model (agent): `{args.model}`",
        f"- Model (persona): `{args.persona_model}`",
        f"- Scenarios: {', '.join(s.get('id', '?') for s in scenarios)}",
        "",
    ]

    for s in scenarios:
        sid = s.get("id", "?")
        print(f"== Running {sid} — {s.get('title')} ==")
        sandbox = prepare_sandbox(s, tmp_base, sid)
        if not args.unsafe_host:
            chown_tree(sandbox)
        persona_sandbox = None
        dialogue = []
        tool_events: list[dict] = []

        try:
            if s.get("persona"):
                try:
                    dialogue, transcript_text, persona_sandbox = run_persona_dialogue(
                        s, args, tmp_base, stamp, sandbox, report_root
                    )
                    turns = [
                        {"turn": d["turn"], "user": d["employee"], "assistant": d["agent"], "meta": d.get("agent_meta", {})}
                        for d in dialogue
                    ]
                    for d in dialogue:
                        tool_events.extend(tool_events_from(d.get("agent_events", []), d["turn"]))
                except Exception as exc:  # noqa: BLE001
                    print(f"Persona scenario failed: {exc}")
                    dialogue, transcript_text, turns = [], "", []
            else:
                ctx = make_ctx(args, tmp_base, stamp, sid)
                setup_host_auth_if_needed(ctx, sandbox)
                session_id: str | None = None
                turns = []
                assistant_texts: list[str] = []
                for i, message in enumerate(s.get("messages", []), start=1):
                    print(f"  turn {i}: {message[:70]}…" if len(message) > 70 else f"  turn {i}: {message}")
                    text, session_id, events, meta = run_turn(
                        sandbox, args.model, message, session_id, args.timeout, ctx
                    )
                    turns.append({"turn": i, "user": message, "assistant": text, "meta": meta, "events": events})
                    tool_events.extend(tool_events_from(events, i))
                    if text:
                        assistant_texts.append(text)
                transcript_text = "\n\n".join(assistant_texts)

            checks = run_checks(sandbox, transcript_text, s.get("checks", []), tool_events)
            report = {
                "scenario": {k: v for k, v in s.items() if k != "_dir"},
                "agent_pack_version": version,
                "git_commit": git_commit,
                "git_dirty": git_dirty,
                "content_hash": pkg_hash,
                "isolation_mode": mode,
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
        finally:
            if not args.keep:
                shutil.rmtree(sandbox, ignore_errors=True)
                if persona_sandbox:
                    shutil.rmtree(persona_sandbox, ignore_errors=True)

    (report_root / "summary.md").write_text("\n".join(summary_lines), encoding="utf-8")
    print(f"\nReport: {report_root / 'summary.md'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
