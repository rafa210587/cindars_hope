'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
require('../mochila');require('../aldeia');
function arena(){
  const s=E.novo();A.preset(s,'av-101');
  const f=s.adv.visited[s.adv.run+'-101'],boss=f.enemies.find(e=>e.type==='boss_archivist_of_silence');
  for(const other of f.enemies)other.sealed=other!==boss;
  s.x=boss.x;s.y=boss.y;s.adv.target=boss.id;s.adv.right='weapon_sword_iron';s.adv.durability[s.adv.right]=100;
  return {s,f,boss};
}
function light(s,boss){
  // O par compara o estado do chefe usando exatamente a mesma rolagem do ataque.
  const hp=boss.hp;s.x=boss.x;s.y=boss.y;s.adv.world=1492271417;s.adv.critRolls=0;
  s.adv.cooldowns.weapon=0;s.energy=100;ateImpacto(s,'av:light');return hp-boss.hp;
}
test('a Litania completa ou a quebra de postura abre uma janela maior de dano',()=>{
  const {s,boss}=arena();boss.hp=boss.maxHp*.6;boss.phase=2;boss.next=s.adv.clock;
  A.tick(s,.05);assert.equal(boss.pending.id,'litany');
  const covered=light(s,boss);assert.ok(covered>0);
  for(let i=0;i<50&&boss.pending;i++)A.tick(s,.05);
  assert.equal(boss.pending,null);
  assert.ok(boss.recoverUntil>s.adv.clock);
  const opening=light(s,boss);assert.ok(opening>covered*2);
  for(let i=0;i<60&&s.adv.clock<boss.recoverUntil;i++)A.tick(s,.05);
  assert.equal(light(s,boss),covered);
  boss.coreExposed=s.adv.clock+1;
  assert.ok(light(s,boss)>covered*2);
});
test('reabrir um piso 101 anterior preserva vitalidade e derrota parcial dos guardiões',()=>{
  const {s,f,boss}=arena(),vel=f.enemies.find(e=>e.type==='boss_vel_karaum');
  assert.ok(vel.maxHp>301&&boss.maxHp>815);
  vel.maxHp=301;vel.hp=0;vel.dead=true;boss.maxHp=815;boss.hp=414;boss.phase=2;
  let raw;const storage={setItem:(_,v)=>{raw=v;},getItem:()=>raw};
  E.salvar(s,'campanha',storage);const restored=E.carregar('campanha',storage);
  A.tick(restored,.05);
  const saved=restored.adv.visited[restored.adv.run+'-101'];
  assert.deepEqual([vel,boss].map(e=>{const foe=saved.enemies.find(x=>x.id===e.id);return [foe.hp,foe.maxHp,foe.phase];}),[[0,301,vel.phase],[414,815,2]]);
});
