'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r21/comparacao');
const round=x=>Math.round(x*100)/100;
const sum=(list,fn)=>list.reduce((n,r)=>n+fn(r),0);
const files=fs.readdirSync(root).filter(f=>/^(sem-graca-)?(espada|arco|magia|gelo)-[123]\.json$/.test(f)).sort();
const rows=[];let original;
for(const file of files){
  const r=JSON.parse(fs.readFileSync(path.join(root,file))),a=r.initial,b=r.end,first=r.firstCommand||a;
  const common={sha:r.sha,seed:a.world,run:a.run,floor:a.floor,day:a.day,level:a.level,xp:a.xp,gold:a.gold,hp:a.hp,mana:a.mana,energy:a.energy,
    armor:a.armor,arrows:a.arrows,potions:a.potions,x:a.x,y:a.y,id:a.target,type:a.foe,hpEnemy:a.foeHP,xEnemy:a.foeX,yEnemy:a.foeY,distance:a.distance};
  if(original)assert.deepEqual(common,original);else original=common;
  const own=r.events.filter(e=>e.kind==='impact'&&e.actor==='player'&&e.target===a.target&&e.amount>0);
  const incoming=r.events.filter(e=>e.kind==='impact'&&e.target==='player'&&e.amount>0);
  const firstInput=r.actions[0].t;
  const commands=r.actions.filter(e=>!e.id.startsWith('av:target:')),failures=commands.filter(e=>e.result.includes('Recarga'));
  assert.equal(r.actions[0].id,'av:target:'+a.target);assert.equal(a.foeHP,a.max);
  assert.equal(b.foeHP,0);assert.equal(b.dead,false);assert.equal(sum(own,e=>e.amount),a.foeHP);
  assert.equal(a.gold,b.gold);assert.equal(a.potions,b.potions);
  const exposed=file.startsWith('sem-graca-');
  if(exposed){assert.equal(first.grace,0);assert.equal(first.foeHP,a.foeHP);}
  rows.push({file,build:r.kind,repeat:r.repeat,immediate:!exposed,
    initialDistance:round(a.distance),inputDistance:r.firstCommand?round(first.distance):null,measuredAtInput:!!r.firstCommand,
    hpAtInput:first.hp,incomingBeforeInput:a.hp-first.hp,
    encounterTime:round(b.clock-a.clock),timeFromInput:round(b.clock-a.clock-firstInput),firstImpactAfterInput:round(own[0].t-firstInput),
    firstImpactToDefeat:round(own.at(-1).t-own[0].t),attacks:commands.length,onCooldown:failures.length,hits:own.length,
    damageReceived:a.hp-b.hp,damageAfterInput:first.hp-b.hp,enemyDamageDuringEncounter:sum(incoming,e=>e.amount),
    attackingEnemies:new Set(incoming.map(e=>e.actor)).size,healthPotions:a.potions-b.potions,integrity:a.integrity-b.integrity,
    xp:b.xp-a.xp,gold:b.gold-a.gold,arrows:a.arrows-b.arrows,spentMana:sum(commands,e=>e.mana),netMana:a.mana-b.mana,
    spentEnergy:sum(commands,e=>e.vigor),netEnergy:round(a.energy-b.energy)});
}
assert.equal(files.length,24,'É preciso completar as três repetições das duas condições e quatro equipamentos/rotações');
fs.writeFileSync(path.join(root,'medidas.json'),JSON.stringify({common:original,rows},null,2)+'\n');
for(const immediate of [true,false])for(const kind of ['espada','arco','magia','gelo']){
  const g=rows.filter(r=>r.immediate===immediate&&r.build===kind);assert.equal(g.length,3);
  console.log(immediate?'chegada':'após proteção',kind,...['inputDistance','timeFromInput','firstImpactAfterInput','firstImpactToDefeat','hits','damageAfterInput','spentMana','spentEnergy','arrows','netMana'].map(k=>k+'='+g.map(r=>r[k]).join('/')));
}
