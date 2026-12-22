'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),{setup,enemies}=require('./arco-carga-r16.cjs');
function encounter(held,integrity,distance){
  const s=setup(),a=s.adv,[foe,other]=enemies(s);other.sealed=true;
  a.right=held;if(held)a.durability[held]=integrity;
  foe.x=s.x+distance/require('../piso-caverna').width;a.target=foe.id;
  const row=A.stats(s).find(v=>v.id==='reach');
  const energy=s.energy,arrows=s.bag.item_ammo_arrow_wood;
  ateImpacto(s,'av:light');
  return {hit:foe.hp<foe.maxHp,energy:energy-s.energy,cooldown:a.cooldowns.weapon-a.clock,arrows:arrows-s.bag.item_ammo_arrow_wood,reach:row.value};
}
test('mão vazia e arco quebrado seguem o custo, tempo e alcance do punho',()=>{
  for(const weapon of [null,'weapon_bow_basic']){
    const close=encounter(weapon,0,18),outside=encounter(weapon,0,24);
    assert.ok(close.hit);assert.equal(outside.hit,false);assert.equal(close.energy,5);
    assert.equal(close.cooldown,.4);assert.equal(close.arrows,0);
  }
});
test('a adaga intacta alcança a criatura além do punho',()=>{
  assert.ok(encounter('weapon_dagger_steel',50,24).hit);
});
