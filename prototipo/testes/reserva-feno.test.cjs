'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado');require('../aldeia');require('../mochila');
const act=(s,id)=>E.dispatch(s,'v:'+id);
test('tulha é entregue uma vez, foice corta só a sobra e não duplica refeição',()=>{
 const s=E.novo(),v=s.village;
 v.homesBuilt.push('barn');s.bag.item_material_wood=6;
 act(s,'hay:build:60');assert.equal(s.gold,25);act(s,'bed:sleep');
 assert.equal(v.hay.capacity,60);
 s.x=224/1500;s.y=.624;
 v.paddock={cells:[],grass:[{x:224,y:624,ready:2}]};
 act(s,'hay:cut');act(s,'hay:cut');assert.equal(v.hay.n,1);
 v.herd.animal_cow={fed:2,neglect:0,stock:0,days:0};
 act(s,'hay:reserve:1');act(s,'bed:sleep');assert.equal(v.hay.n,1);
 act(s,'hay:reserve:1');act(s,'bed:sleep');assert.equal(v.hay.n,1);
 act(s,'hay:cut');assert.equal(v.hay.n,2);
 act(s,'hay:reserve:2');act(s,'bed:sleep');assert.equal(v.hay.n,0);
 assert.equal(v.herd.animal_cow.stock,2);
 act(s,'hay:cut');assert.equal(v.hay.n,0);
});
test('comida e avanço do capim ficam suspensos no Gelo, retomam em Semeio',()=>{
 const s=E.novo(),v=s.village;
 s.day=85;v.paddock={cells:[],grass:[{x:224,y:624,ready:86}]};v.hay.capacity=60;
 for(let i=0;i<28;i++)act(s,'bed:sleep');
 assert.equal(v.paddock.grass[0].ready,114);
});
