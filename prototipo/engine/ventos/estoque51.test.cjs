'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const V=require('./vida50'),R=require('./rpg50');
function exemplo(ligar=true){
 const o={id:'loja',tipo:'pessoa'},v=V.criar(),r=R.criar(),p={mapas:[{id:'vale',objetos:[o]}],vida50:v,rpg50:r};
 const s={mapa:'vale',dia:1,moedas:100};
 v.locais.push({objeto:o.id,funcao:'oficina'});
 v.itens=['Madeira','Sabre','Tônico'].map((nome,i)=>({id:'i'+i,nome,valor:5,pilha:10,energia:0,alimento:0}));
 v.lojas.push({id:'loja',npc:o.id,nome:'Loja',compra:1,venda:.5});
 v.estoque=v.itens.map(t=>({loja:'loja',item:t.id,quantidade:20}));
 v.receitas.push({id:'tonico',nome:'Tônico',produto:'i2',quantidade:1,custo:3,ingredientes:'i0:2,i1:1'});
 r.postos.push({objeto:o.id,servico:'tudo',inimigo:1});
 if(ligar)R.vincularNomes(p);
 V.validar(p,true);R.validar(p);R.iniciar(p,s);V.iniciar(p,s);
 const vida=prefixo=>V.agir(p,s,{tipo:'vida50',objeto:o.id,indice:V.opcoesVida(p,s,o).l.findIndex(a=>a.rotulo.startsWith(prefixo))});
 const rpg=(acao,id)=>R.agir(p,s,{tipo:'rpg50',objeto:o.id,acao,id});
 return {s,p,r,v,vida,rpg,ler:()=>R.consultar(r,s).itens};
}
test('51 · saldo único em compra, receita nas duas oficinas, venda e equipamento',()=>{
 const {s,rpg,vida,ler}=exemplo();
 const b=s.vida50.bolsa;
 assert.deepEqual(b,{i0:5,i1:1,i2:2});
 assert.equal(s.rpg50.itens[1],0);
 vida('Comprar Madeira');assert.equal(ler()[1],6);
 rpg('fabricar',1);assert.equal(b.i0,3);assert.equal(b.i1,2);
 rpg('equipar',2);vida('Fabricar Tônico');assert.equal(b.i0,1);assert.equal(b.i1,1);assert.equal(ler()[4],3);
 vida('Vender Sabre');assert.equal(s.rpg50.arma,0);
 rpg('vender',1);assert.equal(b.i0,0);assert.equal(ler()[1],0);
 rpg('comprar',1);assert.equal(b.i0,1);
});
test('51 · falhar no segundo ingrediente ou na compra conserva todo o estado',()=>{
 const {s,rpg,vida}=exemplo();
 vida('Vender Sabre');const antes=structuredClone(s);
 assert.throws(()=>vida('Fabricar Tônico'),/Falta Sabre/);assert.deepEqual(s,antes);
 s.moedas=0;const vazio=structuredClone(s);
 assert.throws(()=>rpg('comprar',1),/Moedas/);assert.deepEqual(s,vazio);
});
test('51 · vínculo por código sobrevive a renomear e reordenar, impede duplicatas e órfãos',()=>{
 const {r,p,v}=exemplo();
 v.itens.reverse();v.itens[2].nome='Lenha';R.validar(p);
 r.itens[1].vidaId='i0';assert.throws(()=>R.validar(p),/já está vinculado/);
 r.itens[1].vidaId='ausente';assert.throws(()=>R.validar(p),/correspondente/);
});
test('51 · projetos legados continuam separados, nomes ambíguos não vinculam',()=>{
 const {r,p,v,s,vida}=exemplo(false);
 vida('Comprar Madeira');assert.equal(s.rpg50.itens[1],5);assert.equal(s.vida50.bolsa.i0,1);
 v.itens.push({...v.itens[0],id:'outra'});R.vincularNomes(p);
 assert.equal(r.itens[0].vidaId,undefined);assert.equal(r.itens[1].vidaId,'i1');
});
test('51 · replay da campanha preserva estoque depois de duas oficinas',()=>{
 const M=require('./motor'),p=structuredClone(require('./provas30/campo.json')),{r,v}=exemplo();
 p.rpg50=r;p.vida50=v;
 r.postos[0].objeto='horta';v.locais[0].objeto='horta';v.lojas=[];v.estoque=[];v.receitas[0].custo=0;
 const s=M.iniciar(p),o=p.mapas[0].objetos.find(o=>o.id==='horta');
 const log=M.caminho(p,s,o.i).map(i=>({tipo:'passo',i}));
 log.push({tipo:'rpg50',objeto:'horta',acao:'fabricar',id:1},{tipo:'vida50',objeto:'horta',indice:0});
 for(const c of log)M.agir(p,s,c);
 assert.deepEqual(s.vida50.bolsa,{i0:0,i1:1,i2:3});
 assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify(log))),s);
});
