'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia');require('../mochila');require('../fazenda-visual');
const act=(s,k)=>E.dispatch(s,'v:'+k);
test('após colher, a chuva mantém o canteiro exterior úmido inclusive na rebrota',()=>{
 for(const weather of ['Chuva','Tempestade','Sol'])for(const glass of [true,false])for(const seed of ['item_seed_crystal_berry','item_seed_wheat']){
   const s=E.novo(),v=s.village;v.weather=weather;
   if(glass){v.homesBuilt.push('greenhouse');v.index=v.plots.push({zone:'greenhouse',slot:0})-1;}
   const p=v.plots[v.index];Object.assign(p,{tilled:true,seed,age:A.cropDays(seed),watered:true});
   act(s,'plots:harvest');assert.equal(p.watered,!glass&&weather!=='Sol');
   assert.equal(p.age,seed==='item_seed_wheat'?0:1);
 }
});
function south(c,r){
 const s=E.novo();s.village.farmArea='south';s.x=(c*32+16)/1500;s.y=(24*r+12)/1000;return s;
}
function reload(s){let raw;const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};assert.ok(E.salvar(s,'teste',mem));return E.carregar('teste',mem);}
test('abóbora gigante exige duas noites completas e só se abre uma vez',()=>{
 let s=south(6,14);const x=208,y=348;s.day=s.village.lastDay=57;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)s.village.plots.push({x:x+32*i,y:y+24*j,zone:'free',area:'south',age:8,tilled:true,fert:false,watered:true,seed:'item_seed_vale_pumpkin'});
 act(s,'crops:giant:208:348');act(s,'bed:sleep');s=reload(s);
 act(s,'crops:split:208:348');assert.ok(!s.bag.item_crop_vale_pumpkin);
 for(const p of s.village.plots.slice(10))p.watered=true;
 act(s,'bed:sleep');act(s,'crops:split:208:348');act(s,'crops:split:208:348');
 assert.equal(s.bag.item_crop_vale_pumpkin,21);
 assert.ok(s.village.plots.slice(10).every(p=>!p.seed&&!p.giantId));
});
test('espantalho instalado antes do prazo evita perda após recarga',()=>{
 let s=south(6,14);s.day=s.village.lastDay=19;
 s.village.plots.push({x:240,y:348,zone:'free',area:'south',age:3,tilled:true,fert:false,watered:false,seed:'item_seed_wheat'});
 act(s,'bed:sleep');s=reload(s);const p=s.village.plots.at(-1);assert.equal(p.birds,21);
 Object.assign(s.bag,{item_material_wood:6,item_material_fiber:2});act(s,'crops:guard');
 act(s,'bed:sleep');act(s,'bed:sleep');assert.ok(!p.pecked&&!p.birds);
});
test('dez tábuas voltam ao depósito e o mesmo lote pode ser reinstalado sem custo',()=>{
 let s=south(2,15);s.bag.item_material_wood=9;
 for(let i=1;i<10;i++)act(s,'decor:length');
 act(s,'decor:place:board');assert.equal(s.village.landscape.length,0);assert.equal(s.bag.item_material_wood,9);
 s.bag.item_material_wood++;act(s,'decor:place:board');s=reload(s);
 assert.equal(s.village.landscape.length,10);assert.ok(!s.bag.item_material_wood);
 for(let i=0;i<10;i++){act(s,'decor:store');act(s,'decor:→');}
 assert.equal(s.village.decorStock.board,10);PaisagismoRural.cancel(s);
 for(let i=1;i<10;i++)act(s,'decor:length');
 act(s,'decor:place:board');assert.equal(s.village.landscape.length,10);assert.equal(s.village.decorStock.board,0);assert.equal(s.gold,100);
});
