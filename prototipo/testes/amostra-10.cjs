const fs=require('node:fs'),path=require('node:path');
// Preserva os tons raros de pele, olhos e efeitos mesmo contra um fundo uniforme.
function palette(hist){
  const common=[...hist.keys()].sort((a,b)=>hist.get(b)-hist.get(a));
  const colors=common.splice(0,16);
  const boxes=[common];
  while(boxes.length<240){
    const box=boxes.shift();
    const channels=[0,8,16].map(shift=>{
      let lo=255,hi=0;
      for(const c of box){const v=(c>>shift)&255;lo=Math.min(lo,v);hi=Math.max(hi,v)}
      return {shift,width:hi-lo};
    });
    const shift=channels.sort((a,b)=>b.width-a.width)[0].shift;
    box.sort((a,b)=>((a>>shift)&255)-((b>>shift)&255));
    const mid=Math.floor(box.length/2);
    boxes.push(box.slice(0,mid),box.slice(mid));
  }
  for(const box of boxes){
    let sum=0,r=0,g=0,b=0;
    for(const c of box){
      const weight=Math.sqrt(hist.get(c));sum+=weight;
      r+=(c>>16)*weight;g+=((c>>8)&255)*weight;b+=(c&255)*weight;
    }
    colors.push((Math.round(r/sum)<<16)|(Math.round(g/sum)<<8)|Math.round(b/sum));
  }
  return colors;
}
module.exports=async({mode,c,evaluate,until,assert,errors,dir,gif})=>{
  const save=(name,data)=>fs.writeFileSync(path.join(dir,name),Buffer.from(data,'base64'));
  if(mode==='sample10fix'||mode==='sample10compare')return require('./especiais.cjs')({mode,c,evaluate,until,assert,dir:path.join(dir,'../especiais'),gif,palette});
  if(mode==='sample10packArcher'){
    const r=await evaluate('('+require('./lotes-pack.cjs').toString()+')(-1,false)');
    console.log(r.unique,r.problems);
    assert.equal(r.unique,70);
    save('../lotes-iso/revisao-1.png',r.preview);
    save('../../arte/lotes-iso/archer.webp',r.atlas);
    return;
  }
  if(/^sample10packLote\d+$/.test(mode)){
    const lot=mode.slice(16).padStart(2,'0'),rows=require('../evidencia/lotes-iso/fichas-'+lot+'.json');
    fs.mkdirSync(path.join(dir,'../../arte/lotes-iso'),{recursive:true});
    for(const [j,f] of rows.entries()){
      const i=(Number(lot)-1)*4+j;
      const extended=f.chefe||f.mini;
      const result=await evaluate('('+require('./lotes-pack.cjs').toString()+')('+i+','+extended+')');
      console.log(i,result.unique,result.problems);
      save('../lotes-iso/revisao'+i+'.png',result.preview);
      assert.ok(result.unique>=(extended?40:20));
      save('../../arte/lotes-iso/'+i+'.webp',result.atlas);
    }
    return;
  }
  if(/^sample10gifLote\d+$/.test(mode)){
    const lot=mode.slice(15).padStart(2,'0');
    const ids=require('../evidencia/lotes-iso/fichas-'+lot+'.json').map(f=>f.id);
    await evaluate(`(async()=>{
      const ids=${JSON.stringify(ids)},cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
      cv.width=480;cv.height=400;
      await Promise.all(ids.map(id=>LotesIso.load(id).decode()));
      if(ids.includes('enemy_blackstone_thrall')){
        const state=Estado.novo(),effects=Aventura.effects,draw=g.drawImage,now=Date.now();
        const event={art:'blackstoneBurst',kind:'release',x:.5,y:.5,scene:state.scene,run:state.adv.run,floor:state.adv.floor,at:now};
        let active=[],draws=0;
        try{
          Aventura.effects=()=>active;
          g.drawImage=function(...args){draws++;return draw.apply(g,args)};
          CombateAnimado.drawGround(g,state,{blasts:[{...event,radiusPx:26,remaining:.4,duration:.85}]},1,480,400);
          if(draws!==1)throw Error('Preparo do estouro ausente');
          active=[event,{...event,kind:'impact'}];
          CombateAnimado.drawGround(g,state,{},2,480,400);
          if(draws!==2)throw Error('Estouro ausente ou duplicado');
          event.at-=600;
          CombateAnimado.drawGround(g,state,{},3,480,400);
          if(draws!==2)throw Error('Estouro persistiu após o fim');
        }finally{Aventura.effects=effects;g.drawImage=draw}
      }
      window.film=t=>{
        g.fillStyle='#17212c';g.fillRect(0,0,480,400);
        ids.forEach((id,j)=>{
          const x=j%2*240+120,y=Math.floor(j/2)*196+166;
          const segment=Math.floor(t/16),dir=t<16||t>=(id==='enemy_veilkin_blademaster'?96:80)?'upRight':'downRight';
          const actions={...FichasCriaturas[id][2],...LotesIso.phaseActions[id]},names=Object.keys(actions);
          const order={
            enemy_mirror_adept:[names[3],names[2],'rest',names[2],names[3]],
            enemy_mirror_golem:[names[0],names[1],'rest',names[0],names[1]],
            enemy_mirrorfin_shoal:[names[0],names[1],'rest',names[0],names[1]],
            enemy_mushroom_puffball:[names[0],names[1],'rest',names[0],names[1]],
            enemy_mycelial_warden:[names[0],names[1],'rest',names[0],names[1]],
            enemy_mycobulwark:[names[0],names[1],'rest',names[0],names[1]],
            enemy_runic_warbeast:[names[0],names[1],'rest',names[0],names[1]],
            enemy_scorched_cultist:[names[0],names[1],names[2],names[1],names[2]],
            enemy_scrounger_king:[names[0],names[1],names[1],names[1],'rest'],
            enemy_sealed_observer:[names[0],names[1],'rest',names[0],names[1]],
            enemy_shadow_sentinel:[names[0],names[1],'rest',names[0],names[1]],
            enemy_silence_warden:[names[0],names[1],'rest',names[0],names[1]],
            enemy_spore_crawler:[names[0],names[1],'rest',names[0],names[1]],
            enemy_spore_imp:[names[0],names[1],'rest',names[0],names[1]],
            enemy_starfall_remnant:[names[0],names[1],names[2],names[1],names[2]],
            enemy_steam_golem_proto:[names[0],names[1],'rest',names[0],names[1]],
            enemy_void_spitter:['voidGlob','corrosiveVolley','rest','voidGlob','corrosiveVolley'],
            enemy_void_tendril_watcher:[names[0],names[1],'rest',names[0],names[1]],
            enemy_void_tick:[names[0],'voidLeech','rest',names[0],'voidLeech'],
            enemy_whisper_of_veyraath:[names[0],names[1],names[2],names[1],names[2]],
            enemy_verdant_mite:[names[0],names[1],'rest',names[0],names[1]],
            enemy_void_brood_larva:[names[0],names[1],'rest',names[0],names[1]],
            enemy_void_herald:['heraldLance','action_void_herald_special','heraldInversion','heraldRift','heraldLance'],
            enemy_void_husk:[names[0],'huskPulse','rest',names[0],'huskPulse'],
            enemy_veilkin_pyromancer:[names[0],names[1],names[2],names[1],names[2]],
            enemy_veilkin_skirmisher:[names[0],names[1],'rest',names[0],names[1]],
            enemy_veilkin_voidassassin:[names[0],names[1],'rest',names[0],names[1]],
            enemy_veilkin_witch:[names[0],names[1],names[2],names[1],names[2]],
            enemy_undead_shambler:[names[0],names[1],'rest',names[0],names[1]],
            enemy_veilkin_blademaster:[names[1],names[1],names[1],names[1],'mirrorReturn'],
            enemy_veilkin_iceblade:[names[0],names[1],'rest',names[0],names[1]],
            enemy_veilkin_pyrecaller:[names[0],names[1],names[2],names[1],names[2]],
            enemy_stone_burrower:[names[0],names[1],'rest',names[0],names[1]],
            enemy_stone_rat:[names[0],names[1],'rest',names[0],names[1]],
            enemy_sulfur_wyrmling:[names[0],names[1],names[2],names[1],names[2]],
            enemy_undead_lich_acolyte:[names[0],names[1],'lichRaiseBones',names[1],'lichRaiseBones'],
            enemy_spore_amalgam:[names[0],names[1],'rest',names[0],names[1]],
            enemy_sealed_knight:[names[0],names[1],'rest',names[0],names[1]],
            enemy_rotcap_cluster:[names[0],names[1],'rest',names[0],names[1]],
            enemy_ruin_warden:[names[0],names[1],'rest',names[0],names[1]],
            enemy_rune_sentry_mk2:[names[0],names[1],names[2],names[1],names[2]],
            enemy_rune_shard:[names[0],names[1],names[2],names[1],names[2]],
            enemy_rimelock_colossus:[names[0],names[1],names[0],names[1],names[0]],
            enemy_roost_cave_bat:[names[0],names[1],'rest',names[0],names[1]],
            enemy_rootsnare:[names[0],names[1],'rest',names[0],names[1]],
            enemy_rot_beetle:[names[0],names[1],'rest',names[0],names[1]],
            enemy_pale_grub:[names[0],names[1],'rest',names[0],names[1]],
            enemy_puzzle_golem:[names[0],names[1],names[1],names[1],names[0]],
            enemy_reality_render:[names[0],names[1],'rest',names[0],names[1]],
            enemy_rime_stalker:[names[0],names[1],'rest',names[0],names[1]],
            enemy_orc_kaand_berserker:[names[0],names[1],names[1],names[1],names[0]],
            enemy_orc_nyx_stalker:[names[0],names[1],'rest',names[0],names[1]],
            enemy_orc_warlord:[names[0],names[1],'missed',names[0],names[1]],
            enemy_packlord_ruvash:[names[0],names[1],'status_frenzy',names[0],names[1]],
            enemy_oathless_shade:[names[0],'oathDrain',names[1],names[0],'oathDrain'],
            enemy_orc_berserker:[names[0],names[1],names[1],names[1],names[0]],
            enemy_orc_drummer:[names[0],names[1],'status_frenzy',names[0],names[1]],
            enemy_orc_kaand_ashcaller:[names[0],names[1],'status_frenzy',names[0],names[1]],
            enemy_ninrorin_void_acolyte:['acolyteVoidBolt','acolyteVoidLitany','rest','acolyteVoidBolt','acolyteVoidLitany'],
            enemy_ninrorin_void_sentinel:[names[0],names[1],'rest',names[0],names[1]],
            enemy_nyx_moth:[names[0],names[1],'rest',names[0],names[1]],
            enemy_nyx_shade_elemental:[names[0],'shadeGrasp',names[1],names[0],'shadeGrasp'],
            enemy_ninrorin_echo_shade:['echoTouch','echoWail','rest','echoTouch','echoWail'],
            enemy_ninrorin_echo_warrior:[names[0],names[1],names[1],names[1],names[0]],
            enemy_ninrorin_phantom:[names[0],names[1],'rest',names[0],names[1]],
            enemy_ninrorin_phasewalker:['phaseBackstab',names[3],'rest','phaseBackstab',names[3]],
            enemy_night_haunt:[names[0],names[1],'rest',names[0],names[1]],
            enemy_mossling:[names[0],names[1],'rest',names[0],names[1]],
            enemy_lava_bulwark:[names[0],names[1],'rest',names[0],names[1]],
            enemy_magma_slug:[names[0],names[1],'rest',names[0],names[1]],
            enemy_meteor_ooze_king:[names[2],names[3],names[4],names[5],names[6]],
            enemy_mindbound_thrall:[names[1],names[1],names[1],'run',names[0]],
            enemy_kobold_scout:[names[0],names[1],names[2],names[1],names[2]],
            enemy_kobold_sentry:[names[0],names[1],names[2],names[0],names[1]],
            enemy_kobold_trapmaster:[names[0],names[1],names[2],names[1],names[2]],
            enemy_lake_lurker:[names[0],names[1],'rest',names[0],names[1]],
            enemy_heralds_hand:[names[0],names[1],'rest',names[0],names[1]],
            enemy_hoardmaw:['rest',names[0],names[1],names[1],names[0]],
            enemy_hollow_stagling:[names[0],names[1],'run',names[0],names[1]],
            enemy_icebound_sentinel:[names[0],names[1],'rest',names[0],names[1]],
            enemy_fungal_spreader:[names[0],names[1],names[2],names[1],names[2]],
            enemy_fungal_tyrant_sprout:[names[0],names[1],'rest',names[0],names[1]],
            enemy_furnace_warden:[names[0],names[1],'rest',names[0],names[1]],
            enemy_gravedelver_runepriest:[names[0],names[1],names[2],names[1],names[2]],
            enemy_gravedelver_warder:[names[0],names[1],'rest',names[0],names[1]],
            enemy_gravelborn_twins:[names[0],names[1],names[2],names[1],names[2]],
            enemy_grimfang_packleader:[names[0],names[1],'arenaLunge',names[0],'arenaLunge'],
            enemy_goblin_urudakh_trapper:[names[0],names[1],names[1],names[1],names[0]],
            enemy_goblin_warchief:[names[0],names[1],'rest',names[0],names[1]],
            enemy_gravedelver_artificer_lord:[names[0],names[1],'artificerOverload',names[0],'artificerOverload'],
            enemy_gravedelver_crossbowman:[names[0],names[1],names[2],names[1],names[2]],
            enemy_gnomorin_rune_tinker:[names[0],names[1],names[2],names[1],names[2]],
            enemy_goblin_grashnaar_scavenger:[names[0],names[1],'run',names[0],names[1]],
            enemy_goblin_scrounger:[names[0],names[1],'run',names[0],names[1]],
            enemy_goblin_shaman:[names[0],names[1],names[2],names[1],names[2]],
            enemy_gloomspine_lurker:[names[0],names[1],'rest',names[0],names[1]],
            enemy_gnome_gem_madcap:[names[0],names[1],names[2],names[0],names[2]],
            enemy_gnome_tinkerer:[names[0],names[1],names[2],names[0],names[2]],
            enemy_gnome_wargolem:[names[0],names[1],'wargolemSteam','wargolemOverheat',names[1]],
            enemy_glacier_tick:[names[0],names[1],'rest',names[0],names[1]],
            enemy_glassbone:[names[0],names[1],'rest',names[0],names[1]],
            enemy_glimmer_centipede:[names[0],names[1],'rest',names[0],names[1]],
            enemy_gloom_moth:[names[0],names[1],'rest',names[0],names[1]],
            enemy_glacier_maw:[names[0],names[1],'rest',names[0],names[1]],
            enemy_frost_wisp:[names[0],names[1],names[2],names[1],names[2]],
            enemy_frostbound_revenant:[names[0],names[1],'rest',names[0],names[1]],
            enemy_frostshard_wisp:[names[0],names[1],names[2],names[1],names[2]],
            enemy_fungal_patriarch:[names[0],names[1],names[1],names[0],names[1]],
            enemy_emberroot_horror:[names[0],names[1],'rest',names[0],names[1]],
            enemy_forge_tyrant_vask:[names[0],names[1],'rest',names[0],names[1]],
            enemy_frost_gnawer:[names[0],names[1],'rest',names[0],names[1]],
            enemy_frost_wailer:[names[0],names[1],names[2],names[1],names[2]],
            enemy_earth_elemental_greater:[names[0],names[1],'rest',names[0],names[1]],
            enemy_earth_elemental_minor:[names[0],names[1],'rest',names[0],names[1]],
            enemy_ember_hound:[names[0],names[1],'rest',names[0],names[1]],
            enemy_ember_tick:[names[0],'rest',names[0],names[0],names[1]],
            enemy_drow_shadow_warden:['wardenCleave','wardenBash','rest','wardenCleave','wardenBash'],
            enemy_drow_arcane_adept:[names[0],names[1],names[2],names[1],names[2]],
            enemy_duergar_frostdelver:[names[0],names[1],'rest',names[0],names[1]],
            enemy_duergar_shieldbreaker:[names[0],names[1],'rest',names[0],names[1]],
            enemy_draconic_void_wyrm:[names[0],names[1],'voidWyrmBreathBeam',names[1],'voidWyrmBreathBeam'],
            enemy_draconic_wyrmling:[names[0],'sparkBreath','rest','sparkBreath','rest'],
            enemy_dread_choir:[names[1],'doomVerse',names[0],'doomVerse','rest'],
            enemy_dread_chorister:[names[0],names[1],'dreadHymn',names[1],'dreadHymn'],
            enemy_draconic_ashspitter:[names[0],names[1],names[3],names[1],names[3]],
            enemy_draconic_elder:[names[3],names[4],names[2],names[1],'rest'],
            enemy_draconic_guardian:[names[1],names[2],'rest',names[3],names[0]],
            enemy_crystal_hound:['rest',names[0],names[1],names[0],names[1]],
            enemy_crystal_leaper:['rest',names[0],names[1],names[0],'rest'],
            enemy_cultist_zealot:[names[0],names[1],names[2],names[1],names[0]],
            enemy_deep_angler:['rest',names[1],names[0],names[1],names[0]],
            enemy_corrupted_lich_shard:[names[4],'shardCallBones',names[4],names[4],'shardCallBones'],
            enemy_cracked_bone:[names[2],'rest',names[2],names[2],'rest'],
            enemy_corrupted_draconic_spawn:[names[0],'toxicBroodBreath',names[0],'toxicBroodBreath',names[0]],
            enemy_corrupted_bone_knight:[names[0],'corruptedCleave',names[0],'corruptedCleave',names[0]],
            enemy_cindershard_wyrm:['wyrmRoar','action_draconic_void_wyrm_tail_swipe','action_cindershard_wyrm_special','action_cindershard_wyrm_special','rest'],
            enemy_chromatic_hoardling:['rest','action_chromatic_hoardling_melee','action_chromatic_hoardling_special','action_chromatic_hoardling_melee','action_chromatic_hoardling_special'],
            enemy_cave_mite_queen:['miteBrood','action_cave_mite_queen_melee','action_cave_mite_queen_special','miteBrood','action_cave_mite_queen_special'],
            enemy_cave_leaper:['action_cave_leaper_melee','action_cave_leaper_special','action_cave_leaper_melee','action_cave_leaper_special','missed'],
            enemy_blackstone_thrall:['action_blackstone_thrall_melee','action_blackstone_thrall_melee','action_blackstone_thrall_melee','action_blackstone_thrall_melee','blackstoneBurst'],
            enemy_burrow_matron:['action_burrow_matron_melee','action_burrow_matron_special','action_burrow_matron_melee','action_burrow_matron_special','action_burrow_matron_melee'],
            enemy_abyssal_riftstalker:['riftClaw','riftPounce','riftClaw','riftPounce','riftClaw'],
            enemy_abyssal_void_reaver:['reaverSlash','reaverPhaseRend','reaverSlash','reaverPhaseRend','reaverSlash'],
            enemy_ashwing_matriarch:['action_ashwing_matriarch_special','landed','ashStorm','ashStorm','action_ashwing_matriarch_melee'],
            boss_archivist_of_silence:['litany'],
            boss_cindrathel:['echoBlade','echoBlade','echoShot','echoSpell','echoShot'],
            enemy_abyssal_gatekeeper:['gateTentacles','gatePortal','gateErosion','gatePortal','gateErosion']
          }[id]||names;
          const act=segment<2?'':order[(segment-2)%order.length],row=act==='run'?1:['rest','landed','missed'].includes(act)?0:act?actions[act]:1;
          const k=act==='litany'?Math.floor((t<80?t-32:t-80)*16/(t<80?48:32)):t%16;
          const phase={facing:-1,step:act==='echoBlade'&&segment===3?1:0};
          if(id==='enemy_veilkin_blademaster'&&segment>=2&&segment<=5)phase.step=segment-2;
          if((id==='enemy_void_herald'||id==='enemy_veilkin_voidassassin'||id==='enemy_veilkin_witch'||id==='enemy_veilkin_iceblade'||id==='enemy_veilkin_pyrecaller')&&[1,3,5].includes(segment))phase.facing=1;
          if(id==='enemy_scrounger_king'){
            phase.seated=segment===6;
            if(segment>=3&&segment<=5)phase.step=segment-3;
            if(segment===1)phase.facing=1;
          }
          if((id==='enemy_scorched_cultist'||id==='enemy_sealed_knight'||id==='enemy_silence_warden'||id==='enemy_undead_lich_acolyte')&&[1,3,5].includes(segment))phase.facing=1;
          if(id==='enemy_ruin_warden'&&[1,3,5].includes(segment))phase.facing=1;
          if(id==='enemy_rimelock_colossus')phase.stage=segment>=5?3:segment===4?2:1;
          if(id==='enemy_puzzle_golem'&&segment>=3&&segment<=5)phase.step=segment-3;
          if(id==='enemy_mirror_adept'&&[1,3,6].includes(segment))phase.facing=1;
          if(id==='enemy_ninrorin_void_sentinel'&&[1,3,5].includes(segment))phase.facing=1;
          if(id==='enemy_orc_warlord'&&segment===5)phase.execution=true;
          if(['enemy_orc_warlord','enemy_orc_nyx_stalker','enemy_packlord_ruvash'].includes(id)&&[1,3,4,5].includes(segment))phase.facing=1;
          if(id==='enemy_oathless_shade'&&[1,3,5].includes(segment))phase.facing=1;
          if(id==='enemy_ninrorin_echo_warrior'||id==='enemy_orc_berserker'||id==='enemy_orc_kaand_berserker'){
            if(segment>=3&&segment<=5)phase.step=segment-3;
            if(segment===1||segment===6)phase.facing=1;
          }
          if(id==='enemy_mindbound_thrall'&&segment>=2&&segment<=4)phase.step=segment-2;
          if(id==='enemy_gravelborn_twins')phase.sibling=segment>=4;
          if(/^enemy_(gravedelver_(runepriest|warder)|gravelborn_twins)$/.test(id)&&[1,4,6].includes(segment))phase.facing=1;
          if(/^enemy_kobold_(scout|sentry|trapmaster)$/.test(id)&&[1,3,6].includes(segment))phase.facing=1;
          if((id==='enemy_heralds_hand'||id==='enemy_icebound_sentinel')&&[1,3,6].includes(segment))phase.facing=1;
          if(act==='run')phase.running=true;
          if(id==='enemy_goblin_urudakh_trapper'&&segment>=3&&segment<=5)phase.step=segment-3;
          if((id==='enemy_goblin_warchief'||id==='enemy_gravedelver_artificer_lord')&&[0,3,6].includes(segment))phase.facing=1;
          if(/^enemy_goblin_(grashnaar_scavenger|scrounger|shaman)$/.test(id)&&(segment===0||segment===3||segment===6))phase.facing=1;
          if(id.startsWith('enemy_gnome_')&&(segment===0||segment===3||segment===6))phase.facing=1;
          if(id==='enemy_fungal_patriarch')phase.bloom=segment>=6?3:segment>=4?2:1;
          if(id==='enemy_frostbound_revenant'&&(segment===3||segment===5))phase.facing=1;
          if(id==='enemy_draconic_wyrmling'&&act==='rest')phase.sparkRest=k/15;
          if(id==='enemy_dread_choir'&&segment===5&&k>=8){
            // A segunda tentativa é interrompida antes do brilho de soltura.
            phase.interrupted=(k-8)/8;
          }
          if(/^enemy_(drow_(arcane_adept|shadow_warden)|duergar_(frostdelver|shieldbreaker))$/.test(id)&&(segment===0||segment===3||segment===5))phase.facing=1;
          if(id==='enemy_forge_tyrant_vask'&&(segment===0||segment===3||segment===5))phase.facing=1;
          if(id==='enemy_dread_chorister'&&(segment===3||segment===5))phase.facing=1;
          if(id==='enemy_draconic_elder'&&segment===1)phase.flight=k/16;
          if(id==='enemy_draconic_elder'&&segment===6)phase.landing=k/15;
          if(id==='enemy_draconic_guardian'&&segment===4)phase.thrustRest=k/15;
          if(id==='enemy_draconic_guardian'&&segment>=5)phase.facing=1;
          if(id==='enemy_cindershard_wyrm'&&segment===4)phase.flight=k/16;
          if(id==='enemy_cindershard_wyrm'&&segment===6)phase.grounded=k/15;
          if(id==='enemy_cultist_zealot'&&(segment===3||segment===6))phase.facing=1;
          if(id==='enemy_cracked_bone'&&act==='rest')phase.rebuild=k/15;
          if((id==='enemy_cracked_bone'||id==='enemy_corrupted_lich_shard')&&(segment===4||segment===5))phase.facing=1;
          if(act==='landed')phase.landing=k/15;
          if(act==='missed')phase.missed=k/15;
          if(act==='litany')phase.progress=t<80?(t-32)%24/23:t%16/15;
          const pose=phase.interrupted!=null?[2,k]:[row,k],tex=CriaturasAnimadas.texture(id,pose,dir,-1,act,phase);
          if(!tex||tex!==LotesIso.tile(id,pose,dir,act,phase))throw Error(id);
          g.fillStyle='#0d151d';g.beginPath();g.ellipse(x,y,53,12,0,0,Math.PI*2);g.fill();
          g.save();g.translate(x,y);g.imageSmoothingEnabled=false;
          CriaturasAnimadas.draw(g,tex,id,pose,-1,Math.min(126,EscalaCriaturas.altura(id)*2.3));g.restore();
          g.fillStyle='#f3deaa';g.font='bold 16px Georgia';g.textAlign='center';
          g.fillText(id.replace(/^(enemy|boss)_/,'').replaceAll('_',' '),x,y+23,222);
        });
        const px=g.getImageData(0,0,480,400).data;
        let s='';for(let j=0;j<px.length;j+=24000)s+=String.fromCharCode(...px.subarray(j,j+24000));
        return btoa(s);
      };
    })()`);
    const frames=[];
    for(let t=0;t<112;t++)frames.push(Buffer.from(await evaluate('film('+t+')'),'base64'));
    fs.writeFileSync(path.join(dir,'../lotes-iso/lote-'+lot+'.gif'),gif(frames,480,400,palette,true));
    require('./exportar-bestiario.cjs');
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='sample10iso'||mode==='sample10isoCheck'){
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/amostra-10/isometrico.html'});
    await until('typeof loaded!=="undefined"&&document.readyState==="complete"');
    const report=await evaluate(`(async()=>{
      await loaded;play(false);cave();
      window.exportIso=(i,t,raw)=>{
        drawIso(i,t);
        if(!raw)return stage.toDataURL().split(',')[1];
        const px=g.getImageData(0,0,544,372).data;
        let s='';for(let j=0;j<px.length;j+=24000)s+=String.fromCharCode(...px.subarray(j,j+24000));
        return btoa(s);
      };
      return ids.map((id,i)=>{
        const checks=[],hashes=new Set(),seen=new Set();
        const cv=document.createElement('canvas');cv.width=cv.height=192;
        const ctx=cv.getContext('2d',{willReadFrequently:true});
        for(let t=0;t<duration(i);t++){
          const {k,X,Y,right,bottom}=drawIso(i,t);
          if(X<1||Y<36||right>543||bottom>371)checks.push([k,X,Y,right,bottom]);
          if(seen.has(k))continue;
          seen.add(k);const j=k%25,n=k<25?i:i+2;
          ctx.clearRect(0,0,192,192);ctx.drawImage(atlas[n],j%5*192,Math.floor(j/5)*192,192,192,0,0,192,192);
          let h=0;
          for(const p of new Uint32Array(ctx.getImageData(0,0,192,192).data.buffer))h=Math.imul(31,h)+p|0;
          if(!h)throw Error('Pose vazia '+id+' '+k);
          hashes.add(h);
        }
        return {id,count:hashes.size,length:duration(i),checks};
      });
    })()`);
    console.log(report.map(o=>o.count),JSON.stringify(report.map(o=>o.checks.slice(0,3))));
    fs.writeFileSync(path.join(dir,'teste-iso.json'),JSON.stringify(report,null,2));
    for(const [i,r] of report.entries()){
      for(const t of [5,i===8?74:i===9?42:Math.floor(r.length*.63)])save('cena-'+i+'-'+t+'.png',await evaluate('exportIso('+i+','+t+',false)'));
      if(mode==='sample10isoCheck')continue;
      const frames=[];
      for(let t=0;t<r.length;t++)frames.push(Buffer.from(await evaluate('exportIso('+i+','+t+',true)'),'base64'));
      fs.writeFileSync(path.join(dir,'caverna-'+i+'.gif'),gif(frames,544,372,palette,true));
      assert.equal(await evaluate(`(async()=>{
        const data=await (await fetch('caverna-${i}.gif')).arrayBuffer();
        const decoder=new ImageDecoder({data,type:'image/gif'});await decoder.tracks.ready;
        const total=decoder.tracks.selectedTrack.frameCount;
        for(let j=0;j<total;j++){const {image}=await decoder.decode({frameIndex:j});image.close()}
        decoder.close();return total;
      })()`),frames.length);
    }
    assert.ok(report.every((o,i)=>o.count===(i<8?25:50)&&!o.checks.length));
  }
  if(mode==='sample10'||mode==='sample10check'){
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/amostra-10/'});
    await until('typeof ready!=="undefined"&&document.readyState==="complete"');
    const stats=await evaluate(`(async()=>{
      await ready;running=false;
      const cv=document.createElement('canvas');cv.width=642;cv.height=258;
      const g=cv.getContext('2d',{willReadFrequently:true});
      window.pairFrame=(pair,t,raw)=>{
        const a=pair*2,b=a+1;
        g.fillStyle='#0b111a';g.fillRect(0,0,642,258);
        for(const id of [a,b]){
          g.save();g.translate((id-a)*322,0);
          scene(g,id,Math.min(t,duration(id)-1));g.restore();
        }
        if(!raw)return cv.toDataURL().split(',')[1];
        const data=g.getImageData(0,0,642,258).data;
        let s='';for(let j=0;j<data.length;j+=24000)s+=String.fromCharCode(...data.subarray(j,j+24000));return btoa(s);
      };
      return clips.map((seq,i)=>{
        const seen=new Set(),drawings=new Set(),issues=[];
        for(let t=0;t<seq.length;t++){
          const {left,top,right,k}=scene(g,i,t);
          if(seen.has(k))continue;
          seen.add(k);
          const j=k%25,n=k<25?i:i+2;
          if(left<0||right>320||top<36)issues.push([k,left,top,right]);
          g.clearRect(0,0,192,192);g.drawImage(atlas[n],j%5*192,Math.floor(j/5)*192,192,192,0,0,192,192);
          let hash=0;
          for(const p of new Uint32Array(g.getImageData(0,0,192,192).data.buffer))hash=Math.imul(hash,31)+p|0;
          if(!hash)throw Error('empty '+n+' '+j);
          drawings.add(hash);
        }
        return {name:names[i],duration:duration(i),count:drawings.size,issues};
      });
    })()`);
    console.log(stats.map(o=>o.count),JSON.stringify(stats.map(o=>o.issues)));
    fs.writeFileSync(path.join(dir,'checagem.json'),JSON.stringify(stats,null,2));
    assert.ok(stats.every((o,i)=>o.count>=(i<8?20:40)));
    for(let i=0;i<5;i++){
      const frames=[],total=Math.max(stats[2*i].duration,stats[2*i+1].duration);
      for(const t of [0,22,34,...(i===4?[74,85]:[])])save('teste-'+i+'-'+t+'.png',await evaluate('pairFrame('+i+','+t+',false)'));
      if(mode==='sample10check')continue;
      for(let t=0;t<total;t++)frames.push(Buffer.from(await evaluate('pairFrame('+i+','+t+',true)'),'base64'));
      fs.writeFileSync(path.join(dir,'dupla-'+i+'.gif'),gif(frames,642,258,palette));
      assert.equal(await evaluate(`(async()=>{
        const data=await (await fetch('dupla-${i}.gif')).arrayBuffer();
        const decoder=new ImageDecoder({data,type:'image/gif'});await decoder.tracks.ready;
        const total=decoder.tracks.selectedTrack.frameCount;
        for(let j=0;j<total;j++){const {image}=await decoder.decode({frameIndex:j});image.close()}
        decoder.close();return total;
      })()`),total);
    }
    assert.ok(stats.every(o=>!o.issues.length));
  }
  if(mode==='sample10isoGame'){
    save('../../arte/isometricas.webp',await evaluate('('+require('./atlas-isometrico.cjs').toString()+')()'));
  }
  if(mode.startsWith('sample10isoPack')){
    for(let i=0;i<16;i++){
      if(!fs.existsSync(path.join(dir,'iso'+i+'.png')))continue;
      if(fs.existsSync(path.join(dir,'mapa'+i+'.png'))&&mode==='sample10isoPack')continue;
      const {atlas,review,sizes,counts,components}=await evaluate('('+require('./amostra-atlas.cjs').toString()+')('+i+',"iso")');
      console.log(i,counts,components);
      save('isofolha'+i+'.png',review);save('mapa'+i+'.png',atlas);
      fs.writeFileSync(path.join(dir,'mapa'+i+'.js'),'window.poses['+i+']='+JSON.stringify(sizes)+';\n');
    }
  }
  if(mode.startsWith('sample10pack')){
    for(let i=0;i<12;i++){
      if(!fs.existsSync(path.join(dir,'poses'+i+'.png')))continue;
      if(fs.existsSync(path.join(dir,'atlas'+i+'.png'))&&mode==='sample10pack')continue;
      const {atlas,review,sizes,counts,components}=await evaluate('('+require('./amostra-atlas.cjs').toString()+')('+i+')');
      console.log(i,counts,components);
      save('folha'+i+'.png',review);save('atlas'+i+'.png',atlas);
      fs.writeFileSync(path.join(dir,'atlas'+i+'.js'),'window.poses['+i+']='+JSON.stringify(sizes)+';\n');
    }
  }
  if(mode==='sample10refs'||mode==='sample10lotes'){
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/refino-13/previas/'});
    await until('document.querySelectorAll("#picker option").length===178');
    const lotes=mode==='sample10lotes';
    const refs=lotes?fs.readdirSync(path.join(dir,'../lotes-iso')).filter(x=>/^fichas-\d+.json$/.test(x)).sort().flatMap(x=>require(path.join(dir,'../lotes-iso',x)).map(f=>f.ref)):[127,87,55,160,9,26,18,61,7,6];
    for(const [i,n] of refs.entries()){
      const img=await evaluate(`(async()=>{show(${n});await sheets[version].decode();renderStudy();const cv=document.createElement('canvas');cv.width=cv.height=320;cv.getContext('2d').drawImage($('study'),0,0,320,320);return cv.toDataURL().split(',')[1]})()`);
      save((lotes?'../lotes-iso/':'')+'ref'+i+'.png',img);
    }
  }
  assert.deepEqual(errors,[]);
};
