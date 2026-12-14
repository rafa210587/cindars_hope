'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const V=require('../aldeia'),P=require('../procedencia'),M=require('../mochila'),E=require('../estado');
const wheat='item_crop_wheat',stone='item_material_stone';
const command=(id,n,q)=>['v','shipping','put',id,n,q.token].join(':');
function farm(){
  const s=E.novo();
  s.bag[wheat]=8;s.village.shipment[stone]=2;s.village.flags.registry=true;
  P.reconcile(s);M.sync(s);return s;
}
test('manifesto prevê o acréscimo arredondado do lote, preserva a mochila e liquida no amanhecer',()=>{
  const s=farm(),before=s.gold,bagBefore={...s.bag},pending=V.pendingShipment(s);
  const quote=V.shipmentQuote(s,wheat,3);
  assert.equal(quote.remaining,5);assert.equal(quote.total,quote.added+pending);
  assert.deepEqual(s.bag,bagBefore);assert.deepEqual(s.village.shipment,{[stone]:2});
  E.dispatch(s,command(wheat,3,quote));assert.equal(s.bag[wheat],5);assert.equal(s.gold,before);
  assert.deepEqual(s.village.shipment,{[stone]:2,[wheat]:3});
  E.dispatch(s,command(wheat,3,quote));assert.equal(s.bag[wheat],5);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.village.lastReceipt,quote.total);assert.equal(s.gold,before+quote.total);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.gold,before+quote.total);
});
test('quantidade inválida, caixa cheia e chave protegida não entram no manifesto',()=>{
  const s=farm(),key='item_key_lot_deed_east';s.bag[key]=1;
  for(const n of [0,-2,1.5,9,NaN])assert.equal(V.shipmentQuote(s,wheat,n),null);
  assert.equal(V.shipmentQuote(s,key,1),null);assert.equal(V.shipmentQuote(s,wheat,8).remaining,0);
  const old=V.shipmentQuote(s,wheat,2);s.village.shipment[stone]++;
  E.dispatch(s,command(wheat,2,old));assert.equal(s.bag[wheat],8);
  for(let i=0;i<23;i++)s.village.shipment['ocupado'+i]=1;
  assert.equal(V.shipmentQuote(s,wheat,1),null);
});
test('lotes mistos mantêm limite de revenda e pagamento após recarga',()=>{
  const s=farm(),paid=3;P.give(s,'bag',wheat,P.purchased(paid,6));s.bag[wheat]+=paid;M.sync(s);
  const quote=V.shipmentQuote(s,wheat,10);assert.equal(quote.limited,2);
  E.dispatch(s,command(wheat,10,quote));assert.equal(s.bag[wheat],1);
  const restored=JSON.parse(JSON.stringify(s));assert.ok(P.restore(restored));
  E.dispatch(restored,'v:bed:sleep');assert.equal(restored.village.lastReceipt,quote.total);
});
test('meia moeda no limite de arredondamento usa a ordem da caixa liquidada',()=>{
  const s=farm();s.village.shipment={[stone]:33,item_ammo_arrow_basic:2};s.bag[stone]=1;P.create(s);M.sync(s);
  const q=V.shipmentQuote(s,stone,1);E.dispatch(s,command(stone,1,q));E.dispatch(s,'v:bed:sleep');
  assert.equal(q.total,74);assert.equal(s.village.lastReceipt,q.total);
});
