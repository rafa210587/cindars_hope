'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const jogo=require('../aventura.js');
const {escala}=require('../piso-caverna.js'),largura=1536*escala,altura=1024*escala;

function preparar(){
  const s={scene:'cave',day:1,hour:9,hp:100,energy:100,mana:100,gold:0,level:1,xp:0,bag:{}};
  jogo.preset(s,'av-cave');
  const f=s.adv.visited['1-1'];
  const p={x:.5,y:.6};
  f.terrain.mine.encounter={trap:p};f.trap=true;s.adv.grace=0;
  Object.assign(s,p);
  return {s,f,p};
}

test('o mecanismo exige aproximação; desarme, recompensa e estado persistem uma vez',()=>{
  const {s,f,p}=preparar();
  s.x=p.x-61/largura;
  assert.match(jogo.act(s,'av:trap'),/Aproxime/);
  assert.equal(f.trap,true);
  s.x=p.x-59/largura;
  assert.match(jogo.act(s,'av:trap'),/desarmada/);
  assert.equal(s.bag.item_material_stone,2);
  const recarga=JSON.parse(JSON.stringify(s));
  assert.equal(jogo.view(recarga).trap.armed,false);
  assert.match(jogo.act(recarga,'av:trap'),/indisponível/);
  assert.equal(recarga.bag.item_material_stone,2);
});

test('passar ao lado preserva o perigo, atravessar o mecanismo aciona mesmo entre quadros',()=>{
  const {s,f,p}=preparar(),a={x:p.x-23/largura,y:p.y+10/altura};
  Object.assign(s,{x:p.x+23/largura,y:a.y});
  assert.equal(jogo.stepTrap(s,a),'');
  s.y=a.y=p.y+8/altura;
  assert.match(jogo.stepTrap(s,a),/acionada/);
  assert.equal(s.hp,92);assert.equal(f.trap,false);assert.equal(jogo.effects(s).at(-1).kind,'trap');
  assert.equal(jogo.stepTrap(s,a),'');assert.equal(s.hp,92);
});

test('andar antigo mantém investigação legada e dispensa mecanismo espacial',()=>{
  const {s,f}=preparar();delete f.terrain.mine.encounter;
  s.adv.revealUntil=s.adv.clock+100;s.x=0;
  assert.equal(jogo.view(s).trap,null);assert.equal(jogo.stepTrap(s),'');
  assert.match(jogo.act(s,'av:trap'),/desarmada/);
});
