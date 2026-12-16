'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
function arena(){
  const s=E.novo();s.scene='cave';s.x=.36;s.y=.55;
  const f={depth:1,enemies:[],nodes:[],sites:[],trap:true,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{trap:{x:s.x+28/3072,y:s.y}}}}};
  s.adv.visited['1-1']=f;s.adv.heading='right';s.adv.grace=0;
  return {s,f};
}
test('esquiva cruza o gatilho entre as duas extremidades, conserva a evasão e dispara uma vez',()=>{
  const {s,f}=arena(),start=s.x;
  A.act(s,'av:dodge');assert.ok((s.x-start)*3072>49);
  assert.equal(f.trap,false);assert.equal(s.hp,100);assert.equal(s.energy,94);
  assert.equal(A.effects(s).filter(e=>e.kind==='trap').length,1);assert.equal(A.stepTrap(s),'');
});
test('esquiva paralela ao mecanismo conserva a armadilha e a recarga',()=>{
  const {s,f}=arena();f.terrain.mine.encounter.trap.y+=16/2048;
  A.act(s,'av:dodge');assert.equal(f.trap,true);assert.equal(A.effects(s).filter(e=>e.kind==='trap').length,0);
  assert.match(A.act(s,'av:dodge'),/Recarga/);
});
test('Retirada cobra o custo exibido no início mesmo ao passar ao lado do alvo',()=>{
  const {s,f}=arena();f.trap=false;
  const mob={id:'foe',type:'enemy_cave_bat',hp:20,maxHp:20,x:s.x+24/3072,y:s.y+18/2048};
  f.enemies.push(mob);s.adv.target=mob.id;s.adv.retreatUntil=s.adv.clock+5;
  const cost=()=>A.stats(s).find(row=>row.id==='dodgeCost').value;
  const before=cost();assert.equal(before,6);
  A.act(s,'av:dodge');assert.ok(s.x>mob.x);assert.equal(cost(),5.25);assert.equal(100-s.energy,before);
  s.adv.clock+=2.61;assert.equal(cost(),4.2);
});
