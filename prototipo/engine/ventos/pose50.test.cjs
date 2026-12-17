'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const P=require('./pose50'),M=require('../manequim'),Clipes=require('./poses20');
test('ação, direção e duração alimentam o manequim sem catálogos de jogo',()=>{
 const m=M.criar({Piloto:P});
 assert.deepEqual(P.dirs,['right','downright','down','downleft','left','upleft','up','upright']);
 assert.equal(P.frames('idle'),12);assert.equal(P.frames('walk'),20);
 for(const dir of P.dirs)for(const acao of Object.keys(P.actions)){
   for(let quadro=0;quadro<P.frames(acao);quadro++){
     const r=m.pose({dir,acao,quadro,arma:true});
     assert.equal(r.pose.i,P.dirs.indexOf(dir));
     assert.deepEqual(r.passo,[0,0]);
     assert.ok(r.pose.blade.every(Number.isFinite));
     for(const a of Object.values(r.encaixes))assert.ok(a.length===3&&a.every(Number.isFinite));
     assert.equal(r.encaixes.arma,acao==='bow'?r.encaixes.maoE:r.encaixes.maoD);
     assert.equal(r.planos.proximos.length+r.planos.distantes.length,2);
   }
 }
 assert.throws(()=>m.pose({quadro:20,acao:'walk'}));
 assert.throws(()=>m.pose({acao:'fantasma'}));
 assert.throws(()=>P.pose({dir:'norte'}));
});
test('ciclo alterna o apoio das solas enquanto braços contrabalançam a caminhada',()=>{
 const apoiar=pt=>Math.abs(pt[1]-pt[2]*.32)<=.50001;
 for(const dir of P.dirs){
   const fases=Array.from({length:20},(_,i)=>P.pose({action:'walk',dir},i));
   assert.ok(fases.every(p=>p.limbs.some(l=>apoiar(l.foot))));
   for(const lado of [0,1])assert.ok(fases.some(p=>!apoiar(p.limbs[lado].foot)));
   const [e,d]=fases[0].limbs;
   assert.notDeepEqual(e.foot,fases[10].limbs[0].foot);assert.notDeepEqual(d.hand,fases[10].limbs[1].hand);
 }
});
test('gestos e offsets personalizados alteram só a pose corrente',()=>{
 const original=P.pose({action:'idle'}),gesto=P.pose({action:'wave'},8);
 assert.ok(gesto.limbs[1].hand[1]<original.limbs[1].hand[1]-20);
 const c=Clipes.modificar(P.pose({action:'idle'}),{maoD:[7,-2]});
 assert.equal(c.limbs[1].hand[0],original.limbs[1].hand[0]+7);
 assert.deepEqual(original,P.pose({action:'idle'}));
});
test('execução isolada em navegador simulado desenha corpo e clipe sem dependências externas',()=>{
 let n=0;
 const g={save(){},restore(){},clearRect(){},translate(){},fillRect(...v){assert.ok(v.every(Number.isFinite));n++}};
 const contexto=vm.createContext({document:{createElement:()=>({getContext:()=>g})}});
 for(const f of ['pose50.js','../manequim.js','poses20.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),contexto);
 const destino={save(){},restore(){},drawImage(){}};
 const poses=contexto.Poses20,rig={base:{maoE:[1,2]},pecas:[],clipes:[{nome:'Ação',gatilho:'tecla1',duracao:1,quadros:[{maoE:[2,-2]}]}]};
 const p={poses20:{player:rig}};poses.validar(p);poses.aplicar(p);
 for(const dir of contexto.Piloto.dirs){
   const op={dir,acao:'walk',x:20,y:30,altura:66,capa:true,roupa:'manto',arma:true};
   const r=poses.desenhar(destino,op,.1,{}, {id:'player'},[rig.clipes[0],.25]);
   assert.ok(r.pontos.maoE.every(Number.isFinite));
 }
 assert.ok(n>500);
});
