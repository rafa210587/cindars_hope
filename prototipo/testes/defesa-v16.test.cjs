'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos');
function arena(depth,name,gap){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);s.adv.world=713;s.adv.floor=depth;A.view(s);
  const f=s.adv.visited['1-'+depth],e=f.enemies.find(o=>o.type==='enemy_'+name);
  Object.assign(e,{x:s.x+gap/3072,y:s.y,postX:s.x+gap/3072,postY:s.y,pack:'teste'});
  Object.assign(f,{enemies:[e],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}});
  return {s,e};
}

test('defesa frontal precisa interrompe a sequência do rei e expõe a guarda',()=>{
  for(const dir of ['right','left']){
    const {s,e}=arena(8,'scrounger_king',52);
    A.tick(s,.03);
    const at=e.pending.at,hp=s.hp;
    while(s.adv.clock<at-.12)A.tick(s,.03);
    s.adv.heading=dir;
    A.act(s,'av:block');
    assert.ok(A.guardActive(s));
    while(s.adv.clock<at)A.tick(s,.03);
    if(dir==='right'){assert.equal(s.hp,hp);assert.ok(e.coreExposed>s.adv.clock);assert.ok(!e.riposte);}
    else{assert.ok(s.hp<hp);assert.ok(e.riposte);assert.ok(e.pressureReady>s.adv.clock);}
  }
});
test('a salva da bruxa aplica dano reduzido em sobreposição, mas uma nova salva é independente',()=>{
  function loss(times){
    const {s,e}=arena(38,'veilkin_witch',132);
    const f=s.adv.visited['1-38'],hp=s.hp;
    f.shots=times.map(volleyAt=>({id:e.id,creature:e.type,x:s.x-.001,y:s.y,dx:1,dy:0,speed:380,left:160,damage:20,element:'physical',statuses:[],volleyAt}));
    A.tick(s,.03);return hp-s.hp;
  }
  assert.ok(loss([1,1,1])>loss([1]));
  assert.ok(loss([1,1,1])<loss([1,2]));
  assert.equal(loss([1,2]),2*loss([1]));
});