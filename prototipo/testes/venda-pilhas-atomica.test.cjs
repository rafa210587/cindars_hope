'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Estado=require('../estado'),Aldeia=require('../aldeia'),Mochila=require('../mochila'),Procedencia=require('../procedencia');
const id='item_material_leather';
function store(){
  const s=Estado.novo();
  Aldeia.preview(s,'shops','shop_brumdar');s.village.marketTab='sell';
  s.bag={[id]:7};s.pack=Array(40).fill(null);s.pack[0]={id,n:3};s.pack[5]={id,n:4};
  Procedencia.create(s);Mochila.sync(s);
  return s;
}
const pick=(index,quantity)=>({id,index,quantity});
const physical=s=>JSON.stringify([s.gold,s.bag,s.pack,s.origin]);
test('não aprova pilha repetida, fracionária, excessiva, vazia ou saldo inseguro',()=>{
  const s=store(),before=physical(s);
  for(const picks of [[pick(0,1),pick(0,2)],[pick(0,0)],[pick(0,1.2)],[pick(0,4)],[pick(1,1)],[]]){
    assert.equal(Aldeia.reviewSale(s,'sell',picks),null);
    assert.equal(physical(s),before);
  }
  s.gold=Number.MAX_SAFE_INTEGER;assert.equal(Aldeia.reviewSale(s,'sell',[pick(5,1)]),null);
});
test('uma origem inválida cancela todas as pilhas sem venda parcial',()=>{
  const s=store(),picks=[pick(0,2),pick(5,2)],q=Aldeia.reviewSale(s,'sell',picks);
  s.origin.slots[5].rows=Procedencia.plain('invalid',4);
  s.origin.stores.bag[id]=[...Procedencia.plain('earned',3),...Procedencia.plain('invalid',4)];
  const before=physical(s);assert.equal(Aldeia.reviewSale(s,'sell',picks),null);
  assert.match(Aldeia.act(s,'v:market:basket:'+q.token),/mudou/);assert.equal(physical(s),before);
});
test('recusa preço, loja, seleção e distribuição alterados antes da confirmação',()=>{
  for(const alter of [
    s=>{s.village.marketTab='buy';},s=>{s.village.shop='shop_eiran';},
    s=>{s.pack[0].n=2;s.pack[5].n=5;Procedencia.syncSlots(s,s.pack);},
    s=>{s.origin.stores.bag[id]=Procedencia.purchased(7,14);Procedencia.syncSlots(s,s.pack);},
    s=>{Aldeia.reviewSale(s,'sell',[pick(0,1)]);}
  ]){
    const s=store(),q=Aldeia.reviewSale(s,'sell',[pick(0,2),pick(5,2)]);
    alter(s);const before=physical(s);assert.match(Aldeia.act(s,'v:market:basket:'+q.token),/mudou/);assert.equal(physical(s),before);
  }
});
test('uma pilha mista preserva lotes inválidos e só vende lotes válidos do espaço selecionado',()=>{
  const s=store();
  const mixed=[...Procedencia.plain('invalid',1),...Procedencia.purchased(1,2),...Procedencia.plain('earned',1)];
  s.origin.slots[0].rows=structuredClone(mixed);
  s.origin.stores.bag[id]=[...mixed,...Procedencia.plain('earned',4)].map(r=>({...r}));
  assert.equal(Procedencia.sellableSlot(s,0).reduce((n,row)=>n+row.n,0),2);
  assert.equal(Aldeia.reviewSale(s,'sell',[pick(0,3)]),null);
  const q=Aldeia.reviewSale(s,'sell',[pick(0,2)]),untouched=structuredClone(s.origin.slots[5]);
  assert.equal(q.rows[0].limited,1);assert.equal(q.rows[0].remaining,1);assert.equal(q.total,1+q.rows[0].unit);
  const initial=s.gold;assert.match(Estado.dispatch(s,'v:market:basket:'+q.token),/Venda concluída/);
  assert.equal(s.gold,initial+q.total);assert.deepEqual(s.pack[0],{id,n:1});assert.deepEqual(s.origin.slots[0].rows,Procedencia.plain('invalid',1));
  assert.deepEqual(s.origin.slots[5],untouched);assert.deepEqual(s.pack[5],{id,n:4});
});
