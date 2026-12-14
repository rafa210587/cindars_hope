'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r34/estrategias');
const json=n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'),'utf8'));
const entries=['local1','local2','superficie1','superficie2','local-longa1','local-longa2','superficie-longa1','superficie-longa2'];
const data=entries.map(name=>{const log=json(name),e=json(name+'-eventos'),r=e.result,first=log.rows[0];
  assert.ok(r.targetGroup.every(id=>log.rows.at(-1).pack.some(([k])=>k===id)));assert.equal(first.run,188);assert.equal(first.floor,75);assert.equal(first.potions,17);
  let surfacePack=null;
  for(const row of log.rows){
    if(row.action==='Superfície alcançada')surfacePack=row.pack;
    if(row.action==='Retornou ao andar'){assert.equal(row.run,188);assert.equal(row.floor,75);assert.deepEqual(row.pack,surfacePack);}
  }
  const walking=log.rows.find(x=>x.action==='Retoma o combate'),peakDamage=e.ticks.slice(1).reduce((n,s,i)=>n+Math.max(0,e.ticks[i].hp-s.hp),0);
  return {...r,objective:r.targetGroup.length,walkBeforeFirstCombat:walking?.wall??null,
    grossHpLossBetweenTicks:peakDamage,lifeNet:137-r.hp,totalDamageObserved:r.damage,extraKills:r.allKills-r.groupKills,
    surfaceProtectionSeconds:2,goal:'todos os membros iniciais do bando ou bandos com zero PV',maxWallSec:90};});
assert.ok(data.every(r=>r.hash===data[0].hash));for(const n of [5,16]){const forN=data.filter(r=>r.objective===n);assert.ok(forN.every(r=>JSON.stringify(forN[0].targetGroup)===JSON.stringify(r.targetGroup)));}
fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify(data,null,2));
console.table(data.map(r=>[r.mode,r.groupKills,r.objective,r.allKills,r.damage,r.hp,r.potions,r.exits,r.decisions,r.elapsed,r.died]));
