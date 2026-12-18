'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),T=require('../mira-controle'),fx=require('../escolas-efeitos');
const arena=require('./grimorio-arena.cjs')(A,G);
test('só a trava explícita orienta o corpo, acompanha o alvo e libera no abate',()=>{
 const {s,e}=arena();
 T.mouse(s,e);assert.equal(T.lockHeading(s),null);
 assert.ok(T.lock(s));assert.equal(T.lockHeading(s),'right');
 const before=s.adv.heading;
 s.x=e.x;s.y+=.04;
 assert.equal(T.lockHeading(s),'up');assert.equal(s.adv.heading,before);
 e.hp=0;assert.equal(T.lockHeading(s),null);
 e.hp=20;assert.equal(T.lockHeading(s),null);
});
test('pré-requisitos sobem de fileira e passivas específicas seguem as técnicas',()=>{
 for(const t of G.schools.slice(3,7))for(const [id,needs] of Object.entries(t.needs)){
   for(const pre of needs)assert.ok(G.catalog[pre].row<G.catalog[id].row&&t.rows.flat().includes(pre),id+' '+pre);
   const source={M09:'M10',M12:'M20',NP2:'N2',NP3:'N5',M04:'M15',JP2:'J3'}[id];
   if(source)assert.deepEqual(needs,[source]);
 }
});
test('domínio amplifica os dois raios, sem aumentar a bola de fogo',()=>{
 const {s,p}=arena('M10',3);
 const power=()=>['M10','M18','M05'].map(id=>A.grimProfile(s,id,3).power);
 const before=power();p.ranks[G.catalog.M09.storage]=2;
 const after=power();assert.equal(after[2],before[2]);
 for(const i of [0,1])assert.ok(Math.abs(after[i]-before[i]*1.1)<=1);
});
test('os cinco familiares conservam adornos de patente depois da invocação',()=>{
 for(const id of ['J1','J2','J3','J4','N4']){
   const sizes=[1,2,3].map(rank=>{
     let n=0;
     const g={save(){},restore(){},translate(){},scale(){},createRadialGradient(){return {addColorStop(){}}},fillRect(){n++}};
     fx.fields(g,{scene:'cave',x:0,y:0,adv:{clock:3,rites:{summons:{hero:{id,rank,x:100,y:100,until:5}}}}},1,1);
     return n;
   });
   assert.ok(sizes[0]>0&&sizes[0]<sizes[1]&&sizes[1]<sizes[2],id);
 }
});
