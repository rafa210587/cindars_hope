'use strict';
const soltura=process.argv.includes('--soltura');
if(soltura)require('./soltura.cjs')();
// Exercícios curtos com o mesmo agente das campanhas e a arena do grimório.
const assert=require('node:assert/strict');
const A=require('../../aventura'),G=require('../../grimorio'),P=require('../../piso-caverna');
const arena=require('../grimorio-arena.cjs')(A,G),lutar=require('./luta.cjs');
const {estrategia}=require('./classes.cjs');
const flecha='item_ammo_arrow_wood';

function disparo(grau,janela){
 const {s,p,e,d}=arena('D03',grau);
 if(janela==='curta')e.recoverUntil=p.clock+.01;
 else if(janela!=='fechada')e[janela]=p.clock+2;
 const antes=s.bag[flecha],vida=e.hp;
 A.act(s,'av:target:'+e.id);
 assert.equal(A.act(s,'av:slot:0'),d.name);
 assert.equal(s.bag[flecha],antes-1);
 for(let i=0;i<20;i++)A.tick(s,.1);
 assert.ok(e.hp<vida,'O disparo deve acertar');
 const retorno=s.bag[flecha]-(antes-1);
 assert.equal(retorno,Number(grau===3&&['postureStun','recoverUntil'].includes(janela)));
 return {grau,janela,retorno};
}

function rajada(sentido){
 const {s,p,e}=arena('D03');
 const rel={habilidades:{},pocoes:0};
 const piso=p.visited['1-1'];
 e.hp=1;
 // A aproximação deixa o arqueiro a 145 px à esquerda do alvo.
 piso.shots=[145,245].map(r=>({
   id:e.id,creature:e.type,x:e.x+(r-145)/P.width,y:e.y,dx:sentido,dy:0,
   left:300,speed:1400,damage:4,element:'physical',statuses:[]
 }));
 const vitoria=lutar(s,e,()=>{},estrategia('arqueiro','equilibrado'),rel);
 assert.ok(vitoria&&!A.guardActive(s));
 const {guardas,passosGuarda,esquivas}=rel.diagnostico;
 assert.deepEqual([guardas,passosGuarda,esquivas],sentido<0?[1,2,0]:[0,0,0]);
 return {sentido,guardas,passosGuarda,esquivas};
}
// Mesmo alvo e arco básico. Isola o custo de cancelar a preparação de um ataque.
function interromper(passo){
 const {s,e}=arena('D03');
 const antes=s.bag[flecha],vida=e.hp;
 A.act(s,'av:target:'+e.id);
 A.act(s,'av:light');
 for(let i=1;i<=12;i++){
  A.tick(s,.1);
  if(i===passo){A.act(s,'av:block');assert.ok(A.holdGuard(s))}
  if(passo&&i===passo+1)A.endGuard(s);
 }
 return {passo,gasto:antes-s.bag[flecha],dano:vida-e.hp};
}
const tiros=[1,2,3].flatMap(g=>['fechada','curta','recoverUntil','postureStun'].map(j=>disparo(g,j)));
console.table(tiros);
console.table([rajada(-1),rajada(1)]);
const ataques=[0,1,2,3,4,5,6].map(interromper);
console.table(ataques);
assert.ok(ataques[0].dano>0&&ataques[0].gasto===1);
assert.ok(ataques[1].dano===0&&ataques[4].dano===ataques[0].dano);
for(const {passo,gasto} of ataques)assert.equal(gasto,soltura&&passo>=1&&passo<=3?0:1);

// Última flecha. Uma soltura sem alvo também custa munição.
for(const modo of ['light','heavy','release','erro','esquiva']){
 const {s,e,p}=arena('D03');
 s.bag[flecha]=1;
 if(modo==='erro')p.visited['1-1'].enemies=[];
 else A.act(s,'av:target:'+e.id);
 if(modo==='release'){
  A.act(s,'av:charge');
  for(let i=0;i<5;i++)A.tick(s,.1);
 }
 const vida=e.hp;
 A.act(s,'av:'+(['esquiva','erro'].includes(modo)?'light':modo));
 assert.equal(s.bag[flecha]||0,Number(soltura&&modo!=='release'),modo);
 if(modo==='esquiva')A.act(s,'av:dodge');
 for(let i=0;i<20;i++)A.tick(s,.1);
 const consumiu=!(soltura&&modo==='esquiva');
 assert.equal(s.bag[flecha]||0,Number(!consumiu),modo);
 assert.equal(p.shots||0,Number(consumiu),modo);
 assert.equal(e.hp<vida,!['esquiva','erro'].includes(modo),modo);
}

// As três técnicas precisam deslocar o herói sem atravessar uma imobilização.
for(const [id,sentido,recarga] of [['C01',1,2.5],['D11',-1,4.5],['M16',1,6]]){
 const {s,p,e,d}=arena(id,1);
 const x=s.x,energia=s.energy,mana=s.mana;
 A.act(s,'av:target:'+e.id);
 p.rootUntil=p.clock+1;
 A.act(s,'av:slot:0');
 assert.deepEqual([s.x,s.energy,s.mana],[x,energia,mana],id+' preso');
 p.rootUntil=0;
 assert.equal(A.act(s,'av:slot:0'),d.name);
 const dx=(s.x-x)*P.width;
 assert.equal(Math.sign(dx),sentido,id);
 assert.ok(Math.abs(p.cooldowns[d.action]-p.clock-recarga)<1e-6,id);
 const destino=s.x;
 A.act(s,'av:slot:0');
 assert.equal(s.x,destino);
 console.log(id,'deslocamento',Math.round(dx),'recarga',recarga);
}

// Uma investida telegrafada distingue proteção simples da janela de resposta.
for(const lead of [.10,.25]){
 const {s,p,e}=arena('C01',1);
 e.stun=0;e.next=0;e.phase=1;
 for(let i=0;i<50&&!e.pending;i++)A.tick(s,.1);
 assert.ok(e.pending);
 const tempo=e.pending.at-p.clock-lead;
 assert.ok(tempo>=0);
 A.tick(s,tempo/2);A.tick(s,tempo/2);
 A.act(s,'av:dodge');A.tick(s,lead+.001);
 assert.equal(A.reactionReady(s),lead===.10);
 if(lead===.10){
   assert.ok(p.rollVigorReady<=p.clock);
   for(let i=0;i<9;i++)A.tick(s,.1);
   assert.ok(A.reactionReady(s));
   A.act(s,'av:light');
   assert.ok(!A.reactionReady(s));
 }
}
