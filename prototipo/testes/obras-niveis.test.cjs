'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia');require('../mochila');
const act=(s,id)=>E.dispatch(s,'v:'+id);
const sleep=(s,n)=>{for(let i=0;i<n;i++)act(s,'bed:sleep');};
let raw;const shelf={getItem:()=>raw,setItem:(_,data)=>raw=data};
function reload(s){
 assert.ok(E.salvar(s,'teste',shelf));return E.carregar('teste',shelf);}
test('reforma só cobra no aceite e amplia apenas quando pronta',()=>{
 let s=E.novo();s.village.homesBuilt.push('coop');s.gold=619;
 Object.assign(s.bag,{item_material_wood:22,item_material_stone:6});
 act(s,'projects:upgrade:coop:2');assert.equal(s.gold,619);s.gold++;
 act(s,'projects:upgrade:coop:2');assert.equal(s.gold,0);s=reload(s);
 sleep(s,2);assert.equal(ProjetosRurais.capacidade(s.village,'coop'),4);
 sleep(s,1);s=reload(s);assert.equal(ProjetosRurais.capacidade(s.village,'coop'),8);
 assert.deepEqual(s.village.homesBuilt,['coop']);assert.equal(s.village.construction,null);
});
test('estufa conserva os slots antigos e chega a 24 canteiros distintos',()=>{
 let s=E.novo();s.gold=20000;s.bag.item_material_wood=240;s.bag.item_material_stone=100;
 act(s,'buildings:greenhouse');sleep(s,5);
 for(const [n,days] of [[2,5],[3,7]]){act(s,'projects:upgrade:greenhouse:'+n);sleep(s,days);s=reload(s);}
 assert.deepEqual(s.village.plots.slice(10).map(p=>p.slot),Array.from({length:24},(_,i)=>i));
});
test('três cubas processam lotes independentes e não repetem a retirada',()=>{
 let s=E.novo();s.village.homesBuilt.push('cheese');s.village.buildingLevels.cheese=3;s.bag.item_animal_goat_milk=3;
 for(const suffix of ['',':1',':2'])act(s,'workshop:process:cheese'+suffix);
 assert.equal(Object.keys(s.village.stationJobs).length,2);sleep(s,1);s=reload(s);
 for(const suffix of [':2',':2','',':1'])act(s,'workshop:finish:cheese'+suffix);
 assert.equal(s.bag.item_consumable_food_goat_cheese,3);assert.deepEqual(s.village.stationJobs,{});
});
