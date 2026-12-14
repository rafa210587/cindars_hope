'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),{setup,enemies}=require('./arco-carga-r16.cjs');
function shoot(offsets,heading){
  const s=setup(),a=s.adv,foes=enemies(s);
  offsets.forEach(([x,y],i)=>Object.assign(foes[i],{x:s.x+x/3072,y:s.y+y/2048}));
  a.target=foes[1].id;a.heading='left';
  A.act(s,'av:slot:1');a.clock+=1.1;a.heading=heading;
  const result=A.act(s,'av:slot:1');
  return {damage:foes.map(e=>1000-e.hp),arrows:s.bag.item_ammo_arrow_wood,energy:s.energy,result};
}
test('a direção ao soltar determina o disparo, mesmo com uma presa fixada atrás',()=>{
  const v=shoot([[50,0],[-50,0]],'right');assert.ok(v.damage[0]>0);assert.equal(v.damage[1],0);
});
test('um alvo lateral não recebe a flecha carregada paga',()=>{
  const v=shoot([[-50,0],[50,35]],'right');assert.deepEqual(v.damage,[0,0]);
  assert.equal(v.arrows,11);assert.equal(v.energy,74);assert.match(v.result,/sem contato/);
});
test('o disparo carregado é detido pela primeira criatura no raio de lançamento',()=>{
  const v=shoot([[50,0],[90,0]],'right');assert.ok(v.damage[0]>0);assert.equal(v.damage[1],0);
});
