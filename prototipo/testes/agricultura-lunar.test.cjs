'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),L=require('../agricultura-lunar');
require('../mochila');require('../fazenda-visual');
const act=(s,k)=>E.dispatch(s,'v:'+k);
const reload=s=>{let raw;const mem={setItem:(_,x)=>raw=x,getItem:()=>raw};assert.ok(E.salvar(s,'teste',mem));return E.carregar('teste',mem);};
function setup(){
 const s=E.novo(),v=s.village;
 v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=1;s.gold=500;
 v.plots.push({zone:'greenhouse',slot:0,age:0,seed:null,tilled:true,watered:false,fert:false});v.index=10;
 return s;
}
test('lente cobre oito vasos de cada sala sem atravessar a divisória',()=>{
 const s=setup(),v=s.village;v.buildingLevels.greenhouse=3;ProjetosRurais.completeGlass(v);
 for(const room of [0,1,2]){
   v.lunar.lens={area:'greenhouse',room};
   const slots=v.plots.filter(p=>p.zone==='greenhouse'&&!L.reason(s,p)).map(p=>p.slot);
   assert.deepEqual(slots,Array.from({length:8},(_,i)=>room*8+i));
 }
});
test('lente em duas vias, fila única, limite semanal e recarga',()=>{
 for(const route of ['buy','craft']){
   let s=setup();
   s.bag.item_material_arcane_crystal=1;s.bag.item_material_silver_ore=1;
   act(s,'lunar:'+route);act(s,'lunar:buy');act(s,'tools:water:1:full');
   assert.equal(s.gold,route==='buy'?260:420);
   assert.equal(s.bag.item_material_silver_ore||0,Number(route==='buy'));
   act(s,'bed:sleep');s=reload(s);assert.equal(s.village.lunar.lens.room,0);
   for(let i=0;i<5;i++)act(s,'lunar:seed');
   assert.equal(s.bag[L.seed],4);
 }
});
test('botão sete · Alihana acelera a última rega e perder duas adia até D14',()=>{
 for(const dry of [false,true]){
   const s=setup(),v=s.village;v.lunar.lens={area:'greenhouse',room:0};
   act(s,'lunar:seed');act(s,'plots:seed:'+L.seed);
   const p=v.plots[10];assert.equal(p.seed,L.seed);
   for(let i=0;i<6;i++){p.watered=!dry||i>=2;act(s,'bed:sleep');}
   assert.equal(p.age,dry?5:6);act(s,'plots:harvest');assert.equal(p.seed,L.seed);
   A.advanceHours(s,18-s.hour);assert.equal(p.bloom,dry?0:7);
   if(dry){p.watered=true;while(s.day<=14)act(s,'bed:sleep');assert.equal(p.bloom,14);}
   act(s,'plots:harvest');assert.equal(s.bag.item_crop_lunar_orchid,1);assert.equal(v.lunar.harvestCount,1);
 }
});
test('pico 28 preserva a flor no sono e a mariposa não muda o rendimento',()=>{
 for(const moth of [false,true]){
   const s=setup(),v=s.village;s.day=v.lastDay=84;v.lunar.lens={area:'greenhouse',room:0};v.lunar.harvestCount=4;
   if(moth)act(s,'lunar:adopt');
   Object.assign(v.plots[10],{seed:L.seed,age:6,bloom:0});
   act(s,'bed:sleep');assert.equal(v.plots[10].bloom,84);
   act(s,'plots:harvest');assert.equal(s.bag.item_crop_lunar_orchid,1);
 }
});
test('uso único da inscrição e da infusão mesmo depois de recarregar',()=>{
 let s=setup();s.village.tools.axe=4;
 Object.assign(s.village.lunar,{active:'axe',unlocked:['axe'],tea:2});
 const n=s.bag.item_material_fiber||0;
 L.bonusAxe(s);s=reload(s);L.bonusAxe(s);assert.equal(s.bag.item_material_fiber,n+1);
 s.energy=94;act(s,'lunar:drink');assert.equal(s.energy,100);s.energy=50;
 act(s,'lunar:drink');assert.equal(s.village.lunar.tea,1);assert.equal(s.energy,50);
});
