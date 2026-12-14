'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),A=require('../aventura'),D=require('../aventura-dados');
require('../aldeia');
const id='enemy_gravedelver_artificer_lord',unlock='recipe_unlock_mithril_work';
function copy(){
  const s=JSON.parse(fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r5/partida-final.json','utf8'));
  s.scene='cave';s.adv.floor=60;A.view(s);const f=s.adv.visited[s.adv.run+'-60'],e=f.enemies.find(v=>v.type===id);
  return {s,f,e};
}
const canDescend=s=>!A.actions(s,'descent').find(r=>r.id==='av:down').disabled;
const {s,f,e}=copy(),before={level:s.level,xp:s.xp,bossHp:e.hp,down:canDescend(s),count:s.adv.kills[id]||0,
  unlock:!!s.village.unlocks[unlock],loot:s.bag.item_material_bromecian_alloy||0};
assert.ok(!before.down&&!before.unlock);
// O restante da população fica no snapshot; o controle isola o confronto do guardião.
for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
s.x=e.x-.032;s.y=e.y;assert.ok(A.sight(s,s,e));s.adv.grace=s.adv.clock+3;
const observed=[];let lastPhase=0;
for(const hp of [e.maxHp,Math.floor(e.maxHp*.66)+1,Math.floor(e.maxHp*.66),Math.floor(e.maxHp*.33)+1,Math.floor(e.maxHp*.33),1]){
  e.hp=hp;A.tick(s,.001);
  const phase=e.phase;
  assert.equal(phase,e.hp<=e.maxHp*.33?3:e.hp<=e.maxHp*.66?2:1);
  if(phase!==lastPhase){observed.push({hp:e.hp,phase});lastPhase=phase;}
}
e.hp=e.maxHp;e.phase=1;for(let i=0;i<25;i++)A.tick(s,.05);
const telegraph=A.effects(s).find(v=>v.actor===e.id&&v.kind==='windup'),release=A.effects(s).find(v=>v.actor===e.id&&v.kind==='release');
const sentries=f.enemies.filter(v=>v.id.startsWith(e.id+'-add'));
assert.equal(telegraph.art,'action_gravedelver_artificer_lord_special');assert.equal(release.art,telegraph.art);
assert.equal(sentries.length,2);assert.ok(sentries.every(v=>v.type==='enemy_construct_sentry'));
s.x=e.x-.01;s.y=e.y;s.adv.target=e.id;
for(let i=0;i<80&&e.hp>0;i++){
  if(i%4===0)A.act(s,'av:light');A.tick(s,.125);
}
assert.ok(e.dead&&canDescend(s));assert.ok(s.village.unlocks[unlock]);
const after={level:s.level,xp:s.xp,count:s.adv.kills[id],unlock:s.village.unlocks[unlock],loot:s.bag.item_material_bromecian_alloy||0};
assert.equal(after.count,before.count+1);
A.act(s,'av:down');assert.equal(s.adv.floor,61);A.act(s,'av:up');
const save=JSON.parse(JSON.stringify(s));A.view(save);
assert.equal(save.adv.visited[save.adv.run+'-60'].enemies.find(v=>v.type===id).hp,0);
assert.deepEqual([save.adv.kills[id],save.village.unlocks[unlock],save.bag.item_material_bromecian_alloy||0],[after.count,true,after.loot]);
function lightning(family){
  const {s,e,f}=copy();f.enemies=[e];s.x=e.x-.015;s.y=e.y;s.adv.target=e.id;s.adv.slots[0]='skill_magic_lightning_chain';
  e.type=family;const hp=e.hp;A.act(s,'av:slot:0');return hp-e.hp;
}
const lightningDamage=lightning(id),sameDefenseControl=lightning('enemy_ruin_warden');
assert.ok(lightningDamage>sameDefenseControl);assert.equal(after.loot,before.loot+1);assert.equal(after.xp,before.xp+D.enemies[id].xp);
console.log(JSON.stringify({before,observed,telegraph:telegraph.art,windup:telegraph.duration,sentries:sentries.map(v=>v.type),after,
  reloadAndRevisit:true,lightningDamage,sameDefenseControl,nominalXp:D.enemies[id].xp},null,2));
