"""Run with python -B tools/codex/test_harness_tools.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import harness_filter as view
from task_usage import collect


TAP = """TAP version 13
ok 1 - first
ok 2 - pending # SKIP reason
not ok 3 - broken
  ---
  expected: 1
  actual: 2
  stack: app.js:3
  ...
1..3
# tests 3
# suites 0
# pass 1
# fail 1
# cancelled 0
# skipped 1
# todo 0
"""
XML = """<test-run result="Failed(Child)" total="2" passed="1" failed="1" skipped="0" inconclusive="0">
<test-suite result="Failed"><test-case name="A" result="Passed"/>
<test-case fullname="B" result="Failed"><failure><message>bad</message>
<stack-trace>file.cs:1</stack-trace></failure></test-case></test-suite></test-run>"""
DIFF = "diff --git a/f b/f\n--- a/f\n+++ b/f\n@@ -1,2 +1,2 @@\n common\n-a\n+b\n"


class FilterTests(unittest.TestCase):
    def test_tap_retains_failure_and_skip(self):
        counts, lines, bad = view.tap(TAP)
        self.assertTrue(bad)
        self.assertEqual(counts["tests"], 3)
        self.assertNotIn("ok 1 - first", lines)
        for text in ("SKIP reason", "not ok 3", "expected: 1", "actual: 2", "app.js:3"):
            self.assertIn(text, "\n".join(lines))

    def test_tap_fallback(self):
        for data in (TAP[:50], TAP+TAP, TAP.replace("# pass 1", "# pass 2"),
                     TAP.replace("ok 1", "    ok 1"), TAP.replace("# cancelled 0", "# cancelled 1")):
            with self.subTest(data=data), self.assertRaises(ValueError):
                view.tap(data)

    def test_runner_status_and_read_only(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)/"sample.tap"
            path.write_text(TAP, encoding="utf8")
            def run(*args):
                return subprocess.run([sys.executable, view.__file__, "tap", path, *args],
                                      capture_output=True).returncode
            self.assertEqual(run("--exit-code", "0"), 1)
            self.assertEqual(run("--exit-code", "7"), 7)
            self.assertEqual(path.read_bytes().decode().splitlines(), TAP.splitlines())
            passed = TAP.replace("not ok 3", "ok 3").replace("# pass 1", "# pass 2").replace("# fail 1", "# fail 0")
            path.write_text(passed, encoding="utf8")
            self.assertEqual(run(), 2)
            self.assertEqual(run("--exit-code", "0"), 0)
            self.assertEqual(run("--exit-code", "4"), 4)
            path.write_text("TAP version 13", encoding="utf8")
            self.assertEqual(run("--exit-code", "0"), 2)

    def test_unity_failure(self):
        _, details, failed = view.unity(XML)
        self.assertTrue(failed)
        for value in ("bad", "file.cs:1", "Failed B"):
            self.assertIn(value, details)

    def test_unity_invalid(self):
        for text in (XML[:-9], XML.replace('total="2"', 'total="3"'),
                     XML.replace('passed="1"', 'passed="2"'), '<!DOCTYPE foo>'+XML):
            with self.assertRaises((ValueError, view.ET.ParseError)):
                view.unity(text)

    def test_unity_pass_and_suite_failure(self):
        good = XML.replace("Failed(Child)", "Passed").replace("Failed", "Passed").replace(
            'passed="1" failed="1"', 'passed="2" failed="0"').replace(
                '<failure><message>bad</message>\n<stack-trace>file.cs:1</stack-trace></failure>', '')
        self.assertFalse(view.unity(good)[2])
        self.assertTrue(view.unity(good.replace('suite result="Passed"', 'suite result="Failed"'))[2])

    def test_diff(self):
        counts, lines, _ = view.diff(DIFF)
        self.assertEqual(counts["omitted_context"], 1)
        self.assertEqual(lines[-2:], ["-a", "+b"])
        for data in (DIFF[:-3], DIFF+"Binary files a and b differ", DIFF+"+extra"):
            with self.assertRaises(ValueError):
                view.diff(data)

    def test_log(self):
        counts, lines, _ = view.log("x\n"*20 + "error CS1001\nstack\n" + "y\n"*30 + "fatal")
        self.assertGreater(counts["omitted"], 0)
        self.assertIn("22: stack", lines)
        self.assertEqual(counts["matches"], 2)

    def test_warning_groups_leave_errors_and_locations(self):
        log = ("A.cs(1,1): warning CS1234: same\nB.cs(3,2): warning CS1234: same\n"
               "C.cs(1,1): warning CS1234: different\n" + "x\n"*10 +
               "D.cs(4,2): error CS1001: broken\nstack\n" + "x\n"*10)
        _, lines, _ = view.log(log)
        self.assertIn("same warning at log lines 2", lines[0])
        self.assertIn("different", lines[1])
        self.assertIn("error CS1001", "\n".join(lines))


class ContextTests(unittest.TestCase):
    def test_ranges_preserve_order_and_blank_lines(self):
        counts, lines, failed = view.ranges("a\n\nc\nd\ne\nf\n", ["5-5", "2-3", "1-2", "1-1"])
        self.assertEqual(lines, ["1: a", "2: ", "3: c", "5: e"])
        self.assertEqual(counts, dict(lines=6, omitted=2, overlaps=2))
        self.assertFalse(failed)
        for spans in ([], ["1-2", "2-6"], ["2-1"], ["0-1"], ["1:2"]):
            with self.assertRaises(ValueError):
                view.ranges("a\nb\n", spans)


class UsageTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.day = self.root/"2026/12/17"
        self.day.mkdir(parents=True)
        self.thread = "a"*32

    def write(self, owner, records, session=None):
        path = self.day/f"rollout-date-{owner}.jsonl"
        meta = dict(id=owner, cwd=str(self.root), session_id=session or self.thread)
        with path.open("w", encoding="utf8") as f:
            for item in [dict(type="session_meta", payload=meta), *records]:
                print(json.dumps(item), file=f)
        return path

    def record(self, owner, turn, model="same"):
        usage = dict(input_tokens=100, cached_input_tokens=80, output_tokens=10, reasoning_output_tokens=3)
        return dict(type="token_usage_record", payload=dict(thread_id=owner, turn_id=turn,
                    root_turn_id=turn, session_id=self.thread, model=model,
                    response_id=owner+turn, usage=usage, turn_token_usage=usage.copy()))

    def event(self, turn, kind="task_started"):
        return dict(type="event_msg", payload=dict(type=kind, turn_id=turn, secret="PRIVATE"))

    def test_turns_and_fork_deduplication(self):
        first = self.record(self.thread, "one")
        self.write(self.thread, [self.event("one"), first, first, self.event("one","task_complete"),
                                 self.event("two"), self.record(self.thread,"two")])
        self.write("agent", [first, self.record("agent","one")])
        self.write("review", [self.record("review","one","codex-auto-review")])
        self.write("other", [self.record("other","one")], session="other")
        result = collect(self.root, self.thread, self.root)
        self.assertFalse(result["warnings"])
        self.assertNotIn("PRIVATE", json.dumps(result))
        first, last = result["tasks"]
        self.assertEqual(first["work"]["total"], 220)
        self.assertEqual(first["work"]["uncached"], 40)
        self.assertEqual(first["review"]["total"], 110)
        self.assertEqual({(w["group"], w["thread"], w["total"]) for w in first["workers"]},
                         {("agent", "agent", 110), ("review", "review", 110)})
        self.assertEqual(last["workers"], [])
        self.assertEqual(last["work"]["total"], 110)
        self.assertEqual(last["state"], "partial")

    def test_incomplete_and_foreign(self):
        row = self.record(self.thread, "one")
        row["payload"]["turn_token_usage"]["input_tokens"] = 120
        path = self.write(self.thread, [self.event("one"), row, self.event("two")])
        with path.open("ab") as f:
            f.write(b'{"type":"token_usage_record",')
        result = collect(self.root, self.thread, self.root)
        self.assertEqual(result["warnings"], dict(invalid_records=1, turn_mismatch=1, missing_main_usage=1))
        with self.assertRaises(ValueError):
            collect(self.root, self.thread, self.day)

    def test_review_repeats_are_local_and_never_export_action_text(self):
        events = []
        for turn in ("one", "two"):
            events.extend([self.event(turn), dict(type="compacted", payload={}),
                           self.record(self.thread, turn)])
        self.write(self.thread, events)
        reviews = []
        for idx, (parent, directory) in enumerate([("one","a"), ("one","a"), ("one","b"),
                                                   ("two","a"), ("two",None)]):
            local = str(idx)
            start = self.event(local)
            start["payload"]["turn_attribution"] = dict(parent_turn_id=parent)
            record = self.record("review", local, "codex-auto-review")
            record["payload"]["root_turn_id"] = parent
            action = dict(command=["pwsh", "node PRIVATE/navegador.cjs"], cwd=directory)
            blocks = ["Planned action JSON:", json.dumps(action) if directory else "{",
                      ">>> APPROVAL REQUEST END\n"]
            message = dict(type="response_item", payload=dict(type="message", role="user",
                           content=[dict(text=t) for t in blocks]))
            reviews.extend([start, message, record, record])
        path = self.write("review", reviews)
        lines = path.read_text().splitlines()
        meta = json.loads(lines[0])
        meta["payload"]["source"] = dict(subagent=dict(other="guardian"))
        path.write_text("\n".join([json.dumps(meta), *lines[1:]]))
        result = collect(self.root, self.thread, self.root)
        self.assertFalse(result["warnings"])
        self.assertNotIn("PRIVATE", json.dumps(result))
        first, last = result["tasks"]
        self.assertEqual(first["main_compactions"], 1)
        self.assertEqual(first["review_requests"], dict(browser=3, repeated_requests=1))
        self.assertEqual(last["review_requests"], dict(browser=1))
        self.assertEqual(last["review"]["responses"], 2)

    def test_worker_gap_counts_only_own_responses(self):
        self.write(self.thread, [self.event("one"), self.record(self.thread,"one")])
        rows = []
        for local, hour in (("x", 1), ("y", 13)):
            start = self.event(local)
            start["payload"]["turn_attribution"] = dict(parent_turn_id="one")
            record = self.record("worker", local)
            record["timestamp"] = f"2026-12-17T{hour:02}:00:00Z"
            record["payload"]["root_turn_id"] = "one"
            rows.extend([start, record, record])
        self.write("worker", rows)
        worker, = collect(self.root, self.thread, self.root)["tasks"][0]["workers"]
        self.assertEqual(worker["max_gap_seconds"], 43200)
        self.assertEqual(worker["peak_first_uncached"], 20)
        self.assertEqual(worker["uncached"], 40)

    def test_cross_session_origin_with_reused_worker_and_nested_review(self):
        def activity(owner, turn, parent, model="same"):
            start = self.event(turn)
            start["payload"].update(root_turn_id="external",
                                    turn_attribution=dict(parent_turn_id=parent))
            record = self.record(owner, turn, model)
            record["payload"]["root_turn_id"] = "external"
            return [start, record, self.event(turn, "task_complete")]

        self.write(self.thread, activity(self.thread, "local1", "external") +
                   activity(self.thread, "local2", "external"))
        self.write("worker", activity("worker", "first", "local1") +
                   activity("worker", "next", "local2") + activity("worker", "retry", "local2"))
        self.write("audit", activity("audit", "check", "next", "codex-auto-review"))
        result = collect(self.root, self.thread, self.root)
        self.assertFalse(result["warnings"])
        first, second = result["tasks"]
        self.assertEqual(first["turn"], "local1")
        self.assertEqual(first["root_turn_id"], "external")
        self.assertEqual(first["work"]["responses"], 2)
        self.assertEqual(first["review"]["responses"], 0)
        self.assertEqual(second["work"]["responses"], 3)
        self.assertEqual(second["review"]["responses"], 1)
        self.assertEqual(second["workers"][0]["turns"], 2)
        self.assertEqual(second["workers"][0]["first_uncached"], 40)

    def test_only_unambiguous_origin_can_replace_missing_parent(self):
        events = []
        for turn in ("local1", "local2"):
            row = self.record(self.thread, turn)
            row["payload"]["root_turn_id"] = "shared"
            events.extend([self.event(turn), row])
        self.write("worker", [self.record("worker","shared")])
        self.write(self.thread, events[:2])
        result = collect(self.root, self.thread, self.root)
        self.assertFalse(result["warnings"])
        self.assertEqual(result["tasks"][0]["agent"]["responses"], 1)
        self.write(self.thread, events)
        result = collect(self.root, self.thread, self.root)
        self.assertEqual(result["warnings"], {"unattributed_responses": 1})
        self.assertEqual(sum(t["agent"]["responses"] for t in result["tasks"]), 0)


if __name__ == "__main__":
    unittest.main()
