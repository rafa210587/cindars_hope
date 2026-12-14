'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../idioma-catalogo');require('../idioma');
test('nome do Arquivista usa o idioma selecionado também nas mensagens de impacto e abate',()=>{
  const en='The Archivist of Silence',pt=VaalaraLocales.pt[en];
  for(const [source,expected] of [[en+' · −129 PV',pt+' · −129 PV'],['Alvo · '+en,'Alvo · '+pt],[en+' derrotado · +120 XP',pt+' derrotado · +120 XP']]){
    assert.equal(Idioma.texto(source),expected);
  }
  assert.equal(Idioma.texto('Firebrand · −4 PV'),'Firebrand · −4 PV');
  Idioma.selecionar('en');assert.ok(Idioma.texto(en+' · −129 PV').includes(en));Idioma.selecionar('pt-BR');
});
