# Procedural caves and bosses — generation

Record one row per case with these fields: seed, run ID, floor, biome, usable area, group count, members per group, reachable exit, return snapshot.

Compare populations by floor and usable area. A biome change can alter habitat without being the intended source of difficulty scaling. Inspect sparse, dense and failing seeds separately.

1. Record seed, floor, entry and generator revision.
2. Enumerate the intended pool and observed counts per floor and seed.
3. Test walkable connectivity with player footprint and the real collision rules.
4. Approach each stair from both sides.
5. Return and reload the same run after killing a mob or breaking a node.
6. Compare layout, remaining occupants, loot and exits.
7. Preserve a failing seed before repairing it.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
