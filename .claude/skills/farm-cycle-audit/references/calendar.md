# Farm simulation — calendar

Record one row per case with these fields: plot, indoor/outdoor, season, crop ID, sow day, water source, growth days, harvest quality, repeat yield.

Advance one ordinary day at a time through the boundary. Distinguish weather irrigation from sprinkler coverage and player watering by keeping separate plots.

1. Record seed type, soil, water, season, fertilizer and planting day.
2. Follow a watered plot and an unwatered control through sleep, rain, regrowth and season rollover.
3. Measure yield, energy, occupied days and seed consumption.
4. Reload mid-cycle.
5. For timed processors repeat with insufficient input, full output bag and a pending job.

Retain build, save or seed, initial state, exact inputs and the observed final state with the result. For a correction replay the original failure and the closest valid neighboring case on the changed build.
