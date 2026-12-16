'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila');
const wood='item_material_wood',stone='item_material_stone';
const act=(s,id)=>E.dispatch(s,'v:'+id);
test('primeira bancada gratuita depende de coletar madeira e persiste depois de gastar o material',()=>{
  const s=E.novo(),v=s.village;
  act(s,'pocket:bancada');assert.ok(!v.cabana.bancada);
  act(s,'forest:wood');assert.ok(s.bag[wood]>0);
  const n=s.bag[wood];
  act(s,'pocket:bancada');act(s,'pocket:bancada');
  assert.ok(v.cabana.bancada);
  assert.deepEqual([s.gold,s.bag[wood]],[100,n]);
});
test('forno opcional cobra uma vez, impede fabricação remota e mantém a ferraria urbana',()=>{
  const s=E.novo(),v=s.village;
  s.gold=150;s.bag[wood]=4;s.bag[stone]=9;s.bag.item_material_iron_ore=2;M.sync(s);
  act(s,'pocket:bancada');v.station=2;
  assert.match(A.reviewCraft(s,'workshop','recipe_forge_iron_sword',1).blocked,/forno/);
  s.scene='interior';s.house='House_Blacksmith';
  assert.ok(!A.reviewCraft(s,'workshop','recipe_forge_iron_sword',1).blocked);
  s.scene='farm';v.station=1;act(s,'workshop:forno');
  assert.equal(s.gold,150);assert.ok(!v.cabana.forno);
  s.bag[stone]++;M.sync(s);act(s,'workshop:forno');act(s,'workshop:forno');
  assert.deepEqual([s.gold,s.bag[wood]||0,s.bag[stone]||0],[0,0,0]);
  assert.equal(v.cabana.forno,true);
  v.station=2;assert.ok(!A.reviewCraft(s,'workshop','recipe_forge_iron_sword',1).blocked);
});
test('campanha anterior mantém estações e obra pendente sem receber pasto nem pagar de novo',()=>{
  const s=E.novo(),v=s.village;
  delete v.cabana;v.construction={id:'kitchen',ready:2};
  v.chest[wood]=8;
  A.init(s);A.init(s);
  assert.equal(v.cabana.legacy,true);assert.ok(v.cabana.bancada&&v.cabana.forno);
  act(s,'bed:sleep');assert.ok(v.homesBuilt.includes('kitchen'));
  assert.deepEqual([v.plots.length,v.chest[wood],s.gold],[10,8,100]);
});
