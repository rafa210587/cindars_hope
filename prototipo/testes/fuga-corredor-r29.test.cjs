'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
const source=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r28/checkpoint-andar-100.json'),'utf8');
function trial(){
  const s=E.carregar('teste',{getItem:()=>source}),a=s.adv;
  s.scene='cave';a.floor=100;A.view(s);const f=a.visited[a.run+'-100'];
  f.enemies=['161-100-e62','161-100-e64','161-100-e60'].map(id=>f.enemies.find(e=>e.id===id));
  Object.assign(s,{x:.24938747531249958,y:2/3,energy:100});
  a.heading='up';a.clock=79942.76310006544;
  for(const [i,e] of f.enemies.entries()){
    const [dx,dy]=[[-11,-13],[11,-13],[24,0]][i];
    Object.assign(e,{x:s.x+dx/3072,y:s.y+dy/2048});
  }
  return {s,f,x:s.x,y:s.y};
}
test('esquiva passa pelos dois corpos e pousa antes de um terceiro que ocupa o destino',()=>{
  const {s,f,x,y}=trial();Object.assign(f.enemies[2],{x,y:y-51/2048});
  assert.match(A.act(s,'av:dodge'),/Esquiva/);const travel=(y-s.y)*2048;
  assert.ok(travel>26&&travel<43);assert.ok(f.enemies.every(e=>P.separado(s,e)));
  assert.equal(s.adv.attributes.breath,8);
  assert.ok(Math.abs(s.energy-(100-16*(1-.2*.04/.19)))<1e-8);
});
test('esquiva preserva a parede sul e pode transpor um chefe',()=>{
  const wall=trial();wall.s.adv.heading='down';assert.match(A.act(wall.s,'av:dodge'),/Esquiva/);
  assert.ok((wall.s.y-wall.y)*2048<8);assert.ok(P.clear(wall.s.x,wall.s.y,wall.f.nodes));
  const boss=trial();Object.assign(boss.f.enemies[0],{boss:true,x:boss.x,y:boss.y-22/2048});
  assert.match(A.act(boss.s,'av:dodge'),/Esquiva/);assert.ok(boss.s.y<boss.f.enemies[0].y);assert.ok(P.separado(boss.s,boss.f.enemies[0]));
});
