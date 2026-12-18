'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
function arena(){
  const s=E.novo();s.scene='cave';s.x=.36;s.y=.55;
  const f={depth:1,enemies:[],nodes:[],sites:[],trap:true,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{trap:{x:s.x+28/caveWidth,y:s.y}}}}};
  s.adv.visited['1-1']=f;s.adv.heading='right';s.adv.grace=0;
  return {s,f};
}
test('esquiva cruza o gatilho entre as duas extremidades, conserva a evasão e dispara uma vez',()=>{
  const {s,f}=arena(),start=s.x;
  A.act(s,'av:dodge');assert.ok((s.x-start)*caveWidth>49);
  assert.equal(f.trap,false);assert.equal(s.hp,100);assert.equal(s.energy,84);
  assert.equal(A.effects(s).filter(e=>e.kind==='trap').length,1);assert.equal(A.stepTrap(s),'');
});
test('proteção da rolagem termina aos 400 ms e não se aplica ao impulso',()=>{
  for(const [action,delay,damage] of [['dodge',.399,0],['dodge',.401,8],['dash',0,8]]){
    const {s,f}=arena(),p=f.terrain.mine.encounter.trap;
    p.y+=90/caveHeight;
    A.act(s,'av:'+action);
    s.adv.clock+=delay;
    Object.assign(p,{x:s.x,y:s.y});A.stepTrap(s);
    assert.equal(f.trap,false);
    assert.equal(100-s.hp,damage);
  }
});
test('esquiva paralela ao mecanismo conserva a armadilha e a recarga',()=>{
  const {s,f}=arena();f.terrain.mine.encounter.trap.y+=16/caveHeight;
  A.act(s,'av:dodge');assert.equal(f.trap,true);assert.equal(A.effects(s).filter(e=>e.kind==='trap').length,0);
  assert.match(A.act(s,'av:dodge'),/Recarga/);
});
test('Retirada cobra o custo exibido no início mesmo ao passar ao lado do alvo',()=>{
  const {s,f}=arena();f.trap=false;
  const mob={id:'foe',type:'enemy_cave_bat',hp:20,maxHp:20,x:s.x+24/caveWidth,y:s.y+18/caveHeight};
  f.enemies.push(mob);s.adv.target=mob.id;s.adv.retreatUntil=s.adv.clock+5;
  const cost=()=>A.stats(s).find(row=>row.id==='dodgeCost').value;
  const before=cost();assert.equal(before,16);
  A.act(s,'av:dodge');assert.ok(s.x>mob.x);assert.equal(cost(),14);assert.equal(100-s.energy,before);
  s.adv.clock+=2.61;assert.equal(cost(),11.2);
});
