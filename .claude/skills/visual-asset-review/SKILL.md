---
name: visual-asset-review
description: Guides world prop and character authoring and reviews sprites at game scale. Use when creating models, comparing revisions or investigating clipping, floating objects, perspective, shadows or inconsistent NPC scale.
---

# Skill: Visual Asset Review

Inspect the delivered file. Fidelity acceptance also requires the approved reference;
a technical alpha/crop investigation can answer that bounded question without style approval.

**Core rule: descriptions, alt-text and executor summaries do not replace the actual image.**

## When to use
- Before drawing or changing a world component, choose its family in [Modelos de Vaalara](references/modelos-vale.md). Repeat its checks in the running scene after integration.
- Accept or reject a generated or edited sprite.
- Investigate checkerboard backgrounds, edges, crops, apparent scale or identity drift.

## Essential checklist
- [ ] Exact file opened; source and revision identified.
- [ ] For fidelity/identity acceptance: side-by-side comparison with the approved reference.
- [ ] Alpha measured when transparency is required.
- [ ] Inspection at native pixels and intended scale.
- [ ] Findings distinguish observation, inference and missing evidence.

## Procedure
1. Identify the exact image/version and requested criterion. Use the image reader actually available.
2. For fidelity, compare silhouette, colors, accessories, perspective and pixel clusters with
   the approved reference. For alpha-only investigation, inspect pixels/alpha without claiming fidelity.
3. For transparency, downloads, crops or tiles, read [technical inspection](references/image-inspection.md).
4. Record localized defects, impact and suggested correction; do not approve details you could not inspect.

## On-demand references
- For an assembled room or scene, use [scene-composition-review](../scene-composition-review/SKILL.md)
  to review boundaries, perspective and pixel language; isolated asset checks do not approve the composition.
- For repeated scene/reference revisions: apply [bounded visual iteration](../../../.claude/rules/visual-iteration-budget.md)
  to select a small correction round and stop low-return retries.
- For style criteria not yet defined: [pixel-art-direction](../pixel-art-direction/SKILL.md).
- For frames and playback: [sprite-animation-review](../sprite-animation-review/SKILL.md).
- For camera/import/collision effects: [sprite-scene-integration](../sprite-scene-integration/SKILL.md).

## On-demand materials
- Only when producing a review report, copy the [template](assets/templates/asset-review.md).
- Only if unsure how to fill findings or distinguish alpha from a preview, consult the [hypothetical example](references/examples/dock-alpha-review.md).

## When NOT to use
- Writing a prompt without a resulting image; use `pixel-art-prompt-authoring`.

## When to stop and report
Without a tool capable of opening the image, mark visual review `NOT RUN` and identify the required file.
Without alpha measurement, keep that criterion pending even if the preview looks transparent.

## Expected output
Scope and files examined; findings by impact; PASS/FAIL/NOT RUN criteria with evidence and limits.
