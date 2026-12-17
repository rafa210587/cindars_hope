'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const M=require('./motor'), R=require('./regras20'), {roteiro}=require('./motor-roteiro.cjs');
const modelo=require('./vale.json');
function projeto(){
 const p=structuredClone(modelo);
 const r=p.regras20=R.criar();
 const id=t=>p.mapas[0].objetos.find(o=>o.tipo===t).id;
 const caixa=id('correio'),banca=id('mercado');
 r.itens.push({id:'i1',icone:'●',nome:'Pérola',inicial:0,compra:2,venda:1,mercado:banca,fonte:caixa,quantidade:2});
 const acao=(id,tipo,o)=>r.acoes.push({id,tipo,nome:id,texto:'Fim de '+id,objeto:caixa,se:'',minimo:1,consumir:'',custo:1,dar:'',quantidade:1,grupo:0,repetir:'unica',codigo:'123',gatilho:'interagir',...o});
 acao('a1','missao',{nome:'Corrente',consumir:'i1',custo:2,dar:'moedas',quantidade:2});
 acao('a2','dialogo',{grupo:1,se:'a1'});
 acao('a3','dialogo',{grupo:1,se:'a1'});
 acao('a4','desafio',{se:'a2',dar:'i1'});
 acao('a5','evento',{gatilho:'abrir',dar:'fibra'});
 return {p,r,caixa,banca,id};
}
function viagem(p){
 const s=M.iniciar(p),log=[];
 function executar(c){const texto=M.agir(p,s,c);log.push(c);return texto}
 function usar(objeto,id){
   const o=p.mapas.find(m=>m.id===s.mapa).objetos.find(o=>o.id===objeto);
   for(const i of M.caminho(p,s,o.i))executar({tipo:'passo',i});
   return executar({tipo:'acao',objeto,id});
 }
 return {s,usar,log};
}
test('interações encadeadas, ramos exclusivos, quebra-cabeça e replay',()=>{
 const {p,caixa}=projeto(),{s,usar,log}=viagem(p);
 const executar=id=>usar(caixa,id);
 assert.match(executar('abrir'),/Fim de a5/);assert.equal(s.fibra,1);
 assert.throws(()=>executar('@fazer/a1'));assert.throws(()=>executar('@fazer/a2'));
 executar('@pegar/i1');assert.throws(()=>executar('@pegar/i1'));
 executar('@fazer/a1');assert.match(R.resumo(p,s),/✓ · Corrente/);
 assert.equal(s.bolsa.i1,0);assert.equal(s.moedas,4);
 executar('@fazer/a2');assert.throws(()=>executar('@fazer/a3'));
 for(const n of '13123')executar('@resolver/a4/'+n);
 assert.equal(s.bolsa.i1,1);assert.equal(s.feitas.a4,1);
 assert.deepEqual(M.retomar(p,log),s);
});
test('comércio, renovação e entrega diária',()=>{
 const {p,r,banca,caixa,id}=projeto();r.renovar=3;r.sono=2;
 const {s,usar}=viagem(p);
 usar(banca,'@comprar/i1');assert.throws(()=>usar(banca,'@comprar/i1'));
 usar(banca,'@vender/i1');assert.equal(s.moedas,1);assert.throws(()=>usar(banca,'@vender/i1'));
 usar(caixa,'@pegar/i1');usar(id('fibra'),'colher');
 usar(banca,'dormir');assert.equal(s.dia,3);assert.throws(()=>usar(id('fibra'),'colher'));
 usar(caixa,'@pegar/i1');assert.equal(s.bolsa.i1,4);
 usar(banca,'dormir');usar(id('fibra'),'colher');
});
test('final condicionado preserva saída livre e impede comandos inválidos',()=>{
 const {p,r}=projeto();
 const lista=roteiro(p,'rede');r.finais.push({id:'rede',se:'a4',minimo:1});
 const {s,usar}=viagem(p);
 const fim=lista.pop();
 for(const a of lista)usar(a.objeto,a.id);
 assert.throws(()=>usar(fim.objeto,'rede'),/Requer/);
 usar(fim.objeto,'casa');assert.ok(s.final);
 r.finais.push({id:'casa',se:'a1',minimo:1});assert.throws(()=>M.validar(p));
});
test('rejeita referência órfã, custo negativo, ciclo, sequência inválida e gatilho impossível',()=>{
 for(const mudanca of [{dar:'i9'},{custo:-1},{se:'a2'},{codigo:'234'},{gatilho:'dormir',tipo:'evento'},{tipo:'__proto__'}]){
   const {p,r}=projeto();Object.assign(r.acoes[0],mudanca);assert.throws(()=>M.validar(p));
 }
});
test('recurso autoral como moeda de outro recurso, sem ciclos de câmbio',()=>{
 const {p,r,banca}=projeto();
 r.itens[0].inicial=3;
 r.itens.push({...r.itens[0],id:'i2',nome:'Gema',moeda:'i1',inicial:0});
 const {s,usar}=viagem(p);
 usar(banca,'@comprar/i2');assert.deepEqual(s.bolsa,{i1:1,i2:1});
 usar(banca,'@vender/i2');assert.deepEqual(s.bolsa,{i1:2,i2:0});assert.equal(s.moedas,2);
 r.itens[0].moeda='i2';assert.throws(()=>M.validar(p));
});
