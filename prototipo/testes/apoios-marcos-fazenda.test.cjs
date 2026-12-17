'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('../mundo-dados.js');
const {collision,path,places}=require('../mundo.js');
const livre=(x,y)=>collision('farm',x/1500,y/1000);

test('a encosta conecta a trilha da mina, o poço e o acesso ao pomar sem atravessar obstáculos',()=>{
  const mina={x:348/1500,y:.152};
  for(const [x,y] of [[314,179],[348,216],[430,168],[516,210],[580,228],[525,321],[620,288]]){
    assert.ok(livre(x,y),'gramado '+[x,y]);
    const ponto={x:x/1500,y:y/1000};
    assert.deepEqual(path('farm',mina,ponto).at(-1),ponto);
  }
  for(const [x,y] of [[431,149],[395,149],[516,159],[327,282],[411,246],[502,353],[619,271]])
    assert.equal(livre(x,y),false,'base '+[x,y]);
});

test('a alvenaria do poço barra os pés e permite contornar a base e abastecer',()=>{
  for(const [x,y] of [[619,283],[599,275],[639,275],[619,261],[619,271]])
    assert.equal(livre(x,y),false,'pedra '+[x,y]);
  for(let x=590;x<=648;x++){
    assert.ok(livre(x,254),'atrás '+x);
    assert.ok(livre(x,288),'frente '+x);
  }
  for(let y=254;y<=288;y++){
    assert.ok(livre(590,y),'esquerda '+y);
    assert.ok(livre(648,y),'direita '+y);
  }
  const s={scene:'farm',x:619/1500,y:.254,day:1,village:{}};
  const {x,y}=FazendaVisual.spots(s,[]).find(p=>p.area==='well');
  const destino={x,y};
  assert.ok(livre(x*1500,y*1000));
  assert.deepEqual(path('farm',{x:619/1500,y:.254},destino).at(-1),destino);
});

test('quatro pedestais da fonte e a cerca nordeste do poço detêm os pés',()=>{
  for(const [x,y] of [[199,380],[304,380],[199,440],[302,440],[710,233],[720,242],[732,255]]){
    assert.equal(livre(x,y),false,'apoio '+[x,y]);
  }
  for(const [x,y] of [[290,438],[302,431],[720,229],[740,251],[254,460]]){
    assert.ok(livre(x,y),'piso livre '+[x,y]);
  }
});

test('saída leste tem passagem até a frente da placa e bases sob os dois postes',()=>{
  for(const [x,y] of [[1381,465],[1413,465],[1396,460]])assert.equal(livre(x,y),false);
  const destino=places.farm.find(p=>p.area==='>town');
  const rota=path('farm',{x:1345/1500,y:.447},destino);
  assert.deepEqual(rota.at(-1),{x:destino.x,y:destino.y});
  assert.ok(destino.y*1000>467);
});
