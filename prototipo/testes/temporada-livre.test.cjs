'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
for(const m of ['aldeia','mochila','aventura','marcas','estado','pastagem','fazenda-visual','arvores-rurais','terreno-livre'])require('../'+m);
const temporada=require('./temporada-fazenda.cjs'),livre=require('./temporada-livre.cjs');
function run(rota,dias=28){
  const result=livre(temporada,rota,dias);
  assert.equal(result.diario[0].abertura,100);
  assert.equal(result.ouro,100+result.totais.remessa-result.totais.custos);
  assert.equal(result.diario.length,dias);
  for(const day of result.diario)assert.ok(day.vigor>=0&&day.vigor<=100);
  return result;
}
test('plantio livre aumenta caixa e trabalho, com 18 parcelas comparáveis dentro e fora da faixa',()=>{
  const base=run('base'),intensivo=run('intensivo'),norte=run('norte'),externo=run('externo');
  assert.equal(base.ouro,1806);assert.equal(intensivo.resumo.parcelas,22);
  assert.ok(intensivo.ouro>base.ouro&&intensivo.totais.vigor>base.totais.vigor);
  assert.equal(norte.resumo.parcelas,18);assert.equal(externo.resumo.parcelas,18);
  assert.equal(norte.totais.sementes,externo.totais.sementes);
  assert.equal(norte.totais.remessa,externo.totais.remessa);
  assert.equal(externo.ouro-norte.ouro,Aldeia.blueprint.expansion.gold);
});
test('oito touceiras sustentam duas vacas sem ração extra',()=>{
  const r=run('racao'),p=run('pasto'),c=run('clareiras');
  assert.ok(Math.abs(p.obras.barn.entrega-r.obras.barn.entrega)<=1);
  assert.deepEqual(p.animais,['animal_cow','animal_cow#2']);
  assert.equal(p.resumo.madeirasCerca,15);
  // Com pasto a segunda adoção pode vir antes. Cada vaca precisa comer desde a compra.
  for(const route of [p,r,c]){
    const meals=route.diario.reduce((total,row,i)=>total+
      row.acoes.filter(id=>id==='v:animals:buy:animal_cow').length*(route.diario.length-i),0);
    assert.equal(route.resumo.capim+route.resumo.racoes,meals);
  }
  assert.ok(c.resumo.capim>0&&c.resumo.racoes>0);
  assert.equal(p.resumo.racoes,0);
  const custoOportunidade=r.totais.remessa-p.totais.remessa-(r.totais.sementes-p.totais.sementes);
  assert.ok(p.ouro>r.ouro);
  assert.equal(p.ouro-r.ouro,r.totais.racao-custoOportunidade);
});
test('mudas empatam na primeira remessa e dão lucro na segunda',()=>{
  const m=run('mudas'),n=run('madeira');
  const delta=i=>m.diario[i-1].fechamento-n.diario[i-1].fechamento;
  assert.equal(delta(1),-36);assert.equal(delta(8),0);assert.equal(delta(15),36);
  assert.equal(m.resumo.madeiraEnviada-n.resumo.madeiraEnviada,36);
  assert.equal(m.ouro-n.ouro,72);
});
