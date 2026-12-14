# Save integrity and recovery — roundtrip

Record one row per case with these fields: build, slot, save format, seed, floor count, payload size, write result, restore result, prior slot intact.

Verify the second slot by loading it independently. A successful write does not prove restoration, and a failed write must leave the previous valid revision readable.

1. Record slot, revision, build and checkpoint.
2. Save and reload after item transfer, branching choice, floor transition and ongoing effects as relevant.
3. Compare world and inventory by stable ID.
4. Repeat with an older supported save and with an isolated test copy.
5. Check that the original campaign stays byte-identical across test-slot changes.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
