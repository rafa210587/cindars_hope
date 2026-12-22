'use strict';
// As três primeiras sementes já têm as quatro variantes medidas e validadas no Lab.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [base,novas]=process.argv.slice(2);
const ler=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const atuais=ler(path.join(base,'relatorio.json')).campanhas;
const anteriores=ler(path.join(__dirname,'../../evidencia/game-lab/cinco-mundos/flechas.json')).linhas;
const casos=anteriores.map(r=>({...r,origem:'cinco-mundos'}));
for(const variante of ['controle','preco15','preco10','recuperar']){
  const lote=ler(path.join(novas,variante,'relatorio.json'));
  assert.equal(lote.alertas.length,0);
  for(const c of lote.campanhas){
    assert.ok(c.vitoria&&c.classe==='arqueiro'&&c.perfil==='equilibrado'&&!c.comportamento&&c.final==='protect');
    const m=c.municao;
    assert.equal(m.variante,variante);
    assert.equal(m.disparadas-m.nativas-m.recolhidas,c.flechas);
    casos.push({origem:'rodada-6',mundo:c.mundo,final:c.final,...m,D03:c.habilidades.D03||0,
      dia:c.dia,cultivo:c.diasCultivo,recuos:c.recuos,derrotas:c.derrotas,segundos:c.segundosCombate,ouroFinal:c.ouro});
  }
}
assert.equal(casos.length,20);
for(const mundo of [192,441,713,987,1321]){
  const grupo=casos.filter(r=>r.mundo===mundo);
  assert.deepEqual(grupo.map(r=>r.variante).sort(),['controle','preco10','preco15','recuperar']);
  const c=grupo.find(r=>r.variante==='controle');
  const padrao=atuais.filter(r=>r.classe==='arqueiro'&&!r.comportamento&&r.mundo===mundo&&r.perfil==='equilibrado');
  assert.equal(padrao.length,1);
  const [r]=padrao;
  assert.ok(r.vitoria&&r.final===c.final);
  assert.deepEqual([c.dia,c.cultivo,c.ouroFinal,c.recuos,c.derrotas,c.segundos,c.disparadas-c.nativas,c.D03],
    [r.dia,r.diasCultivo,r.ouro,r.recuos,r.derrotas,r.segundosCombate,r.flechas,r.habilidades.D03||0],
    'Controle divergente, mundo '+mundo);
  for(const x of grupo){
    x.deltaDias=x.dia-c.dia;
    x.deltaCultivo=x.cultivo-c.cultivo;
    x.deltaGasto=x.ouroGasto-c.ouroGasto;
  }
}
fs.writeFileSync(path.join(base,'municao.json'),JSON.stringify(casos,null,2)+'\n');
for(const v of ['controle','preco15','preco10','recuperar']){
  const g=casos.filter(x=>x.variante===v);
  const med=k=>g.map(x=>x[k]).sort((a,b)=>a-b)[2];
  console.log(v,g.map(r=>r.deltaDias),med('deltaDias'),med('deltaCultivo'),med('ouroGasto'),med('deltaGasto'),
    g.reduce((a,r)=>a+r.derrotas,0));
}
