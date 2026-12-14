'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../mochila.js');
const V=require('../aldeia.js'),E=require('../estado.js'),D=require('../aldeia-dados.js');
const engraving='item_key_nymirian_engraving',stone='item_material_stone';
test('mercadorias de canal especial e itens de uso único não rendem ouro no comércio comum',()=>{
  const restricted=['item_fruto_mana','item_agua_viva','item_consumable_agua_viva','item_goddess_tear','item_blackstone_corrupted_shard'];
  const s=E.novo();V.preview(s,'shops','shop_mella');s.village.marketTab='sell';
  s.scene='town';Object.assign(s,require('../enderecos-cidade').feira);s.village.flags.license=true;
  const gold=s.gold,stable='item_material_stabilized_blackstone';s.bag[stable]=1;
  assert.ok(V.actions(s,'market').some(a=>a.id==='v:market:stall:'+stable));
  for(const id of restricted){
    s.bag[id]=1;
    for(const action of ['market:sell:','market:stall:','shipping:put:'])E.dispatch(s,'v:'+action+id);
    assert.equal(s.bag[id],1);assert.equal(s.gold,gold);
    s.village.shipment[id]=1; // Cópia de uma remessa aceita pela versão antiga.
  }
  E.dispatch(s,'v:market:stall:'+stable);assert.equal(s.gold,gold+200);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.gold,gold+200);
  for(const id of restricted)assert.equal(s.deliveries[id],1);
});
test('loja, barraca licenciada e remessa protegem todas as chaves; o baú permite guardar e recuperar',()=>{
  const s=E.novo();V.preview(s,'shops','shop_mella');s.village.marketTab='sell';s.gold=50;
  const keys=Object.keys(D.items).filter(id=>id.startsWith('item_key_'));
  for(const id of keys)s.bag[id]=1;
  s.bag[stone]=2;
  for(const id of keys){E.dispatch(s,'v:market:sell:'+id);E.dispatch(s,'v:shipping:put:'+id);assert.equal(s.bag[id],1);}
  assert.equal(s.gold,50);E.dispatch(s,'v:market:sell:'+stone);assert.ok(s.gold>50);
  s.scene='town';s.village.flags.license=true;Object.assign(s,require('../enderecos-cidade').feira);
  s.village.shop='shop_seeds_tools';s.village.activeCounter=null;
  assert.ok(V.actions(s,'market').some(a=>a.id==='v:market:stall:'+stone));
  for(const id of keys){E.dispatch(s,'v:market:stall:'+id);assert.equal(s.bag[id],1);}
  E.dispatch(s,'v:chest:put:'+engraving);assert.equal(s.village.chest[engraving],1);E.dispatch(s,'v:chest:take:'+engraving);assert.equal(s.bag[engraving],1);
});
test('remessa de save antigo devolve chaves pelas Entregas e paga somente mercadorias vendáveis',()=>{
  const s=E.novo();s.village.shipment={[engraving]:1,[stone]:3};const expected=6,gold=s.gold;
  E.dispatch(s,'v:bed:sleep');assert.equal(s.gold,gold+expected);assert.equal(s.village.lastReceipt,expected);assert.equal(s.deliveries[engraving],1);
  E.dispatch(s,'pack:claim:'+engraving);assert.equal(s.bag[engraving],1);E.dispatch(s,'v:bed:sleep');assert.equal(s.bag[engraving],1);assert.equal(s.gold,gold+expected);
});
