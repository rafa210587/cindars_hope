---
name: cave-encounter-audit
description: Audit seeded floor traversal, encounter distribution, packs and stable revisits. Route boss-specific gates and endings to boss-encounter-audit.
---

# Skill: Procedural caves and bosses

Separate placement frequency, physical reachability and encounter resolution. Each requires its own evidence.

1. Identify the build, affected player journey and expected behavior from current content or the active spec.
2. Open [generation](references/generation.md) when checking placement, traversal or revisits.
3. Open [encounters](references/encounters.md) when verifying enemy behavior, rewards or gates.
4. Record setup, input, expected and observed state, evidence location and coverage gaps. Use the smallest repeatable counterexample before broadening the sample.

Zero occurrences in 505 sampled maps is an observed frequency. Inspect the spawn selector before concluding an encounter is unreachable.
