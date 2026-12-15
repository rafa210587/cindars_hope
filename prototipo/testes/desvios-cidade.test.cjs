'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const M=require('../mundo.js'),B=require('../corpos-mundo.js');
const {scale}=require('../avenidas-cidade.js');
const alvo=(x,y)=>({kind:'npc',key:'npc_renko',x:x/1250*1536,y:y/833*1024,moving:true});
const livre=(x,y)=>M.collision('town',x/1536,y/1024);
const trajetos=[[100,245,100,335],[205,425,295,425],[240,335,305,400],
  [620,155,685,220],[620,515,685,580],[655,200,745,200],
  [930,425,995,490],[965,380,965,470],[965,470,965,560]];
for(const [x,y,u,v] of trajetos)test('morador contorna obstáculos da cidade de '+[x,y]+' até '+[u,v],()=>{
  const sim=B.criar(scale,true),inicio=alvo(x,y),fim=alvo(u,v);
  const jogador={x:0,y:0};
  let p=inicio;
  for(let i=0;i<800;i++){
    const [q]=sim.resolver([i?fim:inicio],jogador,livre,1/30);
    assert.ok(q&&livre(q.x,q.y));
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)*scale<=55/30+.00001);
    if(Math.hypot(q.x-fim.x,q.y-fim.y)<1)return;
    p=q;
  }
  assert.fail('não alcançou o destino');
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
