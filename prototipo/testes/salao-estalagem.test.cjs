'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
const world=require('../mundo'),salao=require('../salao-estalagem');
const s={scene:'interior',house:'House_Inn'},geo=world.interiorGeo(s);
const seats=geo.furniture.filter(p=>p.seat);
test('Panela-Funda mantém viajantes em pé e sentados, com lugares livres em todos os turnos',()=>{
  assert.equal(seats.length,10);
  for(let dia=1;dia<=28;dia++)for(let hora=0;hora<24;hora++){
    const {sentados,emPe}=salao.turma(dia,hora,geo);
    assert.ok(sentados.length>=1&&sentados.length<=4&&emPe.length>=1);
    assert.equal(new Set(sentados.map(p=>p.cadeira)).size,sentados.length);
    assert.equal(new Set([...sentados,...emPe].map(p=>p.roupa)).size,sentados.length+emPe.length);
    for(const p of sentados){
      assert.ok(seats.includes(p.cadeira)&&p.y>p.cadeira.y);
      assert.equal(p.lado,-p.cadeira.lado);
    }
    for(const p of emPe)assert.equal(geo.roomAt(p.x/1536,p.y/1024),'salon');
  }
  assert.deepEqual(salao.turma(1,19,geo),salao.turma(1,19,geo));
  assert.notDeepEqual(salao.turma(1,19,geo),salao.turma(2,19,geo));
});
test('as dez cadeiras têm aproximação e alvo próprio na projeção do salão',()=>{
  world.interiorSpots(s);
  const iso=require('../projecao-interiores').planta(geo);
  const spots=seats.map(seat=>({seat,furniture:seat.name}));
  for(const p of seats){
    assert.ok(p.approach,p.name);
    assert.equal(iso.alvo(p.x,p.y-20,spots)?.seat,p);
  }
});

test('cinco mesas têm pares opostos de cadeiras, com passagem central livre',()=>{
  const tables=geo.furniture.filter(p=>p.fixture?.type==='innTable');
  assert.equal(tables.length,5);
  assert.equal(new Set(seats.map(p=>p.name)).size,10);
  for(const t of tables){
    const pair=seats.filter(p=>Math.abs(p.y-t.y)<=5&&Math.abs(p.x-t.x)===65);
    assert.deepEqual(pair.map(p=>p.lado),[-1,1]);
  }
  const sala=geo.rectangles.find(r=>r.id==='salon');
  for(let y=sala.t+20;y<sala.b-14;y+=4)
    assert.ok(world.collision('interior:House_Inn',.5,y/1024),'corredor em '+y);
});
