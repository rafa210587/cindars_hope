'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),M=require('../mira-controle'),P=require('../piso-caverna');
const setup=require('./grimorio-arena.cjs')(A,G);
for(const source of ['mouse','stick'])test(source+' · a marca antiga atrás não rouba o disparo durante o preparo',()=>{
  const {s,p,e}=setup();
  const behind={...e,id:'behind',x:s.x-60/P.width};
  p.visited['1-1'].enemies.push(behind);
  if(source==='mouse')M.mouse(s,e);else M.stick(s,1,0);
  p.target=behind.id;
  A.act(s,'av:magic');
  M.mouse(s,behind);
  A.tick(s,.2);A.tick(s,.15);
  assert.equal(behind.hp,10000);assert.ok(e.hp<10000);
});
test('um desvio lateral evita o projétil direto, inclusive depois de recarregar',()=>{
  const {s,e}=setup();
  M.mouse(s,e);A.act(s,'av:magic');
  const copy=structuredClone(s);A.init(copy);
  const foe=copy.adv.visited['1-1'].enemies[0];
  foe.y+=85/P.height;
  A.tick(copy,.2);A.tick(copy,.15);
  assert.equal(foe.hp,10000);
});
test('mísseis arcanos acompanham o alvo selecionado no analógico',()=>{
  const {s,e,p}=setup('M21');
  M.begin(s,0);M.stick(s,1,0);M.release(s,id=>A.act(s,id));
  assert.equal(p.grimCasts[0].target,e.id);
  e.y+=85/P.height;
  for(let i=0;i<8;i++)A.tick(s,.1);
  assert.ok(e.hp<10000);
});
test('somente a promoção real gera um anúncio, sem repetir no save',()=>{
  const {s}=setup();
  A.rewardXp(s,1);assert.equal(A.promotion(s),undefined);
  A.rewardXp(s,A.nextXp(s.level));
  assert.equal(A.promotion(s).level,s.level);
  const copy=structuredClone(s);A.init(copy);assert.equal(A.promotion(copy),undefined);
});
