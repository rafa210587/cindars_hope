'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),B=require('./blocos30');
function projeto(...sistemas){
 const b=B.criar(),objetos=sistemas.map((tipo,i)=>({id:'alvo'+i,tipo:'peca'}));
 const p={blocos30:b,mapas:[{objetos}]};
 sistemas.forEach((tipo,i)=>B.sistema(b,objetos[i].id,tipo,'Festa do Vale'));
 B.validar(p);
 const s={dia:1,moedas:2,fibra:0,cristal:0,colhidos:[]};
 B.iniciar(p,s);
 function usar(numero){
   const id='!b'+numero,f=b.fluxos.find(f=>'!'+f.id===id),o=objetos.find(o=>o.id===f.objeto);
   const opcoes=[];B.opcoes(p,s,o,opcoes);
   assert.ok(opcoes.some(op=>op.id===id));
   return B.agir(p,s,o,id);
 }
 return {p,s,usar,b,objetos};
}
test('ciclo de plantio e combate em alvos independentes, vitória e repetição',()=>{
 const {p,s,usar,b,objetos}=projeto('horta','combate','meta');
 assert.match(usar(8),/Colha/);
 assert.throws(()=>B.agir(p,s,objetos[1],'!b1'));
 usar(1);usar(2);usar(4);assert.equal(s.vars.colheita,0);
 usar(3);usar(4);usar(4);assert.equal(s.vars.colheita,1);
 assert.match(usar(8),/Derrote/);
 usar(5);assert.equal(s.vars.vida,7);assert.equal(s.vars.inimigo,3);
 usar(5);assert.equal(s.vars.vitorias,1);assert.equal(s.moedas,5);
 usar(5);assert.equal(s.vars.vitorias,1);
 usar(8);assert.equal(s.final,'Festa do Vale');
 assert.throws(()=>B.agir(p,s,objetos[1],'!b5'));
 const outro=projeto('horta','combate','meta');[1,2,3,4,5,5,8].forEach(outro.usar);
 assert.deepEqual(s,outro.s);assert.deepEqual(b,outro.b);
});
test('defesa, habilidade, variação por dados de poder e derrota recuperável',()=>{
 const {s,usar,b}=projeto('combate');
 usar(3);usar(1);assert.equal(s.vars.vida,10);
 s.vars.vida=1;s.vars.inimigo=6;
 usar(1);assert.equal(s.dia,2);assert.equal(s.vars.inimigo,6);
 const golpe=b.fluxos[1].nos.find(n=>n.op==='somar'&&n.variavel==='inimigo');
 golpe.valor=-3;
 usar(2);assert.equal(s.vars.energia,3);assert.equal(s.vars.inimigo,3);
 usar(2);assert.equal(s.vars.energia,1);assert.equal(s.vars.vitorias,1);
});
test('machado, sinais e rebrota da árvore ao terceiro amanhecer',()=>{
 const {p,s,usar}=projeto('lenha','horta');
 usar(2);assert.equal(s.vars.tronco,3);
 usar(1);usar(2);assert.deepEqual(s.sinais30.map(a=>a.tipo),['gesto','som']);
 usar(2);usar(2);usar(2);assert.equal(s.vars.madeira,2);
 assert.equal(B.visual(s,'alvo0'),'toco');
 usar(6);usar(6);assert.equal(s.vars.tronco,0);usar(6);
 assert.equal(B.visual(s,'alvo0'),'');assert.equal(s.vars.tronco,3);
 assert.match(B.resumo(p,s),/Madeira 2/);
});
test('produção, fabricação, venda e relacionamentos compartilham variáveis',()=>{
 const {s,usar}=projeto('minerar','craft','construir','horta','comercio','amizade','fome');
 usar(1);usar(1);usar(2);usar(3);usar(4);
 assert.equal(s.vars.pedra,0);assert.equal(s.vars.casa,1);assert.equal(s.vars.decoracao,1);assert.equal(s.moedas,1);
 usar(11);usar(11);assert.equal(s.vars.amizade,1);
 usar(5);usar(6);usar(7);usar(8);usar(9);assert.equal(s.moedas,5);
 usar(11);assert.equal(s.vars.amizade,2);
 assert.equal(s.vars.saciedade,2);
});
test('pescaria determinística e custos limitados pela energia',()=>{
 const um=projeto('pesca'),dois=projeto('pesca');
 for(let i=0;i<6;i++){um.usar(1);dois.usar(1)}
 assert.equal(um.s.vars.energia,0);assert.ok(um.s.vars.peixe>0);
 assert.deepEqual(um.s,dois.s);
});
test('fluxos inválidos, ligações circulares e dados reservados são rejeitados',()=>{
 const {p,b}=projeto('horta');
 for(const patch of [{op:'script'},{prox:'n1'},{prox:'n999'},{senao:'n1'},{variavel:'constructor'}]){
   const q=structuredClone(p);Object.assign(q.blocos30.fluxos[0].nos[0],patch);
   assert.throws(()=>B.validar(q));
 }
 const q=structuredClone(p);q.blocos30.variaveis[0].id='__proto__';assert.throws(()=>B.validar(q));
 b.fluxos[2].evento='amanhecer';assert.throws(()=>B.validar(p));
});
test('ações ativadas por móveis e alvos incorretos',()=>{
 const {p,b,s}=projeto('horta');
 b.fluxos[2].evento='cama';B.validar(p);
 B.evento(p,s,'cama','outra');assert.equal(s.dia,1);
 B.evento(p,s,'cama','alvo0');assert.equal(s.dia,2);
 b.fluxos[2].evento='fogao';B.validar(p);
 B.evento(p,s,'fogao','alvo0');assert.equal(s.dia,3);
});

test('motor em modo livre recusa ação distante e reproduz os blocos no histórico',()=>{
 const M=require('./motor'),A=require('./mapas20');
 const q=A.vazio();q.modo30='livre';
 const {b,objetos}=projeto('horta','combate','meta');
 q.blocos30=b;q.mapas[0].objetos=objetos.map((o,i)=>({...o,i:[42,57,82][i],nome:'Ponto '+i,texto:'Interagir'}));
 const s=M.iniciar(q),historico=[];
 const fazer=acao=>{M.agir(q,s,acao);historico.push(acao)};
 assert.throws(()=>fazer({tipo:'acao',id:'!b1',objeto:'alvo0'}));
 for(const n of [1,2,3,4,5,5,8]){
   const f=b.fluxos[n-1],o=q.mapas[0].objetos.find(a=>a.id===f.objeto);
   for(const i of M.caminho(q,s,o.i))fazer({tipo:'passo',i});
   fazer({tipo:'acao',id:'!'+f.id,objeto:o.id});
 }
 assert.equal(s.final,'Festa do Vale');
 assert.deepEqual(M.retomar(q,historico),s);
});
