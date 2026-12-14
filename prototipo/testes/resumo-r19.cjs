'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19');
const source=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const rows=name=>fs.readFileSync(path.join(dir,name+'.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events=rows('eventos'),kills=rows('confrontos'),wallet=source('resumo-financeiro'),progress=source('resumo-jogabilidade');
const weapons=['weapon_sword_steel','weapon_bow_meteoric','weapon_staff_meteoric'];
const byWeapon=Object.fromEntries(weapons.map(weapon=>[weapon,{duels:[],encounters:{},healUses:0,hpRestored:0,defeats:new Map(),guards:[]}]));
const full=[...new Map(kills.map(row=>[row.id,row])).values()].filter(k=>!k.interrupted&&!k.illusion&&k.startHp===k.maxHp&&k.gameMs!=null);
const median=values=>values.length?values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*.5)-1]:null;
for(const k of full){
 const group=byWeapon[k.weapon];if(!group)continue;
 group.duels.push(k.gameMs);
 const id=k.floor+'/'+k.species;
 (group.encounters[id]||=[]).push(k.gameMs);
}
let held=progress.start.equipment.right;
for(const e of events){
 if(e.weapon&&byWeapon[e.weapon])held=e.weapon;
 const g=byWeapon[held];if(!g)continue;
 if(e.action==='Uso de poção na mochila'&&e.applied){g.healUses++;g.hpRestored+=Math.max(0,e.afterHP-e.beforeHP);}
 if(e.dead&&e.run!=null&&e.scene==='cave'&&!g.defeats.has(e.run))g.defeats.set(e.run,{run:e.run,floor:e.floor,lost:null});
 if(e.action==='Perda de XP exibida na derrota')g.defeats.set(e.run,{run:e.run,floor:e.floor,lost:e.lost});
 if(e.action==='Guarda direcionada por teclado'&&e.heldGameSeconds!=null)g.guards.push(e);
}
const result={byWeapon:{},matched:[],food:{purchases:0,mealUses:0,hungerRestored:0},training:[],budget:{opening:wallet.opening,closing:wallet.closing,purchases:{}}};
for(const [k,g] of Object.entries(byWeapon)){
 const accepted=g.guards.filter(r=>r.heldGameSeconds>.01&&r.guard&&r.released);
 result.byWeapon[k]={samples:g.duels.length,medianGameMs:median(g.duels),potions:g.healUses,potionHp:g.hpRestored,defeats:[...g.defeats.values()],guard:{raisedAndReleased:accepted.length,headings:[...new Set(accepted.map(r=>r.heading))].sort(),medianStaminaSpent:median(accepted.map(r=>r.energy-r.afterEnergy)),medianHeldSeconds:median(accepted.map(r=>r.heldGameSeconds)),withNetHpLoss:accepted.filter(r=>r.afterHP<r.hp).length}};
}
for(const key of Object.keys(byWeapon[weapons[0]].encounters)){
 const sword=byWeapon[weapons[0]].encounters[key],bow=byWeapon[weapons[1]].encounters[key];
 if(sword.length<3||!bow||bow.length<3)continue;
 result.matched.push({floor:Number(key.split('/')[0]),species:key.split('/')[1],swordCount:sword.length,bowCount:bow.length,swordMedianMs:median(sword),bowMedianMs:median(bow)});
}
result.matched.sort((a,b)=>Math.min(b.swordCount,b.bowCount)-Math.min(a.swordCount,a.bowCount));
for(const r of events){
 if(r.action==='Pão comprado para o caminho')result.food.purchases++;
 if(r.action==='Pão da fazenda consumido'){result.food.mealUses++;result.food.hungerRestored+=r.after-r.before;}
 if(r.action==='Treinamento de campo R19')result.training.push({id:r.id,rank:r.rankAfter,pointsBefore:r.pointsBefore,pointsAfter:r.pointsAfter,weapon:r.weapon});
}
for(const [label,b] of Object.entries(wallet.groups))if(/^Comprar|^Reparar/.test(label))result.budget.purchases[label]=b;
const bosses=rows('guardioes');
const journeys=new Map();
for(const e of events){
 if(e.run==null)continue;
 const key=e.run;
 if(e.scene==='cave'&&e.floor===80&&e.hp!=null){
  if(!journeys.has(key))journeys.set(key,{run:key,entry:{hp:e.hp,potions:e.potions,weapon:e.weapon},weapons:[],potionsUsed:0,capturedKills:0,boss:null,exit81:null,defeatedOn80:false});
  const j=journeys.get(key);
  if(e.weapon&&!j.weapons.includes(e.weapon))j.weapons.push(e.weapon);
  if(e.dead)j.defeatedOn80=true;
 }
 const j=journeys.get(key);if(!j)continue;
 if(e.action==='Uso de poção na mochila'&&e.floor===80&&e.applied)j.potionsUsed++;
 if(e.scene==='cave'&&e.floor===81&&e.hp!=null&&!j.exit81)j.exit81={hp:e.hp,potions:e.potions,weapon:e.weapon};
}
for(const j of journeys.values()){
 const observations=bosses.filter(e=>e.run===j.run&&e.floor===80);
 if(observations.length){
  const first=observations[0],last=observations.at(-1);
  j.boss={species:first.species,firstHp:first.hp,finalObservedHp:last.hp,killed:observations.some(e=>e.hp===0)};
 }
 const seen=new Map(kills.filter(k=>!k.illusion&&k.run===j.run&&k.floor===80).map(k=>[k.id,k]));
 j.capturedKills=seen.size;
 const boss=[...seen.values()].find(k=>k.boss);
 if(boss&&j.boss)Object.assign(j.boss,{samplesOfDamage:boss.hits,gameMsFromFirstDamage:boss.gameMs,fullLife:boss.startHp===boss.maxHp,uninterrupted:!boss.interrupted});
}
result.floor80=[...journeys.values()];
result.equipment=events.filter(e=>e.action==='Equipamento mágico comparado').map(e=>({option:e.op,before:e.before,after:e.after}));
fs.writeFileSync(path.join(dir,'travessia-por-arma.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,matched:result.matched.slice(0,3)}));
