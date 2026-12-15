'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('../aventura'),E=require('../estado');
require('../aldeia');require('../mochila');
test('cultivo seguido de caminhada curta preserva o gasto de vigor sem afetar o bosque isolado',()=>{
  const s=E.novo();s.hunger=100;
  E.dispatch(s,'v:plots:till');assert.equal(s.energy,97);
  for(let i=0;i<20;i++)A.tick(s,.25);
  E.dispatch(s,'v:forest:wood');const after=s.energy;
  for(let i=0;i<28;i++)A.tick(s,.25);
  assert.equal(s.energy,after);A.tick(s,.25);assert.equal(s.energy,after+3.75);
});
test('a recuperação na superfície usa segundos ativos e os níveis de fome do catálogo Unity',()=>{
  for(const scene of ['town','farm','interior'])for(const [hunger,rate] of [[100,15],[30,15],[10,9],[1,4.5],[0,2]]){
    const s=E.novo();Object.assign(s,{scene,hunger,energy:5});
    A.tick(s,.25);assert.equal(s.energy,5+rate*.25);
  }
});
test('o gasto no bosque conserva o atraso pela gravação e não cobra tempo de calendário ou de menus',()=>{
  const s=E.novo();s.scene='farm';s.energy=40;s.hunger=100;s.adv.clock=12;s.village.resourceUses=0;
  E.dispatch(s,'v:forest:wood');assert.ok(s.energy<40);assert.equal(s.adv.surfaceVigorReady,13);
  const remaining=s.energy,store={};assert.ok(E.salvar(s,'teste',{getItem:k=>store[k],setItem:(k,v)=>{store[k]=v;}}));
  const loaded=E.carregar('teste',{getItem:k=>store[k]});assert.equal(loaded.energy,remaining);
  for(let i=0;i<4;i++)A.tick(loaded,.25);assert.equal(loaded.energy,remaining);
  A.tick(loaded,.25);assert.equal(loaded.energy,remaining+15*.25);
});
