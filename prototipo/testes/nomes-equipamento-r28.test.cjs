'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo');require('../idioma');require('../itens-vaalara');require('../mochila');
const state=require('../estado'),adventure=require('../aventura');
test('os nomes de armaduras e os dois destinos de anel usam a língua da mochila',()=>{
  const s=state.novo(),robe='item_armor_robe_arcane',ring='item_acc_ring_alihana';
  s.bag[robe]=1;s.bag[ring]=1;
  for(const [lang,equip,first,second] of [['pt-BR','Equipar Manto arcano','Primeiro anel · ','Segundo anel · '],['en','Equip Arcane Robe','First ring · ','Second ring · ']]){
    Idioma.selecionar(lang);
    const worn=adventure.itemActions(s,robe).find(a=>a.id==='av:wear:'+robe);
    assert.equal(worn.label,equip);
    const actions=adventure.itemActions(s,ring),name=Mochila.nome(ring);
    assert.equal(actions.find(a=>a.id==='av:wear:'+ring).label,first+name);
    assert.equal(actions.find(a=>a.id==='av:wear2:'+ring).label,second+name);
  }
  Idioma.selecionar('pt-BR');
});
