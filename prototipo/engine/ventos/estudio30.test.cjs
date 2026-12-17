'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const F=require('./fisica30'),B=require('./biblioteca30'),T=require('./telas30');
const {validar}=require('./rotas'),{html,estudio}=require('./publicar.cjs');
const jogo=k=>structuredClone(require('./provas30/'+k+'.json'));
test('três exportações editáveis, com histórico de controles e sem modelo inicial',()=>{
 const vazio=estudio(null);
 for(const k of ['vale','campo','cabana']){
   const p=jogo(k),{resumo,operacoes}=require('./provas30/'+k+'-autoria.json');
   assert.equal(resumo.modeloInicial,null);assert.equal(resumo.importacoes,0);
   assert.equal(operacoes.length,resumo.operacoes);
   assert.equal(operacoes[0][0],k==='vale'?'#vazio':'#livre30');
   assert.ok(!vazio.includes(p.id));assert.ok(html(p).includes(p.id));
   assert.deepEqual(validar(JSON.parse(JSON.stringify(p))),p);
 }
 assert.deepEqual(jogo('vale').mapas,require('./vale.json').mapas);
});
test('lançamento reproduzível, risco e limites da pista',()=>{
 const p=jogo('campo'),a=Object.values(p.fisica30)[0];
 const tiro=F.lancar(a,30,100);
 assert.equal(tiro.acerto,true);assert.deepEqual(F.lancar(a,30,100),tiro);
 a.elementos.unshift({tipo:'risco',x:21,y:200,w:20,h:32});
 assert.equal(F.lancar(a,30,100).acerto,false);
 assert.throws(()=>F.lancar(a,30,101));a.elementos[0].x=470;assert.throws(()=>F.validar(p));
});
test('entrada bloqueada e lote desproporcional são rejeitados',()=>{
 const p=jogo('cabana'),a=Object.values(p.fisica30)[0];
 a.piso[p.inicio.i]='agua';assert.throws(()=>validar(p));delete a.piso[p.inicio.i];
 p.casas30.cabana.profundidade=1e10;assert.throws(()=>validar(p));
});
test('interface exige destinos existentes e componentes dentro da tela',()=>{
 const p=jogo('campo'),b=p.telas30.telas[0].itens.find(i=>i.acao==='ir');
 T.validar(p);b.alvo='ausente';assert.throws(()=>T.validar(p));
 b.alvo='fera';b.x=99;assert.throws(()=>T.validar(p));
});
test('transferência de peça entre jogos remapeia sprites e atualiza somente vínculos',()=>{
 const p=jogo('cabana'),q=jogo('campo'),b=p.biblioteca30;
 const d=B.capturar(q,'peca','fera'),v=B.gravar(b,'peca','Teste',d);
 const antes=p.mapas[0].objetos.find(o=>o.id==='pier').i;
 for(const id of ['pier','banca'])B.aplicar(p,JSON.parse(JSON.stringify(v)),id);
 b.vinculos.pier=v.id;
 const variante=B.gravar(b,'peca','Outra',v.dados);
 d.peca.nome='Outra criatura';B.atualizar(p,v,d);
 const achar=id=>p.mapas[0].objetos.find(o=>o.id===id);
 assert.equal(achar('pier').i,antes);assert.equal(achar('pier').nome,d.peca.nome);
 assert.equal(achar('banca').nome,variante.dados.peca.nome);
 assert.equal(v.revisao,2);assert.equal(variante.revisao,1);validar(p);
});
test('componentes incompatíveis e destinos de tipo diferente são rejeitados',()=>{
 const p=jogo('cabana');assert.throws(()=>B.conferir({tipo:'outro'}));
 assert.throws(()=>B.aplicar(p,p.biblioteca30.modelos[0],'brumdar'));
});
