'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const av=require('../aventura.js'),g=require('../grimorio.js');
const setup=require('./grimorio-arena.cjs')(av,g);

function prepare(from,{distance=from==='C23'?30:80,full=true}={}){
 const {to}=g.duos.find(d=>d.from===from),{s,e,p}=setup(from,2,0,50);
 e.level=80;e.x=s.x+distance/require('../piso-caverna').width;e.distracted=30;
 p.ranks[g.catalog[to].storage]=2;
 s.hp=full?av.limits(s).hp:1;
 av.act(s,'av:equipSkill:1:'+g.catalog[to].action);
 function use(index){
   const d=g.catalog[index?to:from];
   const point={x:e.x+(!index&&from==='M20'?30:0)/require('../piso-caverna').width,y:e.y};
   assert.equal(g.withAim(s,d,point,()=>av.act(s,'av:slot:'+index)),d.name);
   for(let i=0;i<5;i++)av.tick(s,.1);
 }
 use(0);
 if(from==='C23'){
   assert.equal(g.ready(p,to),false);
   g.absorb(p,2);
 }
 if(from==='M20')e.distracted=0;
 return {p,s,e,to,use};
}
function fight(from,remove,options){
 const {p,s,e,to,use}=prepare(from,options);
 assert.equal(g.ready(p,to),true);
 if(remove)av.act(s,'av:equipSkill:0:empty');
 assert.equal(g.ready(p,to),!remove);
 use(1);
 assert.equal(g.ready(p,to),false);
 return {p,e};
}
for(const from of ['M20','D01','C23','M16','M11','M15']){
 test(from+' · preparo equipado, efeito contra controle sem par e consumo único',()=>{
   const run=fight(from,false),control=fight(from,true);
   if(from==='M20'){
     assert.ok(run.e.distracted>run.p.clock);
     assert.equal(control.e.distracted,0);
   }else if(from==='M15'){
     assert.ok(run.p.barrier>control.p.barrier);
   }else if(from==='C23'){
     assert.ok(Number.isFinite(run.e.posture));
     assert.equal(control.e.posture,undefined);
     g.absorb(run.p,1);
     assert.equal(g.ready(run.p,'C20'),false);
   }else{
     assert.ok(run.e.hp<control.e.hp);
     if(from==='M11'){
       assert.ok(!run.p.grimCasts?.some(q=>q.id==='M11'));
       assert.ok(control.p.grimCasts.some(q=>q.id==='M11'));
     }
   }
 });
}
test('a distância adequada já concede perfuração e não duplica o bônus solar',()=>{
 const far={distance:150};
 assert.equal(fight('D01',true,far).e.hp,fight('D01',false,far).e.hp);
});
test('resistência a controle impede o aprisionamento do primeiro raio',()=>{
 const {e,use}=prepare('M20');
 e.eliteAffix='Warded';use(1);
 assert.equal(e.distracted,0);
 assert.ok(e.wardSpent);
});
test('sem excesso de cura não há barreira adicional',()=>{
 const {p,to}=prepare('M15',{full:false});
 assert.equal(g.ready(p,to),false);
});
test('janela de preparo respeita relógio, andar, morte, expedição e troca de atalho',()=>{
 const {s,p,to}=prepare('M16');
 const data=JSON.stringify(p);
 for(const edit of [a=>a.clock=3,a=>a.run++,a=>a.floor++,a=>a.dead=true]){
   const a=JSON.parse(data);assert.ok(g.ready(a,to));edit(a);
   assert.equal(g.ready(a,to),false);
   g.pruneDuos(a);
   assert.equal(a.grimDuos,undefined);
 }
 av.act(s,'av:equipSkill:1:empty');
 av.act(s,'av:equipSkill:1:'+g.catalog[to].action);
 assert.equal(g.ready(p,to),false);
});
