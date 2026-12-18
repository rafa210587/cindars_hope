'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),group=require('../grupo-campanha'),ai=require('../escolas-aliados');
const setup=require('./grimorio-arena.cjs')(av,g);
function scene(key,id){
 const {s,p,e}=setup('C01',1,0,50);
 s.village.party=[key];s.village.companionXp={[key]:120000};
 e.postureStun=100;s.hp=id==='S18'?10:48;
 p.rites={floor:p.floor,run:p.run,buffs:{},summons:{},zones:[],echoes:{[key]:3}};
 p.allyTactics={[key]:{run:p.run,floor:p.floor,ready:0,charges:6,arrows:12,last:{}}};
 const m=group.members(s)[0];Object.assign(m,{arriving:false,x:s.x+32/3072,y:s.y});
 e.x=s.x+50/3072;
 return {s,p,m,e,r:p.allyTactics[key]};
}
test('360 ativações de campanha isoladas por recarga, sem gasto nem prática do protagonista',()=>{
 let count=0;
 for(const [key,kit] of g.kits)for(const id of kit.ids.filter(id=>g.catalog[id].fx)){
   const {s,p,m,r}=scene(key,id);
   for(const other of kit.ids)if(other!==id)r.last[other]=p.clock+40;
   const supplies=JSON.stringify(s.bag);
   for(let j=0;j<20&&!m.lastTechnique;j++)av.tick(s,.1);
   assert.equal(m.lastTechnique,id,key+' / '+id+' / '+p.allyReason);
   assert.equal(g.allyRank(s,key,id),2);
   assert.ok(av.effects(s).some(f=>f.kind==='grim'&&f.ally===key&&f.art===g.catalog[id].action));
   for(let j=0;j<18;j++)av.tick(s,.1);
   assert.equal(JSON.stringify(s.bag),supplies);
   assert.equal(g.practice(p,id),0);assert.equal(p.points,0);assert.ok(r.ready>p.clock);
   assert.equal(s.mana,100);count++;
 }
 assert.equal(count,360);
});
test('decisão depende de modo, alvo, eco, munição, arma, escudo e ferimentos',()=>{
 const key='npc_pip',{s,m,e,p,r}=scene(key),kit=g.kits.get(key);
 const api={sight:()=>true,distance:()=>34,limits:()=>({hp:100}),foes:()=>[e]};
 const select=(...ids)=>ai.choose(s,m,e,api,kit,ids,g.catalog)?.id;
 p.slots=[g.catalog.D03.action];
 assert.equal(select('D01','D06'),'D01');
 p.allyMode='attack';assert.equal(select('D01','D06'),'D06');
 p.allyMode='protect';assert.equal(select('D01','D06','M06'),'M06');
 p.barrier=40;assert.notEqual(select('M06','D06'),'M06');
 s.hp=12;assert.equal(select('M15','D01'),'M15');
 s.hp=100;assert.equal(select('M15'),undefined);
 r.arrows=0;assert.equal(select('D06'),undefined);
 r.arrows=1;m.gear.id='weapon_staff_oak';assert.equal(select('D06'),undefined);
 r.charges=0;assert.equal(select('O03'),undefined);
 p.rites.echoes[key]=0;assert.equal(select('N4'),undefined);
 api.sight=()=>false;assert.equal(select('M01'),undefined);
});
test('Gruta reserva curas e as caçadoras intercalam controle em Pressionar',()=>{
 const api={sight:()=>true,distance:()=>34,limits:()=>({hp:100}),foes:()=>[]};
 for(const key of ['npc_sylveth','npc_zrix']){
   const kit=g.kits.get(key),{s,m,e,p,r}=scene(key);
   p.allyMode='attack';p.clock=40;
   const choose=()=>ai.choose(s,m,e,api,kit,['D10',kit.start],g.catalog)?.id;
   assert.equal(choose(),kit.start);
   r.last[kit.start]=p.clock;
   p.clock+=9;
   assert.equal(choose(),'D10');
   p.clock+=13;
   assert.equal(choose(),kit.start);
 }
 const key='npc_gruta',{s,m,e,p}=scene(key);
 const heal=()=>ai.choose(s,m,e,api,g.kits.get(key),['S05'],g.catalog)?.id;
 s.hp=95;assert.equal(heal(),undefined);
 p.dot={};assert.equal(heal(),'S05');
 delete p.dot;s.hp=84;assert.equal(heal(),'S05');
});
test('a recarga global sobrevive a salvar e a nova janela também aceita a dupla anterior',()=>{
 for(const [key,kit] of g.kits){
   const {s,p,m}=scene(key);
   for(let j=0;j<20&&!m.lastTechnique;j++)av.tick(s,.1);
   assert.ok(m.lastTechnique,key);
   const copy=JSON.parse(JSON.stringify(s));av.init(copy);const after=group.members(copy)[0];
   for(let i=0;i<20;i++)av.tick(copy,.1);
   assert.equal(after.lastTechnique,undefined);
   if(kit.previous){
     assert.ok(kit.ids.includes(kit.previous.start));
     p.grimPair={key,id:kit.previous.start,until:p.clock+4,run:p.run,floor:p.floor};
     assert.equal(g.linkBonus(s,{id:kit.previous.finish}),1.35);
   }
 }
});
test('uma única resposta recebe o bônus, inclusive em vários pulsos e após recarregar',()=>{
 const key='npc_sylveth',kit=g.kits.get(key),{s,p}=scene(key);
 p.grimPair={key,id:kit.start,until:4,run:p.run,floor:p.floor};
 const cast={id:kit.finish,p:{}};
 assert.equal(g.linkBonus(s,cast),1.35);
 const [copy,resumed]=JSON.parse(JSON.stringify([s,cast]));
 assert.equal(g.linkBonus(copy,resumed),1.35);
 assert.equal(g.linkBonus(copy,{id:kit.finish,p:{}}),1);
 copy.adv.clock=4;
 assert.equal(g.linkBonus(copy,resumed),1);
});
