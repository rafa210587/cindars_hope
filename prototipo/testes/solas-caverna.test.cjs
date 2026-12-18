'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('../piso-caverna'),A=require('../aventura'),G=require('../grimorio');
const setup=require('./grimorio-arena.cjs')(A,G);
const dist=(a,b)=>Math.hypot((a.x-b.x)*P.width,(a.y-b.y)*P.height);
const center={x:.5,y:.6,hp:100};
const bat=(dx=0,dy=0)=>({...center,type:'enemy_cave_bat',x:center.x+dx/P.width,y:center.y+dy/P.height});
test('cinco solas coincidentes se afastam em passos contínuos, sem mover o jogador',()=>{
 const s={...center},list=Array.from({length:5},()=>bat());
 for(let frame=0;frame<90;frame++)for(const e of list){
   const before={...e};
   P.acomodar(e,s,list,[],1/60);
   assert(dist(e,before)<=65/60+.0001);
   assert(P.clear(e.x,e.y,[]));
 }
 assert.deepEqual(s,center);
 for(const e of list)assert([s,...list].every(o=>o===e||P.separado(o,e)));
});
test('a criatura móvel cede sem deslocar o aviso, cadáveres e selados não empurram',()=>{
 const e=bat(30),casting={...bat(31),pending:{at:1}},list=[e,casting],previous=structuredClone(casting);
 for(let i=0;i<50;i++)for(const foe of list)P.acomodar(foe,center,list,[],1/60);
 assert.deepEqual(casting,previous);assert(P.separado(e,casting));assert(P.separado(e,center));
 const far=bat(80);
 P.acomodar(far,center,[{...far,hp:0},{...far,sealed:true}],[],.1);
 assert.deepEqual(far,bat(80));
});
test('a esquiva transpõe o corpo e termina com as solas livres',()=>{
 const {s,p,e}=setup('C01',1);
 e.x=s.x+20/P.width;e.y=s.y;p.heading='right';
 assert.match(A.act(s,'av:dodge'),/Esquiva/);
 assert(s.x>e.x);assert(P.separado(s,e));
});
test('a correção tangencial respeita o limite da sala',()=>{
 const edge={...center,x:.067};
 while(!P.clear(edge.x,edge.y,[]))edge.x+=1/P.width;
 const e={...bat(),x:edge.x},h={...edge,x:edge.x+5/P.width};
 for(let i=0;i<50;i++){P.acomodar(e,h,[e],[],1/60);assert(P.clear(e.x,e.y,[]))}
 assert(P.separado(e,h));
});

function investida(){
 const {s,e,p}=setup();
 Object.assign(e,{phase:0,stun:0,x:s.x+50/P.width,pending:{at:.02,x:s.x,y:s.y,id:'pounce'}});
 p.grace=0;p.charge=1;
 return {s,e,p};
}
test('investida empurra e interrompe carga e preparação sem apagar pulsos lançados ou do aliado',()=>{
 const {s,p}=investida();
 const q={id:'M05',p:{count:3},step:0,start:p.clock,run:p.run,floor:p.floor};
 p.grimCasts=[q,{...q,step:1},{...q,ally:'npc_pip'}];s.village.party=['npc_pip'];
 A.tick(s,.04);
 assert(s.x<.5&&Math.abs(s.x-.5)*P.width<=3.001);assert.equal(p.charge,null);
 assert.deepEqual(p.grimCasts.map(q=>[q.step,q.ally]),[[1,undefined],[0,'npc_pip']]);
 assert(p.pushRecovery>p.clock);
});
test('guarda, esquiva e janela de recuperação evitam interrupção em cadeia',()=>{
 for(const kind of ['guard','grace','pushRecovery']){
   const {s,p}=investida();p[kind]=1;
   A.tick(s,.04);assert.equal(p.charge,1);
   if(kind!=='pushRecovery')assert.equal(s.x,.5);
 }
});
test('uma criatura empurrada por outra perde o golpe e a reserva de impacto',()=>{
 const {s,e,p}=investida();
 const other={...e,id:'other',x:s.x+24/P.width,pending:{id:'pounce',at:1,x:s.x,y:s.y},contactAt:1};
 p.visited['1-1'].enemies.push(other);
 A.tick(s,.04);
 assert(other.x<s.x+24/P.width);assert.equal(other.pending,null);assert.equal(other.contactAt,null);
 assert.equal(s.x,.5);assert(P.separado(s,other));
});
