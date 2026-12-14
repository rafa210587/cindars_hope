'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../aldeia-dados.js');require('../aldeia.js');require('../aventura.js');
const bag=require('../mochila.js'),state=require('../estado.js'),origin=require('../procedencia.js');
const wood='item_material_wood';
function packed(){
  const s=state.novo();s.bag={[wood]:8};s.pack=Array(40).fill(null);origin.create(s);bag.sync(s);
  state.dispatch(s,'pack:split');state.dispatch(s,'pack:select:1');state.dispatch(s,'pack:bind:2');return s;
}
test('a confirmação identifica a pilha repetida e retira somente sua procedência',()=>{
  const s=packed();
  s.origin.stores.bag[wood]=[...origin.plain('earned',4),...origin.purchased(4,12)];
  s.origin.slots[0].rows=origin.plain('earned',4);s.origin.slots[1].rows=origin.purchased(4,12);
  const preview=bag.beginDiscard(s,1);
  assert.deepEqual([preview.index,preview.id,preview.quantity,preview.remaining,...preview.shortcuts],[1,wood,4,4,3]);
  state.dispatch(s,'pack:discard:'+preview.token);
  assert.deepEqual(s.pack.slice(0,2),[{id:wood,n:4},null]);assert.equal(s.bag[wood],4);
  assert.deepEqual(s.origin.stores.bag[wood],origin.plain('earned',4));assert.equal(s.quick[2],wood);
  state.dispatch(s,'pack:discard:'+preview.token);assert.equal(s.bag[wood],4);
});
test('cancelar e trocar a seleção invalidam a prévia sem consumir pilhas ou atalhos',()=>{
  const s=packed(),before=structuredClone(s);
  const cancelled=bag.beginDiscard(s,1);bag.cancelDiscard(s);assert.deepEqual(s,before);
  state.dispatch(s,'pack:discard:'+cancelled.token);assert.deepEqual(s.pack,before.pack);
  const changed=bag.beginDiscard(s,1);state.dispatch(s,'pack:select:0');
  state.dispatch(s,'pack:discard:'+changed.token);assert.deepEqual(s.pack,before.pack);assert.deepEqual(s.quick,before.quick);
});
test('alteração de quantidade ou do lote recusa um descarte obsoleto',()=>{
  const s=packed(),stale=bag.beginDiscard(s,1);state.dispatch(s,'pack:split');
  state.dispatch(s,'pack:discard:'+stale.token);assert.equal(s.bag[wood],8);assert.equal(s.pack[1].n,2);
  const second=bag.beginDiscard(s,1);
  s.origin.stores.bag[wood]=[...origin.plain('earned',6),...origin.purchased(2,4)];
  s.origin.slots[1].rows=origin.purchased(2,4);
  state.dispatch(s,'pack:discard:'+second.token);assert.equal(s.bag[wood],8);
});
test('itens protegidos não podem ser preparados e uma confirmação forjada não os remove',()=>{
  const s=packed();s.bag={item_quest_letter:1};bag.sync(s);s.selectedItemSlot=s.pack.findIndex(p=>p?.id==='item_quest_letter');
  assert.equal(bag.beginDiscard(s,s.selectedItemSlot),null);state.dispatch(s,'pack:discard:1');assert.equal(s.bag.item_quest_letter,1);
});
