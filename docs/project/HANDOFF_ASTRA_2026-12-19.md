# Continuation prompt for Astra (Cindar's Hope web prototype)

Paste everything below the line into the new session.

---

You are continuing work on **Cindar's Hope**, a 2D pixel-art RPG + farm sim. The active work is the **web prototype** in `prototipo/` (vanilla JS, served with `python -m http.server 8785 --directory prototipo`; tests with Node). The Unity project in the repo is not part of this work.

## Read first
- `CLAUDE.md` / `AGENTS.md` (project rules), `docs/project/CURRENT_STATE.md`.
- Story canon: `docs/design/lore/ENREDO.md` (the owner decided **ENREDO is the valid story**; it now includes the section "A descida · Vel-Karaum, os guardiões e as três luas"). Supporting lore: `A_ULTIMA_MENTIRA_DE_LIORA.md`, `AS_CHAVES_DA_CASA_DE_PIP.md`, `A_CASA_DO_PORTAO_SUL.md`, `VAALARA_GAME_CANON_DIRECTION_v1.0.md` (Cindar was the last local Nymirian; moons: Alihana = music/dreams/clues of Anya, Senya = festivals/chaos/unstable magic, Nyx = death/secrets/cult).
- Relationship map: `docs/design/lore/RELACOES_MORADORES.md` (generated from `prototipo/relacoes-moradores.js`; regenerate when the network changes).
- Design status: `docs/refinements/a_implementar/ref_missoes_moradores_e_eventos_v1.md` (has a "Estado em 2026-12-19" block) and `ref_npcs_lore_e_interacoes_v1.md`.
- Specs created this session (all in `.specs/a_implementar/`): `spec_tecnicas_de_entrada.md`, `spec_cenas_moradores.md`, `spec_relacoes_moradores.md`.

## Owner preferences (binding)
- Conversation, commit messages, player-facing text and human docs in **Portuguese (pt-BR)**. Every player-facing string needs an English translation (see "Translations" below).
- **The game is meant to be hard and grindy.** Do not propose or implement easier combat, cheaper light attacks, starter potions/regen, fewer enemies per floor or more cave gold. Improve depth, variety, clarity and story instead.
- Choices must be **persisted** and NPCs must **change attitude** based on the player's choices.
- Commit only when asked; never push. No destructive git.

## What exists now (commits on `main`, newest first)
- `09fe476d`, `b21e02f8`, `eb0a3a2f`, `b27551bc`: scenes with choices on personal requests for 28 residents (74 scenes), relationship network, attitudes.
- `54369247`: 52 ENREDO-based context lines by campaign phase + ENREDO cave/myth section.
- `50e2d7ed`: start-of-game fixes (auto-tracked quest, "Caminhar até o objetivo" in the atlas, next chapter auto-tracked, public stalls open 08h, interior camera framing).
- `4c817f6b`: entry techniques learned by practice or by masters; "Eco das Cavernas" unlocked by Maelor's relic on the first floor-1 kill.
- `b90c8683`: wheels, five saves, fundamental spells, weapon grip, trimmed title menu, click-to-cycle language.

## Key systems and contracts
- **Scenes** — `prototipo/cenas-moradores.js` (`CenasMoradores.get(chainId)`). Each scene: `text`, optional `when(s)` (time window, only for Talk requests), optional `hint`, `choices[{id, tags, label, result, friend:{npc:delta}, flags:[...], attitude:{npc:mood}, hours}]`. Texts are `{pt, en}`; English is registered into `VaalaraLocales.en` at load, so the script must load **after `idioma-catalogo.js` and before `idioma.js`** in `index.html`.
- **Wiring** — `prototipo/aldeia.js`: `sceneFor`, `sceneReady`, `finishChain`. For a chain with a scene, the residents panel shows options `v:residents:scene:<chainId>:<choiceId>` instead of `deliver:`. Objective chains reach the scene when the objective is met; Talk chains only via the scene and its time window (generic talk no longer counts; `track()` skips them). The speech bubble shows the scene text once; buttons show only the choice (`detail = 'Escolha · pedido N/3'`).
- **Persistence (save)** — `village.chainLog[id].choice` (string), `village.flags[flag]=true` (stable flag ids), `village.attitude[npc]` ∈ {happiness, love, disdain, hatred}, sanitized in `Aldeia.init`. `feicao()` uses daily mood, then attitude. `greeting()` prefers context lines whose `needed` flag is a choice flag (not `flag_main_*`/`service_*`).
- **Relationship network** — `prototipo/relacoes-moradores.js`: 54 directed ties `[from, to, layer, strength −3..+3, note]` in 8 layers (familia, amizade, amor, mentoria, oficio, divida, rivalidade, segredo) + `valores` per resident (themes: guardar_segredo, expor_segredo, verdade_publica, discricao, misericordia, cobranca, coragem). `propagar(explicit, tags, knows)`: a change ≥3 echoes to people with |strength| ≥2 toward the affected resident (half, proportional; rivals inverted); family/love always, other layers only if they already know the player (friend > 0); values react ±1/±2 only if they know the player; cap ±3; residents with explicit deltas get no echo. The scene result lists who approved/disliked. Friendship never goes below 0 (lasting enmity is NOT implemented yet).
- **Context lines** — `AldeiaDados.contextLines` in `prototipo/aldeia-dados.js`: `[text, neededFlag, forbiddenFlag, festival, partner]`. Phases use `flag_main_post_act1/2/3`; choice lines use choice flags.
- **Entry techniques** — `grimorio.js` (`entryTechniques`, `trainWeapon`, `teach`, `freeRanks`, `restoreEntries`), free rank I does not count toward tree gates, not refunded on respec, persisted in `adv.entryLearned` / `adv.weaponPractice`.
- **Stable IDs**: never rename `sq_*`, `trust_npc_*`, flag ids or `npc_*`. `trust_npc_tibbet_3` was added (extra entry after the commissions in `aldeia.js`).
- **Cache busting**: when you change a script, append a query tag to its `src` in `prototipo/index.html` (and `grimorio.html` for grimoire files), or browsers keep the old file.

## Validation
- Full suite: `cd prototipo; node --test testes/*.test.cjs` (≈1851 tests, ~3 min). **Baseline: 24 known failures** that predate this work (snapshots 55/71, Blindado posture, D01, wyvern sting, Frenético/Vampírico, Wyrm, mite queen/fungal patriarch openings, abyssal grab, inn bath, Alihana button 7, R1–R3 catalog, elite hash, dodge through bodies, dodge south wall, artificer phase three (needs the untracked evidence JSON), Verdant Mite frenzy, empty-hand/broken bow, map ladder, orlan reserved room, ithryndor/estados-bando/reacao-a-distancia files, water interrupts strike). Two flaky ones: "manutenção preserva quatro vagas" (time dependent) and "golpe leve e pesado quebram objetos" (passes in isolation). Compare against this list; never raise the baseline to hide a regression.
- New tests this session: `cenas-moradores`, `relacoes-moradores`, `falas-contexto`, `inicio-campanha`, `tecnicas-entrada`.
- Browser scenarios in `prototipo/testes/*.cjs` (non-`.test`) write into `prototipo/evidencia/` (tracked evidence) — **do not run them casually**. `gruta-r18`, `yael-organica`, `campanha-pip-organico` and `campanha-45` were updated to click scene choices but were not executed.
- For real playtests, drive headless Chrome via CDP with real key/mouse input (do not take over the user's desktop). Note: arriving via the atlas "Caminhar até Canteiros" auto-opens the plot panel; that is not a bug.

## Next work (owner's order)
1. **Resident-to-resident encounters** (refinement event 1): when two residents' routines cross, play one of the short scenes already written in `A_ULTIMA_MENTIRA_DE_LIORA.md` ("Primeira rodada de diálogos entre moradores"), with phase gating (antes da febre / forno aceso / depois da descoberta), a visible after-effect for whoever arrives later, and small friendship gains between the two. Use the relationship network to pick pairs.
2. **Events by season and moment** (events 2–3): one bonding moment per festival (8), birthdays (28), seasons, black moon/Alihana/Senya nights, rain, late night.
3. **Reactions to player actions outside scenes** (event 4): freeing vs killing Thralls (the Thrall mercy mechanic itself is still only in the ENREDO), helping fever families, dying and returning through the Fountain, telling a secret, taking sides.
4. **Lasting enmity** (event 5): negative friendship / rival state. This changes the save shape — **write a spec first** (save migration, IDs, tests), then implement: rival dialogue, higher prices, refusing help, reconciliation as a quest.
5. **Romance with scenes** (event 6): each stage requires the partner's scene (Yael's lamp, Maelor's bowl, Liora's side of the bed), light jealousy between rivals, never gameplay punishment.
6. Remaining gaps: Tovin 2/3 and Nimble 3 still have no scene (their mechanics are testimony, five signatures and moving a structure — keep the mechanic and add a scene after it completes); Corvus's first-quest conversation is still generic; the "Caminhar até o objetivo" button only appears in the same region as the objective; story quests (21) still follow the old treatment and should be remapped to ENREDO milestones (floors 5/10/30/45/60/75/100/101); ENREDO cave layer (Vel-Karaum, guardians per fragment, Thrall mercy, moon roles) is design only, not implemented.

## Working rules
- Follow the project's proportionate journeys: bounded fix → `/bugfix`; new feature → short spec in `.specs/a_implementar/` then implementation; save/ID/cross-system changes → review contracts first.
- Keep scene data in `cenas-moradores.js`, relationships in `relacoes-moradores.js`; do not hand-code friendship side effects elsewhere.
- Every new choice: tags for values, explicit friend deltas for those present, flags with stable ids, optional attitude, `{pt, en}` texts. Update tests that complete chains via `deliver:` to use `scene:` ids.
- Report results honestly with exit codes and counts; distinguish new failures from the baseline.
