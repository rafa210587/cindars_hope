"""Aggregate local Codex per-response usage without exporting prompts or tool content."""
import argparse
from collections import Counter, defaultdict
import json
import os
from pathlib import Path
import re
import sys

FIELDS = ("input_tokens", "cached_input_tokens", "output_tokens", "reasoning_output_tokens")


def counters(usage):
    values = [usage[k] for k in FIELDS]
    if any(type(v) is not int or v < 0 for v in values) or values[1] > values[0]:
        raise ValueError("invalid usage")
    return Counter(dict(zip(FIELDS, values)))


def summarize(values):
    inp, cached, out, reasoning = (values[k] for k in FIELDS)
    return dict(responses=values["responses"], input=inp, cached=cached,
                uncached=inp-cached, output=out, reasoning=reasoning, total=inp+out)


def collect(folder, thread, project):
    if not re.fullmatch(r"[a-fA-F0-9-]{32,36}", thread):
        raise ValueError("Set CODEX_THREAD_ID or supply --thread UUID")
    roots = list(folder.glob(f"*/*/*/rollout-*-{thread}.jsonl"))
    if len(roots) != 1:
        raise ValueError("Expected one local session for this thread")
    root = roots[0]
    tasks = {}
    groups = defaultdict(lambda: defaultdict(Counter))
    seen = set()
    totals = defaultdict(Counter)
    reported = {}
    warnings = Counter()
    # Include reused agents even if they started before the selected turn.
    first_day = root.parent.relative_to(folder).parts
    paths = (p for p in folder.glob("*/*/*/rollout-*.jsonl")
             if p != root and p.parent.relative_to(folder).parts >= first_day)
    for path in [root, *paths]:
        try:
            with path.open("rb") as stream:
                meta = json.loads(stream.readline())["payload"]
                if path == root:
                    if (meta["id"] != thread or not Path(meta["cwd"]).resolve().is_relative_to(project.resolve())
                            or meta.get("session_id") != thread):
                        raise ValueError("Use the main thread of this project")
                elif meta.get("session_id") != thread:
                    continue
                owner = meta["id"]
                for line in stream:
                    if b'token_usage_record' not in line and (
                            path != root or not any(k in line for k in
                            (b'task_started', b'task_complete', b'turn_aborted'))):
                        continue
                    try:
                        obj = json.loads(line)
                        p = obj["payload"]
                        if obj["type"] == "event_msg" and path == root:
                            if p.get("type") == "task_started":
                                tasks[p["turn_id"]] = "partial"
                            elif p.get("type") in ("task_complete", "turn_aborted"):
                                if p.get("turn_id") in tasks:
                                    tasks[p["turn_id"]] = p["type"]
                        if obj["type"] != "token_usage_record" or p.get("thread_id") != owner:
                            continue
                        turn = p["root_turn_id"]
                        if p["session_id"] != thread or turn not in tasks:
                            continue
                        response = p["response_id"]
                        if not response:
                            raise ValueError("missing response ID")
                        if response in seen:
                            continue
                        values = counters(p["usage"])
                        key = (owner, p["turn_id"])
                        reported[key] = counters(p["turn_token_usage"])
                        totals[key].update(values)
                        seen.add(response)
                        group = ("review" if p.get("model") == "codex-auto-review"
                                 else "main" if owner == thread else "agent")
                        values["responses"] = 1
                        groups[turn][group].update(values)
                    except (ValueError, KeyError, TypeError, AttributeError):
                        warnings["invalid_records"] += 1
        except (OSError, KeyError, json.JSONDecodeError):
            if path == root:
                raise
            warnings["unreadable_files"] += 1
    if not tasks:
        raise ValueError("No attributed tasks in this session")
    for key in totals:
        if totals[key] != reported[key]:
            warnings["turn_mismatch"] += 1
    rows = []
    for turn, state in tasks.items():
        parts = groups[turn]
        if not parts["main"]:
            warnings["missing_main_usage"] += 1
        rows.append(dict(turn=turn, state=state, main=summarize(parts["main"]),
                         agent=summarize(parts["agent"]), review=summarize(parts["review"]),
                         work=summarize(parts["main"] + parts["agent"])))
    return dict(thread=thread, warnings=dict(warnings), tasks=rows)


def coverage(folder, project, since):
    """Check observed project session events since installation, not just configuration."""
    store = project/"Logs"/"harness"
    sessions = []
    unreadable = 0
    markers = ("sessions", "shell", "usage", "incomplete")
    observed = {p.stem for name in markers for p in (store/name).glob("*.json")
                if p.stat().st_mtime >= since}
    for path in folder.glob("*/*/*/rollout-*.jsonl"):
        try:
            # An open Windows writer can leave LastWriteTime stale until close.
            if (path.stat().st_mtime < since and os.getenv("CODEX_THREAD_ID") != path.stem[-36:]
                    and path.stem[-36:] not in observed):
                continue
            with path.open("rb") as stream:
                meta = json.loads(stream.readline())["payload"]
                session = meta["id"]
                if (session != meta.get("session_id") or not re.fullmatch(r"[a-fA-F0-9-]{32,36}", session)
                        or not Path(meta["cwd"]).resolve().is_relative_to(project.resolve())):
                    continue
                completed = set()
                for line in stream:
                    if b'task_complete' in line:
                        event = json.loads(line)
                        if event.get("type") == "event_msg" and event["payload"].get("type") == "task_complete":
                            completed.add(event["payload"]["turn_id"])
            row = dict(session=session, completed=len(completed))
            turns = set()
            for name in markers:
                marker = store/name/(session+".json")
                row[name] = False
                if marker.is_file() and marker.stat().st_mtime >= since:
                    data = json.loads(marker.read_text(encoding="utf8"))
                    row[name] = data.get("thread", data.get("session")) == session
                    if name == "usage" and row[name]:
                        turns = {t["turn"] for t in data["tasks"] if t["main"]["responses"]}
            row["missing_usage"] = len(completed-turns)
            sessions.append(row)
        except (OSError, KeyError, TypeError, ValueError):
            unreadable += 1
    return dict(sessions=sessions, unreadable=unreadable)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--thread", default=os.getenv("CODEX_THREAD_ID", ""))
    parser.add_argument("--all", action="store_true", help="Show every recorded user turn")
    parser.add_argument("--coverage", action="store_true", help="Audit sessions active since hooks.json changed")
    args = parser.parse_args()
    folder = Path(os.getenv("CODEX_HOME") or Path.home()/".codex")/"sessions"
    try:
        project = Path(__file__).resolve().parents[2]
        if args.coverage:
            report = coverage(folder, project, (project/".codex/hooks.json").stat().st_mtime)
            print(json.dumps(report, separators=(",", ":")))
            return 2 if (report["unreadable"] or not report["sessions"] or
                         any(not r["sessions"] or r["missing_usage"] or r["incomplete"]
                             for r in report["sessions"])) else 0
        result = collect(folder, args.thread, project)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(f"Usage unavailable: {exc}", file=sys.stderr)
        return 2
    if not args.all:
        result["tasks"] = result["tasks"][-1:]
    print(json.dumps(result, separators=(",", ":")))
    return 2 if result["warnings"] else 0


if __name__ == "__main__":
    sys.exit(main())
