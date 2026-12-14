'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=process.argv[2]||path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r18');
const lines=name=>fs.readFileSync(path.join(dir,name+'.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events=lines('eventos'),encounters=lines('confrontos'),rounds=lines('guardioes');
const talents=events.filter(v=>v.action==='Treinamento de campo R18').map(v=>({id:v.id,rank:[v.rankBefore,v.rankAfter],points:[v.pointsBefore,v.pointsAfter],weapon:v.weapon,changes:Object.fromEntries(Object.keys(v.after).filter(k=>v.after[k]!==v.before[k]).map(k=>[k,[v.before[k],v.after[k]]]))}));
const byWeapon={};for(const weapon of ['weapon_sword_steel','weapon_bow_meteoric','weapon_staff_meteoric']){
 const observed=encounters.filter(r=>r.weapon===weapon&&!r.illusion&&!r.interrupted&&r.startHp===r.maxHp);
 const selected=[...new Map(observed.map(r=>[r.id,r])).values()];
 const quantile=(values,p)=>values.length?values[Math.ceil(p*values.length)-1]:null;
 const sorted=selected.map(v=>v.gameMs).sort((a,b)=>a-b);
 byWeapon[weapon]={count:sorted.length,oneSample:sorted.filter(x=>!x).length,medianMs:quantile(sorted,.5),p90Ms:quantile(sorted,.9),floors:[...new Set(selected.map(v=>v.floor))].sort((a,b)=>a-b)};
}
const guardians={};for(const r of rounds){const key=[r.run,r.floor,r.id].join('/');if(!guardians[key])guardians[key]={species:r.species,initialObservedHp:r.hp,phases:[],telegraphs:[],lastHp:r.hp};const g=guardians[key];
 if(r.phase&&!g.phases.includes(r.phase))g.phases.push(r.phase);
 if(r.action&&g.lastAction!==r.action)g.telegraphs.push({action:r.action,gameClock:r.gameClock,heroHP:r.heroHP});
 g.lastAction=r.action;g.lastHp=r.hp;
}
const meals=events.filter(v=>v.action==='Pão da fazenda consumido');
const result={method:'Campanha sequencial; cada estatística de duração inclui criaturas observadas com PV inicial integral, sem interrupção e sem ilusões. Um único registro de dano significa duração observada de zero entre primeiro e último dano, podendo encobrir outros eventos no mesmo tick. As janelas usam andares, recurso e nível diferentes. Telegraph conta início visível pelo estado pending, sem inferir resolução.',talents,byWeapon,guardians,levelUps:events.filter((v,i)=>v.level&&v.level>(events.slice(0,i).reverse().find(w=>w.level)?.level??v.level)).map(v=>({activeMs:v.activeMs,level:v.level,xp:v.xp,day:v.day,floor:v.floor})),bread:{crafted:events.filter(v=>v.action==='Pão recolhido para a caverna').length,eaten:meals.length,firstMeal:meals[0]},supplies:{successfulPotions:events.filter(v=>v.action==='Uso de poção na mochila'&&v.applied).length}};
if(process.argv.includes('--gravar'))fs.writeFileSync(path.join(dir,'armas-e-progressao.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({talents:talents.length,byWeapon,guardians:Object.values(guardians).map(g=>[g.species,g.initialObservedHp,g.lastHp,g.telegraphs.length]),levelUps:result.levelUps,bread:result.bread,supplies:result.supplies},null,2));
