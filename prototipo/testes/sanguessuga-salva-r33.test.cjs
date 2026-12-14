const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');
function start(type,distance,uses=1){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100,energy:70});
  Object.assign(a,{world:91,run:1,floor:80,clock:6,grace:0,right:'weapon_sword_steel'});
  a.durability[a.right]=80;
  const e={id:'1-80-e1',type,level:80,x:s.x-distance/3072,y:s.y,hp:110,maxHp:200,phase:1,uses,next:6};
  const f=a.visited['1-80']={depth:80,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);return {s,a,e,f};
}
function release(trial,side=0){
  const {s,e}=trial;
  s.y+=side/2048;
  while(e.pending){const energy=s.energy;A.tick(s,.025);if(!e.pending)return energy;}
}
test('Sanguessuga do Vazio drena vigor e desgasta a arma somente no contato',()=>{
  for(const [side,invulnerable] of [[0,false],[64,false],[0,true]]){
    const t=start('enemy_void_tick',24);
    assert.equal(t.e.pending?.id,'voidLeech');
    if(invulnerable)t.a.grace=20;
    const energy=release(t,side),hit=!side&&!invulnerable;
    const natural=A.stats(t.s).find(row=>row.id==='vigorRegen').value*.025;
    assert.ok(Math.abs(t.s.energy-(energy+natural-(hit?10:0)))<.001);
    assert.equal(t.a.durability[t.a.right]<80,hit);assert.equal(t.s.hp<100,hit);
    assert.equal(t.e.hp,110);
  }
});
test('Salva Corrosiva solta três projéteis simultâneos no leque travado; o cuspe normal solta só um',()=>{
  for(const uses of [0,1]){
    const t=start('enemy_void_spitter',128,uses);
    assert.equal(t.e.pending?.id,uses?'corrosiveVolley':'voidGlob');
    release(t);assert.equal(t.f.shots.length,uses?3:1);
    const angles=t.f.shots.map(p=>Math.atan2(p.dy,p.dx));
    assert.ok(uses?angles[0]<-.15&&Math.abs(angles[1])<.001&&angles[2]>.15:Math.abs(angles[0])<.001);
    for(let i=0;i<70&&t.f.shots.length;i++)A.tick(t.s,.025);
    assert.ok(t.s.hp<100);assert.equal(t.a.durability[t.a.right]<80,!!uses);
  }
  const escaped=start('enemy_void_spitter',128);
  release(escaped,70);
  for(let i=0;i<70&&escaped.f.shots.length;i++)A.tick(escaped.s,.025);
  assert.equal(escaped.s.hp,100);assert.equal(escaped.a.durability[escaped.a.right],80);
});
