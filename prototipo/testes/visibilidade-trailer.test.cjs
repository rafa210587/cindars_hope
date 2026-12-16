'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const {placaLivre,opacidadeFrente}=require('../mundo');
const camera={left:100,right:500,top:50,bottom:300};
test('a identificação do balcão evita o atendente e o jogador',()=>{
  const p=placaLivre(camera,255,210,1,156,-58,{x:255,y:228,height:52},
    [{kind:'npc',x:260,y:167,height:48}]);
  assert.ok(p.dy+210>228);
});
test('a placa do encontro sobe acima do rosto em diferentes escalas',()=>{
  for(const k of [.55,1,1.3]){
    const hero={x:240,y:210-34*k,height:48*k};
    const p=placaLivre(camera,240,210,k,170,-58,hero);
    assert.ok(210+(p.dy+19)*k<hero.y-hero.height);
  }
});
test('a placa cabe nas duas bordas e cede lugar ao botão se faltar largura',()=>{
  for(const x of [103,497]){
    const hero={x,y:85,height:42};
    const p=placaLivre(camera,x,80,1,180,-58,hero);
    assert.ok(x+p.cx>=190&&x+p.cx<=410&&80+p.dy>hero.y);
    assert.equal(placaLivre(camera,x,80,1,420,-58,hero),null);
  }
});
test('apenas a silhueta em primeiro plano perde opacidade, com transição na borda',()=>{
  assert.equal(opacidadeFrente(0,20,80,132,'fonte-central'),1,'a fonte já recorta o herói localmente');
  assert.ok(opacidadeFrente(0,20,80,132)<.2);
  assert.equal(opacidadeFrente(0,-1,80,132),1);
  assert.equal(opacidadeFrente(0,145,80,132),1);
  assert.equal(opacidadeFrente(-96,20,80,132),1);
  assert.ok(opacidadeFrente(84,20,80,132)>.5);
});
