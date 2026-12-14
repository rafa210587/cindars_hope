# Items and equipment — catalog

Record one row per case with these fields: item ID, display label, source, gate, chance, recipe, slot, consumer, coverage mode.

Trace the item both forward from its source and backward from its consumer. Report an orphan only after checking merchant stock, recipe output, quest rewards, drops and supported alias conversion.

1. Join catalog IDs to real suppliers, unlocks, recipes, outputs and consumers.
2. Track aliases in old saves.
3. For each family select a common, boundary and reward-only specimen.
4. Claim exhaustive coverage only when every requested ID has a result.
5. Mark unreachable or fixture-only entries explicitly.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
