'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js');
function partida(){
  const s={scene:'farm',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);s.adv.world=91;
  return s;
}
test('preparar o piso não visita, não grava e não altera o sorteio da primeira entrada',()=>{
  const s=partida(),antes=JSON.stringify(s);
  const piso=av.previewFloor(s,1);
  assert.equal(JSON.stringify(s),antes);
  const frio=JSON.parse(antes);
  s.scene=frio.scene='cave';
  av.view(s);av.view(frio);
  assert.equal(s.adv.visited['1-1'],piso);
  assert.deepEqual(s.adv.visited,frio.adv.visited);
  piso.nodes[0].remaining=0;
  av.previewFloor(s,2);
  av.act(s,'av:down');av.act(s,'av:up');
  assert.equal(s.adv.floor,1);
  assert.equal(av.previewFloor(s,1),piso);
  assert.equal(piso.nodes[0].remaining,0);
});
test('previsão respeita a expedição, o snapshot carregado e a ficha do chefe final',()=>{
  const s=partida(),a=s.adv;
  const primeiro=av.previewFloor(s,1);
  const clone=structuredClone(primeiro);
  assert.equal(av.acceptPreview(a,a.world,a.run,clone),true);
  assert.equal(av.previewFloor(s,1),clone);
  a.run++;
  assert.equal(av.acceptPreview(a,a.world,a.run-1,primeiro),false);
  assert.notEqual(av.previewFloor(s,1),primeiro);
  a.world++;
  const outro=av.previewFloor(s,1);
  assert.notEqual(outro.layout,primeiro.layout);
  a.visited['2-1']=structuredClone(outro);
  assert.equal(av.acceptPreview(a,a.world,a.run,outro),false);
  assert.equal(av.previewFloor(s,1),a.visited['2-1']);
  assert.equal(av.previewFloor(s,101),undefined);
});
test('ida, volta e patamar ocupado mantêm o eixo da passagem',()=>{
  const piso=require('../piso-caverna.js'),s=partida();
  s.scene='cave';
  const entrada=piso.patamar('ascent'),saida=piso.patamar('descent');
  av.arrive(s,entrada);
  assert.deepEqual([s.x,s.y,s.adv.heading],[entrada.x,entrada.y,'down']);
  av.act(s,'av:down');
  assert.deepEqual([s.adv.floor,s.x,s.y],[2,entrada.x,entrada.y]);
  av.act(s,'av:up');
  assert.deepEqual([s.adv.floor,s.x,s.y],[1,saida.x,saida.y]);
  const f=s.adv.visited['1-1'];
  f.enemies=[{hp:10,...entrada}];
  av.arrive(s,entrada);
  assert.equal(s.x,entrada.x);
  assert.ok((s.y-entrada.y)*piso.height>=36);
  assert.ok(piso.clear(s.x,s.y,f.nodes));
});
