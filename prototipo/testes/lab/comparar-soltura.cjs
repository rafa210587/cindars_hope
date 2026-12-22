'use strict';
// Lê uma pasta por variante com os cinco mundos, já conferida por consolidar.cjs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const raiz=process.argv[2];
assert.ok(raiz,'Informe a pasta das quatro consolidações.');
const variantes=['controle','soltura','soltura-preco15','soltura-recuperar'];
const mundos=[192,441,713,987,1321];
const dados=[];
for(const variante of variantes){
 const {campanhas,alertas}=JSON.parse(fs.readFileSync(path.join(raiz,variante,'relatorio.json')));
 assert.deepEqual(alertas,[]);
 assert.deepEqual(campanhas.map(c=>c.mundo),mundos);
 for(const c of campanhas){
  assert.ok(c.vitoria&&c.persistencia.andares===101&&c.classe==='arqueiro'&&c.perfil==='equilibrado');
  assert.ok(c.final==='protect'&&!c.comportamento&&!c.experimento);
  const m=c.municao,d=c.diagnostico;
  assert.equal(m.variante,variante);
  assert.equal(m.lote,variante==='soltura-preco15'?15:20);
  assert.equal(m.disparadas-m.nativas-m.recolhidas,c.flechas);
  assert.equal(m.compradas%10,0);
  assert.ok(m.ouroGasto>0&&m.ouroGasto<=m.lote*m.compradas/10);
  assert.equal(m.recolhidas>0,variante==='soltura-recuperar');
  assert.ok(d.canceladosPorDefesa>0);
  const r={mundo:c.mundo,...m,cancelados:d.canceladosPorDefesa,dia:c.dia,cultivo:c.diasCultivo,
   ciclos:c.ciclosCultivo,ouro:c.ouro,nivel:c.nivel,mortes:c.derrotas,recuos:c.recuos,
   segundos:c.segundosCombate,liquido:c.flechas};
  for(const [chave,id] of [['vsControle','controle'],['vsSoltura','soltura']]){
   if(variante===id||variante==='controle')continue;
   const base=dados.find(b=>b.mundo===r.mundo&&b.variante===id);
   r[chave]=Object.fromEntries(['dia','cultivo','ouroGasto','liquido','recuos','mortes'].map(k=>[k,r[k]-base[k]]));
  }
  dados.push(r);
 }
}
fs.writeFileSync(path.join(raiz,'comparacao.json'),JSON.stringify(dados,null,2)+'\n');
for(const v of variantes){
 const g=dados.filter(r=>r.variante===v);
 const med=f=>g.map(f).sort((a,b)=>a-b)[2];
 const delta=v==='soltura'?'vsControle':'vsSoltura';
 console.log(v,'dia, cultivo, gasto, consumo, recuos, mortes totais',
   ...['dia','cultivo','ouroGasto','liquido','recuos'].map(k=>med(r=>r[k])),g.reduce((s,r)=>s+r.mortes,0));
 if(v!=='controle')console.log(delta,...['dia','cultivo','ouroGasto','liquido','recuos'].map(k=>med(r=>r[delta][k])));
 for(const r of g)console.log(r.mundo,r.dia,r.cultivo,r.ouroGasto,r.cancelados,r.disparadas,r.recolhidas,r.recuos,r.mortes);
}
