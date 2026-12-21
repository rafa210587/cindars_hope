'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {validar}=require('./experimento.cjs');
const {classes,personalidades}=require('./classes.cjs');
const [config,saida,modo]=process.argv.slice(2);
const ler=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const plano=ler(config),{classe,perfil,mundos,eixos,metrica,alvo}=plano;
assert.ok(Object.hasOwn(classes,classe)&&Object.hasOwn(personalidades,perfil));
assert.ok(!modo||modo==='--analisar');
assert.ok(Array.isArray(mundos)&&mundos.length&&mundos.every(n=>Number.isInteger(n)&&n>0&&n<=2147483647)&&new Set(mundos).size===mundos.length);
assert.ok(['dia','segundosCombate','recuos','ouro','diasCultivo'].includes(metrica)&&Number.isFinite(alvo)&&alvo>=0);
assert.ok(Object.keys(eixos).length);
let grade=[{}];
for(const [k,opcoes] of Object.entries(eixos)){
  assert.ok(Array.isArray(opcoes)&&opcoes.includes(100)&&new Set(opcoes).size===opcoes.length,'Cada eixo deve incluir 100 sem repetições');
  assert.ok(grade.length*opcoes.length*mundos.length<=64,'Limite de 64 campanhas por plano');
  for(const v of opcoes)validar({[k]:v});
  grade=grade.flatMap(c=>opcoes.map(v=>({...c,[k]:v})));
}
if(!modo)fs.mkdirSync(saida);
const resultados=[];
for(const ajustes of grade){
  const pasta=path.join(saida,Object.values(ajustes).join('-'));
  const linha={ajustes,amostras:[]};
  resultados.push(linha);
  try{
    if(!modo){
      const r=spawnSync(process.execPath,[path.join(__dirname,'index.cjs'),'--classes',classe,
        '--personalidades',perfil,'--sementes',mundos.join(','),'--ajustes',JSON.stringify(ajustes),'--saida',pasta],{stdio:'inherit'});
      if(r.error)throw r.error;
      assert.equal(r.status,0,'Falha na execução de '+pasta);
    }
    const rel=ler(path.join(pasta,'relatorio.json'));
    assert.deepEqual(rel.alertas,[]);
    assert.deepEqual(rel.campanhas.map(c=>c.mundo),mundos);
    for(const c of rel.campanhas){
      assert.deepEqual(c.experimento.parametros,validar(ajustes));
      assert.ok(c.classe===classe&&c.perfil===perfil&&c.final==='protect'&&!c.comportamento&&!c.municao);
      assert.ok(c.vitoria&&c.missoes===21&&c.persistencia.andares===101&&Number.isFinite(c[metrica]));
      linha.amostras.push({mundo:c.mundo,valor:c[metrica],derrotas:c.derrotas,ouro:c.ouro,segundos:c.segundosCombate});
    }
    linha.erroMedio=linha.amostras.reduce((s,a)=>s+Math.abs(a.valor-alvo),0)/mundos.length;
  }catch(e){linha.falha=e.message;process.exitCode=1;}
}
const controle=resultados.find(r=>Object.values(r.ajustes).every(n=>n===100));
const aptos=resultados.filter(r=>!r.falha&& !controle.falha&&r.amostras.every((a,i)=>a.derrotas<=controle.amostras[i].derrotas));
const desvio=r=>Object.values(r.ajustes).reduce((s,n)=>s+Math.abs(n-100),0);
aptos.sort((a,b)=>a.erroMedio-b.erroMedio||desvio(a)-desvio(b));
const estudo={plano,resultados,melhor:process.exitCode?null:aptos[0]?.ajustes};
fs.writeFileSync(path.join(saida,'busca.json'),JSON.stringify(estudo,null,2)+'\n',{flag:'wx'});
console.log('Melhor aproximação ao alvo',estudo.melhor);
