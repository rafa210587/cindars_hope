(function(){
  'use strict';
  // Ordem fixa de evidencia/lotes-iso/fichas-NN. Campos por espécie
  // índice, ciclo em px, repouso em s, marcha, retorno simples/especial em ms,
  // contatos (coluna 0..4) por linha de ataque, linha por ID de ação.
  // O rei dos marcos troca de repertório em aventura.js. Preserve as linhas
  // 4 e 5 da textura antiga enquanto a prancha isométrica estiver carregando.
  const phaseActions={enemy_meteor_ooze_king:{
    action_stone_rat_melee:4,action_stone_rat_special:5,
    action_cracked_bone_bone_swing:4,action_furnace_warden_thermal_pulse:5,
    action_furnace_warden_heavy_guard_hit:4
  }};
  const meteorGestures=Object.keys(phaseActions.enemy_meteor_ooze_king);
  const catalog={
    enemy_ninrorin_void_knight:[0,46,2,1,450,510,[2,2,2],{voidGreatsword:2}],
    enemy_veilkin_voidknight:[1,42,1.8,1,415,480,[3,2,3],{voidGreatsword:2}],
    enemy_cold_cult_acolyte:[2,32,1.75,.96,320,460,[2,3,2],{action_coldcult_preacher_ranged:2,action_coldcult_preacher_special:3}],
    enemy_corrupted_orc_champion:[3,50,2.1,.91,480,680,[3,3,3],{}],
    boss_archivist_of_silence:[4,45,2.6,1,1250,1250,[2,2,2,2,2,2,2,2],{litany:5}],
    boss_cindrathel:[5,68,2.15,.96,360,570,[3,2,3,2,3,2,3,3],{
      echoBlade:2,echoShot:5,echoSpell:6,action_veilkin_skirmisher_special:9,
      action_gravedelver_runepriest_ranged:5,action_gravedelver_runepriest_special:6
    }],
    enemy_abyssal_gatekeeper:[6,50,2.4,.8,520,720,[2,2,2,3,2,3,3,2],{
      gateTentacles:2,gatePortal:3,gateErosion:5,action_abyssal_gatekeeper_melee:8,action_abyssal_gatekeeper_special:9
    }],
    enemy_abyssal_lurker:[7,40,2.25,1,355,560,[2,2,2],{lurkerGrasp:3}],
    enemy_abyssal_riftstalker:[8,48,1.32,1,255,405,[2,2,2],{riftClaw:2,riftPounce:3}],
    enemy_abyssal_void_reaver:[9,52,2.1,1,445,570,[2,2,2],{reaverSlash:2,reaverPhaseRend:3}],
    enemy_ash_crawler:[10,34,1.58,1.08,305,415,[2,2,2],{}],
    enemy_ashwing_matriarch:[11,57,.84,1.13,330,485,[2,2,2,2,2,2,2,2],{
      action_ashwing_matriarch_melee:2,action_ashwing_matriarch_special:3,ashStorm:5
    }],
    enemy_bandit_scavenger:[12,38,1.48,1,275,455,[2,2,3],{}],
    enemy_blackroot_sprout:[13,28,2.2,1,380,465,[2,2,2],{}],
    enemy_blackstone_thrall:[14,44,2.35,1,415,450,[2,2,2],{blackstoneBurst:3}],
    enemy_burrow_matron:[15,52,2.4,1.08,465,600,[3,2,2,2,2,2,2,2],{action_burrow_matron_special:5}],
    enemy_burrowing_maggot:[16,31,1.9,.78,320,545,[2,2,2,2],{}],
    enemy_cave_bat:[17,37,.46,1.13,215,385,[2,2,2,2],{}],
    enemy_cave_burrower_elite:[18,49,2.3,1.08,465,595,[2,2,2,2],{}],
    enemy_cave_leaper:[19,56,1.25,1.12,255,310,[2,3,3,2,2],{}],
    enemy_cave_mite:[20,23,.94,1.08,210,365,[2,2,2,2],{}],
    enemy_cave_mite_queen:[21,55,2.25,1.08,475,650,[2,2,2,2,2,2,2,2],{miteBrood:5}],
    enemy_chromatic_hoardling:[22,30,3.4,1,255,395,[3,3,3,2,2,2],{}],
    enemy_cinder_shade:[23,46,1.52,.96,295,370,[2,2,2,2],{}],
    enemy_cinder_spitter:[24,33,1.78,1,290,430,[2,2,2,2],{}],
    enemy_cindershard_wyrm:[25,78,2.65,1.13,430,575,[2,2,2,3,3,2,2,3,2,2,2,2,2],{wyrmRoar:5,action_draconic_void_wyrm_tail_swipe:6}],
    enemy_clockwork_guard:[26,42,2.25,1,400,490,[3,2,3,2],{}],
    enemy_coldcult_preacher:[27,36,1.95,.96,310,490,[2,2,2,2,2,2],{action_coldcult_preacher_special:5}],
    enemy_construct_sentry:[28,34,2.1,1,410,395,[2,2,2,2,2],{}],
    enemy_corrupt_pseudowyrm:[29,50,.83,.96,255,450,[2,2,2,2,2,2],{action_corrupt_pseudowyrm_special:5}],
    enemy_corrupted_bone_knight:[30,46,2.3,1,385,470,[3,3,3,2,2,2,2,2,3],{corruptedCleave:3}],
    enemy_corrupted_draconic_spawn:[31,55,.98,1.13,265,410,[2,2,2,2],{toxicBroodBreath:3}],
    enemy_corrupted_lich_shard:[32,44,1.35,.96,285,460,[2,2,3,3,2,2,2,2],{shardCallBones:3}],
    enemy_corrupted_vine_horror:[33,32,2.15,1,325,470,[2,2,2,2],{}],
    enemy_cracked_bone:[34,38,1.74,1,340,365,[3,2,3,2,2,2,2,2],{action_cracked_bone_bone_swing:2}],
    enemy_cracked_golem_shard:[35,40,1.53,.87,415,520,[3,2,3,2],{}],
    enemy_crystal_hound:[36,62,2.1,1.12,245,495,[2,2,2,2,2,2],{}],
    enemy_crystal_leaper:[37,56,1.85,.87,270,420,[2,2,3,2,2,2],{}],
    enemy_cultist_zealot:[38,39,1.92,1,270,465,[2,2,2,2,2,2,2,2,2,2,2,2,2],{action_cultist_zealot_special:10}],
    enemy_deep_angler:[39,34,1.72,1,265,445,[2,2,2,2,2,2],{}],
    enemy_draconic_ashspitter:[40,40,1.6,1.12,270,465,[2,2,2,2,2,2],{action_draconic_ashspitter_ember_cloud:5,action_sulfur_wyrmling_special:5}],
    enemy_draconic_elder:[41,94,2.7,1.13,430,570,[2,2,3,3,2,3,3,3,2,2,2,2,2,2],{action_draconic_void_wyrm_tail_swipe:5,action_draconic_elder_kin_elder_breath:6,pounce:7}],
    enemy_draconic_elder_kin:[42,72,2.25,1.13,405,510,[3,2,2,2],{}],
    enemy_draconic_guardian:[43,58,2.15,1,360,520,[2,2,2,2,2,2,2,2,2,2,3,2,2,2,2,2,2],{guardianThrust:5,guardianBrood:6,status_frenzy:3}],
    enemy_draconic_void_wyrm:[44,68,2.45,1.12,315,545,[2,2,2,2,2,2,2,2],{voidWyrmBreathBeam:5,action_corrupt_pseudowyrm_special:5}],
    enemy_draconic_wyrmling:[45,45,.72,1.13,240,460,[2,2,2,2,2,2],{sparkBreath:3}],
    enemy_dread_choir:[46,40,2.1,.96,305,530,[2,2,2,2,2,2,2,2,2,2],{doomVerse:6}],
    enemy_dread_chorister:[47,42,1.63,.96,280,450,[3,2,2,2,2,2,2,2,2,2,2,2,2],{dreadHymn:10}],
    enemy_drow_arcane_adept:[48,43,1.95,.96,290,440,[2,2,2,2,2,2,2,2,2,2,2,2,2],{}],
    enemy_drow_shadow_warden:[49,54,2.65,1,425,505,[3,2,3,2,2,2,2,3,2,2,2],{wardenCleave:2,wardenBash:3}],
    enemy_earth_elemental_greater:[52,63,3.1,1,530,610,[3,3,3,3,2,2],{}],
    enemy_earth_elemental_minor:[53,43,2.35,1,415,490,[3,3,3,3,2,2],{}],
    enemy_ember_hound:[54,57,1.45,1.12,260,345,[2,2,2,2,2,2],{}],
    enemy_ember_tick:[55,26,1.15,1.08,205,285,[2,2,2,2,2,2],{}],
    enemy_emberroot_horror:[56,36,2.25,.8,310,410,[2,2,2,2,2,2,2,2],{}],
    enemy_forge_tyrant_vask:[57,54,2.55,1,505,655,[3,3,3,3,2,2,2,3,2,3,3,3,2],{}],
    enemy_frost_gnawer:[58,36,1.32,1,235,320,[2,2,2,2,2,2,2,2],{}],
    enemy_frost_wailer:[59,45,1.86,.96,270,480,[2,2,2,2,2,2,2,2],{}],
    enemy_frost_wisp:[60,43,1.76,.87,305,460,[2,2,2,2,2,2,2,2],{}],
    enemy_frostbound_revenant:[61,50,2.48,1,510,410,[3,2,3,2,2,2,2,2,3,2,3,2],{}],
    enemy_frostshard_wisp:[62,35,1.27,.87,240,330,[2,2,2,2,2,2,2,2],{}],
    enemy_fungal_patriarch:[63,64,2.82,1,440,680,[2,2,2,2,2,2,2,2,2,2,2,2],{}],
    enemy_fungal_spreader:[64,40,1.95,.8,335,475,[2,2,2,2,2,2,2,2],{}],
    enemy_fungal_tyrant_sprout:[65,68,2.36,1,395,555,[2,2,2,2,2,2,2,2,2,2],{}],
    enemy_furnace_warden:[66,84,2.75,1,510,585,[3,2,3,2,2,2,2,2],{}],
    enemy_glacier_tick:[68,31,1.28,1.08,205,320,[2,2,2,2,2,2,2,2],{}],
    enemy_glassbone:[69,51,2.2,1,345,425,[2,2,2,2,2,2,2,2],{}],
    enemy_glimmer_centipede:[70,34,1.45,1.08,195,370,[2,2,2,2,2,2,2,2],{}],
    enemy_gloom_moth:[71,42,.49,1.13,225,390,[2,2,2,2,2,2,2,2],{}],
    enemy_gloomspine_lurker:[72,56,2.4,.8,355,480,[2,3,2,3,2,2,2,2],{}],
    enemy_gnome_gem_madcap:[73,31,1.42,1,240,355,Array(18).fill(2),{}],
    enemy_gnome_tinkerer:[74,35,1.88,1,290,460,Array(18).fill(2),{}],
    enemy_gnome_wargolem:[75,84,2.85,1,480,310,Array(22).fill(2),{wargolemSteam:6}],
    enemy_gnomorin_rune_tinker:[76,38,2.14,1,305,470,Array(8).fill(2),{}],
    enemy_goblin_grashnaar_scavenger:[77,34,1.59,1,255,365,Array(18).fill(2),{}],
    enemy_goblin_scrounger:[78,31,1.31,1,215,340,Array(18).fill(2),{}],
    enemy_mirror_adept:[100,40,2.23,.96,320,490,Array(26).fill(2),{}],
    enemy_mirror_golem:[101,53,2.87,1,490,505,Array(8).fill(2),{}],
    enemy_mirrorfin_shoal:[102,26,1.34,.87,220,345,Array(8).fill(2),{}],
    enemy_mushroom_puffball:[104,38,2.6,1.08,475,355,Array(8).fill(2),{}],
    enemy_mycelial_warden:[105,44,2.83,1,420,590,Array(18).fill(2),{}],
    enemy_mycobulwark:[106,48,3.04,1,490,640,Array(18).fill(2),{}],
    enemy_runic_warbeast:[136,46,2.37,1.12,480,510,Array(8).fill(2),{}],
    enemy_scorched_cultist:[137,35,2.14,1,335,465,Array(22).fill(2),{}],
    enemy_scrounger_king:[138,27,1.86,1,280,355,Array(27).fill(2),{}],
    enemy_sealed_observer:[140,43,3.28,.87,410,595,Array(8).fill(2),{}],
    enemy_shadow_sentinel:[141,47,3.51,1,540,570,Array(8).fill(2),{}],
    enemy_silence_warden:[142,45,3.12,1,525,535,Array(18).fill(2),{}],
    enemy_spore_crawler:[144,28,1.93,1.08,450,315,[2,2,2,2,2,3,2,2],{}],
    enemy_spore_imp:[145,26,1.75,1,415,300,Array(8).fill(2),{}],
    enemy_starfall_remnant:[146,41,3.22,.87,280,510,[2,3,2,2,2,2,2,2,2,2],{}],
    enemy_steam_golem_proto:[147,48,3.06,1,540,605,[2,2,2,2,2,3,2,2],{}],
    enemy_void_spitter:[164,32,2.42,1,375,460,Array(12).fill(2),{}],
    enemy_void_tendril_watcher:[165,51,3.38,.8,445,525,Array(8).fill(2),{}],
    enemy_void_tick:[166,20,1.65,1,235,405,Array(10).fill(2),{}],
    enemy_whisper_of_veyraath:[167,37,2.75,.96,285,535,Array(10).fill(2),{}],
    enemy_verdant_mite:[160,21,1.52,1.08,230,425,Array(8).fill(2),{}],
    enemy_void_brood_larva:[161,32,2.21,.78,260,495,Array(8).fill(2),{}],
    enemy_void_herald:[162,49,3.34,1,425,615,Array.from({length:38},(_,k)=>[30,33,34,35].includes(k)?3:2),{}],
    enemy_void_husk:[163,32,2.46,1,295,540,Array(8).fill(2),{}],
    enemy_veilkin_pyromancer:[156,36,2.79,.96,305,545,Array(10).fill(2),{}],
    enemy_veilkin_skirmisher:[157,25,1.89,1,285,390,Array(8).fill(2),{}],
    enemy_veilkin_voidassassin:[158,23,2.32,1,270,375,Array(18).fill(2),{}],
    enemy_veilkin_witch:[159,38,2.96,.96,320,605,Array(22).fill(2),{}],
    enemy_undead_shambler:[152,46,3.31,1,340,465,Array(8).fill(2),{}],
    enemy_veilkin_blademaster:[153,24,1.85,1,285,310,Array.from({length:38},(_,k)=>[20,21,25,26,30,31,35,36].includes(k)?3:2),{}],
    enemy_veilkin_iceblade:[154,28,2.12,1,330,425,Array(18).fill(2),{}],
    enemy_veilkin_pyrecaller:[155,35,2.64,1,315,590,Array(22).fill(2),{}],
    enemy_stone_burrower:[148,26,1.84,1.12,255,485,Array(8).fill(2),{}],
    enemy_stone_rat:[149,24,1.64,1,230,345,Array(8).fill(2),{}],
    enemy_sulfur_wyrmling:[150,33,2.42,1.12,265,580,Array(10).fill(2),{}],
    enemy_undead_lich_acolyte:[151,37,2.91,.96,290,640,Array(22).fill(2),{}],
    enemy_spore_amalgam:[143,37,3.46,.8,570,460,Array(8).fill(2),{}],
    enemy_sealed_knight:[139,42,3.06,1,510,555,Array(18).fill(2),{}],
    enemy_rotcap_cluster:[132,31,2.53,.8,475,385,Array(8).fill(2),{}],
    enemy_ruin_warden:[133,47,2.96,1,515,480,Array(18).fill(2),{}],
    enemy_rune_sentry_mk2:[134,33,2.37,1,415,440,Array(10).fill(2),{}],
    enemy_rune_shard:[135,28,2.07,.87,295,390,Array(10).fill(2),{}],
    enemy_rimelock_colossus:[128,55,3.22,1,605,650,Array.from({length:18},(_,i)=>[9,13,15,16].includes(i)?3:2),{}],
    enemy_roost_cave_bat:[129,23,.89,1.13,215,390,Array(8).fill(2),{}],
    enemy_rootsnare:[130,29,2.35,.80,365,460,[2,3,2,2,2,2,3,2],{}],
    enemy_rot_beetle:[131,32,2.12,1.08,310,410,Array(8).fill(2),{}],
    enemy_pale_grub:[124,25,2.62,.78,275,515,Array(8).fill(2),{}],
    enemy_puzzle_golem:[125,51,3.08,1,535,365,Array(12).fill(2),{}],
    enemy_reality_render:[126,43,2.35,.80,330,485,Array(8).fill(2),{}],
    enemy_rime_stalker:[127,36,1.98,1.12,295,405,Array(8).fill(2),{}],
    enemy_orc_kaand_berserker:[120,37,1.95,1,475,340,[3,...Array(25).fill(2)],{}],
    enemy_orc_nyx_stalker:[121,30,2.36,1,350,470,Array(18).fill(2),{}],
    enemy_orc_warlord:[122,45,2.78,1,525,425,Array.from({length:26},(_,i)=>i===22||i===24?3:2),{}],
    enemy_packlord_ruvash:[123,38,2.41,1,440,535,Array(22).fill(2),{}],
    enemy_oathless_shade:[116,34,2.27,1,310,520,Array(22).fill(2),{}],
    enemy_orc_berserker:[117,36,1.88,1,470,330,Array(26).fill(2),{}],
    enemy_orc_drummer:[118,38,2.16,1,440,550,Array(10).fill(2),{}],
    enemy_orc_kaand_ashcaller:[119,39,2.48,1,410,575,Array(10).fill(2),{}],
    enemy_ninrorin_void_acolyte:[112,34,2.46,.96,340,520,Array(12).fill(2),{}],
    enemy_ninrorin_void_sentinel:[113,46,3.02,1,415,575,Array(18).fill(2),{}],
    enemy_nyx_moth:[114,24,1.14,1.13,245,435,Array(8).fill(2),{}],
    enemy_nyx_shade_elemental:[115,35,2.12,1,305,495,Array(10).fill(2),{}],
    enemy_ninrorin_echo_shade:[108,30,2.03,.96,315,550,Array(12).fill(2),{}],
    enemy_ninrorin_echo_warrior:[109,36,2.32,1,365,330,Array(26).fill(2),{}],
    enemy_ninrorin_phantom:[110,39,2.72,.96,290,590,Array(8).fill(2),{}],
    enemy_ninrorin_phasewalker:[111,32,1.84,.96,310,475,Array(12).fill(2),{}],
    enemy_night_haunt:[107,32,2.17,.96,235,480,Array(8).fill(2),{}],
    enemy_mossling:[103,28,2.04,1,420,325,Array(8).fill(2),{}],
    enemy_lava_bulwark:[96,64,2.94,1,530,520,Array(8).fill(2),{}],
    enemy_magma_slug:[97,31,2.35,.78,490,335,Array(8).fill(2),{}],
    enemy_meteor_ooze_king:[98,56,2.56,.78,395,475,Array(28).fill(2),{}],
    enemy_mindbound_thrall:[99,41,1.61,1,290,295,Array(14).fill(2),{}],
    enemy_kobold_scout:[92,33,1.38,1,255,365,Array.from({length:22},(_,j)=>j%5===1?3:2),{}],
    enemy_kobold_sentry:[93,36,1.72,1,230,415,Array.from({length:22},(_,j)=>j===1||j===16?3:2),{}],
    enemy_kobold_trapmaster:[94,30,1.96,1,275,355,Array(22).fill(2),{}],
    enemy_lake_lurker:[95,42,2.26,1,245,340,Array(8).fill(2),{}],
    enemy_heralds_hand:[88,65,2.42,1,500,345,Array(18).fill(2),{}],
    enemy_hoardmaw:[89,27,2.68,1,260,335,[2,2,2,2,2,3,2,2],{}],
    enemy_hollow_stagling:[90,50,1.94,1,390,460,Array(8).fill(2),{}],
    enemy_icebound_sentinel:[91,48,3.04,1,530,540,Array(18).fill(2),{}],
    enemy_gravedelver_runepriest:[84,34,2.31,.96,315,485,Array(18).fill(2),{}],
    enemy_gravedelver_warder:[85,36,2.65,.87,460,575,Array(18).fill(2),{}],
    enemy_gravelborn_twins:[86,51,2.7,1,380,490,Array.from({length:38},(_,j)=>[1,21,31].includes(j)?3:2),{}],
    enemy_grimfang_packleader:[87,58,1.52,1.12,235,420,Array(8).fill(2),{arenaLunge:6}],
    enemy_goblin_urudakh_trapper:[80,33,1.55,1,245,230,Array(10).fill(2),{}],
    enemy_goblin_warchief:[81,39,2.05,1,350,525,Array(18).fill(2),{}],
    enemy_gravedelver_artificer_lord:[82,53,2.72,1,440,490,Array(22).fill(2),{artificerOverload:6}],
    enemy_gravedelver_crossbowman:[83,39,2.13,1,290,380,Array(8).fill(2),{}],
    enemy_goblin_shaman:[79,36,2.43,1,375,515,Array(18).fill(2),{}],
    enemy_glacier_maw:[67,78,1.88,1,280,425,[2,2,2,2,2,2,2,2,2,2],{}],
    enemy_duergar_frostdelver:[50,38,2.35,1,465,365,[3,2,3,2,3,3,2,3,2,2],{}],
    enemy_duergar_shieldbreaker:[51,42,2.6,1,505,390,[3,2,3,2,3,2,2,3,2,2,2],{}],
  };
  const ids=Object.keys(catalog),root=typeof document==='undefined'?null:document.currentScript.src;
  const images=new Map(),fixImages=new Map(),tiles=new Map();
  const fixOffset=1000,fixColumns=5,cellSize=128;
  // Cada par de linhas é [frente, costas]. Cindrathel reserva cinco linhas por vista.
  const fixGestures={
    enemy_ninrorin_void_knight:{voidGreatsword:[0,1],action_veilkin_voidknight_special:[2,3]},
    enemy_veilkin_voidknight:{voidGreatsword:[0,1],action_veilkin_voidknight_special:[2,3]},
    enemy_cold_cult_acolyte:{action_coldcult_preacher_ranged:[0,1],action_coldcult_preacher_special:[2,3]},
    enemy_corrupted_orc_champion:{action_corrupted_orc_champion_special:[0,1]},
    boss_cindrathel:{echoShot:[0,5],echoSpell:[1,6],echoBlade:[2,7],action_veilkin_skirmisher_special:[3,8],action_veilkin_skirmisher_melee:[4,9]},
    enemy_abyssal_lurker:{lurkerGrasp:[0,1]},
    enemy_abyssal_riftstalker:{riftPounce:[0,1]},
    enemy_abyssal_void_reaver:{reaverPhaseRend:[0,1]},
    enemy_ash_crawler:{action_ash_crawler_special:[0,1]},
    enemy_bandit_scavenger:{action_bandit_scavenger_special:[0,1]},
    enemy_blackroot_sprout:{action_blackroot_sprout_special:[0,1]},
    enemy_corrupted_bone_knight:{corruptedCleave:[0,1]},
    enemy_draconic_guardian:{guardianThrust:[0,1]},
    enemy_dread_chorister:{dreadHymn:[0,1]},
    enemy_shadow_sentinel:{shadowSentinelBeam:[0,1]},
    enemy_starfall_remnant:{starfallMeteorRain:[0,1],starfallGravityWell:[2,3]},
    enemy_veilkin_witch:{witchHex:[0,1],witchMirrorVeil:[2,3]},
    enemy_spore_crawler:{sporeCrawlerPop:[0,1]},
    enemy_undead_shambler:{shamblerRise:[0,1]}
  };
  const fixRows=Object.fromEntries(Object.keys(fixGestures).map(id=>[id,id==='boss_cindrathel'?10:5]));
  function load(id){
    if(!catalog[id]||!root)return;
    if(!images.has(id)){
      const image=new Image();
      image.src=new URL('arte/lotes-iso/'+catalog[id][0]+'.webp',root).href;
      images.set(id,image);
    }
    if(fixGestures[id])loadFix(id);
    return images.get(id);
  }
  function loadFix(id){
    if(!fixGestures[id]||!root)return;
    if(!fixImages.has(id)){
      const image=new Image();
      image.src=new URL('arte/lotes-iso/fix-'+id+'.webp',root).href;
      fixImages.set(id,image);
    }
    return fixImages.get(id);
  }
  function fixIndex(id,[row,k],dir,action,phase={}){
    if(row<4)return null;
    const line=fixGestures[id]?.[action];
    if(line==null)return null;
    const rear=dir==='up'||dir==='upRight';
    let selectedLine=line[rear?1:0];
    if((id==='enemy_ninrorin_void_knight'||id==='enemy_veilkin_voidknight')&&
       action==='voidGreatsword'&&row===5)selectedLine=rear?3:2;
    const progress=phase.progress??(k%8)/7;
    const frame=action==='shamblerRise'?Math.min(4,Math.floor((phase.progress??k/15)*5)):
      k<8?Math.min(1,Math.floor(progress*2)):2+Math.min(2,Math.floor(progress*3));
    return fixOffset+selectedLine*fixColumns+frame;
  }
  function legacyIndex(id,[row,k],dir,action,phase={}){
    const spec=catalog[id];
    if(!spec)return null;
    const rear=dir==='up'||dir==='upRight',walk=rear?0:5;
    if(spec[0]>=108&&spec[0]<=167){
      const n=spec[0],right=(n===109||n===113||n===116||n===117||n>=120&&n<=123||n===133||n>=137&&n<=139||n===142||n===151||n>=153&&n<=155||n===158||n===159||n===162)&&phase.facing>0,base=(Number(rear)+2*Number(right))*25;
      // A negociação usa o trono fixo, sem inverter a lanterna ao mudar de lado.
      if(n===162&&row===0&&(phase.stage===2||phase.stage===3))
        return 100+base+(phase.stage+1)*5+Math.floor(k*5/16);
      if(n===138&&row===0&&phase.seated)return 140+Math.floor(k*5/16);
      if(n===128&&row===0&&phase.stage===3)
        return base+70+Math.floor(k*5/16);
      if(n===122&&row===0&&phase.missed!=null)
        return 105+Number(rear)*20+Number(right)*10+Math.min(4,Math.floor(phase.missed*5));
      if(row<4)return base+(row===1?0:row===0?5:20)+Math.floor(k*5/16);
      let start=base+(row===4?10:15);
      if(n===108||n===111){
        // As fichas herdadas do fantasma continuam acessíveis separadamente no visor.
        if(row===5||row===4&&action!=='echoTouch')start=50+Number(rear)*10+(row-4)*5;
        else start=base+(action==='echoTouch'||row===6&&n===111?10:15);
      }
      if(n===112)start=row<6?50+Number(rear)*10+(row-4)*5:base+10+(row-6)*5;
      if(n===115&&row===5)start=50+Number(rear)*5;
      if(n===115&&action==='shadeGrasp')start=base+15;
      if(n===116&&row===5)start=100+Number(rear)*10+Number(right)*5;
      if(n===116&&action==='oathDrain')start=base+15;
      if((n===118||n===119)&&action==='status_frenzy')start=50+Number(rear)*5;
      if(n===122){
        const extra=100+Number(rear)*20+Number(right)*10;

        if(row===4&&phase.execution)start=extra;
        if(row===5&&phase.step===1)start=base+10;
      }
      if(n===123&&action==='status_frenzy')start=100+Number(rear)*10+Number(right)*5;
      if(n===128&&(phase.stage===2||phase.stage===3))
        start=base+50+(phase.stage-2)*10+(row-4)*5;
      if((n===134||n===135)&&action==='action_rune_sentry_mk2_special')start=50+Number(rear)*5;
      if(n===125&&row===5&&phase.step>0)
        start=50+Number(rear)*10+(Math.min(2,phase.step)-1)*5;
      if(n===164&&row>=6)start=50+Number(rear)*10+(row-6)*5;
      if(n===166&&action==='voidLeech'||n===167&&row===6)start=50+Number(rear)*5;
      if(n===162){
        if(action==='heraldLance')start=100+base;
        if(action==='heraldInversion'||row===6)start=105+base;
        if(action==='heraldRift'||row===7)start=110+base;
      }
      if(n===153){
        if(row===5&&phase.step>0)start=100+base+5*(Math.min(3,phase.step)-1);
        if(row===6||row===7)start=100+base+5*(row-3);
      }
      if((n===151||n===155||n===159)&&row===6)start=100+base/5;
      if((n===146||n===150||n===156)&&row===6)start=50+Number(rear)*5;
      if(n===137&&row===6)start=100+Number(rear)*10+Number(right)*5;
      if((n===109||n===117||n===120||n===138)&&row===5&&phase.step>0)
        start=100+Number(rear)*20+Number(right)*10+(Math.min(2,phase.step)-1)*5;
      const hit=spec[6][start/5-2],p=phase.progress??(k%8)/7;
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=100&&spec[0]<=107){
      const adept=spec[0]===100;
      const sides=adept||spec[0]===105||spec[0]===106;
      const base=(adept?35:25)*(Number(rear)+(sides&&phase.facing>0?2:0));
      if(row<4)return base+(row===1?0:row===0?5:adept?10:20)+Math.floor(k*5/16);
      const start=base+(row-(adept?1:2))*5,hit=spec[6][start/5-2];
      const p=phase.progress??(k%8)/7;
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=96&&spec[0]<=99){
      const n=spec[0],base=rear?25:0,cycle=Math.floor(k*5/16);
      if(n===98){
        const shift=100+base;
        if(phase.transition!=null)return shift+(phase.stage===3?5:0)+Math.min(4,Math.floor(phase.transition*5));
        if(row===0&&phase.vulnerable!=null)return shift+10+Math.min(4,Math.floor(phase.vulnerable*5));
        if(row===0&&phase.stage>=2)return shift+(phase.stage===2?15:20)+cycle;
      }
      if(row===1&&n===99&&phase.running)return (rear?75:60)+cycle;
      if(row<4)return base+(row===1?0:row===0?5:20)+cycle;
      let start=base+(row-2)*5;
      if(n===98){
        const gesture=meteorGestures.indexOf(action);
        if(gesture>=0)start=50+base+gesture*5;
      }
      if(n===99&&row===5&&phase.step>0)start=(rear?65:50)+(phase.step===2?5:0);
      const hit=spec[6][start/5-2],p=phase.progress??(k%8)/7;
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=88&&spec[0]<=95){
      const n=spec[0],kobold=n>=92&&n<=94;
      const view=((n===88||n===91||kobold)&&phase.facing>0?2:0)+Number(rear);
      const base=view*25;
      if(row<4){
        const cycle=Math.floor(k*5/16);
        if(row===0)return base+5+cycle;
        if(row===1)return base+(n===90&&phase.running?20:0)+cycle;
        if(kobold)return 100+view*5+cycle;
        return base+(n===90?[6,7,9,8,5][cycle]:20+cycle);
      }
      const start=base+5*(row-2),hit=spec[6][start/5-2],p=phase.progress??(k%8)/7;
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=84&&spec[0]<=87){
      const n=spec[0],view=(n!==87&&phase.facing>0?2:0)+Number(rear);
      const base=view*25+(n===86&&phase.sibling?100:0);
      if(row===1)return base+Math.floor(k*5/16);
      if(row===0)return base+5+Math.floor(k*5/16);
      if(row<4)return base+(n===85?20+Math.floor(k*5/16):k<5?8:9);
      const p=phase.progress??(k%8)/7,start=base+(row-2)*5;
      const hit=spec[6][start/5-2];
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=80&&spec[0]<=83){
      const n=spec[0],side=(n===81||n===82)&&phase.facing>0?2:0;
      const view=side+Number(rear),base=view*25;
      if(row===0&&n===82&&phase.steam!=null)return 100+view*5+Math.min(4,Math.floor(phase.steam*5));
      if(row===0&&n===82&&phase.exposed!=null)return base+23+Number(phase.exposed>=.5);
      if(row===1&&n===81)return base+(k>=8?20:0)+Math.floor((k%8)*5/8);
      if(row<4)return base+(row===1?0:5)+(row<2?Math.floor(k*5/16):k<5?3:4);
      let start=base+5*(row-2);
      if(n===80&&row===5&&phase.step>0)start=phase.step===1?base+20:50+view*5;
      const p=phase.progress??(k%8)/7,hit=(n===82&&(start===10||start===35)||n===81&&(start===10||start===85)||n===80&&start>=50)?3:2;
      return start+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=76&&spec[0]<=79){
      // Par de vistas por lado. A quinta linha dos saqueadores é a corrida.
      const offset=(spec[0]!==76&&phase.facing>0?50:0)+(rear?25:0);
      if(row<4){
        const run=phase.running&&(spec[0]===77||spec[0]===78);
        return offset+(row===1?(run?20:0):5)+(row<2?Math.floor(k*5/16):k<5?3:4);
      }
      const p=phase.progress??(k%8)/7;
      const hit=spec[0]===79&&offset===0&&row===4?3:2;
      return offset+5*(row-2)+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=73&&spec[0]<=75){
      const right=phase.facing>0;
      if(spec[0]===75&&(phase.heat!=null||action==='wargolemOverheat')){
        const elapsed=phase.heat??k/16;
        return 100+(right?10:0)+(rear?5:0)+Math.min(4,Math.floor(elapsed*5));
      }
      const line=right?(rear?15:10)+(row===1?0:row<4?1:row-2):
        (rear?[6,0,6,6,4,5,9]:[7,1,7,7,2,3,8])[row];
      if(row<4)return line*5+(row<2?Math.floor(k*5/16):k<5?3:4);
      const p=phase.progress??(k%8)/7;
      const hit=spec[0]===75&&row===4&&line!==17?3:2;
      return line*5+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
    }
    if(spec[0]>=64&&spec[0]<=72&&row<4){
      if(row===1){
        const step=Math.floor(k*(spec[0]===64?5:10)/16);
        return step<5?walk+step:(rear?45:40)+step-5;
      }
      return (rear?30:35)+(row===0?Math.floor(k*5/16):k<5?3:4);
    }
    if(spec[0]>=60&&spec[0]<=63&&row<4){
      const right=spec[0]===61&&phase.facing>0;
      const idle=spec[0]===63&&phase.bloom===3?(rear?13:12):(rear?6:7);
      const base=row===1?(right?(rear?9:8):(rear?0:1)):idle;
      return base*5+(row<2?Math.floor(k*5/16):(k<6?3:4));
    }
    if(spec[0]>=56&&spec[0]<=59&&row<4){
      const right=id==='enemy_forge_tyrant_vask'&&phase.facing>0;
      const idle=rear?6:right?14:7;
      if(row===0)return idle*5+Math.floor(k*5/16);
      if(row===1)return (right?(rear?50:40):walk)+Math.floor(k*5/16);
      return idle*5+(k<6?3:4);
    }
    if(spec[0]>=52&&spec[0]<=55&&row===0)return (rear?30:35)+Math.floor(k*5/16);
    if(spec[0]>=48&&spec[0]<=51&&row<4){
      const base=rear?(phase.facing<0?8:0):(phase.facing<0?1:5);
      if(row===0){
        const idle=spec[0]===48?(rear?14:13):spec[0]===49?(rear?11:12):rear?12:11;
        if(spec[0]===50&&rear)return base*5;
        return idle*5+Math.floor(k*5/16);
      }
      return base*5+(row===1?Math.floor(k*5/16):1);
    }
    if(id==='enemy_draconic_void_wyrm'&&row===0)return (rear?45:40)+Math.floor(k*5/16);
    if(id==='enemy_draconic_wyrmling'&&row<4){
      if(phase.sparkRest!=null)return (rear?35:30)+Math.min(4,Math.floor(phase.sparkRest*5));
      if(row<2)return walk+Math.floor((phase.wing??k/16)*5);
    }
    if(id==='enemy_dread_choir'&&row<4){
      if(phase.interrupted!=null)return (rear?55:45)+Math.min(4,Math.floor(phase.interrupted*5));
      if(row===0)return walk+Math.floor(k*5/16);
    }
    if(id==='enemy_dread_chorister'&&row<4){
      const base=rear?(phase.facing<0?40:0):(phase.facing<0?5:25);
      return base+(row<2?Math.floor(k*5/16):1);
    }
    if(id==='enemy_draconic_elder'&&row<4){
      if(phase.landing!=null)return (rear?75:70)+Math.min(4,Math.floor(phase.landing*5));
      if(phase.flight!=null)return (rear?50:55)+Math.min(4,Math.floor(phase.flight*5));
    }
    if(id==='enemy_draconic_guardian'&&row<4){
      if(phase.thrustRest!=null)return (rear?80:75)+Math.min(4,Math.floor(phase.thrustRest*5));
      if(row===0&&phase.guard!==false)return (rear?90:85)+Math.floor(k*5/16);
      const base=rear?(phase.facing<0?65:0):(phase.facing<0?5:50);
      return base+(row===1?Math.floor(k*5/16):row===0?0:1);
    }
    if(id==='enemy_deep_angler'&&row===0&&phase.missed!=null){
      return (rear?25:15)+(phase.missed<.7?3:4);
    }
    if(row===0&&(id==='enemy_crystal_hound'||id==='enemy_deep_angler')){
      return (rear?35:30)+Math.floor(k*5/16);
    }
    if(id==='enemy_crystal_leaper'&&row===0){
      // Só o repouso recolhe as patas. Não altera detecção, alcance ou colisão.
      return (rear?35:30)+Math.min(4,Math.floor(5*(phase.fold??k/16)));
    }
    if(id==='enemy_cultist_zealot'&&row<4){
      const base=rear?(phase.facing<0?40:0):(phase.facing<0?5:25);
      if(row===0&&!rear)return 70+Math.floor(k*5/16);
      return base+(row===1?Math.floor(k*5/16):row===0?0:1);
    }
    if(id==='enemy_cracked_bone'){
      // Na janela de 2 s os ossos continuam vulneráveis mesmo durante a recomposição.
      if(phase.rebuild!=null){
        const t=Math.min(phase.rebuild,1-phase.rebuild);
        return (rear?30:15)+Math.min(4,Math.floor(t*20));
      }
      if(row<4)return (rear?(phase.facing<0?45:0):(phase.facing<0?5:35))+(row===1?Math.floor(k*5/16):row===0?0:1);
    }
    if(id==='enemy_corrupted_lich_shard'&&row<4){
      const base=rear?(phase.facing<0?45:0):(phase.facing<0?5:30);
      return base+Math.floor(k*5/16);
    }
    if(row===0&&(id==='enemy_corrupted_vine_horror'||id==='enemy_cracked_golem_shard'))return walk+Math.floor(k*5/16);
    if(id==='enemy_construct_sentry'&&rear&&row===0)return 30+Math.floor(k*5/16);
    if(id==='enemy_corrupted_bone_knight'&&row<4){
      const base=rear?(phase.facing<0?30:0):(phase.facing<0?5:35);
      return base+(row===1?Math.floor(k*5/16):row===0?0:1);
    }
    if(id==='enemy_cindershard_wyrm'&&row<4){
      if(phase.grounded!=null)return (rear?65:60)+Math.min(4,Math.floor(phase.grounded*5));
      if(phase.flight!=null)return (rear?50:55)+Math.min(4,Math.floor(phase.flight*5));
    }
    if(row===0&&id==='enemy_chromatic_hoardling'){
      // A tampa só denuncia o disfarce por um instante a cada ciclo.
      return (rear?35:30)+[0,0,0,0,0,0,1,2,3,4,4,4,4,4,4,4][k];
    }
    if(row===0&&id==='enemy_cinder_shade')return walk+Math.floor(k*5/16);
    if((id==='enemy_cave_bat'||id==='enemy_corrupt_pseudowyrm'||id==='enemy_corrupted_draconic_spawn')&&row<2){
      // Mesmo pairando, as asas continuam a bater. Movimento e repouso
      // compartilham a mesma fase para evitar saltos durante a perseguição.
      return walk+Math.floor((phase.wing??k/16)*5);
    }
    if(id==='enemy_deep_angler'){
      // A isca fica baixa até o último quarto do aviso. A queda coincide com a soltura.
      if(row===5&&k<8)return (rear?25:15)+(phase.progress!=null?Number(phase.progress>=.75):Number(k>=6));
      if(row===5&&phase.missed!=null)return (rear?27:17)+Number((phase.progress??(k%8)/7)>=.4);
    }
    if(id==='enemy_cave_leaper'&&row<4&&phase.missed!=null){
      const step=Math.min(4,Math.floor(phase.missed*5));
      return rear?30+step:[18,15,19,10,14][step];
    }
    if(id==='enemy_ashwing_matriarch'&&row<4){
      // O mergulho termina no chão. Até o fim da janela de três segundos
      // a recuperação prevalece sobre o voo, inclusive quando recebe dano.
      if(phase.landing!=null)return (rear?40:35)+Math.min(4,Math.floor(phase.landing*5));
      if(row===0)return walk+Math.floor(k*5/16);
    }
    if(row===1){
      const step=Math.floor(k*5/16);
      // Os dois primeiros desenhos de Cindrathel ainda mostram o rosto na virada.
      if(rear&&id==='boss_cindrathel')return [3,4,20,35,40][step];
      return walk+step;
    }
    if(row===0&&id==='boss_cindrathel')return (rear?3:0)+(k>=6&&k<11?1:0);
    if(row<4)return (rear?20:10)+(row===0?(k>=6&&k<11?4:0):k<5?1:0);
    const p=phase.progress??(k%8)/7;


    if((spec[0]===65||spec[0]===67)&&row===5&&k<8){
      // Nos contatos seguintes da avalanche, o corpo já está agachado.
      const wind=rear?55:50;
      if(spec[0]===67&&phase.step>0)return wind+3+Number(p>=.5);
      const n=Math.min(6,Math.floor(p*7));
      return n<2?(rear?25:15)+n:wind+n-2;
    }
    // Os três vultos se inclinam antes de erguer as mangas. O brilho só
    // chega ao auge se o verso de dois segundos alcançar a soltura.
    if(id==='enemy_dread_choir'&&action==='doomVerse'){
      const bow=rear?50:25,cast=rear?35:30;
      if(k>=8)return cast+2+Math.min(2,Math.floor(p*3));
      const n=Math.min(6,Math.floor(p*7));
      return n<5?bow+n:cast+n-5;
    }
    if(id==='enemy_cave_mite_queen'&&row===5){
      // O jato só aparece na soltura. A carapaça baixa e volta ao apoio
      // durante a recuperação sem estender a janela de vulnerabilidade.
      const spray=rear?30:15,rest=rear?45:40;
      if(k<8)return spray+Math.min(1,Math.floor(2*p));
      const n=Math.min(7,Math.floor(8*p));
      return n<3?spray+2+n:rest+n-3;
    }
    if(id==='enemy_burrow_matron'&&row===5){
      // A mandíbula rompe a superfície no evento de soltura. A recuperação
      // acompanha a janela de 600 ms já usada pela simulação.
      const dive=rear?30:15,rise=rear?35:25,rest=rear?45:40;
      if(k<8){
        const n=Math.min(6,Math.floor(p*7));
        return n<5?dive+n:rise+n-5;
      }
      const n=Math.min(7,Math.floor(p*8));
      return n<3?rise+2+n:rest+n-3;
    }
    if(id==='boss_archivist_of_silence'){
      // A litania tem uma única soltura, após duas etapas de preparação.
      const first=rear?20:10,cast=rear?40:25,hit=cast+spec[6][cast/5-2];
      const pre=10+hit-cast;
      if(k<8){
        const frame=Math.min(pre-1,Math.floor(p*pre));
        return frame<5?first+frame:frame<10?(rear?35:15)+frame-5:cast+frame-10;
      }
      return hit+Math.min(cast+9-hit,Math.floor(p*(cast+10-hit)));
    }
    let line=action==='voidGreatsword'?(row===5?3:2):spec[7][action]??(row===4?2:3);
    if(id==='boss_cindrathel'){
      if(action==='echoBlade'&&phase.step)line=3;
      if(rear)line=line===5?7:line===6?8:4;
    }else if(id==='enemy_abyssal_gatekeeper'&&rear){
      line=line===5?7:line===3||line===9?6:4;
    }else if(id==='enemy_ashwing_matriarch'&&rear){
      line=line===5?6:line===2?9:4;
    }else if(id==='enemy_cave_mite_queen'&&rear){
      line=row===6?7:4;
    }else if(id==='enemy_cave_mite'&&rear){
      line=row===4?4:5;
    }else if((id==='enemy_chromatic_hoardling'||id==='enemy_cinder_shade')&&rear){
      line=row===4?5:4;
    }else if(rear&&spec[0]>=16&&spec[0]<=19){
      line=id==='enemy_cave_bat'?(row===4?4:5):(row===4?5:4);
    }else if(id==='enemy_cindershard_wyrm'){
      if(rear)line=({2:4,3:7,5:8,6:9})[line];
      else if(line===3&&phase.flight!=null)line=14;
    }else if(rear&&id==='enemy_coldcult_preacher'){
      line=row===4?6:row===5?4:7;
    }else if(rear&&(id==='enemy_cinder_spitter'||id==='enemy_clockwork_guard')){
      line=row===4?4:5;
    }else if(id==='enemy_corrupted_bone_knight'){
      // A mão da espada acompanha a rotação do tronco nas duas diagonais.
      if(rear)line=phase.facing<0?10:line===3?5:4;
      else if(!(phase.facing<0))line+=6;
    }else if(rear&&id==='enemy_corrupt_pseudowyrm'){
      line=row===4?4:row===5?6:7;
    }else if(rear&&(id==='enemy_construct_sentry'||id==='enemy_corrupted_draconic_spawn')){
      line=row===4?4:5;
    }else if(id==='enemy_corrupted_lich_shard'){
      line=rear?(row===6?5:phase.facing<0?9:4):(phase.facing<0?2:7)+(row===6?1:0);
    }else if(id==='enemy_cracked_bone'){
      line=rear?(phase.facing<0?5:4):(phase.facing<0?2:8);
    }else if(rear&&(id==='enemy_cracked_golem_shard'||id==='enemy_corrupted_vine_horror')){
      line=row===4?4:5;
    }else if(id==='enemy_cultist_zealot'){
      const left=phase.facing<0;
      if(row===6)line=rear?11:10;
      else if(rear)line=row===4?(left?13:12):(left?9:4);
      else line=row===4?(left?2:6):(left?3:7);
    }else if(rear&&(id==='enemy_crystal_hound'||id==='enemy_crystal_leaper'||id==='enemy_deep_angler')){
      line=row===4?4:5;
    }else if(id==='enemy_draconic_ashspitter'&&rear){
      line=row===4?4:row===5?6:7;
    }else if(id==='enemy_draconic_elder'&&rear){
      line=({2:4,3:13,5:9,6:12,7:8})[line];
    }else if(id==='enemy_draconic_elder_kin'&&rear){
      line=row===4?4:5;
    }else if(id==='enemy_draconic_guardian'){
      const left=phase.facing<0;
      if(rear)line=line===6?9:line===3?7:left?14:line===5?8:4;
      else if(!left)line=line===5?12:line===2?11:line;
    }else if(id==='enemy_draconic_void_wyrm'&&rear){
      line=row===4?4:row===5?6:7;
    }else if(id==='enemy_draconic_wyrmling'&&rear){
      line=row===4?4:5;
    }else if(id==='enemy_dread_choir'){
      line=rear?(row===4?4:row===5?8:7):(row===4?2:row===5?3:6);
    }else if(id==='enemy_dread_chorister'){
      const left=phase.facing<0;
      if(row===6)line=rear?11:left?10:13;
      else if(rear)line=row===4?(left?14:12):(left?9:4);
      else line=row===4?(left?2:6):(left?3:7);
    }else if(spec[0]>=48&&spec[0]<=51){
      const left=phase.facing<0;
      if(id==='enemy_drow_arcane_adept'&&row===6)line=rear?11:10;
      else if(!rear)line=row===4?(left?2:6):(left?3:7);
      else if(id==='enemy_drow_arcane_adept')line=row===4?12:left?9:4;
      else line=row===4?(left?9:4):10;
    }else if(spec[0]>=64&&spec[0]<=72){
      line=row===6?(rear?9:8):(rear?4:2)+(row-4);
    }else if(spec[0]===60||spec[0]===62){
      line=row===6?(rear?9:8):(rear?4:2)+(row-4);
    }else if(spec[0]===61){
      line=(phase.facing>0?10:2)+(rear?2:0)+(row-4);
    }else if(spec[0]===63){
      // O chamado varia com a vida sem criar uma nova área de dano.
      if(row===5&&phase.bloom>=2)line=(phase.bloom===3?10:8)+(rear?1:0);
      else if(rear)line=row===4?4:5;
    }else if(spec[0]>=56&&spec[0]<=59){
      if(id==='enemy_forge_tyrant_vask'&&phase.facing>0)line=rear?(row===4?11:9):(row===4?12:13);
      else if(row===6)line=rear?9:8;
      else if(row===4&&(spec[0]===56||spec[0]===58)&&phase.facing<0)line=rear?9:8;
      else if(rear)line=row===4?4:5;
    }else if(spec[0]>=52&&spec[0]<=55&&rear)line=row===4?4:5;
    else if(rear&&action!=='blackstoneBurst')line=4;
    const hit=spec[6][line-2];
    if(hit==null)return null;
    return line*5+(k<8?Math.min(hit-1,Math.floor(p*hit)):hit+Math.min(4-hit,Math.floor(p*(5-hit))));
  }
  function index(id,pose,dir,action,phase={}){
    return fixIndex(id,pose,dir,action,phase)??legacyIndex(id,pose,dir,action,phase);
  }
  // Nessas folhas o primeiro perfil olha à esquerda, inclusive nas vistas de costas.
  // Os gestos de correção têm arte própria, voltada à direita.
  const leftSheets=new Set([140,141,143,144,145,146,147,148,149,150,152,156,157,160,161,163,164,165,166,167]);
  function tile(id,pose,dir,action,phase){
    const fixed=fixIndex(id,pose,dir,action,phase),fixImage=fixed==null?null:loadFix(id);
    const hasFix=Boolean(fixImage?.complete&&fixImage.naturalWidth===fixColumns*cellSize&&
      fixImage.naturalHeight===fixRows[id]*cellSize);
    const image=hasFix?fixImage:load(id);
    if(!image?.complete||!image.naturalWidth)return null;
    const n=hasFix?fixed:legacyIndex(id,pose,dir,action,phase),localIndex=hasFix?n-fixOffset:n;
    if(n==null||localIndex*cellSize>=image.naturalHeight*fixColumns)return null;
    const key=id+'/'+(hasFix?'fix/':'legacy/')+n;
    if(!tiles.has(key)){
      const cv=document.createElement('canvas');cv.width=cv.height=160;cv.bodyHeight=34;
      cv.authoredSides=hasFix?false:[30,81,82,84,85,86,88,91,92,93,94,100,105,106,109,113,116,117,120,121,122,123,133,137,138,139,142,151,153,154,155,158,159,162].includes(catalog[id][0])||(catalog[id][0]>=77&&catalog[id][0]<=79)||(catalog[id][0]>=73&&catalog[id][0]<=75)||id==='enemy_frostbound_revenant'||id==='enemy_forge_tyrant_vask'||(catalog[id][0]>=48&&catalog[id][0]<=51)||id==='enemy_dread_chorister'||id==='enemy_draconic_guardian'||id==='enemy_cultist_zealot'||id==='enemy_cracked_bone'||id==='enemy_corrupted_lich_shard';
      const ctx=cv.getContext('2d');
      // Normalizar uma vez, em torno do pivô. A câmera e a prévia usam o mesmo quadro.
      if(!hasFix&&leftSheets.has(catalog[id][0]))ctx.setTransform(-1,0,0,1,cv.width,0);
      ctx.drawImage(image,localIndex%fixColumns*cellSize,Math.floor(localIndex/fixColumns)*cellSize,cellSize,cellSize,16,28,cellSize,cellSize);
      if(tiles.size>=320)tiles.delete(tiles.keys().next().value);
      tiles.set(key,cv);
    }
    return tiles.get(key);
  }
  const api={catalog,phaseActions,ids,load,loadFix,index,legacyIndex,fixIndex,fixGestures,fixOffset,fixRows,tile,rhythm:id=>catalog[id]?.slice(1,4),
    duration:(id,action)=>id==='enemy_void_spitter'&&action==='voidGlob'?335:
      id==='enemy_void_spitter'&&action==='corrosiveVolley'?550:
      id==='enemy_void_tick'&&action==='voidLeech'?490:
      id==='enemy_whisper_of_veyraath'&&action==='action_whisper_of_veyraath_ranged'?440:
      id==='enemy_void_herald'&&action==='heraldLance'?390:
      id==='enemy_void_herald'&&action==='heraldInversion'?670:
      id==='enemy_void_herald'&&action==='heraldRift'?715:
      id==='enemy_void_husk'&&action==='huskPulse'?540:
      id==='enemy_veilkin_blademaster'&&(action==='mirrorRiposte'||action==='mirrorReturn')?200:
      id==='enemy_veilkin_pyromancer'&&action==='action_veilkin_pyromancer_ranged'?405:
      id==='enemy_veilkin_witch'&&action==='action_veilkin_witch_ranged'?465:
      id==='enemy_veilkin_pyrecaller'&&action==='action_veilkin_pyrecaller_ranged'?415:
      id==='enemy_undead_lich_acolyte'&&action==='lichRaiseBones'?640:
      id==='enemy_undead_lich_acolyte'&&action==='action_undead_lich_acolyte_ranged'?470:
      id==='enemy_sulfur_wyrmling'&&action==='action_sulfur_wyrmling_ranged'?340:
      action==='action_starfall_remnant_ranged'&&id==='enemy_starfall_remnant'?560:catalog[id]?.[/special|oathDrain|acolyteVoidLitany|shadeGrasp|echoWail|phaseBackstab|^images$|arenaLunge|artificerOverload|wargolemSteam|Greatsword|gatePortal|gateErosion|echoSpell|lurkerGrasp|riftPounce|reaverPhaseRend|ashStorm|miteBrood|wyrmRoar|shardCallBones|corruptedCleave|toxicBroodBreath|guardianThrust|guardianBrood|ember_cloud|elder_breath|pounce|voidWyrmBreathBeam|sparkBreath|doomVerse|dreadHymn|wardenBash|death_pop/.test(action)?5:4]};
  globalThis.LotesIso=api;
  if(typeof module!=='undefined')module.exports=api;
})();
