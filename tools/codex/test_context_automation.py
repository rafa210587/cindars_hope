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
        self.env = dict(CODEX_HOME=str(self.home), CINDARS_RAW_OUTPUT="0")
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

    def test_failure_preserves_raw_and_exit(self):
        # Invalid TAP must not cause a second execution or rewrite a failed result.
        raw = b"not a plan\n"*200
        sink = io.TextIOWrapper(io.BytesIO())
        with patch.object(adapter.subprocess, "run", return_value=subprocess.CompletedProcess(
                [], 7, raw)) as runner, contextlib.redirect_stdout(sink):
            self.assertEqual(adapter.run("node --test"), 7)
            self.assertEqual(sink.buffer.getvalue(), raw)
            runner.assert_called_once()

    def test_full_flow(self):
        repo = Path(__file__).resolve().parents[2]
        hooks = json.loads((repo/".codex/hooks.json").read_text(encoding="utf8"))["hooks"]
        for rel in (".claude/hooks/context-automation.ps1", "tools/codex/context_automation.py",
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
                event = dict(self.event(name, "node --test sample.test.cjs"), cwd=str(cwd))
                result = subprocess.run(route["commandWindows"], cwd=cwd, text=True, timeout=20,
                                        input=json.dumps(event), capture_output=True, check=True)
                self.assertEqual(result.stderr, "")
                if name == "PreToolUse":
                    cmd = json.loads(result.stdout)["hookSpecificOutput"]["updatedInput"]["command"]
                    (cwd/"sample.test.cjs").write_text(
                        "const test=require('node:test');for(let i=0;i<30;i++)test('case'+i,()=>{});"
                        "test('broken',()=>{throw Error('unique diagnostic')});", encoding="utf8")
                    runner = subprocess.run(cmd, cwd=cwd, text=True, capture_output=True, timeout=20)
                    self.assertEqual(runner.returncode, 1)
                    self.assertIn("unique diagnostic", runner.stdout)
                    self.assertIn("tests=31", runner.stdout)
                    self.assertIn("original=Logs/harness/raw/", runner.stdout)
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
