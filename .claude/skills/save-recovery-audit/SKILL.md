---
name: save-recovery-audit
description: Audit campaign persistence, legacy data, storage contention, quota failures and defeat recovery.
---

# Skill: Save integrity and recovery

At which transition can a player lose valid progress or receive an outcome twice?

1. Identify the build, affected player journey and expected behavior from current content or the active spec.
2. Open [roundtrip](references/roundtrip.md) when checking ordinary or legacy saves.
3. Open [failures](references/failures.md) when reproducing a write failure, conflict or defeat.
4. Record setup, input, expected and observed state, evidence location and coverage gaps. Use the smallest repeatable counterexample before broadening the sample.

A successful serializer round trip in memory cannot establish that a browser will persist two deep campaign slots within its quota.
