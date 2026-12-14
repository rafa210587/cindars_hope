'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');require('../aldeia');
const base=()=>JSON.parse(fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r9/partida-final.json','utf8'));
function enter(s,n){
  s.scene='cave';s.adv.floor=n-1;A.act(s,'av:down');assert.equal(s.adv.floor,n);
  return s.adv.visited[s.adv.run+'-'+n];
}
function arrange(s,e,f,pixels){
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  const points=Array.from({length:32},(_,i)=>({x:e.x+Math.cos(i*Math.PI/16)*pixels/3072,y:e.y+Math.sin(i*Math.PI/16)*pixels/2048}));
  const place=points.find(p=>A.sight(s,p,e));assert.ok(place,'linha de visão para o controle espacial');
  Object.assign(s,place);s.adv.grace=s.adv.clock+30;e.uses=1;e.next=s.adv.clock;
}
function summon(n,pixels,freshRun=false,reserve=null){
  const s=base();if(freshRun)s.adv.run++;
  const f=enter(s,n),e=f.enemies.find(v=>v.boss);assert.ok(e);arrange(s,e,f,pixels);
  if(reserve){
    const cap=Math.max(44,f.population.total+4),template=f.enemies.find(other=>!other.boss);
    for(let i=0;f.enemies.length<cap;i++){
      f.enemies.push({...template,id:template.id+'-add8-'+i,hp:reserve==='dead'?0:1,dead:reserve==='dead',sealed:false,next:s.adv.clock+60});
    }
  }
  A.tick(s,.001);const action=e.pending?.id||null,time=e.pending?.duration||0;
  for(let i=0;i<24;i++)A.tick(s,.05);
  return {action,time,adds:f.enemies.filter(v=>v.id.startsWith(e.id+'-add')).map(v=>v.type),s,f,e};
}
const s85=base(),f85=enter(s85,85);assert.equal(f85.enemies.filter(e=>e.boss).length,0);assert.ok(s85.adv.checkpoints.includes(85));
A.act(s85,'av:down');assert.equal(s85.adv.floor,86);
const {action,time,adds,s,f,e}=summon(90,90);
const far=summon(90,155);
const deadSlots=summon(90,90,true,'dead'),liveSlots=summon(90,90,true,'live');
assert.equal(deadSlots.adds.length,2,'lacaios mortos liberam espaço para o próximo conjurador');
assert.equal(liveSlots.adds.length,0,'lacaios vivos ocupam a reserva do andar');
for(const probe of [deadSlots,liveSlots])assert.equal(probe.f.enemies.length,Math.max(44,probe.f.population.total+4));
assert.equal(action,'action_void_herald_special');assert.equal(adds.length,2);assert.ok(adds.every(id=>id==='enemy_void_husk'));
assert.equal(far.action,null);assert.ok(time>=D.enemyActions[action].windup-.0001);
assert.ok(!s.adv.checkpoints.includes(90)&&!s.village.unlocks.recipe_unlock_blackstone_work);
assert.ok(A.actions(s,'descent').find(v=>v.id==='av:down').disabled);
const xp=s.xp,stone=s.bag.item_material_stabilized_blackstone||0,level=s.level;
s.adv.right='weapon_sword_mithril';s.adv.target=e.id;s.x=e.x;s.y=e.y;
for(let i=0;i<160&&e.hp>0;i++){if(i%4===0)A.act(s,'av:light');A.tick(s,.125);}
assert.equal(e.hp,0);assert.equal(s.level,level);assert.equal(s.xp-xp,3000);
assert.equal((s.bag.item_material_stabilized_blackstone||0)-stone,1);
assert.ok(s.adv.checkpoints.includes(90)&&s.village.unlocks.recipe_unlock_blackstone_work);
const fragmentCount=s.adv.fragments.length,drop=s.bag.item_material_stabilized_blackstone;
A.act(s,'av:down');assert.equal(s.adv.floor,91);A.act(s,'av:up');
const restored=JSON.parse(JSON.stringify(s));A.view(restored);
assert.equal(restored.adv.visited[restored.adv.run+'-90'].enemies.find(v=>v.boss).hp,0);
assert.deepEqual([restored.xp,restored.bag.item_material_stabilized_blackstone,restored.adv.fragments.length],[s.xp,drop,fragmentCount]);
const otherKits=[];
for(const floor of [20,30,60,80,100]){
  const other=summon(floor,90,true);
  const spec=D.enemyActions[other.action];assert.equal(spec?.kind,10,'invocação no andar '+floor);assert.equal(other.adds.length,spec.extra);
  assert.ok(other.adds.every(id=>id===spec.summon));otherKits.push({floor,action:other.action,adds:other.adds});
}
console.log(JSON.stringify({floor85:{guardians:0,checkpoint:true,descended:true},floor90:{id:e.type,hp:e.maxHp,windup:time,adds,nearPixels:90,farPixels:155,outsideAction:far.action,nominalXp:s.xp-xp,stabilizedBlackstone:drop-stone,forgeUnlocked:true,checkpointUnlocked:true,descendedAndRestored:true},saturated:{withDead:deadSlots.adds.length,withLiving:liveSlots.adds.length,totalRecords:deadSlots.f.enemies.length},otherKits},null,2));
