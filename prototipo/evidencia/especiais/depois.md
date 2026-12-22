# Ações com a mesma sequência de quadros

Comparação dos 16 instantes da primeira execução em quatro diagonais. Inclui gestos do controlador, reações, transições e efeitos de morte exibidos no bestiário. Ações herdadas não selecionadas são registradas em seção separada.

0 de 178 criaturas com colisão entre ações efetivamente selecionáveis.

## Aliases de pose ligados a ações inativas

O quadro coincide, mas uma das entradas é rejeitada pela seleção do controlador. Estes pares não contam como colisão entre ações selecionáveis.

- enemy_drow_shadowblade: ↖↗↙↘ shadowDance ~= action_veilkin_skirmisher_special
- enemy_abyssal_gatekeeper: ↖↗ gateTentacles ~= action_abyssal_gatekeeper_melee; ↖↗ gatePortal ~= action_abyssal_gatekeeper_special
- enemy_abyssal_lurker: ↖↗ action_abyssal_lurker_melee ~= action_abyssal_lurker_special
- enemy_abyssal_riftstalker: ↖↗ riftClaw ~= action_abyssal_lurker_melee / action_abyssal_lurker_special; ↙↘ riftClaw ~= action_abyssal_lurker_melee
- enemy_abyssal_void_reaver: ↖↗ reaverSlash ~= action_abyssal_gatekeeper_melee / action_abyssal_gatekeeper_special; ↙↘ reaverSlash ~= action_abyssal_gatekeeper_melee
- enemy_blackstone_thrall: ↖↗ action_blackstone_thrall_melee ~= action_blackstone_thrall_special; ↙↘ blackstoneBurst ~= action_blackstone_thrall_special
- enemy_corrupted_bone_knight: ↖ action_corrupted_bone_knight_melee ~= action_corrupted_bone_knight_special
- enemy_corrupted_draconic_spawn: ↖↗↙↘ toxicBroodBreath ~= action_draconic_wyrmling_special
- enemy_corrupted_lich_shard: ↖↗↙↘ action_corrupted_lich_shard_void_shard ~= action_undead_lich_acolyte_melee / action_undead_lich_acolyte_ranged; ↖↗↙↘ shardCallBones ~= action_undead_lich_acolyte_special
- enemy_cracked_bone: ↖↗↙↘ action_cracked_bone_bone_swing ~= action_undead_shambler_melee / action_undead_shambler_special
- enemy_draconic_ashspitter: ↖↗↙↘ action_draconic_ashspitter_ember_cloud ~= action_sulfur_wyrmling_special
- enemy_draconic_guardian: ↖↗↙↘ action_draconic_guardian_special ~= status_frenzy
- enemy_draconic_void_wyrm: ↖↗↙↘ voidWyrmBreathBeam ~= action_corrupt_pseudowyrm_special
- enemy_draconic_wyrmling: ↖↗↙↘ sparkBreath ~= action_draconic_wyrmling_special
- enemy_drow_shadow_warden: ↖↗↙↘ wardenCleave ~= action_veilkin_voidknight_melee; ↖↗↙↘ wardenBash ~= action_veilkin_voidknight_special
- enemy_whisper_of_veyraath: ↖↗↙↘ whisperLitany ~= action_whisper_of_veyraath_special
- enemy_void_husk: ↖↗↙↘ huskPulse ~= action_void_husk_special
- enemy_veilkin_pyromancer: ↖↗↙↘ pyromancerWall ~= action_veilkin_pyromancer_special
- enemy_undead_lich_acolyte: ↖↗↙↘ lichRaiseBones ~= action_undead_lich_acolyte_special

## Fichas herdadas sem ação selecionável ou alias de pose

Estas entradas continuam no mapa de poses, mas não são ações exibíveis da criatura nesta auditoria.

- enemy_blackstone_wyvern: action_cindershard_wyrm_special (inherited-ficha)
- enemy_ninrorin_void_knight: action_veilkin_voidknight_special (inherited-ficha)
- enemy_veilkin_voidknight: action_veilkin_voidknight_special (inherited-ficha)
- enemy_dread_choir: action_dread_choir_special (inherited-ficha)
- enemy_dread_chorister: action_dread_chorister_special (inherited-ficha)
- enemy_mirror_adept: action_mirror_golem_melee (inherited-ficha), action_mirror_golem_special (inherited-ficha)
- enemy_starfall_remnant: action_starfall_remnant_special (inherited-ficha)
- enemy_void_spitter: action_void_tendril_watcher_melee (inherited-ficha), action_void_tendril_watcher_special (inherited-ficha)
- enemy_void_tick: action_void_brood_larva_special (inherited-ficha)
- enemy_void_herald: action_void_herald_melee (inherited-ficha), action_void_herald_special (inherited-ficha)
- enemy_veilkin_witch: action_veilkin_witch_special (inherited-ficha)
- enemy_ninrorin_void_acolyte: action_nyx_shade_elemental_melee (inherited-ficha), action_nyx_shade_elemental_special (inherited-ficha)
- enemy_ninrorin_echo_shade: action_ninrorin_phantom_melee (inherited-ficha), action_ninrorin_phantom_special (inherited-ficha)
- enemy_ninrorin_phasewalker: action_ninrorin_phantom_melee (inherited-ficha), action_ninrorin_phantom_special (inherited-ficha)

## IDs do inventário sem colisão ativa ou alias confirmado

As sequências das ações atualmente selecionáveis são distintas; não exigem poses novas por este critério.

- enemy_orc_grunt
- enemy_goblin_shredder
- enemy_abyssal_hound
- enemy_cave_stalker_cat
- enemy_blackstone_wyvern
- enemy_ember_scorpion
- boss_ithryndor
- enemy_ninrorin_void_knight
- enemy_veilkin_voidknight
- enemy_cold_cult_acolyte
- enemy_corrupted_orc_champion
- boss_cindrathel
- enemy_ash_crawler
- enemy_bandit_scavenger
- enemy_blackroot_sprout
- enemy_dread_chorister
