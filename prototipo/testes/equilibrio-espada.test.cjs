'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio');
require('../aldeia');
const arena=require('./grimorio-arena.cjs')(A,G);

function light(id,strength){
  const {s,p}=arena('C01',2,0,75);
  p.attributes={strength};p.right=id;p.durability[id]=50;
  return A.stats(s).find(row=>row.id==='lightDamage').value;
}

test('espada de aço mantém o início e ainda melhora com Força, sem a duplicação integral',()=>{
  assert.equal(light('weapon_sword_steel',5),27);
  assert.equal(light('weapon_sword_steel',10),32);
  assert.equal(light('weapon_sword_steel',50),70);
  assert.equal(light('weapon_sword_blackstone',50),110);
  assert.equal(light('weapon_axe_iron',50),116);
  assert.equal(light('weapon_bow_basic',50),67);
});

function victory(hp,props={},boss=false){
  const {s,p,e}=arena('C01',2);
  s.hp=hp;
  Object.assign(e,{hp:1},props);
  if(boss)p.visited['1-1'].enemies.push({...e,id:'boss',boss:true,hp:10000,x:s.x+.06});
  A.act(s,'av:slot:0');
  for(let i=0;i<12;i++)A.tick(s,.1);
  assert.equal(e.hp,0);
  return [s.hp,A.effects(s).filter(ev=>ev.kind==='recovery').map(ev=>ev.amount)];
}

test('vitória comum cura uma vez, respeita o teto e exibe apenas os PV efetivos',()=>{
  assert.deepEqual(victory(25),[45,[20]]);
  assert.deepEqual(victory(75),[80,[5]]);
  assert.deepEqual(victory(99),[99,[]]);
});

test('imagens, invocações e combate de chefe não sustentam a vida',()=>{
  for(const props of [{type:'enemy_ashwing_matriarch'},{illusion:true},{id:'a-mite-0'},{id:'b-guardian-brood-1'},{id:'c-add2-0'}]){
    assert.deepEqual(victory(25,props),[25,[]]);
  }
  assert.deepEqual(victory(25,{},true),[25,[]]);
});
