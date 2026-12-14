'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('../mundo-dados.js');
const {collision,path,places}=require('../mundo.js');
const livre=(x,y)=>collision('farm',x/1500,y/1000);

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
