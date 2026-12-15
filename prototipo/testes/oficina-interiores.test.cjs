'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
require('../interiores-programa.js');
const world=require('../mundo.js');
require('../modulos-cenario.js');
require('../oficina-bairros.js');
require('../oficina-interiores.js');

function desenho(id,nome,sala){
  const house='House_'+id,geo=world.interiorGeo({house});
  const p=geo.furniture.find(p=>p.name===nome&&(!sala||sala===p.room));
  assert.ok(p,house+' / '+nome);
  const original=JSON.stringify(p),tracos=[];
  let nivel=0;
  const ctx={
    save(){nivel++;},restore(){nivel--;},translate(){},scale(){},beginPath(){},fill(){},
    createRadialGradient(){return {addColorStop(){}};},
    ellipse(...args){tracos.push([this.fillStyle,...args]);},
    fillRect(...args){assert.ok(args.every(Number.isFinite));tracos.push([this.fillStyle,...args]);}
  };
  OficinaInteriores.artist(ctx,OficinaInteriores.runtime(house,geo),0).furnishing(p);
  assert.equal(nivel,0);
  assert.equal(JSON.stringify(p),original);
  return JSON.stringify(tracos);
}

test('bancadas de trato, minerais e ronda usam desenhos próprios e mantêm o apoio da mesa',()=>{
  const bancadas=new Set();
  for(const id of ['AnimalYard','Dagna','GateKeeper']){
    const bancada=desenho(id,'meal_table',id==='AnimalYard'?'support':'visiting');
    assert.notEqual(bancada,desenho(id,'meal_table','domestic'));
    bancadas.add(bancada);
  }
  assert.equal(bancadas.size,3);
});

test('altar de Kanthor tem dois pratos e os catres distinguem-se do banco da recepção',()=>{
  const altar=JSON.parse(desenho('Temple','kanthor_altar'));
  for(const x of [-26,8])assert.ok(altar.some(([,u,v,w])=>u===x&&v===-54&&w===19));
  for(const n of ['cell_bench_01','cell_bench_02'])assert.notEqual(desenho('Prison',n),desenho('Prison','visitor_bench'));
});
