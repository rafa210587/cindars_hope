'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia');require('../mochila');
const act=(s,k)=>E.dispatch(s,'v:'+k);
function reload(s){let raw;const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};assert.ok(E.salvar(s,'teste',mem));return E.carregar('teste',mem);}
function ship(s,k){
 const n=s.bag[k],q=A.shipmentQuote(s,k,n);
 act(s,'shipping:put:'+k+':'+n+':'+q.token);
 assert.ok(!s.bag[k]);return q.added;
}
test('dois ovos, uma noite de máquina e outra de remessa',()=>{
 let s=E.novo();s.village.homesBuilt.push('shed');s.village.machines[0]='mayo';s.bag.item_animal_egg=1;
 const start='industry:start:shed:0:mayo';
 act(s,start);assert.equal(s.bag.item_animal_egg,1);
 s.bag.item_animal_egg++;act(s,start);act(s,'bed:sleep');s=reload(s);
 act(s,'industry:take:shed:0');act(s,'industry:take:shed:0');
 assert.equal(s.bag.item_artisan_mayo,2);assert.equal(ship(s,'item_artisan_mayo'),42);
 assert.equal(s.gold,100);act(s,'bed:sleep');assert.equal(s.gold,142);
});
test('quatro moagens simultâneas e teto de ração mesmo com registro',()=>{
 let s=E.novo();s.village.homesBuilt.push('mill');s.bag.item_crop_wheat=5;delete s.bag.item_animal_feed;
 for(let i=0;i<=4;i++)act(s,'industry:start:mill:'+i+':feed');
 assert.equal(s.bag.item_crop_wheat,1);act(s,'bed:sleep');s=reload(s);
 for(let i=0;i<4;i++)act(s,'industry:take:mill:'+i);
 assert.equal(s.bag.item_animal_feed,24);
 s.village.flags.registry=true;assert.equal(ship(s,'item_animal_feed'),24);act(s,'bed:sleep');assert.equal(s.gold,124);
});
test('encomenda antiga do moinho preserva o lote contratado de quinze rações',()=>{
 let s=E.novo();s.village.homesBuilt.push('mill');s.bag.item_crop_wheat=1;
 act(s,'industry:start:mill:0:feed');
 s.village.stationJobs['mill:0'].qty=15;
 s=reload(s);act(s,'bed:sleep');act(s,'industry:take:mill:0');
 assert.equal(s.bag.item_animal_feed,20);
});
test('maturação reserva a última cuba mesmo depois de recarregar na noite 13',()=>{
 let s=E.novo();s.village.homesBuilt.push('cheese');s.village.buildingLevels.cheese=3;
 s.bag.item_consumable_food_goat_cheese=1;s.bag.item_animal_goat_milk=2;
 act(s,'industry:start:cheese:2:aged_cheese');act(s,'workshop:process:cheese:2');act(s,'workshop:process:cheese:1');
 assert.equal(s.bag.item_animal_goat_milk,1);
 for(let i=0;i<13;i++)act(s,'bed:sleep');
 s=reload(s);act(s,'industry:take:cheese:2');assert.ok(!s.bag.item_artisan_aged_cheese);
 act(s,'bed:sleep');act(s,'industry:take:cheese:2');assert.equal(s.bag.item_artisan_aged_cheese,1);
});
