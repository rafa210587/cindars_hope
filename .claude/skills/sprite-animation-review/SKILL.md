---
name: sprite-animation-review
description: Reviews sprite cycles and actions through key poses, contact, timing, directions and continuity. Use when a sheet seems to slide, jitter, repeat poses or lose identity during animation.
---

# Skill: Sprite Animation Review

Generated sheets can have correct cells without producing the intended action.

**Core rule: a static strip proves poses and crops; motion requires playback with known order and timing.**

## When to use
- Review walking, idle, attacks or animated transitions.
- Distinguish missing motion from crop/pivot jitter or direction errors.

## Essential checklist
- [ ] For articulated characters, inspect the line from the nape through the shoulders to the belt in both front diagonals and both profiles. Compare with the source at the same phase. Reject a frontal chest under a turned head, clothing or props baked into hair, and flat rectangular fabric patches. Inspect the rear hair pass in civilian clothes, armor and after unequipping.
- [ ] Report automatic bounds checks, visual samples, independent review and real-time playback separately. Record the direction and frame of each finding and repeat that view after a fix.
- [ ] Check internal seams even on fully connected sprites. Compare the source, isolated head, headless torso and assembled pose at matching scale. Trace the nape into the collar, hair tips across shoulders and sleeves through elbow bends. Fail visible cut lines, duplicated fabric and truncated locks. Follow the character cases in [npc-rig-fidelity](../npc-rig-fidelity/SKILL.md).
- [ ] Check for cuts **inside** each frame even when the silhouette clears every cell edge. Trace hair, beard, sleeves, elbows, hands, held objects, hems and boots through each direction and loop seam. Flag straight truncations, missing tips, isolated pixels and one-frame gaps.
- [ ] Compare the source, isolated masked part, full pose with extra canvas margin and review sheet at the same frame. Hide the foreground layer to verify natural occlusion. Record the affected side, frame and first broken stage. Confirmed cuts fail visual review. Unexplained disappearances remain pending.
- [ ] Compare each layered character at game scale and enlarged on light and dark backgrounds. Inspect both profiles, rear diagonals and intermediate poses. Isolate the head, torso, near and far arms, hair, clothing and props where they overlap. Check for baked duplicate limbs, abrupt beard or braid ends, floating highlights, exposed seams and lost silhouettes. Follow a continuous material palette and light direction across hood, collar, sleeves, robe and cape.
- [ ] Record which frames were inspected visually. Passing bounds, pixel delta and joint tests alone cannot certify internal contours or art quality. Recheck the reported pose alongside both neighboring poses after editing.
- [ ] Action, frame order and intended timing known.
- [ ] Key poses, contact and support evaluated; identity preserved.
- [ ] Intentional duplication separated from lack of progression.
- [ ] Direction strips and playback classified as distinct evidence.
- [ ] Loop, mirroring and transitions evaluated when applicable.

## Procedure
1. Open the exact base and sheet; identify layout in the consumer or target contract.
2. Examine every used direction, including mirrored ones, using [motion criteria](references/motion-diagnostics.md).
3. Watch playback with actual order and durations at intended speed; slow motion can aid diagnosis.
4. Classify drawing, registration, timing or wiring defects before suggesting regeneration.
5. Report frame analysis, external playback and in-game observation separately.

## On-demand references
- For articulated NPCs and the Gruta walking regression, follow [npc-rig-fidelity](../npc-rig-fidelity/SKILL.md).
- For the specific NPC 5x5 contract: [npc-walk-animation](../npc-walk-animation/SKILL.md).
- For alpha/fidelity: [visual-asset-review](../visual-asset-review/SKILL.md).
- For import, pivot and physical scale: [sprite-scene-integration](../sprite-scene-integration/SKILL.md).

## On-demand materials
- Only when producing an animation report, copy the [template](assets/templates/animation-review.md).
- Only if unsure how to distinguish holds, jitter and weapon arcs while filling it, consult the [hypothetical example](references/examples/walk-and-attack-review.md).

## When NOT to use
- Static sprite without an action or sequence: use `visual-asset-review`.

## When to stop and report
If playback is inaccessible, deliver static analysis and mark motion/timing `NOT RUN`.
Do not infer fluidity from a contact sheet or impose a universal frame count.

## Expected output
Affected file/direction/frames, evidence, diagnosis and smallest suggested correction, with unobserved gates.

## Source comparison for articulated residents

Follow the calibration in [npc-rig-fidelity](../npc-rig-fidelity/SKILL.md) whenever a sprite sheet exists. Pair source and runtime by actor, facing, stance and gait phase on the same ground line. Check direction independently from the renderer. A stable height through a turn can still hide a shortened torso, tilted jaw or displaced feet. Record missing references, visible deviations, deliberate asymmetry and which poses were actually played. Never infer action fidelity from the walk boards alone.

## Shoulder and scale regression

Run a shared-ground lineup including the playable hero at gameplay scale. Reject individually fitted thumbnails as scale evidence. Check both shoulder offsets from the chest across the full loop and the last-to-first transition. Trace collar, jaw, shoulder seam and cuff separately at native size and enlarged. Inspect the torso without the head for duplicated facial details. Follow the [Sael checklist](../npc-rig-fidelity/silhueta.md). Compare the hero's feet, grips and weapon or tool contacts before and after. Report which directions exceed source tolerances, which actions were played, and any untested equipment. A passing pose test covers only the joints it measures.
