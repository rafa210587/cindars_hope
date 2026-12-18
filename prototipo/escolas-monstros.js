/* Repertórios por anatomia e tradição. Os primeiros golpes definem a especialidade.
   Os demais são aprendidos por veteranos, elites e guardiões. */
(function(){
 'use strict';
 const data=(globalThis.AventuraDados||require('./aventura-dados.js')).enemies;
 const profiles={};
 function teach(sequence,names){
  const ids=sequence.split(' ');
  for(const name of names.split(' '))profiles[name.startsWith('boss_')?name:'enemy_'+name]=ids;
 }
 // Cultos, fadas e conjuradores elementais.
 teach('M05 M01 M13 M10 M20','veilkin_pyromancer veilkin_pyrecaller orc_kaand_ashcaller');
 teach('M01 M05 M13 C05','scorched_cultist cultist_zealot cinder_shade');
 teach('M03 M08 M13 M20','cold_cult_acolyte frost_wisp frostshard_wisp frost_wailer');
 teach('M08 M03 M13 M20','coldcult_preacher duergar_frostdelver');
 teach('M08 L2 M03 C06 M13','veilkin_iceblade rime_stalker');
 teach('N3 N1 M13 M20 M11','undead_lich_acolyte ninrorin_void_acolyte veilkin_witch corrupted_lich_shard');
 teach('M20 M13 M10 N1 N3','drow_arcane_adept mirror_adept sealed_observer silence_warden ninrorin_echo_shade dread_choir dread_chorister whisper_of_veyraath');
 teach('M10 M13 M20 C10','gravedelver_runepriest rune_shard rune_sentry_mk2 starfall_remnant');
 // Tropas, franco-atiradores, sapadores e duelistas.
 teach('D06 D03 D13 M11','thorn_archer');
 teach('D03 D13 D06 O03','gravedelver_crossbowman');
 teach('D06 D13 D03 C06','kobold_scout');
 teach('O03 M11 M13 C15','gnome_tinkerer goblin_urudakh_trapper kobold_trapmaster gnome_gem_madcap gnomorin_rune_tinker');
 teach('C05 C06 C15 C20 C10','orc_kaand_berserker orc_berserker corrupted_orc_champion orc_warlord goblin_warchief');
 teach('C10 C15 C05 C20 C06','duergar_shieldbreaker corrupted_bone_knight gravedelver_warder sealed_knight kobold_sentry orc_drummer');
 teach('C06 C15 C05 O03','orc_grunt goblin_grashnaar_scavenger goblin_scrounger goblin_shredder bandit_scavenger scrounger_king');
 teach('L2 C06 N1 M13 N3','drow_shadowblade veilkin_skirmisher veilkin_blademaster orc_nyx_stalker veilkin_voidassassin ninrorin_phasewalker ninrorin_echo_warrior');
 teach('C10 N1 M20 C06 M13','veilkin_voidknight ninrorin_void_knight ninrorin_void_sentinel drow_shadow_warden shadow_sentinel');
 // Autômatos e gigantes de pedra.
 teach('C10 C20 M10 O03 C15','clockwork_guard construct_sentry ruin_warden gnome_wargolem steam_golem_proto puzzle_golem mirror_golem runic_warbeast');
 teach('C10 M05 C20 M01 O03','furnace_warden forge_tyrant_vask lava_bulwark');
 teach('C20 C10 C05 C15','earth_elemental_greater earth_elemental_minor cracked_golem_shard stone_burrower cave_burrower_elite burrow_matron gravelborn_twins blackstone_thrall');
 teach('M08 C10 M03 C20','icebound_sentinel frostbound_revenant glacier_maw');
 // Colônias, feras e mortos. As feras reproduzem gestos físicos com garras, cauda ou carapaça.
 teach('S08 M11 M13 N3','rootsnare blackroot_sprout goblin_shaman corrupted_vine_horror hollow_stagling mossling mycobulwark mycelial_warden fungal_tyrant_sprout verdant_mite');
 teach('M11 S08 N3 M13','fungal_spreader mushroom_puffball rotcap_cluster spore_amalgam spore_crawler spore_imp');
 teach('C05 M11 C20 C10','cave_mite rot_beetle burrowing_maggot glimmer_centipede ash_crawler pale_grub');
 teach('L2 C05 C06 C15','cave_bat roost_cave_bat stone_rat cave_leaper cave_stalker_cat crystal_leaper crystal_hound grimfang_packleader packlord_ruvash chromatic_hoardling hoardmaw lake_lurker mirrorfin_shoal');
 teach('M01 C05 M05 C20','cinder_spitter draconic_ashspitter draconic_wyrmling draconic_elder_kin ember_hound ember_tick sulfur_wyrmling ashwing_matriarch blackstone_wyvern magma_slug');
 teach('M01 M11 M05 C05','ember_scorpion');
 teach('S08 M01 M05 C20','emberroot_horror');
 teach('C05 M08 M03 C20','frost_gnawer glacier_tick');
 teach('N1 L2 N3 M13','abyssal_hound abyssal_lurker abyssal_riftstalker abyssal_void_reaver night_haunt nyx_moth gloom_moth gloomspine_lurker deep_angler oathless_shade ninrorin_phantom nyx_shade_elemental void_tick void_brood_larva');
 teach('N1 C05 C06 N3','undead_shambler cracked_bone glassbone mindbound_thrall void_husk');
 teach('M20 N1 N3 M13 C05','corrupted_draconic_spawn draconic_void_wyrm corrupt_pseudowyrm void_spitter void_tendril_watcher reality_render heralds_hand');
 // Guardiões preservam seus próprios padrões entre estas técnicas.
 teach('M11 C05 C20 S08','cave_mite_queen');
 teach('S08 M11 N3 C20 M13','fungal_patriarch');
 teach('M05 C20 M11 C05','meteor_ooze_king');
 teach('M05 M01 C05 C20 M13','cindershard_wyrm draconic_guardian');
 teach('M08 M03 C20 M13 C10','rimelock_colossus');
 teach('O03 M10 C10 M13 C20','gravedelver_artificer_lord');
 teach('M20 N1 M13 N3 C20','abyssal_gatekeeper void_herald boss_archivist_of_silence');
 teach('M05 C20 M10 M20 C05 M01','draconic_elder boss_ithryndor');
 teach('M20 M13 M10 N1 C10 M08','boss_cindrathel boss_vel_karaum');
 function tier(e){
  const d=data[e.type];
  if(e.boss||d?.boss)return 'boss';
  if(d?.mini||e.eliteAffix&&(d?.elite||e.level>=75))return 'legendary';
  if(e.eliteAffix||d?.elite)return 'elite';
  return d?.difficulty>=3||e.level>=40?'veteran':'common';
 }
 const ranks={common:[1,1],veteran:[2,1,1],elite:[2,2,2,2],legendary:[3,3,2,2,2],boss:[3,3,3,3,3,3]};
 const repertoire={};
 for(const [type,codes] of Object.entries(profiles)){
  const variants=repertoire[type]={};
  for(const [grade,values] of Object.entries(ranks)){
   const versatile=codes.length>=5||['M05','D06','M08'].includes(codes[0]);
   const count=grade==='boss'?codes.length:values.length-(versatile?0:1);
   variants[grade]=codes.slice(0,count).map((code,i)=>({code,rank:values[i]}));
  }
 }
 function kit(e){return repertoire[e.type]?.[tier(e)]||[];}
 function rank(e,code){return kit(e).find(m=>m.code===code)?.rank||1;}
 const bolt={kind:2,range:5,windup:.85},arrow={...bolt,kind:1};
 const area={kind:3,range:6,targetRadius:36,windup:1.05};
 const forms={
  M11:{...area,debuff:'status_poison'},M13:{...area,debuff:'status_slow',power:.84},
  M20:{...area,targetRadius:40,windup:1.2,power:1.1},M10:{...bolt,windup:1,power:1.1},
  N1:{kind:0,range:1.4,windup:.8,sweep:true,element:'shadow'},
  C06:{kind:0,range:1.6,windup:.85,cone:true},
  C15:{kind:0,range:1.3,windup:.95,sweep:true,drainVigor:10},
  D13:{...arrow,windup:1,debuff:'status_slow'},
  C20:{kind:0,range:2,groundRadius:2,windup:1.24,pushTiles:1,power:1.18},
  M05:{...area,debuff:'status_burn'},M01:{...bolt,debuff:'status_burn'},
  M03:{...bolt,debuff:'status_chill'},M08:{kind:0,range:2.5,windup:.98,cone:true,debuff:'status_chill'},
  N3:{...area,targetRadius:28,debuff:'status_poison'},
  D06:{...arrow,debuff:'status_bleed'},D03:{...arrow,windup:1.15,power:1.25},
  S08:{...area,targetRadius:30,debuff:'status_slow'},O03:{...area,power:1.14},
  C05:{kind:0,range:1.6,groundRadius:1.6,windup:.95,pushTiles:1},
  C10:{kind:0,range:1.8,windup:1.1,sweep:true,drainVigor:8},
  L2:{kind:0,range:1.8,windup:.78,sweep:true}
 };
 function prepare(e,clock){
  const grade=tier(e);
  const bonus=grade==='boss'?180:grade==='legendary'?120:grade==='elite'?80:grade==='veteran'?40:0;
  e.maxMana??=180+bonus;e.maxEnergy??=210+bonus;
  const dt=Math.max(0,clock-(e.reserveAt??clock));
  e.mana=Math.min(e.maxMana,(e.mana??e.maxMana)+dt*.45);
  e.energy=Math.min(e.maxEnergy,(e.energy??e.maxEnergy)+dt*.7);
  e.reserveAt=clock;
 }
 // Só reagem a contatos diretos. Uma área ou golpe pesado atravessa a postura.
 const dodgers=new Set(['kobold_scout','drow_shadowblade','veilkin_skirmisher','veilkin_voidassassin',
   'orc_nyx_stalker','ninrorin_phasewalker','cave_leaper','rime_stalker','crystal_leaper','goblin_grashnaar_scavenger'].map(t=>'enemy_'+t));
 const blockers=new Set(['kobold_sentry','gravedelver_warder','duergar_shieldbreaker','clockwork_guard',
   'drow_shadow_warden','ninrorin_void_knight','icebound_sentinel','corrupted_bone_knight','veilkin_voidknight','sealed_knight'].map(t=>'enemy_'+t));
 function stance(e,s,floor){
   const t=s.adv.clock;
   if(e.boss||e.illusion||s.adv.festivalMatch||(!dodgers.has(e.type)&&!blockers.has(e.type)))return;
   // Uma mudança de lado durante a guarda permite atacar pelas costas.
   if(e.turnAt>t||e.pending||e.postureStun>t||e.distracted>t)return;
   const dx=(s.x-e.x)*floor.width,dy=(s.y-e.y)*floor.height,n=Math.hypot(dx,dy);
   if(!n||n>210)return;
   e.defenseReady??=t+.38;
   e.turnAt=t+.65;e.lookX=dx/n;e.lookY=dy/n;
 }
 function defend(e,s,source,floor,level,visual){
   const t=s.adv.clock;
   if(!(e.defenseReady<=t)||!(e.turnAt>t)||e.pending||e.boss||e.illusion||s.adv.festivalMatch||
      e.distracted>t||e.postureStun>t||e.recoverUntil>t||e.coreExposed>t||e.weakUntil>t||e.stun>t)return 1;
   const dodge=dodgers.has(e.type),cost=dodge?72:96;
   if(!dodge&&!blockers.has(e.type)||!(e.energy>=cost)||dodge&&e.slow>t)return 1;
   const dx=(source.x-e.x)*floor.width,dy=(source.y-e.y)*floor.height,n=Math.hypot(dx,dy);
   if(!n||!(dx*e.lookX+dy*e.lookY>=n*.5))return 1;
   if(dodge){
     const start={id:e.id,x:e.x,y:e.y},near=level.enemies.filter(o=>o!==e&&o.hp>0&&!o.sealed);
     near.push(s);
     const first=e.dodges%2?-1:1;
     let end;
     for(const side of [first,-first]){
       for(let i=2;i<=28;i+=2){
         const p={type:e.type,x:e.x-side*dy*i/(n*floor.width),y:e.y+side*dx*i/(n*floor.height)};
         if(!floor.clear(p.x,p.y,level.nodes)||near.some(o=>!floor.separado(p,o)))break;
         if(i===28)end=p;
       }
       if(end)break;
     }
     if(!end)return 1;
     e.x=end.x;e.y=end.y;e.dodges=(e.dodges||0)+1;
     visual(s,'dodge',start,e,{art:'enemyStep',creature:e.type});
   }else{
     e.blocks=(e.blocks||0)+1;
     visual(s,'deflect',source,e,{art:'enemyGuard',creature:e.type});
   }
   e.energy-=cost;e.defenseReady=t+(dodge?6:8);
   e.recoverUntil=t+(dodge?.45:.55);e.next=Math.max(e.next||0,e.recoverUntil);
   return dodge?0:.35;
 }
 function criar(grim){
  const moves={};
  for(const [code,shape] of Object.entries(forms)){
   const d=grim.catalog[code];
   moves['school_'+code]={code,name:d.name,art:d.action,element:d.offensiveElement||'physical',
    cd:2.8,recovery:.78,mana:d.mana,energy:d.energy,...shape};
  }
  function affordable(e,m){return e.mana>=m.mana&&e.energy>=m.energy;}
  function choose(e,a,px,tile){
   if(e.pending||!e.uses||a.festivalMatch||e.schoolReady>a.clock||e.next>a.clock)return;
   const list=kit(e);
   let choice,best=-Infinity;
   for(let i=0;i<list.length;i++){
    const {code}=list[i];
    const key='school_'+code,m=moves[key];
    if(!affordable(e,m)||px>m.range*tile)continue;
    if(m.kind===1||m.kind===2){if(px<46)continue;}
    if(m.targetRadius&&px<m.targetRadius+12)continue;
    if(m.debuff==='status_chill'&&a.chillUntil>a.clock)continue;
    if(m.debuff==='status_slow'&&(a.chillUntil>a.clock||a.rootUntil>a.clock))continue;
    if(m.debuff&&a.dot&&[a.dot,...(a.dot.other||[])].some(dot=>dot.status===m.debuff&&dot.end>a.clock))continue;
    // Poupe a bola de fogo para um alvo distante ou imobilizado.
    if(code==='M05'&&px<94&&!(a.rootUntil>a.clock)&&list.some(t=>t.code==='M01'))continue;
    // Rotação por uso confirmado. A preparação interrompida não gasta a vez.
    const turn=(i-(e.schoolTurn||0)+list.length)%list.length;
    let score=-turn;
    if(code===e.lastSchool)score-=6;
    if(m.targetRadius&&(a.rootUntil>a.clock||a.chillUntil>a.clock))score+=3;
    if(m.drainVigor&&a.guard>a.clock)score+=3;
    if(score>best){best=score;choice=key;}
   }
   return choice;
  }
  function release(e,m,clock){
   if(!affordable(e,m))return false;
   e.mana-=m.mana;e.energy-=m.energy;
   const list=kit(e);
   e.lastSchool=m.code;
   e.schoolTurn=(list.findIndex(t=>t.code===m.code)+1)%(list.length||1);
   e.schoolReady=clock+Math.max(8,grim.catalog[m.code].cd);
   return true;
  }
  return {moves,choose,prepare,release,profiles,kit,tier,rank,stance,defend};
 }
 const api={criar};
 if(typeof module!=='undefined')module.exports=api;
 globalThis.EscolasMonstros=api;
})();
