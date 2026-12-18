'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const art=require('../escolas-efeitos'),G=require('../grimorio');
require('../magia-reacao');
function probe(){
 let x=0,y=0;
 const calls=[],stack=[];
 return {calls,save(){stack.push([x,y])},restore(){[x,y]=stack.pop()},translate(u,v){x+=u;y+=v},
  fillRect(u,v,w,h){calls.push([this.fillStyle,x+u,y+v,w,h])}};
}
function state(){
 return {scene:'cave',x:.3,y:.6,adv:{clock:2,run:1,floor:1,rites:{run:1,floor:1,buffs:{}}}};
}
const render=s=>{const ctx=probe();art.fields(ctx,s,500,300);return ctx.calls};
test('as silhuetas usam apenas pixels, têm movimento e preservam a face',()=>{
 const frames=new Set();
 const preview=(id,t,rank)=>{const ctx=probe();art.preview(ctx,id,0,0,t,rank);return ctx.calls};
 for(const id of art.auraIds){
   for(const rank of [1,2,3]){
     const frame=preview(id,.12,rank);
     assert(frame.length>0,id);
     assert(frame.every(([c,x,y,w,h])=>/^#[\da-f]{6}$/i.test(c)&&Math.abs(x)>=8&&Math.abs(w)<=14&&h<=2),id);
     assert.notDeepEqual(frame,preview(id,.38,rank),id);
     if(rank===3)frames.add(JSON.stringify(frame));
   }
   assert.equal(preview(id,2.51,3).length,0);
 }
 assert.equal(frames.size,art.auraIds.length);
 for(const id of G.shield)assert(art.auraIds.includes(id));
});
test('duas proteções e duas mobilidades aparecem juntas e somem no término exato',()=>{
 const s=state(),a=s.adv,buffs=a.rites.buffs;
 for(const id of ['A1','A2','C01','C11'])buffs[id]={until:3,rank:3};
 const copy=structuredClone(s),frame=render(s);
 assert.deepEqual(s,copy);
 for(const color of ['#fbc758','#21dbe9','#9cf4ff'])assert(frame.some(([c])=>c===color));
 assert(frame.some(([,x,y])=>x>150&&y>168)&&frame.some(([,x,y])=>x<150&&y>168));
 a.clock=3;assert.deepEqual(render(s),[]);
});
test('o rito do companheiro acompanha sua posição e some ao trocar de mapa ou parceiro',()=>{
 const s=state(),a=s.adv;s.village={party:['npc_pip']};
 a.rites.buffs.A2={until:3,ally:'npc_pip',rank:3};
 const old=globalThis.GrupoCampanha;
 try{
  globalThis.GrupoCampanha={members:()=>[{key:'npc_pip',x:.75,y:.6}]};
  const frame=render(s);assert(frame.some(([,x])=>x>300));assert(frame.some(([,x])=>x<200));
  a.floor=2;assert.deepEqual(render(s),[]);
  a.floor=1;s.village.party=[];assert.deepEqual(render(s),[]);
 }finally{globalThis.GrupoCampanha=old}
});
test('cargas consumidas, bônus expirados e KO não deixam resíduos',()=>{
 const s=state(),a=s.adv;
 a.rites.buffs.N5={until:5,remaining:0};assert.deepEqual(render(s),[]);
 for(const id of ['temper','holy','riposte','moonstep','rift']){
   a.rites[id]=3;assert(render(s).length);a.rites[id]=2;assert.deepEqual(render(s),[]);
 }
 a.rites.dance={steps:2,until:2.3};a.rites.blade={until:3};assert(render(s).length);
 a.dead=true;assert.deepEqual(render(s),[]);a.dead=false;
 a.clock=3;assert.deepEqual(render(s),[]);
 a.vowUntil=4;a.grimVow={id:'O24',rank:3};assert(render(s).length);
 a.clock=4;assert.deepEqual(render(s),[]);
});
test('proteção concedida pela IA acompanha doador e herói até expirar',()=>{
 const A=require('../aventura'),party=require('../grupo-campanha'),P=require('../piso-caverna');
 const setup=require('./grimorio-arena.cjs')(A,G);
 const [key,kit]=[...G.kits].find(([,k])=>k.ids.includes('A2'));
 const {s,p,e}=setup('C01',1,0,50);
 s.village.party=[key];s.village.companionXp={[key]:120000};
 e.postureStun=100;e.x=s.x+85/P.width;
 const ally=party.members(s)[0];Object.assign(ally,{arriving:false,x:s.x+60/P.width,y:s.y});
 p.allyTactics={[key]:{run:p.run,floor:p.floor,ready:0,charges:6,arrows:12,last:Object.fromEntries(kit.ids.filter(k=>k!=='A2').map(k=>[k,40]))}};
 for(let i=0;i<25&&!p.rites?.buffs?.A2;i++)A.tick(s,.1);
 assert.equal(p.rites.buffs.A2.ally,key);
 const ctx=probe();art.fields(ctx,s,P.width,P.height);
 assert(ctx.calls.some(([,x])=>Math.abs(x-s.x*P.width)<25));
 assert(ctx.calls.some(([,x])=>Math.abs(x-ally.x*P.width)<25));
 p.clock=p.rites.buffs.A2.until;
 const after=probe();art.fields(after,s,P.width,P.height);assert.equal(after.calls.length,0);
});
