'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
function trial(type,step=0,world=41,restore=false){
  let s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100});
  Object.assign(a,{run:1,floor:91,clock:12,world,grace:0});
  let e={id:'1-91-e3',type,level:91,x:.5+52/caveWidth,y:.5,hp:180,maxHp:180,phase:1,next:12,uses:2};
  a.visited['1-91']={depth:91,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  A.tick(s,.025);const signal={...e.pending};assert.ok(signal.id);
  if(restore){
    const store={setItem(k,v){this.v=v;},getItem(){return this.v;}};
    assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);a=s.adv;e=a.visited['1-91'].enemies[0];
    assert.deepEqual(e.pending,signal);
  }
  s.y+=step/caveHeight;
  for(let i=0;i<100&&e.pending;i++)A.tick(s,.025);
  return {signal,hp:s.hp,status:a.dot?.status||null};
}
const dragon='enemy_draconic_ashspitter';
test('Sopro de Cinza marca onde o herói estava e respeita o raio anunciado',()=>{
  const standing=trial(dragon),edge=trial(dragon,23.9),safe=trial(dragon,24.1);
  assert.equal(standing.signal.id,'action_draconic_ashspitter_ember_cloud');
  assert.equal(standing.signal.radiusPx,24);assert.equal(standing.signal.x,.5);assert.equal(standing.signal.y,.5);
  assert.ok(standing.signal.duration>=.7);assert.ok(standing.hp<100);
  assert.equal(edge.hp,standing.hp);assert.equal(safe.hp,100);assert.equal(safe.status,null);
  assert.deepEqual(trial(dragon,23.9,41,true),edge);
});
test('cinza pode queimar e a criatura de enxofre conserva veneno',()=>{
  const outcomes=Array.from({length:30},(_,seed)=>trial(dragon,0,seed+1).status);
  assert.ok(outcomes.some(s=>s==='status_burn_minor'));assert.ok(outcomes.includes(null));
  assert.ok(outcomes.every(s=>s===null||s==='status_burn_minor'));
  const mother=trial('enemy_sulfur_wyrmling');assert.equal(mother.signal.id,'action_sulfur_wyrmling_special');assert.equal(mother.status,'status_poison');
});
module.exports={trial};
