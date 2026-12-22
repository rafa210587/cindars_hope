'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const g=require('../grimorio'),ai=require('../escolas-aliados');
const {scene,simulate}=require('./simular-aliados.cjs');

test('técnicas dos aliados, recarga após salvar, duplas anteriores e postura quebrada',()=>{
 assert.deepEqual(simulate(),{ativacoes:360,recargas:30,posturas:30});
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
