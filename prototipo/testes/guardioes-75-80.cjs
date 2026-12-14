'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura');require('../aldeia');
const root='prototipo/evidencia/pos-correcoes';
function copy75(){
  const checkpoint=JSON.parse(fs.readFileSync(root+'/campanha-45-r8/sessao.json','utf8'));
  const s=JSON.parse(checkpoint.save);s.scene='cave';
  const f=s.adv.visited[s.adv.run+'-75'],e=f.enemies.find(v=>v.boss);
  for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
  s.x=e.x-.005;s.y=e.y;s.adv.grace=s.adv.clock+15;
  return {s,f,e};
}
function tick(s,count){for(let i=0;i<count;i++)A.tick(s,.125);}
function thresholds(){
  const {s,e,f}=copy75(),log=[];
  e.hp=49;tick(s,1);log.push(e.phase);
  const phase2At=e.phaseReady;e.hp=15;tick(s,1);log.push(e.phase);
  tick(s,7);log.push(e.phase);const hadSecondWindow=e.phaseExposedUntil>s.adv.clock;
  tick(s,8);log.push(e.phase);
  const mites=f.enemies.filter(v=>v.id.startsWith(e.id+'-mite-')).length;
  const direct=copy75();direct.e.hp=4;tick(direct.s,1);
  return {log,phase2At,hadSecondWindow,mites,direct:direct.e.phase};
}
function boss80(){
  const s=JSON.parse(fs.readFileSync(root+'/campanha-45-r8/partida-final.json','utf8'));s.scene='cave';s.adv.floor=79;A.act(s,'av:down');
  assert.equal(s.adv.floor,80);
  const f=s.adv.visited[s.adv.run+'-80'],e=f.enemies.find(v=>v.boss);assert.equal(e.type,'enemy_abyssal_gatekeeper');
  for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
  const dist=90,place=Array.from({length:16},(_,i)=>({x:e.x+Math.cos(i*Math.PI/8)*dist/3072,y:e.y+Math.sin(i*Math.PI/8)*dist/2048})).find(point=>A.sight(s,point,e));
  assert.ok(place);Object.assign(s,place);s.adv.grace=s.adv.clock+12;e.uses=1;e.next=s.adv.clock;
  assert.ok(A.sight(s,s,e));
  tick(s,1);
  const opening=e.pending?.id||null;
  tick(s,10);
  const adds=f.enemies.filter(v=>v.id.startsWith(e.id+'-add'));
  const firstWave=adds.map(v=>v.type),cooldown=e.summonReady-s.adv.clock;
  assert.ok(cooldown>4&&cooldown<=6);
  assert.ok(A.actions(s,'descent').find(v=>v.id==='av:down').disabled);
  const xp=s.xp,ichor=s.bag.item_material_void_ichor||0;
  s.x=e.x;s.y=e.y;s.adv.target=e.id;
  for(let i=0;i<96&&e.hp>0;i++){
    if(i%4===0)A.act(s,'av:light');
    A.tick(s,.125);
  }
  assert.equal(e.hp,0);assert.equal(s.xp-xp,1800);assert.equal(s.bag.item_material_void_ichor-ichor,1);
  assert.ok(!A.actions(s,'descent').find(v=>v.id==='av:down').disabled);
  const killCount=s.adv.kills[e.type],drop=s.bag.item_material_void_ichor,awarded=s.xp;
  A.act(s,'av:down');assert.equal(s.adv.floor,81);A.act(s,'av:up');
  const save=JSON.parse(JSON.stringify(s));A.view(save);
  const restored=save.adv.visited[save.adv.run+'-80'].enemies;
  assert.equal(restored.find(v=>v.boss).hp,0);
  assert.deepEqual([save.adv.kills[e.type],save.bag.item_material_void_ichor,save.xp],[killCount,drop,awarded]);
  return {opening,adds:firstWave,cooldownRemaining:cooldown,nominalXp:awarded-xp,ichor:drop-ichor,hp:e.maxHp,entered81AndRevisited:true};
}
const result={thresholds:thresholds(),boss80:boss80()};console.log(JSON.stringify(result,null,2));
assert.deepEqual(result.thresholds.log,[2,2,3,3]);assert.ok(result.thresholds.hadSecondWindow);
assert.equal(result.thresholds.mites,2);assert.equal(result.thresholds.direct,3);
assert.equal(result.boss80.opening,'action_abyssal_gatekeeper_special');assert.deepEqual(result.boss80.adds,['enemy_abyssal_lurker','enemy_abyssal_lurker']);
