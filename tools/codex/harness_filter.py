"""Read-only views of saved harness output. Never substitutes for a validator."""
import argparse
from collections import Counter
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET


def require(condition, message):
    if not condition:
        raise ValueError(message)


def tap(text):
    """Flat Node TAP 13 only. Reject unsupported plans rather than guessing."""
    lines = text.splitlines()
    require(lines and lines[0] == "TAP version 13", "expected TAP version 13")
    counts, details, seen = {}, [], Counter()
    plan = None
    keep = False
    for line in lines[1:]:
        case = re.fullmatch(r"(not ok|ok) (\d+) - (.+)", line)
        if case:
            require(plan is None and int(case[2]) == sum(seen.values()) + 1, "case order")
            directive = re.search(r"\s# (SKIP|TODO)\b", case[3], re.I)
            kind = ({"skip": "skipped", "todo": "todo"}[directive[1].lower()]
                    if directive else "fail" if case[1] == "not ok" else "pass")
            seen[kind] += 1
            keep = kind != "pass"
            if not keep:
                continue
        elif re.fullmatch(r"1\.\.\d+", line):
            require(plan is None, "multiple plans")
            plan, keep = int(line[3:]), False
            continue
        elif plan is not None:
            count = re.fullmatch(r"# (tests|suites|pass|fail|skipped|todo|cancelled) (\d+)", line)
            if count:
                require(count[1] not in counts, "duplicate count")
                counts[count[1]] = int(count[2])
                continue
            if re.fullmatch(r"# duration_ms [\d.]+", line):
                continue
        elif re.match(r"\s+(?:not ok |ok |1\.\.)|Bail out!|TAP version", line):
            raise ValueError("nested, aborted or concatenated TAP")
        elif not keep and (line.strip() in ("---", "...") or
                           re.fullmatch(r"  (duration_ms: [\d.]+|type: 'test')", line) or
                           line.startswith("# Subtest: ")):
            continue
        details.append(line)
    require(plan and plan == counts.get("tests") == sum(seen.values()), "missing or mismatched plan")
    require(counts.get("suites") == 0 and counts.get("cancelled") == 0, "suite or cancellation")
    require(all(counts.get(k) == seen[k] for k in ("pass", "fail", "skipped", "todo")),
            "inconsistent TAP counts")
    return counts, details, bool(seen["fail"] or not seen["pass"])


def unity(text):
    require("<!DOCTYPE" not in text, "unsupported DTD")
    root = ET.fromstring(text)
    require(root.tag == "test-run", "expected NUnit test-run")
    cases = root.findall(".//test-case")
    observed = Counter(case.get("result") for case in cases)
    counts = {key: int(root.attrib[key]) for key in
              ("total", "passed", "failed", "inconclusive", "skipped")}
    require(cases and min(counts.values()) >= 0 and len(cases) == counts["total"] and
            sum(counts.values()) == 2 * len(cases) and
            all(observed[key.title()] == counts[key] for key in counts if key != "total"),
            "inconsistent NUnit counts")
    details = []
    for node in root.iter():
        if node.tag not in ("test-run", "test-suite", "test-case"):
            continue
        result = node.get("result")
        if result == "Passed" and node.find("failure") is None:
            continue
        if node.tag == "test-case" or node.find("failure") is not None:
            details.append(f"{result} {node.get('fullname') or node.get('name') or node.tag}")
            for part in ("failure", "reason"):
                for item in node.findall(part):
                    details.extend("".join(child.itertext()) for child in item)
            if node.tag == "test-case" and node.find("failure") is None and result != "Skipped":
                details.append(ET.tostring(node, encoding="unicode"))
    failed = (root.get("result") != "Passed" or not counts["passed"] or counts["failed"]
              or counts["inconclusive"] or root.find(".//failure") is not None
              or any(n.get("result") not in ("Passed", "Skipped") for n in root.iter("test-suite")))
    return dict(result=root.get("result"), **counts), details, bool(failed)


def diff(text):
    lines = text.splitlines()
    require(not lines or lines[0].startswith("diff --git "), "expected git diff, no color")
    require(not any(l.startswith(("GIT binary patch", "Binary files ", "diff --cc ",
                                  "diff --combined ")) for l in lines), "binary or combined diff")
    kept = []
    old = new = 0
    for line in lines:
        if line.startswith("@@"):
            header = re.match(r"@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@", line)
            require(header and not (old or new), "invalid or incomplete hunk")
            old, new = (int(n or "1") for n in header.groups())
        elif line.startswith("\\ "):
            pass  # Git's missing final newline marker
        elif old or new:
            require(line.startswith((" ", "-", "+")), "unexpected hunk line")
            old -= int(line[0] != "+")
            new -= int(line[0] != "-")
            require(min(old, new) >= 0, "hunk length exceeded")
            if line.startswith(" "):
                continue
        elif line.startswith((" ", "-", "+")):
            require(line.startswith(("--- ", "+++ ")), "line outside hunk")
        kept.append(line)
    require(not (old or new), "truncated hunk")
    return {"omitted_context": len(lines) - len(kept)}, kept, False


def log(text):
    lines = text.splitlines()
    pattern = re.compile(r"\b(?:erro|fail|fatal|crash|assert|warning|abort|timeout|"
                         r"cancel|inconclusive|skipped|compilation|build result|falha)|exception", re.I)
    hits = [i for i, line in enumerate(lines) if pattern.search(line)]
    selected = set(range(max(0, len(lines) - 6), len(lines)))
    warnings = {}
    for i in hits:
        warning = re.match(r"^.+\.cs\(\d+,\d+\): (warning CS\d+: .+)$", lines[i])
        if warning:
            warnings.setdefault(warning[1], []).append(i)
        else:
            selected.update(range(max(0, i-1), min(len(lines), i+4)))
    groups = {}
    for occurrences in warnings.values():
        selected.add(occurrences[0])
        repeats = [str(i+1) for i in occurrences[1:] if i not in selected]
        if repeats:
            groups[occurrences[0]] = " [same warning at log lines " + ",".join(repeats) + "]"
    return ({"matches": len(hits), "omitted": len(lines)-len(selected)},
            [f"{i+1}: {lines[i]}{groups.get(i, '')}" for i in sorted(selected)], False)


def ranges(text, spans):
    """One snapshot, one-based inclusive ranges in source order, no hidden truncation."""
    lines = text.split("\n")
    if lines[-1] == "":
        lines.pop()
    selected = []
    requested = 0
    for span in spans:
        if not re.fullmatch(r"[1-9][0-9]*-[1-9][0-9]*", span):
            raise ValueError("expected START-END")
        start, end = map(int, span.split("-"))
        if not start <= end <= len(lines):
            raise ValueError(f"invalid range {span} for {len(lines)} lines")
        requested += end-start+1
        selected.append((start, end))
    if not selected:
        raise ValueError("supply at least one range")
    details = []
    last = 0
    for start, end in sorted(selected):
        for i in range(max(last+1, start), end+1):
            details.append(f"{i}: {lines[i-1]}")
        last = max(last, end)
    return dict(lines=len(lines), omitted=len(lines)-len(details),
                overlaps=requested-len(details)), details, False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = {"tap": tap, "unity": unity, "diff": diff, "log": log}
    parser.add_argument("mode", choices=[*modes, "ranges"])
    parser.add_argument("file", type=Path)
    parser.add_argument("spans", nargs="*")
    parser.add_argument("--exit-code", type=int, help="Original process result")
    args = parser.parse_args()
    if args.mode == "ranges":
        if args.exit_code is not None:
            parser.error("ranges is for source inspection only")
        modes["ranges"] = lambda text: ranges(text, args.spans)
    elif args.spans:
        parser.error("line ranges require ranges mode")
    print(f"source={args.file} runner={args.exit_code} view={args.mode}")
    try:
        text = args.file.read_text(encoding="utf-8-sig")
        counts, details, failed = modes[args.mode](text)
        print(" ".join(f"{key}={value}" for key, value in counts.items()))
        if details:
            print("\n".join(details))
    except (OSError, KeyError, ValueError, ET.ParseError) as exc:
        print(f"INCOMPLETE: {exc}. Inspect original file.", file=sys.stderr)
        return 2
    if args.exit_code:
        return args.exit_code
    if failed:
        return 1
    if args.mode in ("tap", "unity") and args.exit_code is None:
        print("Missing runner exit code. Inspect original run.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
