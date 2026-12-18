'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const L=require('./legadovida52'),V=require('./vida50'),M=require('./motor'),p=require('./provas51/cindar50.json');
const origem=()=>structuredClone(require('./evidencia/51-partida-farm.json'));
function preparar(o){
 const d=L.extrair(p,o);assert.deepEqual(L.extrair(p,d),d);
 const s=M.iniciar(p);s.vida50.bolsa={...o.bag};L.aplicar(p,s,d);return s;
}
function usar(s,k,t){
 const m=p.mapas.find(m=>m.objetos.some(o=>o.id===k));s.mapa=m.id;
 const o=m.objetos.find(o=>o.id===k),l=V.opcoesVida(p,s,o).l,indice=l.findIndex(x=>x.rotulo.startsWith(t));
 assert.notEqual(indice,-1,t);return V.agir(p,s,{tipo:'vida50',objeto:k,indice});
}
test('52 · preservar relações, conversa, capítulos, estoque e pedidos já entregues',()=>{
 const o=origem(),v=o.village;
 v.friend.npc_brumdar=30;v.daily.talknpc_brumdar=true;v.romance.npc_sylveth={stage:2};
 v.quests.mq_act1_00.done=true;v.chainLog.sq_brumdar_1={done:true};
 const e=p.vida50.estoque[0],k=e.loja+'/'+e.item;v.stock[k]=1;
 const s=preparar(o),z=s.vida50;
 assert.equal(z.etapa,1);assert.deepEqual(z.concluidas,['sq_brumdar_1']);assert.equal(z.par,'npc_sylveth');
 assert.equal(z.estoque[k],e.quantidade-1);usar(s,'npc_brumdar','Cumprimentar');assert.equal(z.vinculo.npc_brumdar,30);
 s.dia++;usar(s,'npc_brumdar','Cumprimentar');assert.equal(z.vinculo.npc_brumdar,31);assert.deepEqual(z.estoque,{});
});
test('52 · parcelas independentes, rega, rebanho e baú após importação',()=>{
 const o=origem(),v=o.village;
 Object.assign(v.plots[1],{tilled:true,seed:'item_seed_wheat',age:1,watered:true});
 v.chest.item_animal_feed=2;v.herd['animal_cow#2']={fed:0,days:0,stock:1};
 const s=preparar(o),z=s.vida50;
 usar(s,'canteiro','Plantar Wheat Seed');usar(s,'canteiro','Regar Wheat Seed');usar(s,'carta','Baú · retirar');
 assert.equal(z.bolsa.item_animal_feed,7);usar(s,'curral','Alimentar Vaca 2');s.dia++;
 usar(s,'curral','Recolher Vaca 2');assert.equal(z.bolsa.item_animal_cow_milk,2);
 usar(s,'canteiro','Colher ');assert.equal(z.bolsa.item_crop_wheat,1);assert.equal(z.canteiros52[1].seed,null);
 usar(s,'canteiro','Regar Wheat Seed');s.dia++;usar(s,'canteiro','Colher ');assert.equal(z.bolsa.item_crop_wheat,2);
 assert.equal(v.plots[1].seed,'item_seed_wheat');
});
test('52 · registros ausentes continuam compatíveis, valores inválidos falham e códigos desconhecidos são relatados',()=>{
 assert.deepEqual(L.extrair(p,{}),{});
 const o=origem();o.village.chest.desconhecido=1;
 assert.deepEqual(preparar(o).vida50.alertas52,['chest']);
 o.village.friend.npc_corvus=-1;assert.throws(()=>L.extrair(p,o));
 delete o.village.friend.npc_corvus;o.village.plots[0].age=Infinity;assert.throws(()=>L.extrair(p,o));
});
