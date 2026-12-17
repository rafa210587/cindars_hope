'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const P=require('./poses20');
function rig(){
 return {base:{peito:[0,-2]},clipes:[{nome:'Acenar',gatilho:'tecla1',duracao:2,quadros:[{}, {maoD:[3,-20]}]}],
   pecas:[{nome:'Medalha',camada:'frente',encaixe:'peito',x:0,y:0,pixels:{136:'#fafe15'}}]};
}
test('valida juntas, quadros, peças e quadro inicial sem alterar o projeto',()=>{
 const r=rig(),p={poses20:{player:r}},antes=structuredClone(p);
 P.validar(p);assert.deepEqual(p,antes);
 for(const falha of [v=>v.base.maoD=[2,25],v=>v.base.__x=[0,1],v=>v.clipes.push(v.clipes[0]),v=>v.clipes[0].duracao=0,
  v=>v.clipes[0].quadros=[],v=>v.pecas[0].pixels[256]='#fff000',v=>v.pecas[0].pixels[0]='url(foo)',v=>v.pecas[0].encaixe='toString']){
  const v=rig();falha(v);assert.throws(()=>P.validar({poses20:{player:v}}));
 }
});
test('interpola nos dois sentidos e alterna gatilho por distância e caminhada',()=>{
 const r=rig(),c=r.clipes[0];
 assert.deepEqual(P.amostra(r,c,.25),{peito:[0,-2],maoD:[2,-10]});
 assert.deepEqual(P.amostra(r,c,.75),P.amostra(r,c,.25));
 c.gatilho='perto';assert.equal(P.movimento(r,.75,false,'perto')[0],c);
 assert.equal(P.movimento(r,.75,false)[0],undefined);
 c.gatilho='walk';assert.equal(P.movimento(r,.75,true)[0],c);
});
test('render real do Piloto com encaixes nas oito vistas, peça, tecla e retorno ao repouso',()=>{
 const pixels=[];
 const g=new Proxy({fillRect(x,y){if(this.fillStyle==='#fafe15')pixels.push([x,y])}},{get:(o,k)=>o[k]??(()=>{})});
 const env=vm.createContext({performance:{now:()=>0},document:{createElement:()=>({getContext:()=>g})}});
 for(const f of ['../../piloto-catalogo','../../arcos-visuais','../../arsenal-visual','../../piloto-tecnicas','../../piloto-corpo',
   '../manequim','personagens','paisagem','poses20','rostos','vista']){
   vm.runInContext(fs.readFileSync(path.join(__dirname,f+'.js'),'utf8'),env,{filename:f});
 }
 const v=env.VistaRotas,p=structuredClone(require('./vale.json')),r=rig();
 p.poses20={player:r};
 for(const dir of vm.runInContext('Piloto.dirs',env)){
   const desenhar=t=>v.pessoa(g,10,20,0,t,false,dir,66,null,undefined,p.elenco.player,{id:'player'}).pontos;
   env.Poses20.aplicar({});const original=desenhar(1.7); // mesma fase 0,5 do repouso de 3,4 s
   env.Poses20.aplicar(p);env.Poses20.acionar('1');
   const alterado=desenhar(1);
   assert.equal(alterado.peito[1],original.peito[1]-2);
   assert.equal(alterado.maoD[1],original.maoD[1]-20);
   assert.deepEqual(alterado.peE,original.peE);
   assert.deepEqual(alterado.peD,original.peD);
   env.Poses20.aplicar({});const volta=desenhar(2.1);
   env.Poses20.aplicar(p);assert.deepEqual(desenhar(2.1).maoD,volta.maoD);
   const preview=v.pessoa(g,10,20,0,1,false,dir,66,null,undefined,p.elenco.player,{id:'player'},[r.clipes[0],.5]);
   assert.deepEqual(preview.pontos.maoD.slice(0,2),alterado.maoD.slice(0,2));
 }
 assert.ok(pixels.length>=8);
});
