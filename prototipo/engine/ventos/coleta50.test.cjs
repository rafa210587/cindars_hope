'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('./coleta50'),V=require('./vida50');
const desafio=(objeto,tarefa,origem='',inicio=0,fim=24,minimo=0,maximo=0)=>({objeto,tarefa,origem,inicio,fim,minimo,maximo});
const recurso=(objeto,item)=>({objeto,item,quantidade:2,dias:2,minimo:0,maximo:0});
const tarefa=(tipo,alvo,quantidade=1)=>({tipo,id:'prova',npc:'guia',alvo,quantidade,ouro:1,xp:3,amizade:0});
function base(config){
 const a=V.criar(),s={mapa:'a',dia:1,moedas:10},objetos=['guia','bosque','praia','mina'].map(id=>({id,nome:id}));
 a.pessoas=[{npc:'guia',trabalho:'a',descanso:'b',inicio:0,fim:24,aniversario:1,romance:0}];
 a.locais=[{objeto:'guia',funcao:'diario'}];
 config(a);const p={vida50:a,mapas:[{id:'a',objetos}]};V.validar(p,true);V.iniciar(p,s);
 const indice=(objeto,t)=>V.opcoesVida(p,s,objetos.find(o=>o.id===objeto)).l.findIndex(a=>a.rotulo.startsWith(t));
 function agir(objeto,t){
   const i=indice(objeto,t);assert.notEqual(i,-1,t);return V.agir(p,s,{tipo:'vida50',objeto,indice:i});
 }
 return {a,s,v:s.vida50,indice,agir};
}
test('Coleta · pesos determinísticos, estações de 28 dias, restrição noturna e profundidade',()=>{
 const peixes=[['lago',3,0,''],['raro',1,0,''],['noite',2,1,''],['frio',4,0,'Inverno'],['gelo',1,0,'Verão']].map(([item,peso,noite,estacoes],i)=>({objeto:'praia',item,peso,noite,estacoes,minimo:i===4?10:0,maximo:i===4?12:0}));
 const {a,s,v,agir}=base(a=>a.peixes=peixes);
 const lista=()=>C.pesca(a,s,'praia').map(x=>x.item);
 assert.deepEqual(lista(),['lago','raro']);
 for(let i=0;i<1000;i++)agir('praia','Pescar');
 assert.equal(v.bolsa.lago+v.bolsa.raro,1000);assert.ok(v.bolsa.lago>680&&v.bolsa.lago<820);
 assert.equal(C.sortear(peixes,'praia',1,0),C.sortear(peixes,'praia',1,0));
 s.passos50=144;s.dia=85;assert.deepEqual(lista(),['lago','raro','noite','frio']);
 s.dia=29;s.profundezas50={visitas:{11:{}}};assert.deepEqual(lista(),['lago','raro','noite','gelo']);
});
test('Coleta · rebrota por local e transferência de itens na entrega',()=>{
 const {agir,indice,v}=base(a=>{
   a.recursos=[recurso('bosque','folha'),recurso('mina','folha')];
   a.tarefas=[tarefa('Deliver','encomenda',3)];a.desafios=[desafio('guia','prova','folha')];
 });
 agir('bosque','Extrair');assert.throws(()=>agir('guia','Deliver'),/pendente/);
 assert.equal(v.bolsa.folha,2);assert.equal(indice('bosque','Extrair'),-1);
 agir('mina','Extrair');agir('guia','Deliver');assert.equal(v.bolsa.folha,1);
 agir('guia','Descansar');assert.equal(indice('bosque','Extrair'),-1);
 agir('guia','Descansar');agir('bosque','Extrair');assert.equal(v.bolsa.folha,3);
 assert.deepEqual(v.concluidas,['prova']);assert.equal(v.xp,3);
});
test('Coleta · assinatura por pessoa e turno atravessando a meia-noite',()=>{
 const {agir,indice,s}=base(a=>{
   a.tarefas=[tarefa('Talk','assinaturas',2)];
   a.desafios=['guia','praia'].map(o=>desafio(o,'prova','pessoa',20,6));
 });
 assert.equal(indice('guia','Conversar sobre'),-1);s.passos50=144;
 agir('guia','Conversar sobre');agir('guia','Descansar');assert.equal(indice('guia','Conversar sobre'),-1);
 assert.throws(()=>agir('guia','Talk'),/pendente/);
 agir('praia','Conversar sobre');agir('guia','Talk');
});
test('Coleta · profundidade máxima não prova investigação nem abate específico',()=>{
 for(const tipo of ['Reach','Defeat']){
   const {agir,indice,s}=base(a=>{a.tarefas=[tarefa(tipo,'veio',2)];a.desafios=[desafio('mina','prova','fera',0,24,10,12)]});
   const sala={inimigos:[{tipo:'fera',hp:2},{tipo:'outra',hp:0}]};
   s.profundezas50={maximo:40,abates:80,visitas:{10:sala,9:{inimigos:[{tipo:'fera',hp:0}]}}};
   if(tipo==='Reach'){agir('mina','Investigar');assert.equal(indice('mina','Investigar'),-1)}
   assert.throws(()=>agir('guia',tipo),/pendente/);
   sala.inimigos[0].hp=0;s.profundezas50.visitas[12]=structuredClone(sala);
   if(tipo==='Reach')agir('mina','Investigar');
   agir('guia',tipo);
 }
});
test('Coleta · fabricar consome insumo por unidade, sem registro antecipado',()=>{
 const {agir,v}=base(a=>{a.tarefas=[tarefa('Craft','vela',2)];a.desafios=[desafio('guia','prova','lenha')];a.recursos=[recurso('bosque','lenha')]});
 assert.throws(()=>agir('guia','Preparar'),/Falta/);assert.deepEqual(v.feito,{});
 agir('bosque','Extrair');agir('guia','Preparar');agir('guia','Preparar');agir('guia','Craft');
 assert.equal(v.bolsa.lenha,0);
});
test('Coleta · valida pesos, locais duplicados e tarefa desconhecida',()=>{
 assert.throws(()=>base(a=>a.recursos=[recurso('mina','pedra'),recurso('mina','pedra')]),/duplicada/);
 assert.throws(()=>base(a=>a.peixes=[{objeto:'mina',item:'p',peso:0,noite:0,estacoes:'',minimo:0,maximo:0}]),/peso/);
 assert.throws(()=>base(a=>a.desafios=[desafio('guia','invalida')]),/desconhecida/);
});
