'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia');require('../mochila');
const act=(s,id)=>E.dispatch(s,'v:'+id);
test('Véu mostra prazo, orçamento e rebrota real no interior da estufa',()=>{
 const s=E.novo(),v=s.village;
 s.day=69;v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=1;
 A.init(s);v.inGreenhouse=true;v.water=0;
 v.index=v.plots.findIndex(p=>p.zone==='greenhouse');
 const p=v.plots[v.index],seed='item_seed_brigandini_grape';
 p.tilled=true;s.bag[seed]=1;
 const option=id=>A.actions(s,'plots').find(a=>a.id==='v:plots:'+id);
 assert.match(option('water').disabled,/reservatório da estufa/);
 assert.match(option('seed:'+seed).detail,/todas as estações.*5 dias regados/);
 p.seed=seed;p.age=7;
 assert.match(option('harvest').detail,/5 dias regados/);
 p.trellis=true;
 assert.match(option('harvest').detail,/4 dias regados/);
 act(s,'plots:harvest');assert.equal(p.age,3);
 p.age=7;assert.match(option('harvest').detail,/5 dias regados/);
 const upgrade=A.actions(s,'projects').find(a=>a.id==='v:projects:upgrade:greenhouse:2');
 assert.match(upgrade.detail,/18 de Véu.*faltam 4000 de ouro/);
});
const sleep=(s,n)=>{for(let i=0;i<n;i++)act(s,'bed:sleep');};
test('entrega da estufa usa a data da estação e mantém o prazo absoluto',()=>{
 const s=E.novo();s.day=47;s.gold=2842;s.bag.item_material_wood=72;
 act(s,'buildings:greenhouse');
 assert.equal(s.village.construction.ready,52);
 assert.match(A.info(s,'buildings')[0],/24 de Brasa · Ano 1/);
 assert.equal(A.farmDate(113),'1 de Semeio · Ano 2');
});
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
test('estufa conserva os slots antigos e chega a 32 canteiros distintos',()=>{
 let s=E.novo();s.gold=20000;s.bag.item_material_wood=240;s.bag.item_material_stone=100;
 act(s,'buildings:greenhouse');sleep(s,5);
 assert.equal(s.village.plots.length,18);
 for(const [n,days] of [[2,5],[3,7]]){
   act(s,'projects:upgrade:greenhouse:'+n);sleep(s,days-1);
   assert.equal(s.village.plots.length,10+(n===2?8:16));
   sleep(s,1);s=reload(s);
   assert.equal(s.village.plots.length,10+(n===2?16:32));
 }
 assert.deepEqual(s.village.plots.slice(10).map(p=>p.slot),Array.from({length:32},(_,i)=>i));
});
test('migração de 4, 12 e 24 vagas mantém identificação e seleção sem recriar culturas',()=>{
 for(const [level,old,now] of [[1,4,8],[2,12,16],[3,24,32]]){
   const s=E.novo(),v=s.village;v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=level;
   for(let slot=0;slot<old;slot++)v.plots.push({zone:'greenhouse',slot,tilled:true,seed:'item_seed_wheat',watered:true,age:1,fert:true});
   v.index=9+old;
   const restored=reload(s).village;
   assert.equal(restored.index,v.index);assert.deepEqual(restored.plots.slice(10,10+old),v.plots.slice(10));
   assert.equal(restored.plots.length,10+now);
   assert.ok(restored.plots.slice(10+old).every(p=>!p.tilled&&!p.watered&&!p.seed));
   ProjetosRurais.completeGlass(restored);assert.equal(restored.plots.length,10+now);
   restored.plots[10].slot=restored.plots[11].slot;
   assert.equal(ProjetosRurais.valid(restored),false);
 }
});
test('menu de alas preserva entrada e seleciona o primeiro vaso da sala',()=>{
 const farm=require('../fazenda-visual'),s=E.novo(),v=s.village;
 v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=3;
 ProjetosRurais.completeGlass(v);assert.ok(farm.enterGlass(s));
 for(const i of [1,2,0]){
   act(s,'projects:room:'+i);assert.equal(v.glassRoom,i);assert.equal(v.inGreenhouse,true);
   assert.equal(v.plots[v.index].slot,i*8);assert.equal(farm.room(s),'greenhouse');
   assert.deepEqual([s.x,s.y],[.5,.648]);
 }
 const original=v.index;act(s,'projects:room:3');assert.equal(v.index,original);
});
test('três cubas processam lotes independentes e não repetem a retirada',()=>{
 let s=E.novo();s.village.homesBuilt.push('cheese');s.village.buildingLevels.cheese=3;s.bag.item_animal_goat_milk=3;
 for(const suffix of ['',':1',':2'])act(s,'workshop:process:cheese'+suffix);
 assert.equal(Object.keys(s.village.stationJobs).length,2);sleep(s,1);s=reload(s);
 for(const suffix of [':2',':2','',':1'])act(s,'workshop:finish:cheese'+suffix);
 assert.equal(s.bag.item_consumable_food_goat_cheese,3);assert.deepEqual(s.village.stationJobs,{});
});
