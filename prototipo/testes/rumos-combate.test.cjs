'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../criaturas-fichas');
const actor=require('../criaturas-animadas');
const combat=require('../combate-animado');

test('rato vira para o alvo no ataque e volta ao rumo da passada ao correr',t=>{
  const ctx=new Proxy({},{get:()=>()=>{}});
  const s={adv:{clock:0},x:.6,y:.5};
  const e={type:'enemy_stone_rat',id:'rat',hp:30,maxHp:30,x:.5,y:.5};
  let pose;
  t.mock.method(actor,'texture',(_,frame,dir,side)=>{pose=[frame[0],dir,side];return {};});
  t.mock.method(actor,'draw',()=>{});
  function render(ms,action){
    s.adv.clock=ms/1000;
    const events=action?[{kind:'release',actor:e.id,art:action,tx:.7,ty:.5,at:ms}]:[];
    combat.studyFrame(s,ms,events);
    combat.drawEnemy(ctx,s,{},ms,e,e.x*480,e.y*220,33,480,220,{}, {},()=>{},()=>{});
    return pose;
  }
  render(0);
  e.x-=.01;
  assert.deepEqual(render(50),[1,'right',-1]);
  assert.deepEqual(render(100,'action_stone_rat_melee'),[4,'right',1]);
  assert.deepEqual(render(125),[1,'right',-1]);
  e.x-=.01;
  assert.deepEqual(render(150,'sem_animacao'),[1,'right',-1]);
});
