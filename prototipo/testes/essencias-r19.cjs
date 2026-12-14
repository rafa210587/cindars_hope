'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const fs=require('node:fs'),path=require('node:path');
const A=require('../aventura'),E=require('../estado'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');

function takeDrop(type,seed,{affix=null,floor,kills=0,playerLevel=1,initialXp=0,mealBonus=0,lootRing=false,enemyLevel}={}){
  const d=D.enemies[type],s=E.novo(),a=s.adv;
  floor=floor||d.min||Math.max(1,[0,4,17,33,48,62,76,94][d.band]);
  Object.assign(s,{scene:'cave',x:.4,y:.45,level:playerLevel,xp:initialXp});
  if(mealBonus)a.meals={xp:{value:mealBonus,until:100}};
  if(lootRing)a.worn={...a.worn,ring:'item_acc_ring_alihana'};
  Object.assign(a,{world:seed,run:1,floor,heading:'right',clock:2});
  // Todos os controles usam o mesmo ID para isolar a chance por categoria.
  const e={id:'test-drop',type,boss:!!d.boss,level:enemyLevel??floor,x:s.x+.008,y:s.y,hp:1,maxHp:1,phase:1,next:1000};
  if(affix)e.eliteAffix=affix;
  a.visited['1-'+floor]={depth:floor,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.kills[type]=kills;a.target=e.id;
  const before={...s.bag};const message=ateImpacto(s,'av:light');
  if(e.hp!==0||a.kills[type]!==kills+1)throw Error(type+': '+message);
  const gains=Object.fromEntries(Object.entries(s.bag).map(([id,n])=>[id,n-(before[id]||0)]).filter(([,n])=>n>0));
  return {gains,s,e,message};
}
function samples(count){
  const counts={common:0,eliteAffix:0,eliteSpecies:0,both:0},distributions={};
  for(let seed=1;seed<=count;seed++){
    const base='enemy_runic_warbeast',elite='enemy_corrupted_orc_champion';
    const chances={};
    for(const [role,type,affix] of [['common',base,null],['eliteAffix',base,'Frenzied'],['eliteSpecies',elite,null],['both',elite,'Armored']]){
      const gains=takeDrop(type,seed,{affix}).gains;
      chances[role]=gains.item_essence_arcane||0;counts[role]+=chances[role];
    }
    if(chances.common>chances.eliteAffix||chances.eliteAffix!==chances.both||chances.eliteAffix!==chances.eliteSpecies)throw Error('Chance de elite incoerente na semente '+seed);
    if(!chances.common&&chances.eliteAffix&&!distributions.eliteOnly)distributions.eliteOnly=seed;
    if(!chances.eliteAffix&&!distributions.neither)distributions.neither=seed;
    if(chances.common&&!distributions.both)distributions.both=seed;
  }
  return {count,counts,distributions};
}
if(require.main===module){
  const output=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/essencias/auditoria.json');
  const special=['enemy_ashwing_matriarch','enemy_orc_warlord','enemy_glacier_maw','enemy_forge_tyrant_vask','enemy_fungal_patriarch','enemy_heralds_hand','enemy_meteor_ooze_king'];
  const rest=Object.entries(D.enemies).filter(([,d])=>!D.loot[d.loot]?.essence&&!D.bandEssences[d.band]).map(([id])=>id);
  const out={rates:samples(2048),first:Object.fromEntries(special.map(id=>[id,takeDrop(id,713).gains])),repeat:Object.fromEntries(special.map(id=>[id,takeDrop(id,713,{kills:1}).gains])),
    catalogSize:Object.keys(D.enemies).length,noTable:Object.values(D.enemies).filter(d=>!D.loot[d.loot]).length,noAuthoredElement:rest};
  fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');console.log(out.rates,out.noAuthoredElement.length);
}
module.exports={takeDrop,samples};
