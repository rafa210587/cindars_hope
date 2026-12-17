"""Isolated hook contracts, independent of the user's persisted hook trust."""
import contextlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import uuid

import context_automation as adapter
from task_usage import coverage


class AutomationTests(unittest.TestCase):
    def setUp(self):
        logs = Path(__file__).resolve().parents[2]/"Logs"
        logs.mkdir(exist_ok=True)
        temp = tempfile.TemporaryDirectory(dir=logs)
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        self.root = self.base/"project"
        self.child = self.root/"prototipo"
        self.child.mkdir(parents=True)
        self.store = self.root/"Logs/harness"
        self.home = self.base/"codex"
        self.env = dict(CODEX_HOME=str(self.home), CINDARS_RAW_OUTPUT="0", CINDARS_OBSERVED_SHAPE="")
        for key, value in self.env.items():
            if key in os.environ:
                self.addCleanup(os.environ.__setitem__, key, os.environ[key])
            else:
                self.addCleanup(os.environ.pop, key)
            os.environ[key] = value
        for change in (patch.object(adapter, "ROOT", self.root),
                       patch.object(adapter, "STORE", self.store)):
            change.start()
            self.addCleanup(change.stop)
        self.session = str(uuid.uuid4())
        self.turn = str(uuid.uuid4())

    def event(self, kind, cmd="git diff"):
        return dict(hook_event_name=kind, cwd=str(self.child), session_id=self.session,
                    turn_id=self.turn, tool_name="Bash", tool_input=dict(command=cmd))

    def test_strict_scope(self):
        for cmd in ("git diff -- src/a.cs", "git diff --cached", "git status",
                    "node --test", "Get-Content Logs/a.log", "Get-Content TestResults/a.xml"):
            self.assertTrue(adapter.classify(cmd))
        for cmd in ("git status --porcelain", "git diff | more", "git diff; git status",
                    "git diff -- ../a", "git diff --no-color", "node --test $(Get-Date)",
                    "node --test --watch", "node --test 2>&1", "Get-Content Logs/a.log -Raw",
                    "git diff\npwd", "dotnet build", "git push", "echo test", "python script.py"):
            self.assertIsNone(adapter.classify(cmd), cmd)

    def test_unrelated_and_disabled(self):
        event = self.event("PreToolUse")
        with contextlib.redirect_stdout(io.StringIO()) as out:
            adapter.hook(dict(event, cwd=str(self.base)))
            adapter.hook(dict(event, session_id="../../bad"))
            self.assertFalse(self.store.exists())
            os.environ["CINDARS_RAW_OUTPUT"] = "1"
            adapter.hook(event)
            self.assertEqual(out.getvalue(), "")

    def test_patterns_and_compound_commands(self):
        for cmd in ("node --test prototipo/testes/*.test.cjs",
                    "node --test --test-name-pattern 'giro em quatro' a.test.js b.test.js",
                    "rg -n 'player|actor' prototipo", "git diff --staged -U2 -- src/f.js"):
            self.assertTrue(adapter.classify(cmd), cmd)
        for cmd in ("node --test --test-name-pattern 'x'; pwd", "node --test *.test.js | more",
                    "node --test --test-name-pattern '$(pwd)'", "rg -n 'x' > out", "rg -n --json x",
                    "rg -n 'x' src && pwd", "git diff --stat", "node --test ../*.test.js"):
            self.assertIsNone(adapter.classify(cmd), cmd)

    def test_search_preserves_every_match(self):
        stats, lines, _ = adapter.search("a.js:5:first:x\na.js:7:second\nb.js:1:third\n")
        self.assertEqual(stats["matches"], 3)
        self.assertEqual(lines, ["a.js", "5:first:x", "7:second", "b.js", "1:third"])
        with self.assertRaises(ValueError):
            adapter.search("a.js:2:first\nunrecognized")
        self.assertEqual(adapter.search("C:\\src\\a:3:x\u2028y\n")[1], ["C:\\src\\a", "3:x\u2028y"])

    def test_compounds_fail_closed(self):
        (self.child/"file").write_text("x")
        for prefix in ("Set-Location ..", "Set-Location $HOME", "Set-Location missing",
                       "cd prototipo", "Get-Content file > out", "Get-Content $(pwd)",
                       "Get-Content file | more", "rg -n x", "rg -n x src; git push",
                       "Get-Content file\npwd", "Get-Content file; Set-Location prototipo"):
            self.assertIsNone(adapter.route(prefix+"; rg -n test src", self.root), prefix)
        for suffix in ("rg -n test file", "rg -n test", "rg -n test src | more",
                       "rg -n test src 2>&1", "rg -n test src; pwd", "rg --json x src",
                       "node --test", "Get-Content file", "git diff", "rg -n 'x;pwd' src"):
            self.assertIsNone(adapter.route("Set-Location prototipo; "+suffix, self.root), suffix)
        os.environ["CINDARS_RAW_OUTPUT"] = "1"
        with contextlib.redirect_stdout(io.StringIO()) as out:
            adapter.hook(self.event("PreToolUse", "Get-Content file; rg -n test src"))
            self.assertEqual(out.getvalue(), "")

    def test_real_powershell_search(self):
        dest = self.root/"tools/codex"
        dest.mkdir(parents=True)
        for name in ("context_automation.py", "task_usage.py", "harness_filter.py"):
            shutil.copyfile(Path(__file__).with_name(name), dest/name)
        folder = self.child/"fixtures"
        folder.mkdir()
        sample = folder/"long-filename-for-grouping.test.cjs"
        sample.write_bytes(b"42:needle:123\n"*50)
        (folder/"ignore.txt").write_bytes(b"needle\n")
        (self.root/"intro").write_text("first\nsecond\nthird\n")
        def invoke(command):
            return subprocess.run(["pwsh", "-NoProfile", "-Command", command], cwd=self.root,
                                  capture_output=True, timeout=15)
        for command, expected in (
                ("rg -n '42:needle' prototipo/fixtures/"+sample.name, "no_saving"),
                ("Set-Location prototipo; rg -n -i 'NEEDLE|other' fixtures -g '*.test.cjs'", "filtered"),
                ("Get-Content intro | Select-Object -Skip 1 -First 1; rg -n needle prototipo", "filtered"),
                ("rg -n absent intro;rg -n needle prototipo", "filtered"),
                ("Set-Location -LiteralPath prototipo; rg -n absent fixtures", "no_match"),
                ("Get-Content intro -First 1; rg -n needle missing", "runner_error")):
            with self.subTest(command=command):
                with patch.object(adapter, "HERE", dest), contextlib.redirect_stdout(io.StringIO()) as out:
                    adapter.hook(dict(self.event("PreToolUse", command), cwd=str(self.root)))
                updated = json.loads(out.getvalue())["hookSpecificOutput"]["updatedInput"]["command"]
                original, actual = invoke(command), invoke(updated)
                self.assertEqual((actual.returncode, actual.stderr), (original.returncode, original.stderr))
                events, = (self.store/"filters").glob("*.jsonl")
                event = json.loads(events.read_text().splitlines()[-1])
                self.assertEqual(event["reason"], expected)
                if expected != "filtered":
                    self.assertEqual(actual.stdout, original.stdout)
                    continue
                prefix, view = actual.stdout.split(b"view=search ")
                path = view.split(b"original=")[1].splitlines()[0].decode()
                raw = (self.root/path).read_bytes()
                self.assertEqual((prefix+raw).splitlines(), original.stdout.splitlines())
                self.assertLess(len(actual.stdout), len(original.stdout))
                self.assertEqual(view.count(b"needle"), raw.count(b"needle"))
                self.assertIn(b"50:42:needle:123", view)

    def test_metrics_omit_arguments_and_content(self):
        adapter.hook(self.event("PreToolUse", "node --test PRIVATE.test.js | more"))
        adapter.task_usage.record_filter(self.store, self.session, "tap", "filtered", 300, 120)
        path, = (self.store/"filters").glob("*.jsonl")
        self.assertNotIn("PRIVATE", path.read_text())
        report = adapter.task_usage.filter_report(self.store)
        self.assertEqual(report["modes"]["tap"], {"compound":1, "filtered":1, "saved_bytes":180})
        with patch.object(Path, "open", side_effect=PermissionError):
            adapter.task_usage.record_filter(self.store, self.session, "tap", "routed")

    def test_missing_usage(self):
        adapter.hook(self.event("Stop"))
        self.assertTrue((self.store/"incomplete"/(self.session+".json")).exists())
        self.assertFalse((self.store/"usage").exists())

    def test_already_open_threads_with_stale_windows_timestamps(self):
        records = self.home/"sessions/2026/12/17"
        records.mkdir(parents=True)
        for marker in ("shell", "usage", "incomplete", None):
            thread = str(uuid.uuid4())
            path = records/f"rollout-date-{thread}.jsonl"
            meta = dict(id=thread, session_id=thread, cwd=str(self.root))
            path.write_text(json.dumps(dict(type="session_meta", payload=meta)), encoding="utf8")
            os.utime(path, (100, 100))
            if marker:
                adapter.save(self.store/marker, thread, dict(session=thread, tasks=[]))
        report = coverage(self.home/"sessions", self.root, 200)
        self.assertEqual(len(report["sessions"]), 3)
        self.assertFalse(any(row["sessions"] for row in report["sessions"]))
        self.assertEqual(report["unreadable"], 0)

    def test_status(self):
        s = "On branch dev\nUntracked files:\n" + "\tfile\n"*15
        counts, lines, _ = adapter.status(s)
        self.assertEqual(counts["omitted"], 10)
        self.assertIn("On branch dev", lines)

    def test_old_warning_is_superseded_only_by_a_newer_complete_snapshot(self):
        folder = self.home/"sessions"
        day = folder/"2026/12/17"
        day.mkdir(parents=True)
        path = day/f"rollout-date-{self.session}.jsonl"
        meta = dict(id=self.session, session_id=self.session, cwd=str(self.root))
        path.write_text(json.dumps(dict(type="session_meta", payload=meta))+"\n"+
                        json.dumps(dict(type="event_msg", payload=dict(type="task_complete", turn_id=self.turn))))
        def observed():
            return coverage(folder, self.root, 0)["sessions"][0]["incomplete"]
        adapter.save(self.store/"incomplete", self.session, dict(thread=self.session))
        marker = self.store/"incomplete"/(self.session+".json")
        os.utime(marker, (100, 100))
        adapter.save(self.store/"usage", self.session, dict(thread=self.session, tasks=[]))
        self.assertTrue(observed())
        adapter.save(self.store/"usage", self.session, dict(thread=self.session,
                     tasks=[dict(turn=self.turn, main=dict(responses=1))]))
        self.assertFalse(observed())
        os.utime(self.store/"usage"/(self.session+".json"), (50, 50))
        self.assertTrue(observed())

    def test_failure_preserves_raw_and_exit(self):
        # Invalid TAP must not cause a second execution or rewrite a failed result.
        raw = b"not a plan\n"*200
        sink = io.TextIOWrapper(io.BytesIO())
        with patch.object(adapter.subprocess, "run", return_value=subprocess.CompletedProcess(
                [], 7, raw)) as runner, contextlib.redirect_stdout(sink):
            self.assertEqual(adapter.run("node --test"), 7)
            self.assertEqual(sink.buffer.getvalue(), raw)
            runner.assert_called_once()

    def test_ast_shapes_are_data_only(self):
        cases = [
            ("node --test *.test.cjs | Select-Object -Last 12", "tap_tail"),
            ("Get-Content a | Select-Object -Skip 10 -First 20", "read_range"),
            ("Get-Content a | Select-String 'x|y'", "read_match"),
            ("rg 'a|b' src | Select-Object -First 10", "search_range"),
            ("git diff | Select-String 'abc'", "git_match"),
            ("rg 'a|b;test' src", "simple"),
            ("git status; Get-Content file", "read_batch"),
            ("Get-ChildItem src | Select-Object -First 5", "inventory_range"),
            ("Select-String abc src/a.js", "text_search"),
            ("node --check code.js", "node_check"),
            ("node -e 'console.log(1)'", "node_inline"),
            ("node Library/check.cjs", "node_script"),
            ("Get-Content doc; Copy-Item a b", "write"),
            ("Set-Location src; git status", "change_directory"),
            ("Start-Process something", "process"),
            ("python -B script.py", "python"),
            ("git log", "git_other"),
            ("Get-Location", "environment"),
            ("git diff --output=out; Get-Content file", "unsupported"),
            ("rg --pre tool file; git status", "unsupported"),
            ("Get-Content a -OutVariable v | Select-Object -First 1", "dynamic"),
            ("node --test; git status", "mixed_batch"),
            ("node --test 2>&1 | Select-Object -Last 1", "redirect"),
            ("rg x | Set-Content SHOULD_NOT_EXIST", "write"),
            ("Get-Content $(New-Item SHOULD_NOT_EXIST)", "dynamic"),
            ("Get-Content $path", "dynamic"),
            ("Get-Content 'x", "parse_error"),
            ("x"*8193, "oversize"),
        ]
        script = Path(__file__).with_name("Measure-CommandShape.ps1").resolve()
        ps = ("$ErrorActionPreference='Stop'; . $env:TEST_SHAPE_PATH; "
              "$rows=ConvertFrom-Json -InputObject ([Console]::In.ReadToEnd()); "
              "foreach ($row in $rows) { Get-CommandShape -Text $row }")
        result = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass",
                                 "-Command", ps], input=json.dumps([s for s,_ in cases]),
                                text=True, capture_output=True, timeout=20, check=True,
                                env=dict(os.environ, TEST_SHAPE_PATH=str(script)), cwd=self.root)
        self.assertFalse((self.root/"SHOULD_NOT_EXIST").exists())
        self.assertEqual(result.stdout.splitlines(), [v for _,v in cases])

    def test_observation_failure_cannot_change_routing(self):
        for command in ("node --test sample.test.cjs", "git diff | Select-Object -Last 4"):
            results = []
            for shape in ("", "observer_error", "git_tail", "PRIVATE_COMMAND_TEXT"):
                os.environ["CINDARS_OBSERVED_SHAPE"] = shape
                with contextlib.redirect_stdout(io.StringIO()) as output:
                    adapter.hook(self.event("PreToolUse", command))
                results.append(output.getvalue())
            self.assertEqual(len(set(results)), 1)
            self.assertEqual(bool(results[0]), command.startswith("node"))
        report = adapter.task_usage.filter_report(self.store)
        self.assertEqual(report["observed_ast"], {"observer_error": 1, "git_tail": 1})

    def test_observer_versions_share_history_without_double_counting(self):
        folder = self.store/"filters"
        folder.mkdir(parents=True)
        legacy = dict(mode="node", reason="unsupported", ast="other", raw_bytes=0, returned_bytes=0)
        (folder/"old.jsonl").write_text(json.dumps(legacy)+"\n")
        for shape in ("node_check", "node_inline", "node_script", "inventory_range", "environment"):
            adapter.task_usage.record_filter(self.store, self.session, "other", "unsupported", shape=shape)
        report = adapter.task_usage.filter_report(self.store)
        self.assertEqual(sum(report["observed_ast"].values()), 6)
        self.assertEqual(sum(report["observed_ast_v2"].values()), 5)
        self.assertNotIn("other", report["observed_ast_v2"])

    def test_full_flow(self):
        repo = Path(__file__).resolve().parents[2]
        hooks = json.loads((repo/".codex/hooks.json").read_text(encoding="utf8"))["hooks"]
        for rel in (".claude/hooks/context-automation.ps1", "tools/codex/context_automation.py",
                    "tools/codex/Measure-CommandShape.ps1",
                    "tools/codex/task_usage.py", "tools/codex/harness_filter.py"):
            dest = self.root/rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(repo/rel, dest)
        subprocess.run(["git", "init", "-q"], check=True, cwd=self.root)
        records = self.home/"sessions/2026/12/17"
        records.mkdir(parents=True)
        for cwd in (self.root, self.child):
            self.session = str(uuid.uuid4())
            thread = self.session
            usage = dict(input_tokens=100, cached_input_tokens=70, output_tokens=12,
                         reasoning_output_tokens=3)
            rows = [
                ("session_meta", dict(id=thread, session_id=thread, cwd=str(cwd))),
                ("event_msg", dict(type="task_started", turn_id=self.turn)),
                ("token_usage_record", dict(session_id=thread, thread_id=thread, turn_id=self.turn,
                    root_turn_id=self.turn, response_id="one", usage=usage, turn_token_usage=usage)),
                ("event_msg", dict(type="task_complete", turn_id=self.turn))]
            (records/f"rollout-date-{thread}.jsonl").write_text(
                "".join(json.dumps(dict(type=k, payload=v))+"\n" for k,v in rows), encoding="utf8")
            for name in ("SessionStart", "PreToolUse", "Stop", "Stop"):
                route, = [hook for group in hooks[name] for hook in group["hooks"]
                          if "context-automation.ps1" in hook["command"]]
                node = "node --test sample.test.cjs" if cwd == self.root else "node --test *.test.cjs"
                event = dict(self.event(name, node), cwd=str(cwd))
                result = subprocess.run(route["commandWindows"], cwd=cwd, text=True, timeout=20,
                                        input=json.dumps(event), capture_output=True, check=True)
                self.assertEqual(result.stderr, "")
                if name == "PreToolUse":
                    compound = dict(self.event(name, "Get-Content PRIVATE | Select-Object -First 3"),
                                    cwd=str(cwd))
                    observed = subprocess.run(route["commandWindows"], cwd=cwd, text=True, timeout=20,
                                              input=json.dumps(compound), capture_output=True, check=True)
                    self.assertEqual((observed.stdout, observed.stderr), ("", ""))
                    path, = (self.store/"filters").glob("*-"+thread+".jsonl")
                    self.assertNotIn("PRIVATE", path.read_text())
                    self.assertEqual(json.loads(path.read_text().splitlines()[-1])["ast"], "read_range")
                    cmd = json.loads(result.stdout)["hookSpecificOutput"]["updatedInput"]["command"]
                    (cwd/"sample.test.cjs").write_text(
                        "const test=require('node:test');for(let i=0;i<30;i++)test('case'+i,()=>{});"
                        "test('broken',()=>{throw Error('unique diagnostic')});", encoding="utf8")
                    runner = subprocess.run(cmd, cwd=cwd, text=True, capture_output=True, timeout=20)
                    self.assertEqual(runner.returncode, 1)
                    self.assertIn("unique diagnostic", runner.stdout)
                    self.assertIn("tests=31", runner.stdout)
                    self.assertIn("original=Logs/harness/raw/", runner.stdout)
                    selected = dict(self.event(name, "node --test --test-name-pattern 'case1' sample.test.cjs"),
                                    cwd=str(cwd))
                    route_result = subprocess.run(route["commandWindows"], cwd=cwd, text=True, timeout=20,
                                                  input=json.dumps(selected), capture_output=True, check=True)
                    selected_cmd = json.loads(route_result.stdout)["hookSpecificOutput"]["updatedInput"]["command"]
                    output = subprocess.run(selected_cmd, cwd=cwd, text=True, capture_output=True,
                                            timeout=20, check=True).stdout
                    self.assertIn("tests=11", output)
                    self.assertIn("case19", output)
                    self.assertNotIn("unique diagnostic", output)
                else:
                    self.assertEqual(result.stdout, "")
        report = coverage(self.home/"sessions", self.root, 0)
        self.assertEqual(len(report["sessions"]), 2)
        for row in report["sessions"]:
            self.assertTrue(row["sessions"] and row["shell"] and row["usage"])
            self.assertEqual(row["missing_usage"], 0)
        self.assertEqual(len(list((self.store/"usage").glob("*.json"))), 2)


if __name__ == "__main__":
    unittest.main()
