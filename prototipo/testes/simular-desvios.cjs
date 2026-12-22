'use strict';
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const M=require('../mundo.js'),B=require('../corpos-mundo.js');
const {scale}=require('../avenidas-cidade.js');
const alvo=(x,y)=>({kind:'npc',key:'npc_renko',x:x/1250*1536,y:y/833*1024,moving:true});
const livre=(x,y)=>M.collision('town',x/1536,y/1024);
const trajetos=[[100,245,100,335],[205,425,295,425],[240,335,305,400],
  [620,155,685,220],[620,515,685,580],[655,200,745,200],
  [930,425,995,490],[965,380,965,470],[965,470,965,560]];
function travel(inicio,fim){
  const sim=B.criar(scale,true);
  const label=[inicio.x,inicio.y]+' → '+[fim.x,fim.y];
  const jogador={x:0,y:0};
  let p=inicio;
  for(let i=0;i<800;i++){
    const [q]=sim.resolver([i?fim:inicio],jogador,livre,1/30);
    assert.ok(q&&livre(q.x,q.y),label);
    assert.ok(Math.hypot(p.x-q.x,p.y-q.y)*scale<=55/30+.00001,label);
    if(Math.hypot(q.x-fim.x,q.y-fim.y)<1)return i;
    p=q;
  }
  assert.fail('não alcançou o destino '+label);
}

function simulate(){
  let frames=0;
  for(const [x,y,u,v] of trajetos){
    frames+=travel(alvo(x,y),alvo(u,v));
    frames+=travel(alvo(u,v),alvo(x,y));
  }
  return {percursos:trajetos.length*2,frames};
}
module.exports=simulate;
if(require.main===module)console.log(simulate());
