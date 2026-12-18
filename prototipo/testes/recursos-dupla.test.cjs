'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),P=require('../piso-caverna');
const setup=require('./grimorio-arena.cjs')(A,G);
function arena(w){
 const {s,e,p}=setup('D03',3);
 p.right='weapon_'+w;p.durability[p.right]=A.durabilityMax(p,p.right);
 e.x=s.x+27/P.width;
 return {s,p,e};
}
for(const [weapon,loss] of [['bow_steel',.8],['staff_oak',.75],['sword_steel',1]])test('custo básico e recarga de '+weapon,()=>{
 const {s,p}=arena(weapon),max=p.durability[p.right];
 for(let i=0;i<5;i++){
   const arrows=s.bag.item_ammo_arrow_wood;
   A.act(s,'av:light');A.act(s,'av:light');
   assert.equal(p.durability[p.right],max-loss*(i+1));
   if(weapon==='bow_steel')assert.equal(s.bag.item_ammo_arrow_wood,arrows-1);
   A.advanceWeapons(s,1);p.clock+=3;
 }
 const restored=JSON.parse(JSON.stringify(s));
 assert.equal(A.integrity(restored.adv,p.right),max-5*loss);
});
test('técnica de arco continua a cobrar uma flecha e um ponto, sem desconto duplo',()=>{
 const {s,p}=arena('bow_steel');
 const before=p.durability[p.right],ammo=s.bag.item_ammo_arrow_wood;
 A.act(s,'av:slot:0');A.act(s,'av:slot:0');
 assert.equal(p.durability[p.right],before-1);
 assert.equal(s.bag.item_ammo_arrow_wood,ammo-1);
});
