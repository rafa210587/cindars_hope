# World, animation and mobile controls — circulation

Record one row per case with these fields: scene, component ID, viewport, zoom, start/end, approach direction, input, observed foot position, clip.

At a doorway, follow the route on foot from the nearest adjoining street, enter, interact from the public side and exit. A teleport can isolate a threshold bug but cannot establish street access.

1. Record viewport, camera, scene and route.
2. Walk both directions around trees, wall corners, shop counters and door thresholds.
3. Cross behind and in front of components with NPC traffic.
4. Compare foot position against collision, sorting and visible ground.
5. Enter, use a service and exit through the same door.
6. Save short clips with approach and departure.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
