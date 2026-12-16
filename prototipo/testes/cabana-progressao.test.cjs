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

test('fogão velho · só quatro receitas, com consumo e retirada únicos e troca na obra',()=>{
 const farm=require('../fazenda-visual');
 const basicas=['recipe_bread','recipe_egg_breakfast','recipe_grilled_fish','recipe_pumpkin_soup'];
 for(const id of basicas){
   const s=E.novo(),v=s.village;
   farm.openHouse(s,true);
   const p=farm.innerTarget('oldStove',s);
   s.x=p.x;s.y=p.y;v.station=3;
   const menu=()=>A.actions(s,'workshop').filter(a=>a.recipe).map(a=>a.recipe.id);
   assert.deepEqual(menu().sort(),basicas.slice().sort());
   const ingredientes=A.workshopPlan(s,'workshop',id,1).ingredients;
   Object.assign(s.bag,ingredientes);M.sync(s);
   const q=A.reviewCraft(s,'workshop',id,1);
   assert.ok(q.token,q.blocked);
   const antes=s.bag[q.output]||0;
   for(let i=0;i<2;i++)act(s,'workshop:batch:'+q.token);
   assert.equal(v.jobs.length,1);
   for(const item of Object.keys(ingredientes))assert.ok(!s.bag[item]);
   const key=v.jobs[0].key;
   for(let i=0;i<2;i++)act(s,'workshop:collect:'+key);
   assert.equal(s.bag[q.output],antes+q.qty);
   v.homesBuilt.push('expansion');
   const ampliada=farm.innerTarget('oldStove',s);s.x=ampliada.x;s.y=ampliada.y;
   assert.match(A.reviewCraft(s,'workshop','recipe_festival_cake',1).blocked,/Amplie a cozinha/);
   assert.equal(menu().length,4);
   v.homesBuilt.push('kitchen');
   assert.ok(!farm.innerTarget('oldStove',s));
   assert.ok(menu().includes('recipe_festival_cake'));
 }
});
