'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura');
const impact=require('./ate-impacto.cjs');
function arena(){
  const s={scene:'cave',day:1,hour:8,gold:0,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);s.adv.world=713;s.adv.heading='right';
  s.adv.visited['1-1']={depth:1,layout:1,enemies:[],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
  return s;
}
function bite(lead){
  const s=arena(),a=s.adv;
  const bat={id:'b1',type:'enemy_cave_bat',hp:100,maxHp:100,phase:1,next:0,x:s.x+140/3072,y:s.y};
  a.visited['1-1'].enemies.push(bat);
  for(let i=0;i<45&&!bat.pending;i++)av.tick(s,.15);
  assert.ok(bat.pending);
  const wait=bat.pending.at-a.clock-lead;
  assert.ok(wait>=0);
  av.tick(s,wait/2);av.tick(s,wait/2);
  av.act(s,'av:dodge');
  av.tick(s,lead+.001);
  assert.equal(s.hp,100);
  return {s,bat};
}
const ready=s=>av.actions(s,'battle')[0].label==='Contra-ataque';
test('impulso sem pontos não ataca, não protege e respeita recarga, raiz e vigor',()=>{
  const s=arena(),a=s.adv;
  const x=s.x;
  assert.equal(av.act(s,'av:dash'),'Impulso frontal.');
  assert.ok(s.x>x);assert.equal(s.energy,96);assert.equal(a.grace,0);assert.equal(a.guard,0);
  assert.match(av.act(s,'av:dash'),/Recarga/);
  a.clock+=2;a.rootUntil=a.clock+1;
  const end=s.x;av.act(s,'av:dash');assert.equal(s.x,end);
  a.clock+=2;s.energy=3;av.act(s,'av:dash');assert.equal(s.x,end);
  assert.equal(a.points,0);assert.deepEqual(a.ranks,{});
});
test('esquiva precisa abre uma única resposta sem gastar pontos',()=>{
  const {s,bat}=bite(.09);
  assert.ok(ready(s),JSON.stringify(av.actions(s,'battle')[0]));
  const copy=structuredClone(s);
  assert.ok(!ready(copy));
  impact(copy,'av:light');impact(s,'av:light');
  assert.ok(bat.hp<copy.adv.visited['1-1'].enemies[0].hp);
  assert.equal(copy.energy,s.energy);assert.ok(!ready(s));
});
test('a resposta expira e esquiva antecipada só protege',()=>{
  const {s}=bite(.1);
  s.adv.clock+=.81;assert.ok(!ready(s));
  assert.ok(!ready(bite(.2).s));
});

test('C11 e C12 exigem treino, preservam moedas e não cobram pela defesa básica',()=>{
  const s=arena(),a=s.adv;
  s.level=12; s.gold=40;
  const train=id=>av.act(s,'av:grim:'+id+':0');
  train('C11');train('C12');
  assert.equal(a.points,6);assert.deepEqual(a.ranks,{});
  const cost=av.dodgeCost(s);
  for(const id of ['C01','C02','C05','C06','C11','C12'])train(id);
  assert.equal(a.ranks.melee_battle_dash,1);assert.equal(a.ranks.melee_dodge_training,1);
  assert.equal(a.points,0);assert.equal(s.gold,40);
  assert.equal(av.dodgeCost(s),cost*.9);
  av.act(s,'av:dodge');assert.equal(s.energy,100-cost*.9);
  assert.equal(a.points,0);assert.equal(s.gold,40);
});
test('recarga da arma não consome a resposta e outro andar não a herda',()=>{
  const {s}=bite(.09),a=s.adv;
  a.cooldowns.weapon=a.clock+.1;
  assert.match(av.act(s,'av:light'),/Recarga/);
  assert.ok(av.reactionReady(s));
  a.floor++;assert.ok(!av.reactionReady(s));
});
