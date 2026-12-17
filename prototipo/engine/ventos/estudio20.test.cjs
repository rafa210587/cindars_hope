'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const p=require('./vale.json'),M=require('./motor'),R=require('./rotas'),A=require('./mapas20');
const V=require('./voo20'),P=require('./painel20'),B=require('./regras20'),voo=require('./voo');
const {estudio,html}=require('./publicar.cjs');
test('projeto vazio sem modelo ou conteúdo de campanha, rascunho não publicável',()=>{
 const vazio=A.vazio();
 assert.doesNotMatch(estudio(null),/Pátio das Andorinhas|vale_dos_ventos|copa_correio_1/);
 M.validar(vazio,true);assert.throws(()=>html(vazio));
 assert.equal(vazio.mapas[0].objetos.length,0);
});
test('geração determinística e resize preservam coordenadas ou recusam corte',()=>{
 const forma=seed=>A.gerar(23,21,'natural',seed);
 assert.equal(forma(13),forma(13));assert.notEqual(forma(13),forma(14));
 const q=structuredClone(p),i=q.inicio.i;
 A.alterar(q,0,18,15,'manter',1);
 assert.equal(q.inicio.i%18,i%13);M.validar(q);
 assert.throws(()=>A.alterar(q,0,5,6,'manter',1));
 A.alterar(q,0,13,13,'manter',1);assert.deepEqual(q,p);
});
test('pista autoral usa duração, espelhamento, força e limite de pontuação',()=>{
 const v=V.criar();v.duracao=4;v.espelhar='sim';v.forca=2;
 v.eventos=[{tipo:'selo',t:.2,y:.5},{tipo:'rajada',t:1,y:.5}];
 V.validar({voo20:v});const s=voo.criar(p.mapas[0],v);
 for(let i=0;i<50;i++)voo.passo(s,0);
 assert.equal(s.selos,1);for(let i=0;i<4;i++)voo.passo(s,0);
 assert.ok(s.impulso>1);
 for(let i=0;i<300;i++)voo.passo(s,0);
 assert.equal(s.tick,240);
 v.eventos[0].t=12;assert.throws(()=>V.validar({voo20:v}));
});
test('validação do compositor e dos valores de câmera e estilo',()=>{
 const a=P.criar();P.validar({painel20:a});
 assert.deepEqual(P.notas('0 - 4 -7'),[0,null,4,-7]);
 for(const patch of [{ouro:'red;'},{tom:35},{ritmo:0},{melodia:'a'},{acordes:'1 2'},{projecao:0},{timbre:'x'}])
   assert.throws(()=>P.validar({painel20:{...a,...patch}}));
});
test('V11 retoma no estúdio 20 com inventário e rejeita mecânicas alteradas',async()=>{
 const q={...p,regras20:B.criar(),voo20:V.criar(),painel20:P.criar(),poses20:{},mundo20:{ambientes:{},pecas:{}}};
 const db={getItem:()=>null,setItem:()=>{}},orig=R.partida(p,db);orig.iniciar();
 const o=p.mapas[0].objetos[0];
 for(const i of M.caminho(p,orig.atual,o.i))orig.agir({tipo:'passo',i});
 orig.agir({tipo:'acao',objeto:o.id,id:'abrir'});
 const pacote=await orig.exportar(),j=R.partida(q,db);await j.importar(pacote);
 assert.equal(j.atual.mala,true);assert.deepEqual(j.atual.bolsa,{});
 q.regras20.moedas=20;await assert.rejects(R.partida(q,db).importar(pacote));
});
test('objetivo obrigatório bloqueia a saída mesmo quando o desafio ocorre no porto',()=>{
 const q=structuredClone(p),r=q.regras20=B.criar(),m=q.mapas[0],porto=m.objetos.find(o=>o.tipo==='porto');
 r.etapas.push({id:m.id,acao:'a1',moinhos:'nao',entregas:'nao',ordem:'missao'});
 r.acoes.push({id:'a1',tipo:'desafio',nome:'Senha',texto:'Aberto',objeto:porto.id,se:'',minimo:1,dar:'',quantidade:1,consumir:'',custo:1,repetir:'unica',gatilho:'interagir',codigo:'2',grupo:0});
 r.moedas=r.fibra=r.cristal=100;
 const s=M.iniciar(q);
 function usar(o,id){
   for(const i of M.caminho(q,s,o.i))M.agir(q,s,{tipo:'passo',i});
   return M.agir(q,s,{tipo:'acao',objeto:o.id,id});
 }
 usar(m.objetos[0],'abrir');assert.throws(()=>usar(porto,'construir'));
 usar(porto,'@resolver/a1/2');usar(porto,'construir');assert.equal(s.rotas.length,2);
});
