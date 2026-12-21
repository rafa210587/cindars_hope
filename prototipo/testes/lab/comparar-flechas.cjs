'use strict';
// Entrada: diretórios já validados por consolidar.cjs, um por tratamento.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [base,...pastas]=process.argv.slice(2);
assert.equal(pastas.length,4,'Informe o painel principal e quatro lotes de flechas');
const ler=p=>JSON.parse(fs.readFileSync(path.join(p,'relatorio.json'),'utf8')).campanhas;
const campanhas=ler(base),variantes=['controle','preco15','preco10','recuperar'];
const linhas=[],pares=new Map();
for(const pasta of pastas){
  for(const r of ler(pasta)){
    const m=r.municao;
    assert.ok(m&&variantes.includes(m.variante)&&r.classe==='arqueiro'&&r.perfil==='equilibrado');
    assert.ok(r.vitoria&&r.missoes===21&&r.persistencia.andares===101,'Campanha incompleta em '+pasta);
    assert.equal(m.disparadas-m.nativas-m.recolhidas,r.flechas);
    assert.ok(m.compradas>0&&m.ouroGasto>0&&m.compradas%10===0);
    if(m.variante!=='recuperar')assert.equal(m.recolhidas,0);
    else assert.ok(m.recolhidas>0&&m.recolhidas<=r.flechas);
    const chave=r.mundo+'/'+r.final;
    if(!pares.has(chave))pares.set(chave,new Map());
    const grupo=pares.get(chave);
    assert.ok(!grupo.has(m.variante),'Par repetido '+chave);
    grupo.set(m.variante,r);
  }
}
assert.ok(pares.size>0);
for(const [chave,grupo] of pares){
  assert.equal(grupo.size,4,'Par incompleto '+chave);
  const c=grupo.get('controle');
  const originais=campanhas.filter(r=>r.classe===c.classe&&r.perfil===c.perfil&&r.mundo===c.mundo&&r.final===c.final);
  assert.equal(originais.length,1);
  for(const k of ['vitoria','dia','diasCultivo','ouro','flechas','recuos','derrotas','segundosCombate','habilidades'])
    assert.deepEqual(c[k],originais[0][k],'Controle divergente em '+chave+' · '+k);
  for(const variante of variantes){
    const r=grupo.get(variante);
    linhas.push({mundo:r.mundo,final:r.final,...r.municao,D03:r.habilidades.D03||0,
      dia:r.dia,cultivo:r.diasCultivo,recuos:r.recuos,derrotas:r.derrotas,segundos:r.segundosCombate,ouroFinal:r.ouro,
      deltaDias:r.dia-c.dia,deltaCultivo:r.diasCultivo-c.diasCultivo,deltaGasto:r.municao.ouroGasto-c.municao.ouroGasto});
  }
}
function resumo(variante){
  const lote=linhas.filter(r=>r.variante===variante);
  const med=k=>{
    const v=lote.map(r=>r[k]).sort((a,b)=>a-b);
    return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;
  };
  return {variante,...Object.fromEntries(['dia','cultivo','ouroGasto','disparadas','nativas','recolhidas','compradas',
    'recuos','derrotas','segundos','deltaDias','deltaCultivo','deltaGasto'].map(k=>[k,med(k)]))};
}
const medianas=variantes.map(resumo);
fs.writeFileSync(path.join(base,'flechas.json'),JSON.stringify({medianas,linhas},null,2)+'\n',{flag:'wx'});
console.table(medianas);
