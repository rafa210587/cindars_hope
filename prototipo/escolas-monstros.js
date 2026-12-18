/* Variantes hostis de patente I. A mira e o dano passam pelo encontro,
   para respeitar paredes, esquiva, guarda, alcance e a curva do andar. */
(function(){
 'use strict';
 const kits={
  veilkin_pyromancer:['M05','M01'],veilkin_pyrecaller:['M05'],scorched_cultist:['M01'],
  orc_kaand_ashcaller:['M05'],cinder_spitter:['M01'],draconic_ashspitter:['M01'],
  cold_cult_acolyte:['M03'],coldcult_preacher:['M08','M03'],frost_wisp:['M03'],
  frostshard_wisp:['M03'],veilkin_iceblade:['M08','L2'],duergar_frostdelver:['M08'],
  undead_lich_acolyte:['N3'],ninrorin_void_acolyte:['N3'],veilkin_witch:['N3'],
  thorn_archer:['D06','D03'],gravedelver_crossbowman:['D03'],kobold_scout:['D06'],
  rootsnare:['S08'],blackroot_sprout:['S08'],goblin_shaman:['S08'],
  gnome_tinkerer:['O03'],goblin_urudakh_trapper:['O03'],kobold_trapmaster:['O03'],
  orc_kaand_berserker:['C05'],orc_berserker:['C05'],duergar_shieldbreaker:['C10'],
  corrupted_bone_knight:['C10'],drow_shadowblade:['L2'],veilkin_skirmisher:['L2'],
  veilkin_blademaster:['L2'],orc_nyx_stalker:['L2']
 };
 const profiles=Object.fromEntries(Object.entries(kits).map(([key,ids])=>['enemy_'+key,ids]));
 const bolt={kind:2,range:5,windup:.85},arrow={...bolt,kind:1};
 const area={kind:3,range:6,targetRadius:36,windup:1.05};
 const forms={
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
  const bonus=e.boss?180:e.eliteAffix?80:0;
  e.maxMana??=180+bonus;e.maxEnergy??=210+bonus;
  const dt=Math.max(0,clock-(e.reserveAt??clock));
  e.mana=Math.min(e.maxMana,(e.mana??e.maxMana)+dt*.45);
  e.energy=Math.min(e.maxEnergy,(e.energy??e.maxEnergy)+dt*.7);
  e.reserveAt=clock;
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
   const ids=profiles[e.type];
   if(!ids||e.pending||!e.uses||e.boss||a.festivalMatch||e.schoolReady>a.clock||e.next>a.clock)return;
   for(const code of ids){
    const key='school_'+code,m=moves[key];
    if(!affordable(e,m)||px>m.range*tile)continue;
    if(m.kind===1||m.kind===2){if(px<46)continue;}
    if(m.targetRadius&&px<m.targetRadius+12)continue;
    if(m.debuff==='status_chill'&&a.chillUntil>a.clock)continue;
    if(m.debuff==='status_slow'&&(a.chillUntil>a.clock||a.rootUntil>a.clock))continue;
    if(m.debuff&&a.dot&&[a.dot,...(a.dot.other||[])].some(dot=>dot.status===m.debuff&&dot.end>a.clock))continue;
    // Poupe a bola de fogo para um alvo distante ou imobilizado.
    if(code==='M05'&&px<94&&!(a.rootUntil>a.clock)&&ids.includes('M01'))continue;
    return key;
   }
  }
  function release(e,m,clock){
   if(!affordable(e,m))return false;
   e.mana-=m.mana;e.energy-=m.energy;
   e.schoolReady=clock+Math.max(8,grim.catalog[m.code].cd);
   return true;
  }
  return {moves,choose,prepare,release,profiles};
 }
 const api={criar};
 if(typeof module!=='undefined')module.exports=api;
 globalThis.EscolasMonstros=api;
})();
