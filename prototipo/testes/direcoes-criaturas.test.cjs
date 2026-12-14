'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../criaturas-fichas.js');
const actor=require('../criaturas-animadas.js');
require('../redesenho-criaturas.js');
test('oito rumos da marcha e da mira preservam a última orientação ao parar',()=>{
  for(const [i,dir] of ['right','downRight','down','downRight','right','upRight','up','upRight'].entries()){
    const a=i*Math.PI/4,look=actor.direction(Math.cos(a),Math.sin(a));
    assert.deepEqual(look,{dir,facing:i>=3&&i<=5?-1:1});
    assert.equal(actor.direction(0,0,look),look);
  }
});
test('a arte corrige anatomias sem reescrever fichas de combate',()=>{
  for(const [id,family] of [['stone_rat','beast'],['draconic_guardian','beast'],['void_tick','crawler'],['mossling','tendril']]){
    const type='enemy_'+id,before=JSON.stringify(FichasCriaturas[type]);
    assert.equal(RedesenhoCriaturas.familyOf(type),family);
    assert.equal(JSON.stringify(FichasCriaturas[type]),before);
  }
});
test('o segundo golpe do montante usa a mesma sequência de retorno no preparo e contato',()=>{
  for(const id of ['enemy_ninrorin_void_knight','enemy_veilkin_voidknight']){
    const pending={id:'voidGreatsword',at:1,duration:1},release={art:'voidGreatsword',at:100};
    assert.deepEqual(actor.sequence(id,{pending,clock:1}),[4,7]);
    assert.deepEqual(actor.sequence(id,{pending:{...pending,follow:true},clock:1}),[5,7]);
    assert.deepEqual(actor.sequence(id,{release,now:100,duration:400}),[4,8]);
    assert.deepEqual(actor.sequence(id,{release:{...release,returnSwing:true},now:100,duration:400}),[5,8]);
  }
});
