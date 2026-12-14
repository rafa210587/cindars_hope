# Campaign playtest — coverage

## Choosing the owner

| Player observation | Start here | Switch when |
|---|---|---|
| A boss never appears | Cave encounter audit | Use boss encounter audit once a valid arena exists and its phase, gate or reward fails. |
| Bought armor feels identical | Item equipment audit | Use economy loop audit when the armor works and price or availability bypasses progression. |
| A tree hides the player | World presentation audit | Use animation readability audit when sorting is correct and wind or pivot motion breaks contact. |
| A spell feels weaker after spending a point | Combat build audit | Use save recovery audit if it works until reloading. |
| Rare metal cannot be crafted | Mining relic audit | Use economy loop audit if the material is obtainable and its opportunity cost dominates the result. |

## Reporting a finding

Record severity, player consequence, affected IDs, build, save provenance, controls, expected behavior source, observed values, reproduction frequency, artifact and retest status. Count unique run time once. If testing from a preset, name the prerequisites it bypasses.

Prioritize a reproducible lost save, blocked ending or unlimited economic loop before tuning comfort or prices. Attach a passing neighboring case whenever it changes the diagnosis. If a symptom spans domains, give one owner the failing transition and link supporting measurements from the others.

For external review authorized by the user, supply the evidence and ask which conclusion each observation supports, what could falsify it and what was never exercised. Preserve the reviewer's actual response. Record unavailable review separately from completed gameplay. A reviewer reading traces has reviewed those traces.

1. Build a ledger by domain and ID.
2. Mark catalogued, simulated, reached through UI, blocked, or untested independently.
3. For a blocker replay from the same checkpoint and vary one input.
4. Order fixes by lost progress, repeatable profit and ordinary encounter frequency.
5. When independent review is requested, send the reproduction and counterexample to the named reviewer, record disagreement and replay the disputed case.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
