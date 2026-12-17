"""Project-local Codex hooks and an allowlisted, single-execution shell adapter."""
import json
import os
from pathlib import Path
import re
import shutil
import shlex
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
TEST = rf"(?:{PATH}\.test|(?:{PATH}/)?\*\.test)\.(?:cjs|mjs|js)"
# Only literals with identical shell and argv semantics. No expressions or substitutions.
TERM = r"(?:[a-zA-Z0-9_][a-zA-Z0-9_.-]*|'[\w.][\w. |:-]*')"
LOCATION = rf"Set-Location (?:-LiteralPath )?({PATH})"
READ = rf"Get-Content {PATH}(?: -First [0-9]{{1,6}}| \| Select-Object(?: -Skip [0-9]{{1,6}})? -First [0-9]{{1,6}})?"


def classify(cmd):
    if not isinstance(cmd, str) or len(cmd) > 3000:
        return None
    if cmd == "git status":
        return "status"
    if re.fullmatch(rf"git diff(?: --(?:cached|staged))?(?: -U\d{{1,3}})?(?: --(?: {PATH})+)?", cmd):
        return "diff"
    if re.fullmatch(rf"node --test(?: --test-reporter=tap)?(?: --test-name-pattern {TERM})?(?: {TEST})*", cmd):
        return "tap"
    if re.fullmatch(rf"rg -n(?: -i)? {TERM}(?: {PATH})*(?: -g '\*\.[a-zA-Z0-9_.-]+')?", cmd):
        return "search"
    if re.fullmatch(rf"Get-Content (?:Logs|TestResults)/{PATH}\.(?:xml|log)", cmd):
        return "unity" if cmd.endswith(".xml") else "log"
    return None


def search_paths(args):
    paths = args[4 if args[2] == "-i" else 3:]
    return paths[:-2] if "-g" in paths else paths


def route(cmd, cwd):
    """Keep PowerShell in charge of the prefix. Only wrap a final literal search."""
    mode = classify(cmd)
    if mode:
        return "", cmd, mode
    if not isinstance(cmd, str) or len(cmd) > 3000 or not cmd.isascii():
        return None
    parts = re.split(r"; *", cmd)
    if not 2 <= len(parts) <= 6 or classify(parts[-1]) != "search":
        return None
    # Require explicit search paths. No implicit stdin in a compound command.
    paths = search_paths(shlex.split(parts[-1]))
    if not paths:
        return None
    location = re.fullmatch(LOCATION, parts[0])
    directory = cwd
    if location:
        directory = (cwd/location[1]).resolve()
        if not directory.is_relative_to(ROOT) or not directory.is_dir():
            return None
    if len(paths) == 1 and (directory/paths[0]).is_file():
        return None
    for part in parts[1 if location else 0:-1]:
        if re.fullmatch(READ, part):
            continue
        if classify(part) != "search" or not search_paths(shlex.split(part)):
            return None
    return cmd[:-len(parts[-1])], parts[-1], "search_location" if location else "search_batch"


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


def search(text):
    """Remove repeated path prefixes, preserving order, line numbers and every hit."""
    lines = []
    previous = None
    hits = 0
    for line in text.removesuffix("\n").split("\n"):
        match = re.fullmatch(r"((?:[A-Za-z]:[\\/])?[^:\r\x00]+):([0-9]+:.*)", line)
        if not match:
            raise ValueError("unrecognized rg output")
        if match[1] != previous:
            previous = match[1]
            lines.append(previous)
        lines.append(match[2])
        hits += 1
    return {"matches": hits}, lines, False


def render(mode, raw, code, selected=False):
    text = raw.decode("utf-8-sig").replace("\r\n", "\n")
    parser = dict(diff=views.diff, status=status, tap=views.tap, unity=views.unity, log=views.log,
                  search=search)[mode]
    counts, lines, failed = parser(text)
    if mode == "tap" and bool(code) != failed:
        raise ValueError("runner disagrees with TAP")
    if mode == "tap" and selected:
        # Preserve the names of matching tests to make filter mistakes visible.
        lines.extend(line for line in text.splitlines()
                     if line.startswith("ok ") and not re.search(r" # (SKIP|TODO)\b", line, re.I))
    if mode == "unity" and failed:
        counts["failed_run"] = True
    return "\n".join([" ".join(f"{k}={v}" for k, v in counts.items()), *lines])+"\n"


def run(cmd, session=None, family=None):
    mode = classify(cmd)
    if not mode:
        raise ValueError("unsupported command")
    args = shlex.split(cmd)
    paths = search_paths(args) if mode == "search" else []
    single = len(paths) == 1 and Path(paths[0]).is_file()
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
    size = len(raw)
    reason = "runner_error" if code and mode != "tap" else "no_saving"
    try:
        # rg omits the filename for one explicit file. Its contents may themselves
        # start with digits and a colon, so never infer the format from hits alone.
        if mode == "search" and code == 1 and not raw:
            reason = "no_match"
        if reason == "no_saving" and not single:
            output = render(mode, raw, code, "--test-name-pattern" in args).encode("utf8")
            folder = STORE/"raw"
            path = folder/(uuid4().hex+".txt")
            header = (f"view={mode} exit={code} bytes={len(raw)} summary_bytes={len(output)} "
                      f"original={path.relative_to(ROOT).as_posix()}\n").encode()
            if len(header)+len(output) < len(raw):
                prepare(folder)
                with path.open("xb") as f:
                    f.write(raw)
                raw = header + output
                reason = "filtered"
    except OSError:
        reason = "storage_error"
    except Exception:
        # A filter failure must never mask the command result.
        reason = "parser_fallback"
    if session:
        task_usage.record_filter(STORE, session, family or mode, reason, size, len(raw))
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
        plan = route(cmd, Path(event["cwd"]))
        if not plan:
            task_usage.record_filter(STORE, session, *task_usage.skipped_command(cmd),
                                     shape=os.environ.get("CINDARS_OBSERVED_SHAPE"))
            return
        prefix, suffix, mode = plan
        if os.getenv("CINDARS_RAW_OUTPUT") == "1":
            task_usage.record_filter(STORE, session, mode, "disabled")
            return
        if not shutil.which("python.exe") or not re.fullmatch(r"[A-Za-z0-9._:/ -]+", HERE.as_posix()):
            return
        script = (HERE/"context_automation.py").as_posix()
        task_usage.record_filter(STORE, session, mode, "routed")
        flag = f" --{mode}" if prefix else ""
        rewritten = f'{prefix}python.exe -I -B "{script}" run-session {session}{flag} {suffix}'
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
    if sys.argv[1:2] in (["run"], ["run-session"]):
        session = sys.argv[2] if sys.argv[1] == "run-session" else None
        args = sys.argv[3:] if session else sys.argv[2:]
        family = args.pop(0)[2:] if args[:1] in (["--search_location"], ["--search_batch"]) else None
        command = " ".join("'" + a + "'" if re.search(r"[ |:]|[^\x00-\x7f]", a)
                           or (args[0] == "rg" and a.startswith((".", "*"))) else a for a in args)
        sys.exit(run(command, session, family))
    try:
        hook(json.load(sys.stdin))
    except Exception:
        print("Context automation unavailable. Original command unchanged.", file=sys.stderr)
