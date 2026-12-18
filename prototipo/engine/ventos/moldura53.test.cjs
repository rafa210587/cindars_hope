'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./moldura53'),passos=require('./materiais51/moldura53.json');
function exemplo(){
 const p={mapas:[{id:'farm',nome:'Fazenda de Dornécia'},{id:'town',nome:'Cidade'}],telas30:{},rpg50:{classes:[{nome:'Colono',vida:110,mana:80}]}};
 for(const [seletor,valor] of passos){
   if(seletor==='#ativar-moldura53')p.moldura53=M.padrao();
   else{assert.ok(seletor.startsWith('#m53-'));const campo=seletor.slice(5);assert.ok(Object.hasOwn(p.moldura53,campo));p.moldura53[campo]=valor}
 }
 M.validar(p);return p;
}
test('53 · relógio e fases da moldura acompanham o calendário em todos os dias do ano',()=>{
 const p=exemplo(),lua=require('../../ciclo-lunar');
 for(let dia=1;dia<=113;dia++)for(const mapa of ['farm','town'])for(const h of [8,18]){
   const v=M.leitura(p,{dia,mapa,passos50:(h-8)*12});
   assert.equal(v.lua,lua.hud({day:dia,scene:mapa,hour:h}));
   assert.equal(v.local,mapa==='farm'?'Fazenda':'Cidade');
   assert.equal(v.hora,h===8?'08h00':'18h00');
   if(dia===113)assert.equal(v.data,'Dia 1 de Semeio');
 }
});
test('53 · ficha lê o estado da classe, experiência e recursos sem alterar o jogo',()=>{
 const p=exemplo(),s={dia:1,mapa:'farm',moedas:32,rpg50:{xp:5,classe:1,nivel:3,vida:70,mana:10},vida50:{xp:10,energia:77}};
 const copia=structuredClone(s),v=M.leitura(p,s);
 assert.deepEqual(s,copia);
 assert.deepEqual(v.barras.map(b=>b.slice(2,4)),[[70,118],[10,84],[77,100],[14,14]]);
 assert.equal(v.classe,'Colono');assert.equal(v.ouro,32);assert.equal(v.nivel,3);assert.equal(v.xp,15);
});
test('53 · opções inválidas impedem a aplicação da moldura',()=>{
 for(const [k,v] of Object.entries({regiao:'<x>',cor:'red',luas:'Lua',estacoes:'1|||4',inventario:-1,vigor:0,repouso:30,meta:0})){
   const p=exemplo();p.moldura53[k]=v;assert.throws(()=>M.validar(p),/Moldura/);
 }
});
