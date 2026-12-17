'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
const depths=[1,13,28,43,58,73,88,100,101],W=3072;
function setup(floor=1){
 const s=E.novo();s.scene='cave';s.x=.5;s.y=.5;s.adv.floor=floor;s.adv.heading='right';
 A.view(s);const f=s.adv.visited[s.adv.run+'-'+floor];
 f.enemies=[];f.nodes=[];f.sites=[{id:'quebravel',kind:'breakable',hp:2,maxHp:2,x:s.x+28/W,y:s.y}];
 f.terrain.mine.rows=Array(64).fill('.'.repeat(96));
 return {s,f,site:f.sites[0]};
}
test('golpe leve e pesado quebram objetos nos nove biomas sem cobrar vigor de interação ou duplicar o saque',()=>{
 for(const floor of depths){
  const {s,site}=setup(floor);s.adv.heading='left';
  assert.match(ateImpacto(s,'av:light'),/ar/);assert.equal(site.hp,2);
  s.adv.clock+=2;s.adv.heading='right';
  assert.match(ateImpacto(s,'av:light'),/rachou/);assert.equal(site.hp,1);
  const restored=JSON.parse(JSON.stringify(s)),before={...s.bag};restored.adv.clock+=2;
  ateImpacto(restored,'av:heavy');
  const savedSite=restored.adv.visited[restored.adv.run+'-'+floor].sites[0];assert.equal(savedSite.hp,0);
  const gain=Object.entries(restored.bag).reduce((sum,[id,n])=>sum+n-(before[id]||0),0);
  assert.ok(gain===1||gain===2);
  const repeat=JSON.parse(JSON.stringify(s));repeat.adv.clock+=2;
  ateImpacto(repeat,'av:heavy');
  assert.deepEqual(repeat.bag,restored.bag);assert.equal(repeat.gold,restored.gold);
  const gold=restored.gold;
  restored.adv.clock+=2;const bag={...restored.bag};assert.match(ateImpacto(restored,'av:light'),/ar/);
  assert.match(A.act(restored,'av:smash:'+site.id),/indisponível/);assert.deepEqual(restored.bag,bag);
  assert.equal(restored.gold,gold);
 }
});
test('flecha consome munição e respeita a parede antes do objeto',()=>{
 const {s,f,site}=setup();site.x=s.x+140/W;
 s.adv.right='weapon_bow_basic';s.adv.durability[s.adv.right]=80;s.bag.item_ammo_arrow_wood=4;
 f.terrain.mine.rows[32]='.'.repeat(50)+'#'+'.'.repeat(45);
 ateImpacto(s,'av:light');assert.equal(site.hp,2);
 f.terrain.mine.rows[32]='.'.repeat(96);s.adv.clock+=2;
 ateImpacto(s,'av:light');assert.equal(site.hp,1);assert.equal(s.bag.item_ammo_arrow_wood,2);
});
test('cada mecanismo emite uma animação ancorada no gatilho, uma única vez, incluindo após reabertura',()=>{
 for(const [band,depth] of depths.entries()){
  const {s,f}=setup(depth);f.trap=true;f.terrain.mine.encounter.trap={x:s.x,y:s.y};
  A.stepTrap(s);const effect=A.effects(s).find(v=>v.kind==='trap');assert.equal(effect.band,band);
  assert.deepEqual([effect.x,effect.y],[s.x,s.y]);assert.equal(f.trap,false);
  const restored=JSON.parse(JSON.stringify(s));assert.equal(A.stepTrap(restored),'');assert.equal(A.effects(restored).length,0);
 }
});
