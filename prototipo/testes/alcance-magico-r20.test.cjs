'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),{castAt}=require('./alcance-magico-r20.cjs');
require('../mochila');require('../aldeia');
test('a Nova de Gelo usa o mesmo raio de 96 px no efeito, alvo primário e vizinhos',()=>{
  const result=castAt(E,A,'spell_ice_nova',[90,94,110]);
  assert.equal(result.radius,96);assert.ok(result.damage[0]>0&&result.damage[1]>0);
  assert.equal(result.damage[2],0);assert.deepEqual(castAt(E,A,'spell_ice_nova',[110]).damage,[0]);
});
test('Fagulha Ígnea solta a magia sem alvo e só causa dano nos sete tiles autorados',()=>{
  const near=castAt(E,A,'skill_magic_fire_spark',[223]),far=castAt(E,A,'skill_magic_fire_spark',[225]);
  assert.ok(near.damage[0]>0);assert.equal(far.damage[0],0);
  assert.equal(far.release,true);assert.equal(far.reach,224);assert.equal(far.radius,0);
});

for(const [spell,radius] of [['senya_rupture',64],['spell_ice_nova',96]]){
  test(spell+' afeta igualmente todos os inimigos dentro do círculo de '+radius+' px',()=>{
    const result=castAt(E,A,spell,[22,30,40,48,56,radius-1,radius+2]);
    assert.equal(result.radius,radius);assert.ok(result.damage[0]>0);
    assert.deepEqual(result.damage,[...Array(6).fill(result.damage[0]),0]);
    const statuses=result.affectedByStatus.slice(0,6);
    assert.ok(statuses.includes(false)&&statuses.includes(true));
    assert.equal(result.affectedByStatus[6],false);
    assert.deepEqual(castAt(E,A,spell,result.distances).affectedByStatus,result.affectedByStatus);
  });
}
