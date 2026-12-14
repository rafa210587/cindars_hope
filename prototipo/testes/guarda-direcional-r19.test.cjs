'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
function setup(){
  const s=E.novo();A.preview(s,'enemies','enemy_undead_shambler');
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];
  f.enemies=[];f.trap=false;f.shots=[];a.grace=0;a.heading='left';s.energy=100;s.hp=100;
  return {s,a,f};
}
function launch(s,f,dx,dt){
  f.shots=[{x:s.x,y:s.y,dx,dy:0,left:50,speed:380,damage:28,element:'physical',statuses:[]}];
  A.tick(s,dt);
}
test('a guarda frontal usa a trajetória do projétil e só cobra vigor de impacto em defesa normal',()=>{
  const shoot=(heading,late)=>{
    const {s,a,f}=setup();a.heading=heading;
    A.act(s,'av:block');A.holdGuard(s);
    launch(s,f,1,late?.20:.10);
    return {damage:100-s.hp,energy:s.energy,event:A.effects(s).findLast(e=>e.kind==='impact'||e.kind==='deflect')};
  };
  const front=shoot('left',true),rear=shoot('right',true);
  assert.ok(front.damage>0&&front.damage<rear.damage);
  assert.ok(front.energy<rear.energy);
  assert.equal(front.event.guarded,true);assert.ok(!rear.event.guarded);
  assert.equal(shoot('left',false).damage,0);assert.equal(shoot('right',false).damage,rear.damage);
});
test('segurar reduz a marcha e drena 18 por segundo; soltar ou esgotar o vigor baixa a guarda',()=>{
  const {s}=setup();const pace=A.speed(s);
  A.act(s,'av:block');assert.ok(A.holdGuard(s));assert.ok(Math.abs(A.speed(s)/pace-.45)<1e-8);
  for(let i=0;i<12;i++)A.tick(s,.25);
  assert.equal(s.energy,45);assert.ok(A.guardActive(s));
  A.endGuard(s);assert.equal(A.speed(s),pace);
  A.tick(s,.1);assert.ok(s.energy>45);
  s.energy=3;A.act(s,'av:block');A.holdGuard(s);A.tick(s,.2);
  assert.equal(s.energy,0);assert.equal(A.guardActive(s),false);
});
test('uma tecla antiga não volta pressionada ao reabrir e um novo toque respeita o rearmamento',()=>{
  const {s,a}=setup();A.act(s,'av:block');A.holdGuard(s);
  let raw;assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
  const copy=E.carregar('teste',{getItem:()=>raw});A.init(copy);
  assert.equal(A.guardActive(copy),false);assert.equal(copy.adv.perfectGuardUntil,undefined);
  A.endGuard(s);A.act(s,'av:block');assert.equal(a.perfectGuardUntil,undefined);
  A.holdGuard(s);A.endGuard(s);A.tick(s,.25);A.tick(s,.15);A.act(s,'av:block');
  assert.ok(a.perfectGuardUntil>a.clock);
});
