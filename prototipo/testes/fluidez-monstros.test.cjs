'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');
const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
const {preset}=require('./combate-fluidez.cjs');
test('PV dos grupos e guardiões na semente 713 sobem uma vez',()=>{
 for(const [n,hp] of [[15,62],[25,Math.round(75*(1+.16*5/30))],[30,547],[60,1091]]){
  const {s}=preset(n),foes=s=>s.adv.visited['1-'+n].enemies.filter(e=>!e.sealed);
  // O grupo misto do piso 15 inclui um perseguidor com PV base diferentes.
  const sample=foes(s).filter(e=>n!==15||e.type==='enemy_orc_grunt');
  assert.equal(Math.min(...sample.map(e=>e.maxHp)),hp);
  if(n===15)assert.equal(foes(s).find(e=>e.type==='enemy_orc_nyx_stalker').maxHp,61);
  foes(s)[0].hp=3;
  const copy=structuredClone(s);A.view(copy);A.view(copy);assert.equal(foes(copy)[0].hp,3);
 }
});
test('um arqueiro do grupo pune mais a pausa para respirar depois da introdução',()=>{
 function damage(level,packPower){
  const {s,e}=setup('C01');
  Object.assign(e,{type:'enemy_thorn_archer',level,pack:'grupo',packPower,stun:0});
  s.energy=20;
  const before=s.hp;
  A.act(s,'av:breathe');
  return before-s.hp;
 }
 const {s}=preset(25);
 const archer=s.adv.visited['1-25'].enemies.find(e=>!e.sealed&&e.type==='enemy_thorn_archer');
 assert.equal(archer.packPower,1.15);
 assert.ok(damage(25,archer.packPower)>damage(25,undefined));
});
test('espada, arco e cajado aproveitam a recuperação e a exposição sem acumular janelas',()=>{
 for(const type of ['enemy_orc_warlord','enemy_rimelock_colossus']){
  for(const id of ['C01','D05','M01']){
   function strike(window){
    const {s,e}=setup(id);
    // Isola as janelas universais enquanto a fraqueza individual está em recarga.
    Object.assign(e,{type,level:30,phase:1,weakReady:10,boss:type==='enemy_rimelock_colossus',x:s.x+.008,...window});
    const hp=e.hp;
    A.act(s,'av:heavy');A.advanceWeapons(s,2);
    return hp-e.hp;
   }
   const closed=strike({}),recovery=strike({recoverUntil:3}),open=strike({coreExposed:3});
   assert.ok(closed>0&&closed<recovery&&recovery<open);
   assert.equal(strike({coreExposed:3,recoverUntil:3,phaseExposedUntil:3}),open);
   assert.equal(strike({coreExposed:0}),closed);
  }
 }
});
test('porte grande resiste a recuo, reação e lentidão de ataques comuns',()=>{
 for(const type of ['enemy_lava_bulwark','enemy_gravedelver_artificer_lord','enemy_rimelock_colossus']){
  const {s,p,e}=setup('C01');e.type=type;e.x=s.x+.008;e.pending={at:9,id:'test'};
  assert.ok(D.massive(e));
  const initial=e.x;
  for(const cmd of ['light','heavy']){
   A.act(s,'av:'+cmd);A.advanceWeapons(s,2);p.clock=p.cooldowns.weapon;
   assert.equal(e.x,initial);assert.equal(e.pending?.at,9);assert.ok(!e.postureStun&&!e.slow);
   assert.equal(A.effects(s).findLast(ev=>ev.kind==='impact').force,0);
  }
 }
});
test('giro não empurra um grandalhão e raízes ainda controlam',()=>{
 for(const id of ['C05','S08']){
  const {s,e}=setup(id);e.type='enemy_lava_bulwark';e.x=s.x+.008;
  const x=e.x;A.act(s,'av:slot:0');A.tick(s,.20);A.tick(s,.15);
  if(id==='C05')assert.equal(e.x,x);else assert.ok(e.slow>0);
 }
});
