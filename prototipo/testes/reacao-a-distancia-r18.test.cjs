'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {testRange}=require('./reacao-a-distancia-r18.cjs');
test('fixar um alvo distante mantém a patrulha; acertar a flecha permite ao sobrevivente alcançar o arqueiro',()=>{
  const quiet=testRange(false),shot=testRange(true);
  assert.equal(quiet.type,shot.type);assert.equal(quiet.hpBefore,shot.hpBefore);
  assert.ok(quiet.points.at(-1)>384);assert.equal(quiet.retaliation,null);
  assert.ok(shot.points.at(-1)<quiet.points.at(-1));assert.ok(shot.retaliation);
  assert.equal(shot.ammo+1,quiet.ammo);assert.ok(shot.hpAfter>0&&shot.hpAfter<shot.hpBefore);
});
