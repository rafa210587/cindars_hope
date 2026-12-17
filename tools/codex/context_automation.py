"""Project-local Codex hooks and an allowlisted, single-execution shell adapter."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from uuid import uuid4

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import harness_filter as views
import task_usage

ROOT = HERE.parents[1]
STORE = ROOT/"Logs"/"harness"
UUID = r"[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}"
PATH = r"[a-zA-Z0-9_][a-zA-Z0-9_.-]*(?:/[a-zA-Z0-9_][a-zA-Z0-9_.-]*)*"


def classify(cmd):
    if not isinstance(cmd, str) or len(cmd) > 3000:
        return None
    if cmd == "git status":
        return "status"
    if re.fullmatch(rf"git diff(?: --cached)?(?: --(?: {PATH})+)?", cmd):
        return "diff"
    if re.fullmatch(rf"node --test(?: --test-reporter=tap)?(?: {PATH}\.test\.(?:cjs|mjs|js))*", cmd):
        return "tap"
    if re.fullmatch(rf"Get-Content (?:Logs|TestResults)/{PATH}\.(?:xml|log)", cmd):
        return "unity" if cmd.endswith(".xml") else "log"
    return None


def prepare(directory):
    if not directory.resolve().is_relative_to(ROOT):
        raise ValueError("outside workspace")
    directory.mkdir(parents=True, exist_ok=True)


def save(folder, name, value):
    prepare(folder)
    dest = folder/(name+".json")
    temp = folder/(uuid4().hex+".tmp")
    with temp.open("x", encoding="utf8") as handle:
        json.dump(value, handle, separators=(",", ":"))
    temp.replace(dest)


def status(text):
    # Keep branch, conflicts, operation hints and tracked paths. Collapse only untracked lists.
    lines = text.splitlines()
    start = lines.index("Untracked files:") + 1
    paths = []
    retained = lines[:start]
    for line in lines[start:]:
        if line.startswith("\t"):
            paths.append(line)
        else:
            retained.append(line)
    retained[start:start] = paths[:5]
    return {"untracked_entries": len(paths), "omitted": max(0, len(paths)-5)}, retained, False


def render(mode, raw, code):
    text = raw.decode("utf-8-sig").replace("\r\n", "\n")
    parser = dict(diff=views.diff, status=status, tap=views.tap, unity=views.unity, log=views.log)[mode]
    counts, lines, failed = parser(text)
    if mode == "tap" and bool(code) != failed:
        raise ValueError("runner disagrees with TAP")
    if mode == "unity" and failed:
        counts["failed_run"] = True
    return "\n".join([" ".join(f"{k}={v}" for k, v in counts.items()), *lines])+"\n"


def run(cmd):
    mode = classify(cmd)
    if not mode:
        raise ValueError("unsupported command")
    args = cmd.split()
    if mode in ("log", "unity"):
        path = Path(args[1])
        if not path.resolve().is_relative_to(ROOT) or not path.is_file():
            raise ValueError("outside project")
        raw, code = path.read_bytes(), 0
    else:
        if mode == "tap" and "--test-reporter=tap" not in args:
            args.insert(2, "--test-reporter=tap")
        # No shell, no second execution on parser failure. Stderr stays visible.
        result = subprocess.run(args, stdout=subprocess.PIPE)
        raw, code = result.stdout, result.returncode
    try:
        if len(raw) > 1024 and (code == 0 or mode == "tap"):
            output = render(mode, raw, code).encode("utf8")
            folder = STORE/"raw"
            path = folder/(uuid4().hex+".txt")
            header = (f"view={mode} exit={code} bytes={len(raw)} summary_bytes={len(output)} "
                      f"original={path.relative_to(ROOT).as_posix()}\n").encode()
            if len(header)+len(output) < len(raw):
                prepare(folder)
                with path.open("xb") as f:
                    f.write(raw)
                raw = header + output
    except Exception:
        # A filter failure must never mask the command result.
        pass
    sys.stdout.buffer.write(raw)
    return code


def hook(event):
    kind = event.get("hook_event_name")
    session = event.get("session_id", "")
    if not re.fullmatch(UUID, session) or not Path(event["cwd"]).resolve().is_relative_to(ROOT):
        return
    if kind == "PreToolUse":
        if event.get("tool_name") not in ("Bash", "PowerShell", "shell", "exec_command"):
            return
        if not (STORE/"shell"/(session+".json")).exists():
            save(STORE/"shell", session, dict(session=session, event=kind))
        cmd = event.get("tool_input", {}).get("command")
        if not classify(cmd) or os.getenv("CINDARS_RAW_OUTPUT") == "1":
            return
        if not shutil.which("python.exe") or not re.fullmatch(r"[A-Za-z0-9._:/ -]+", HERE.as_posix()):
            return
        script = (HERE/"context_automation.py").as_posix()
        rewritten = f'python.exe -I -B "{script}" run {cmd}'
        print(json.dumps({"hookSpecificOutput": {"hookEventName": kind,
                         "permissionDecision": "allow", "updatedInput": {"command": rewritten}}}))
    elif kind == "SessionStart":
        save(STORE/"sessions", session, dict(session=session, event=kind))
    elif kind == "Stop":
        turn = event.get("turn_id", "")
        if not re.fullmatch(UUID, turn):
            return
        folder = Path(os.getenv("CODEX_HOME") or Path.home()/".codex")/"sessions"
        try:
            data = task_usage.collect(folder, session, ROOT)
            if not any(row["turn"] == turn for row in data["tasks"]):
                data["warnings"]["missing_stop_turn"] = 1
        except (OSError, KeyError, TypeError, ValueError):
            data = dict(thread=session, warnings={"usage_unavailable": 1}, tasks=[])
        data["stop_turn"] = turn
        # Refresh earlier partial turns when later turns have been recorded.
        save(STORE/("incomplete" if data["warnings"] else "usage"), session, data)


if __name__ == "__main__":
    if sys.argv[1:2] == ["run"]:
        sys.exit(run(" ".join(sys.argv[2:])))
    try:
        hook(json.load(sys.stdin))
    except Exception:
        print("Context automation unavailable. Original command unchanged.", file=sys.stderr)
