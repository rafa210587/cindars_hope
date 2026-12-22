# Action and animation readability — poses

## Prototype gait

Start with `node prototipo/testes/auditar-articulados.cjs` from the repository root. Compare the protagonist, Sael, Gurd and Brumdar over eight directions and 20 steps, including the last-to-first transition. Record the actor, direction and neighboring steps for the worst wrist and elbow jumps. Check arm length before projection, free-arm counter-swing and the hero's shield where applicable. Screen foreshortening alone cannot diagnose a stretched limb.

Replay the flagged pair and its neighbors at normal speed and paused. For residents, use `HabitantesAnimados.gait` to resolve the actual source frame and reflection. Multiple steps can share a cell. Inspect foot planting relative to the ground, grip, face clearance, seams and layer order. Repeat at playable zoom. Identify any untested actors or outfits.

## Comparing rendered revisions

Before redrawing a low-detail character, isolate where resolution is lost. Compare the source cell, the assembled pose rendered directly at inspection resolution and the same pose at gameplay size. Keep anchors, costume and frame fixed. For a close-up, apply the zoom before painting the character and size intermediate canvases accordingly. Label any magnified 1× raster explicitly. Preserve a separate 1× sample. Check the encoded video against a lossless frame. A clearer close-up alone does not prove a sharper in-game camera.

Keep the previous render. Match camera, ground origin, zoom, lighting, costume, direction and step. For pixel comparisons use equally sized transparent actor crops with the same alpha cutoff and shadow treatment. Preserve displacement. Report silhouette IoU (intersection divided by union) and mean absolute RGB channel difference over shared foreground pixels on a 0–255 scale. Flag empty masks and missing overlap explicitly. These optional image measures require rendered frames beyond the gait runner.

Inspect the worst pairs alongside approved art. Explain intended changes and judge deviations against this actor's baseline. A stable average can hide a one-frame tear. Separate numeric results, visual findings and human approval.

## Actions

1. Capture the actor from idle, walk, draw, contact and recovery at actual zoom.
2. Compare left and right light attacks, diagonal travel, both hands and weapon holstering.
3. On a bow identify grip hand, draw hand, bowstring contraction, release and projectile origin.
4. On spells pinpoint the cast and effect origins.
5. Record rendered poses and durations instead of relying on sheet size.
