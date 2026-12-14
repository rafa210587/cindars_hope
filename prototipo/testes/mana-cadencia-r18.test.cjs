'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const step=(s,count)=>{for(let i=0;i<count;i++)A.tick(s,.25);};
test('fazenda, cidade, interior e caverna recuperam dois MP por segundo ativo e respeitam o teto',()=>{
  for(const scene of ['farm','town','interior','cave']){
    const s=E.novo();A.init(s);s.adv.clock=0;s.scene=scene;s.mana=97;
    step(s,3);assert.equal(s.mana,97);step(s,1);assert.equal(s.mana,99);step(s,4);assert.equal(s.mana,100);
    assert.equal(A.stats(s).find(row=>row.id==='manaRegen').value,2);
  }
});
test('Canalização Rápida preserva o ganho fracionário ao salvar e atravessar a cidade',()=>{
  const s=E.novo();A.init(s);s.adv.clock=0;s.adv.ranks.magic_quick_channel=3;s.mana=0;
  assert.equal(A.stats(s).find(row=>row.id==='manaRegen').value,2.48);
  step(s,8);assert.equal(s.mana,4);
  let raw;const storage={setItem:(_,value)=>{raw=value;},getItem:()=>raw};
  E.salvar(s,'campanha',storage);const restored=E.carregar('campanha',storage);restored.scene='town';
  step(restored,4);assert.equal(restored.mana,7);
  restored.adv.dead=true;step(restored,8);assert.equal(restored.mana,7);
});
