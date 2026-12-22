# Revisão dos 33 registros do bestiário

22 criaturas receberam novos desenhos. Nas outras 11, a lista do bestiário incluía variações herdadas ou nomes alternativos. A coluna de ações registra o que permanece selecionável após a revisão.

| Criatura | Alteração | Ações e reações |
| --- | --- | --- |
| Orc Grunt | Novas sequências | action_orc_grunt_melee, action_orc_grunt_special |
| Goblin Shredder | Novas sequências | action_goblin_shredder_melee, action_goblin_shredder_special |
| Drow Shadowblade | Novas sequências | action_veilkin_skirmisher_melee, shadowDance |
| Abyssal Hound | Novas sequências | action_abyssal_hound_melee, action_abyssal_hound_special |
| Cave Stalker | Novas sequências | action_cave_stalker_cat_melee, action_cave_stalker_cat_special |
| Blackstone Wyvern | Novas sequências | action_cindershard_wyrm_melee, wyvernBarbedSting |
| Ember Scorpion | Novas sequências | action_ember_scorpion_melee, action_ember_scorpion_special |
| Ithryndor, the Buried Dawn | Novas sequências | claw, breath, pounce, quake |
| Ninrorin Void Knight | Novas sequências | action_veilkin_voidknight_melee, voidGreatsword |
| Veilkin Void-Knight | Novas sequências | action_veilkin_voidknight_melee, voidGreatsword |
| Cold Cult Acolyte | Novas sequências | action_coldcult_preacher_melee, action_coldcult_preacher_ranged, action_coldcult_preacher_special |
| Corrupted Orc Champion | Novas sequências | action_corrupted_orc_champion_melee, action_corrupted_orc_champion_special |
| Cindrathel, the Broken Remembrance | Novas sequências | echoShot, echoSpell, echoBlade, action_veilkin_skirmisher_melee, action_veilkin_skirmisher_special, action_gravedelver_runepriest_melee, action_gravedelver_runepriest_ranged, action_gravedelver_runepriest_special |
| Abyssal Gatekeeper | Correção da lista | gateTentacles, gatePortal, gateErosion |
| Abyssal Lurker | Novas sequências | action_abyssal_lurker_melee, lurkerGrasp |
| Abyssal Riftstalker | Novas sequências | riftPounce, riftClaw |
| Abyssal Void Reaver | Novas sequências | reaverPhaseRend, reaverSlash |
| Ash Crawler | Novas sequências | action_ash_crawler_melee, action_ash_crawler_special |
| Bandit Scavenger | Novas sequências | action_bandit_scavenger_melee, action_bandit_scavenger_special |
| Blackroot Sprout | Novas sequências | action_blackroot_sprout_melee, action_blackroot_sprout_special |
| Blackstone Thrall | Correção da lista | action_blackstone_thrall_melee, blackstoneBurst |
| Corrupted Bone Knight | Novas sequências | action_corrupted_bone_knight_melee, corruptedCleave |
| Corrupted Draconic Spawn | Correção da lista | action_draconic_wyrmling_melee, toxicBroodBreath |
| Corrupted Lich Shard | Correção da lista | shardCallBones, action_corrupted_lich_shard_void_shard |
| Cracked Bone | Correção da lista | action_cracked_bone_bone_swing |
| Draconic Ashspitter | Correção da lista | action_sulfur_wyrmling_melee, action_sulfur_wyrmling_ranged, action_draconic_ashspitter_ember_cloud |
| Draconic Guardian | Novas sequências | action_draconic_guardian_melee, action_draconic_guardian_special, guardianThrust, guardianBrood |
| Draconic Void Wyrm | Correção da lista | action_corrupt_pseudowyrm_melee, action_corrupt_pseudowyrm_ranged, voidWyrmBreathBeam |
| Draconic Wyrmling | Correção da lista | action_draconic_wyrmling_melee, sparkBreath |
| Dread Chorister | Novas sequências | action_dread_chorister_melee, action_dread_chorister_ranged, dreadHymn |
| Drow Shadow Warden | Correção da lista | wardenBash, wardenCleave |
| Void Husk | Correção da lista | action_void_husk_melee, huskPulse |
| Lich Acolyte | Correção da lista | action_undead_lich_acolyte_melee, action_undead_lich_acolyte_ranged, lichRaiseBones |

## Habilidades fora dos 33

Também foram geradas pranchas para Shadow Sentinel, Starfall Remnant, Veilkin Witch, Spore Crawler, Undead Shambler.
Ajustes de mecânicas cobertos por testes em mecanicas-fichas-35-42.test.cjs. A cadência dos GIFs é fixa para comparar as poses. Nas habilidades inéditas a coluna anterior mostra o especial antigo.

## Validação

720 testes Node passaram. As versões web e portátil abriram os 178 IDs em quatro direções a 390 px. A comparação de pixels cobre a primeira execução. As variantes de fase e as cadeias completas requerem revisão por encontro. Dez encontros controlados confirmaram preparo e contato. Sem campanha ou validação Unity.
