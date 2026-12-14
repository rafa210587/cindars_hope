'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),P=require('../procedencia');
const leather='item_material_leather',wheat='item_seed_wheat';
const pick=(side,index,id,quantity)=>({side,index,id,quantity});
function setup(bag,chest){
  const s=E.novo();s.bag=Object.fromEntries(bag.map(p=>[p.id,p.n]));s.village.chest={...chest};s.pack=Array(40).fill(null);bag.forEach((p,i)=>s.pack[i]={...p});
  P.create(s);M.sync(s);return s;
}
const state=s=>JSON.stringify([s.bag,s.pack,s.village.chest,s.village.chestStacks,s.origin,s.deliveries]);
test('troca em lote aceita a vaga liberada mesmo com mochila e 24 tipos no baú cheios',()=>{
  const ids=Object.keys(AldeiaDados.items).filter(id=>id!==leather&&id!==wheat).slice(0,62);
  const s=setup([{id:leather,n:1},...ids.slice(0,39).map(id=>({id,n:1}))],Object.fromEntries([wheat,...ids.slice(39)].map(id=>[id,1])));
  const take=pick('chest',0,wheat,1),put=pick('bag',0,leather,1),initial=state(s);
  assert.equal(A.reviewChest(s,[take]).error,'bagFull');assert.equal(A.reviewChest(s,[put]).error,'chestFull');assert.equal(state(s),initial);
  s.adv??={};s.adv.ranks={crafting_pack_order:1};s.packReservations={0:leather};
  assert.equal(A.reviewChest(s,[take,put]).error,'bagFull');s.packReservations={0:wheat};
  const q=A.reviewChest(s,[take,put]);assert.ok(q.token);assert.equal(q.chestAfter[leather],1);assert.equal(q.bagAfter[wheat],1);
  E.dispatch(s,'v:chest:basket:'+q.token);assert.equal(s.pack[0].id,wheat);assert.equal(A.chestStacks(s)[0].id,leather);
});
test('depósitos repetidos preenchem a pilha existente, preservam buracos e só abrem outra ao atingir o limite',()=>{
  const max=M.stackLimit(leather),s=setup([{id:leather,n:5}],{[leather]:max-2});
  s.village.chestStacks=[null,null,{id:leather,n:max-2,rows:P.plain('earned',max-2)}];
  const first=A.reviewChest(s,[pick('bag',0,leather,1)]);E.dispatch(s,'v:chest:basket:'+first.token);
  assert.equal(s.village.chestStacks[0],null);assert.equal(s.village.chestStacks[2].n,max-1);
  const next=A.reviewChest(s,[pick('bag',0,leather,3)]);E.dispatch(s,'v:chest:basket:'+next.token);
  assert.equal(s.village.chestStacks[0].n,2);assert.equal(s.village.chestStacks[1],null);assert.equal(s.village.chestStacks[2].n,max);
});
test('origem protegida e recusa de estado inválido não convertem nem perdem lotes',()=>{
  const s=setup([{id:leather,n:3}],{[wheat]:1});
  s.origin.stores.bag[leather]=P.plain('invalid',3);s.origin.slots[0].rows=P.plain('invalid',3);
  const q=A.reviewChest(s,[pick('bag',0,leather,2)]);E.dispatch(s,'v:chest:basket:'+q.token);
  assert.deepEqual(s.origin.stores.chest[leather],P.plain('invalid',2));
  s.origin.slots[0].rows=[];const initial=state(s);
  assert.equal(A.reviewChest(s,[pick('chest',0,wheat,1)]).error,'origin');assert.equal(state(s),initial);
});

