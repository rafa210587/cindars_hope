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

test('vitória comum não cura nem mostra ganho de PV mesmo com pouca vida',()=>{
  assert.deepEqual(victory(25),[25,[]]);
  assert.deepEqual(victory(90),[90,[]]);
  assert.deepEqual(victory(99),[99,[]]);
});

test('imagens, invocações e combate de chefe não sustentam a vida',()=>{
  for(const props of [{type:'enemy_ashwing_matriarch'},{illusion:true},{id:'a-mite-0'},{id:'b-guardian-brood-1'},{id:'c-add2-0'}]){
    assert.deepEqual(victory(25,props),[25,[]]);
  }
  assert.deepEqual(victory(25,{},true),[25,[]]);
});

test('foco mágico reduz apenas a defesa de profundidade e exige durabilidade',()=>{
  const {s,p,e}=arena('M01',2);
  e.level=100;e.boss=true;
  const normal=A.depthDefense(s,e),magic=A.depthDefense(s,e,true);
  assert.ok(magic>normal);
  assert.ok(Math.abs((1/magic-1)/(1/normal-1)-.65)<1e-8);
  e.elderPhase=1;
  assert.ok(Math.abs(1/A.depthDefense(s,e,true)-1/magic-2.8)<1e-8);
  e.coreExposed=p.clock+1;
  assert.ok(Math.abs(A.depthDefense(s,e,true)-1.75/(1+2.1*.65*.48))<1e-8);
  assert.ok(Math.abs(A.depthDefense(s,e)-1/(1+2.1*.48))<1e-8);
  e.level=10;
  assert.equal(A.depthDefense(s,e,true),1);
  e.level=100;delete e.coreExposed;
  assert.equal(A.stats(s).find(x=>x.id==='focusPierce').value,35);
  p.durability[p.right]=0;
  assert.equal(A.depthDefense(s,e,true),A.depthDefense(s,e));
  assert.ok(!A.stats(s).some(x=>x.id.startsWith('victory')));
});

test('matar com foco comum não devolve recursos em relação ao mesmo golpe sem abate',()=>{
  function after(weapon,hp){
    const {s,e}=arena('M01',2);
    s.adv.right=weapon;s.adv.durability[weapon]=40;
    s.mana=60;s.hp=30;s.energy=45;e.hp=hp;
    assert.ok(!A.stats(s).some(x=>x.id.startsWith('victory')));
    A.act(s,'av:slot:0');
    for(let i=0;i<9;i++)A.tick(s,.1);
    assert.ok(e.hp<hp);
    assert.equal(e.hp===0,hp===1);
    return [s.hp,s.mana,s.energy,s.adv.barrier];
  }
  for(const id of ['weapon_staff_apprentice','weapon_wand_simple']){
    assert.deepEqual(after(id,1),after(id,10000));
  }
});
