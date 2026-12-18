"""Aggregate local Codex per-response usage without exporting prompts or tool content."""
import argparse
from datetime import datetime, timezone
from collections import Counter, defaultdict
import hashlib
import json
import os
from pathlib import Path
import re
import sys

FIELDS = ("input_tokens", "cached_input_tokens", "output_tokens", "reasoning_output_tokens")


def skipped_command(cmd):
    """Categorize without storing commands, arguments or output."""
    cmd = cmd if isinstance(cmd, str) else ""
    family = next((name for name, pattern in (
        ("tap", r"\bnode(?:\.exe)? --test\b"), ("diff", r"\bgit diff\b"),
        ("status", r"\bgit status\b"), ("read", r"\bGet-Content\b"),
        ("search", r"\brg\b"), ("node", r"\bnode\b"))
        if re.search(pattern, cmd, re.I)), "other")
    return family, "compound" if re.search(r"[;|\n&<>]", cmd) else "unsupported"


def record_filter(store, session, family, reason, size=0, returned=0, shape=None):
    """Best-effort local metrics. A failed write cannot suppress a tool result."""
    if not re.fullmatch(r"[a-fA-F0-9-]{36}", session):
        return
    try:
        now = datetime.now(timezone.utc)
        path = store/"filters"/(now.date().isoformat()+"-"+session+".jsonl")
        if not path.resolve().is_relative_to(store.parent.parent.resolve()):
            return
        path.parent.mkdir(parents=True, exist_ok=True)
        event = dict(utc=now.isoformat(timespec="seconds"), mode=family, reason=reason,
                     raw_bytes=size, returned_bytes=returned)
        if shape and re.fullmatch(
                r"(?:read|search|git|tap|inventory|text_search)_(?:range|tail|match|multi)|read_batch|mixed_batch|"
                r"node_(?:inline|check|script|other)|inventory|text_search|git_other|change_directory|"
                r"python|process|environment|"
                r"simple|other|empty|oversize|unsupported|other_pipeline|dynamic|redirect|"
                r"write|parse_error|observer_error", shape):
            event["ast"] = shape
            event["ast_version"] = 2
        with path.open("ab") as stream:
            stream.write((json.dumps(event, separators=(",", ":"))+"\n").encode())
    except (OSError, RuntimeError):
        return


def filter_report(store):
    report = defaultdict(Counter)
    observed = Counter()
    current = Counter()
    invalid = 0
    for path in (store/"filters").glob("*.jsonl"):
        with path.open("rb") as stream:
            for line in stream:
                try:
                    event = json.loads(line)
                    delta = event["raw_bytes"] - event["returned_bytes"]
                    report[event["mode"]].update({event["reason"]: 1, "saved_bytes": delta})
                    if "ast" in event:
                        observed[event["ast"]] += 1
                        if event.get("ast_version") == 2:
                            current[event["ast"]] += 1
                except (TypeError, KeyError, ValueError):
                    invalid += 1
    return dict(modes=report, observed_ast=observed, observed_ast_v2=current, invalid=invalid)


def counters(usage):
    values = [usage[k] for k in FIELDS]
    if any(type(v) is not int or v < 0 for v in values) or values[1] > values[0]:
        raise ValueError("invalid usage")
    return Counter(dict(zip(FIELDS, values)))


def summarize(values):
    inp, cached, out, reasoning = (values[k] for k in FIELDS)
    return dict(responses=values["responses"], input=inp, cached=cached,
                uncached=inp-cached, output=out, reasoning=reasoning, total=inp+out)


def local_turn(turn, origin, tasks, parents, by_origin):
    """Walk local ancestry first. A shared external origin alone need not be unique."""
    visited = set()
    while turn and turn not in visited:
        if turn in tasks:
            return turn
        visited.add(turn)
        turn = parents.get(turn)
    candidates = by_origin.get(origin, ())
    if len(candidates) == 1:
        return next(iter(candidates))
    return None


def review_action(payload):
    """Read only the final approval envelope. No command or digest leaves collect()."""
    if payload.get("role") != "user":
        return None
    blocks = payload.get("content")
    if not isinstance(blocks, list):
        return None
    for i in reversed(range(len(blocks)-2)):
        try:
            if (blocks[i]["text"].strip() != "Planned action JSON:" or
                    blocks[i+2]["text"].strip() != ">>> APPROVAL REQUEST END"):
                continue
            action = json.loads(blocks[i+1]["text"])
            argv = action.get("command")
            if not isinstance(argv, list) or not argv or not all(isinstance(a, str) for a in argv):
                return None
            cmd = argv[-1].lower().replace("\\", "/")
            family = ("browser" if re.search(r"\bnavegador\.cjs\b", cmd) else
                      "node" if re.search(r"\bnode(?:\.exe)?\b", cmd) else "other_shell")
            return family, hashlib.sha256(json.dumps(action, sort_keys=True).encode()).digest()
        except (KeyError, TypeError, ValueError, AttributeError):
            continue
    return None


def collect(folder, thread, project):
    if not re.fullmatch(r"[a-fA-F0-9-]{32,36}", thread):
        raise ValueError("Set CODEX_THREAD_ID or supply --thread UUID")
    roots = list(folder.glob(f"*/*/*/rollout-*-{thread}.jsonl"))
    if len(roots) != 1:
        raise ValueError("Expected one local session for this thread")
    root = roots[0]
    tasks = {}
    origins = {}
    parents = {}
    pending = defaultdict(Counter)
    initial = {}
    actions = {}
    pauses = {}
    previous = {}
    compacted = Counter()
    groups = defaultdict(lambda: defaultdict(Counter))
    workers = defaultdict(lambda: defaultdict(Counter))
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
                guardian = meta.get("source") == {"subagent": {"other": "guardian"}}
                active = None
                for line in stream:
                    if guardian and b'Planned action JSON:' in line and active:
                        try:
                            action = review_action(json.loads(line)["payload"])
                            if action:
                                actions[owner, active] = action
                        except (ValueError, KeyError, TypeError, AttributeError):
                            pass
                    if path == root and active and b'"compacted"' in line[:120]:
                        try:
                            if json.loads(line).get("type") == "compacted":
                                compacted[active] += 1
                        except (ValueError, AttributeError):
                            pass
                    if (b'token_usage_record' not in line and b'task_started' not in line
                            and (path != root or not any(k in line for k in
                                 (b'task_complete', b'turn_aborted')))):
                        continue
                    try:
                        obj = json.loads(line)
                        p = obj["payload"]
                        if obj["type"] == "event_msg" and p.get("type") == "task_started":
                            local = p["turn_id"]
                            active = local
                            attribution = p.get("turn_attribution") or {}
                            if attribution.get("parent_turn_id"):
                                parents[local] = attribution["parent_turn_id"]
                            if path == root:
                                tasks[local] = "partial"
                                origins[local] = p.get("root_turn_id") or attribution.get("root_turn_id") or local
                            continue
                        if obj["type"] == "event_msg" and path == root:
                            if p.get("type") in ("task_complete", "turn_aborted"):
                                if p.get("turn_id") in tasks:
                                    tasks[p["turn_id"]] = p["type"]
                        if obj["type"] != "token_usage_record" or p.get("thread_id") != owner:
                            continue
                        if p["session_id"] != thread:
                            continue
                        origin = p["root_turn_id"]
                        if owner == thread and p["turn_id"] in tasks and origin:
                            origins[p["turn_id"]] = origin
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
                        bucket = (owner, p["turn_id"], origin, group)
                        if group == "agent":
                            try:
                                stamp = datetime.fromisoformat(obj["timestamp"].replace("Z", "+00:00"))
                                if bucket not in initial and owner in previous:
                                    gap = int((stamp-previous[owner]).total_seconds())
                                    if gap >= 0:
                                        pauses[bucket] = gap
                                previous[owner] = stamp
                            except (KeyError, ValueError, TypeError, AttributeError, OverflowError):
                                pass
                        pending[bucket].update(values)
                        initial.setdefault(bucket, values["input_tokens"] - values["cached_input_tokens"])
                    except (ValueError, KeyError, TypeError, AttributeError):
                        warnings["invalid_records"] += 1
        except (OSError, KeyError, json.JSONDecodeError):
            if path == root:
                raise
            warnings["unreadable_files"] += 1
    if not tasks:
        raise ValueError("No attributed tasks in this session")
    by_origin = defaultdict(set)
    for local, origin in origins.items():
        by_origin[origin].add(local)
    # Resolve only after reading every file. Review logs can precede their parent agent.
    reviews = defaultdict(Counter)
    checked = defaultdict(set)
    for (owner, local, origin, group), values in pending.items():
        turn = local_turn(local, origin, tasks, parents, by_origin)
        if turn is None or origins[turn] != origin:
            warnings["unattributed_responses"] += values["responses"]
            continue
        groups[turn][group].update(values)
        if group != "main":
            worker = workers[turn][group, owner]
            worker.update(values)
            worker["first_uncached"] += initial[owner, local, origin, group]
            worker["turns"] += 1
            bucket = (owner, local, origin, group)
            if group == "agent":
                worker["peak_first_uncached"] = max(worker["peak_first_uncached"], initial[bucket])
                if bucket in pauses:
                    worker["max_gap_seconds"] = max(worker["max_gap_seconds"], pauses[bucket])
            elif (owner, local) in actions:
                family, digest = actions[owner, local]
                reviews[turn][family] += 1
                if digest in checked[turn]:
                    reviews[turn]["repeated_requests"] += 1
                checked[turn].add(digest)
    for key in totals:
        if totals[key] != reported[key]:
            warnings["turn_mismatch"] += 1
    rows = []
    for turn, state in tasks.items():
        parts = groups[turn]
        if not parts["main"]:
            warnings["missing_main_usage"] += 1
        breakdown = [dict(group=kind, thread=owner, turns=values["turns"],
                          first_uncached=values["first_uncached"], **summarize(values),
                          **({k: values[k] for k in ("peak_first_uncached", "max_gap_seconds")
                              if k in values}))
                     for (kind, owner), values in workers[turn].items()]
        breakdown.sort(key=lambda d: d["uncached"] + d["output"], reverse=True)
        rows.append(dict(turn=turn, root_turn_id=origins[turn], state=state,
                         main_compactions=compacted[turn], review_requests=dict(reviews[turn]),
                         workers=breakdown, main=summarize(parts["main"]),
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
            if row["incomplete"] and row["usage"] and not row["missing_usage"]:
                # Retain the diagnostic file, but a newer verified snapshot supersedes it.
                row["incomplete"] = ((store/"incomplete"/(session+".json")).stat().st_mtime_ns >=
                                     (store/"usage"/(session+".json")).stat().st_mtime_ns)
            sessions.append(row)
        except (OSError, KeyError, TypeError, ValueError):
            unreadable += 1
    return dict(sessions=sessions, unreadable=unreadable)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--thread", default=os.getenv("CODEX_THREAD_ID", ""))
    parser.add_argument("--all", action="store_true", help="Show every recorded user turn")
    parser.add_argument("--workers", action="store_true", help="Include per-agent and per-review breakdowns")
    parser.add_argument("--filters", action="store_true", help="Project filter decisions and bytes saved")
    parser.add_argument("--coverage", action="store_true", help="Audit sessions active since hooks.json changed")
    args = parser.parse_args()
    folder = Path(os.getenv("CODEX_HOME") or Path.home()/".codex")/"sessions"
    try:
        project = Path(__file__).resolve().parents[2]
        if args.filters:
            report = filter_report(project/"Logs"/"harness")
            print(json.dumps(report, separators=(",", ":")))
            return 2 if report["invalid"] else 0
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
    if not args.workers:
        for row in result["tasks"]:
            row.pop("workers")
    print(json.dumps(result, separators=(",", ":")))
    return 2 if result["warnings"] else 0


if __name__ == "__main__":
    sys.exit(main())
