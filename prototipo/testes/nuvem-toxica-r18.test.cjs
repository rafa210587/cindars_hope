'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../mochila');require('../aldeia');
const id='skill_magic_toxic_cloud',width=1536*P.escala;
function chamber(){
  const s=E.novo();A.preview(s,'enemies','enemy_goblin_scrounger');
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],foe=f.enemies[0];
  Object.assign(f,{terrain:{formations:[]},nodes:[],trap:false});
  Object.assign(s,{x:.5,y:.5,mana:100});
  Object.assign(a,{clock:5,slots:[id],target:foe.id,heading:'right',ranks:{magic_toxic_cloud:2},grace:40});
  Object.assign(foe,{x:s.x+175/width,y:s.y,hp:500,maxHp:500,distracted:40});
  return {s,a,f,foe};
}
const advance=(s,seconds)=>{for(let i=0;i<seconds*4;i++)A.tick(s,.25);};
test('nuvem usa alcance de seis tiles, raio de dois e quatro parcelas com o resto na última',()=>{
  const {s,a,f,foe}=chamber(),late={...foe,id:'late',x:foe.x+66/width};
  f.enemies.push(late);
  const tracked=[],takePulse=()=>tracked.push(500-foe.hp);
  A.act(s,'av:slot:0');
  assert.equal(s.mana,82);assert.equal(a.zone.x,foe.x);assert.equal(a.zone.radius*1280,64);
  assert.equal(Math.round(A.effects(s).find(ev=>ev.art===id&&ev.kind==='magic').reachPx),192);
  assert.deepEqual(a.zone.poisoned,[foe.id]);assert.equal(late.hp,500);assert.equal(a.zone.applied,1);takePulse();
  late.x=foe.x+60/width;advance(s,1);takePulse();
  assert.deepEqual(a.zone.poisoned,[foe.id,'late']);assert.ok(late.hp<500);
  assert.equal(foe.periodic.status_poison.remaining,5);assert.equal(late.periodic.status_poison.remaining,6);
  advance(s,1);takePulse();advance(s,1);takePulse();
  assert.equal(a.zone.applied,4);
  const damage=A.effects(s).filter(ev=>ev.target===foe.id&&ev.art===id&&ev.kind==='impact').map(ev=>ev.amount);
  assert.equal(damage.length,4);assert.deepEqual(damage.slice(0,3),Array(3).fill(damage[0]));assert.equal(damage[3],damage[0]+2);
  assert.equal(foe.periodic.status_poison.remaining,3);assert.equal(late.periodic.status_poison.remaining,4);
  assert.ok(tracked.every((hp,i)=>hp>(tracked[i-1]||0)));advance(s,1);assert.equal(a.zone.applied,4);
});
test('lançar no vazio cria a área à frente e o save retoma os pulsos pendentes uma única vez',()=>{
  const {s,a,f,foe}=chamber();f.enemies.length=0;a.target=null;
  A.act(s,'av:slot:0');assert.equal(a.zone.applied,1);assert.ok(Math.abs((a.zone.x-s.x)*width-192)<1e-8);
  Object.assign(foe,{x:a.zone.x,y:a.zone.y});f.enemies.push(foe);advance(s,1);
  let raw;const storage={setItem:(_,v)=>{raw=v;},getItem:()=>raw};
  E.salvar(s,'campanha',storage);const copy=E.carregar('campanha',storage);
  advance(s,2);advance(copy,2);
  const restored=copy.adv.visited[copy.adv.run+'-'+copy.adv.floor].enemies.find(e=>e.id===foe.id);
  assert.deepEqual(copy.adv.zone.poisoned,[foe.id]);assert.equal(copy.adv.zone.applied,4);
  assert.equal(restored.hp,foe.hp);assert.equal(restored.periodic.status_poison.remaining,foe.periodic.status_poison.remaining);
});
test('parede impede conjuração antes do gasto e sigilos não encerram a nuvem existente',()=>{
  const {s,a,f,foe}=chamber(),rows=Array(64).fill('.'.repeat(96));
  rows[32]=rows[32].slice(0,50)+'#'+rows[32].slice(51);f.terrain.mine={rows,cell:16};
  assert.match(A.act(s,'av:slot:0'),/bloqueado/);assert.equal(s.mana,100);assert.ok(!a.cooldowns[id]);
  rows[32]='.'.repeat(96);A.act(s,'av:slot:0');
  const cloud=a.zone;a.slots[1]='skill_magic_slowing_sigils';A.act(s,'av:slot:1');
  assert.equal(a.zone.parallel,cloud);assert.equal(a.zone.art,'skill_magic_slowing_sigils');
  advance(s,3);assert.equal(cloud.applied,4);assert.ok(foe.slow>a.clock);
});
