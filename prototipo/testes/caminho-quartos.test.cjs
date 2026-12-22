'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const simulate=require('./simular-quartos.cjs');

test('moradores chegam às próprias camas e as rotas públicas respeitam as portas privadas',()=>{
  assert.deepEqual(simulate(),{moradores:30,casas:21,portas:23});
});
