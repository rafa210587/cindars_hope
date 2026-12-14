const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');

function setup(uses,type='enemy_ninrorin_void_acolyte'){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100});
  Object.assign(a,{world:71,run:1,floor:91,clock:6,grace:0});
  const e={id:'1-91-e1',type,level:91,x:s.x-112/3072,y:s.y,hp:450,maxHp:450,phase:1,uses,next:6};
  const f=a.visited['1-91']={depth:91,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);
  return {s,a,e,f};
}
function litany(side){
  const trial=setup(1),{s,e}=trial;
  assert.equal(e.pending?.id,'acolyteVoidLitany');
  s.y+=side/2048;
  for(let i=0;i<80&&e.pending;i++)A.tick(s,.025);
  return trial;
}
test('acólito conjura a litania à distância, fixa o círculo e enfraquece por quatro segundos',()=>{
  const {s,a,e}=litany(0);
  assert.ok(s.hp<100);
  assert.equal(a.weaknessUntil-a.clock,4);
  const missed=litany(64);
  assert.equal(missed.s.hp,100);
  assert.ok(!(missed.a.weaknessUntil>missed.a.clock));
  s.x=e.x+20/3072;a.heading='left';a.target=e.id;
  const restored=structuredClone(s),expired=structuredClone(s);
  delete restored.adv.weaknessUntil;expired.adv.weaknessUntil=expired.adv.clock;
  const damage=t=>{const enemy=t.adv.visited['1-91'].enemies[0],before=enemy.hp;ateImpacto(t,'av:light');return before-enemy.hp;};
  const full=damage(restored),weak=damage(s);
  assert.ok(weak>0&&weak<full,'dano normal '+full+' / fraco '+weak);assert.equal(damage(expired),full);
});
test('ataque básico do acólito cria projétil evitável e preserva a garra do elemental',()=>{
  const {s,a,e,f}=setup(0);
  assert.equal(e.pending?.id,'acolyteVoidBolt');
  for(let i=0;i<80&&e.pending;i++)A.tick(s,.025);
  assert.equal(f.shots.length,1);
  s.y+=60/2048;
  for(let i=0;i<60&&f.shots.length;i++)A.tick(s,.025);
  assert.equal(s.hp,100);assert.ok(!(a.weaknessUntil>a.clock));
  const host=setup(0,'enemy_nyx_shade_elemental');assert.equal(host.e.pending,undefined);
});
