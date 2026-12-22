const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');

function grab(distance,side=0,stable=false,blocked=false){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100});
  Object.assign(a,{run:1,floor:85,clock:6,grace:0,stableUntil:stable?20:0});
  const e={id:'1-85-e1',type:'enemy_abyssal_lurker',level:85,x:s.x-distance/require('../piso-caverna').width,y:s.y,hp:240,maxHp:240,phase:1,uses:1,next:6};
  const enemies=[e];
  if(blocked)enemies.push({...e,id:'1-85-e2',x:s.x-32/require('../piso-caverna').width,uses:0,next:80,distracted:80});
  a.visited['1-85']={depth:85,enemies,nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);
  assert.ok(e.pending,'deve anunciar o tentáculo');
  const before=s.x;
  s.y+=side/require('../piso-caverna').height;
  for(let i=0;i<80&&e.pending;i++)A.tick(s,.025);
  return {s,drag:(before-s.x)*require('../piso-caverna').width};
}
test('agarrão abissal desloca quem recebeu o contato e respeita as solas das criaturas',()=>{
  const close=grab(40);
  assert.ok(close.s.adv.rootUntil>close.s.adv.clock);
  assert.ok(close.drag>=20&&close.drag<=24.01,'puxa até a sola do atacante, deslocamento '+close.drag);
  assert.ok(Math.abs(grab(88).drag-64)<.1);
  const obstacle=grab(88,0,false,true);
  assert.ok(obstacle.drag>0&&obstacle.drag<=16.01,'respeita o corpo intermediário');
});
test('passo lateral evita agarrão e postura estável impede arrasto',()=>{
  const dodge=grab(72,32);
  assert.equal(dodge.s.hp,100);assert.equal(dodge.drag,0);
  assert.ok(!(dodge.s.adv.rootUntil>dodge.s.adv.clock));
  assert.equal(grab(72,0,true).drag,0);
});
