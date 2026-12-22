'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const B=require('../corpos-mundo.js');
const simulate=require('./simular-desvios.cjs');

test('morador contorna os obstáculos da cidade nos dois sentidos sem exceder a velocidade',()=>{
  assert.equal(simulate().percursos,18);
});
test('um destino ocupado fica acessível assim que o outro morador sai',()=>{
  const sim=B.criar(1,true),jogador={x:500,y:500};
  const rua=(x,y)=>Math.abs(y)<55&&(x<35||x>70||Math.abs(y)>25);
  const destino={key:'npc_renko',kind:'npc',x:102,y:0,moving:true};
  const parado={...destino,key:'npc_sael',moving:false};
  let p;
  for(let i=0;i<360;i++){
    const planos=[i?destino:{...destino,x:0}];
    if(i<260)planos.push(parado);
    const [q,outro]=sim.resolver(planos,jogador,rua,1/30);
    assert.ok(rua(q.x,q.y));
    if(outro)assert.ok(B.passagem(q,q,[outro]));
    if(i===259)assert.ok(Math.hypot(q.x-102,q.y)<22);
    p=q;
  }
  assert.ok(Math.hypot(p.x-102,p.y)<1);
});
