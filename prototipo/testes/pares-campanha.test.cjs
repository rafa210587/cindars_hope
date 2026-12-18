'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),group=require('../grupo-campanha');
const {pairs,join}=require('./pares-campanha.cjs');
const {schools,custom,prepare}=require('./balanco-especializacoes.cjs');
const setup=require('./grimorio-arena.cjs')(A,G);
test('27 duplas atuam com equipamento do catálogo e aberturas compatíveis com os quatro espaços',()=>{
 let count=0,linked=0;
 for(const [school,specs] of Object.entries(G.specialties))for(const spec of specs){
   const id=spec.id,skills=(custom[id]||schools[school][3]).split(' ');
   const {s,p,e}=setup('C01',1,0,50);
   prepare(s,school,skills,spec,'a');
   s.scene='cave';p.slots=skills.map(skill=>G.catalog[skill].action);
   delete s.village;
   const {key,name,reason}=join(s,id),kit=G.kits.get(key);
   assert(name&&reason);assert.equal(G.allyLevel(s,key),50);
   const members=group.members(s);
   assert.equal(members.length,1);assert.equal(members[0].gear.id,kit.weapon);
   const combo=[kit,kit.previous].find(k=>k&&skills.includes(k.finish)&&G.allyRank(s,key,k.start)>0);
   if(school!=='abjuration'&&id!=='duelist'){
     assert(combo,id);linked++;
   }
   e.postureStun=100;e.hp=e.maxHp=100000;
   for(let i=0;i<120;i++)A.tick(s,.2);
   const used=Object.keys(p.allyTactics?.[key]?.last||{});
   assert(used.length>0,id+' '+key+' '+p.allyReason);
   if(combo)assert(used.includes(combo.start),id+' '+combo.start);
   assert(used.every(code=>kit.ids.includes(code)));
   count++;
 }
 assert.equal(count,27);assert.equal(Object.keys(pairs).length,count);assert.equal(linked,23);
});
