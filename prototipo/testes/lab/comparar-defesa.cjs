'use strict';
// Compara os lotes da fase 3B. Recarrega os saves com o consolidador do Game Lab.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process'),G=require('../../grimorio');
const [raiz,saida]=process.argv.slice(2);
assert.ok(raiz&&saida,'Informe a raiz dos lotes e uma saída nova');
const ler=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const base=ler(path.join(__dirname,'../../evidencia/game-lab/fase-3/relatorio.json')).campanhas;
const mundos=[192,441,713,987,1321],linhas=[];
const lotes={controle:[],recuperar:[],outras:[]};
for(const n of mundos){
 for(const classe of n===192?['arqueiro','guerreiro','mago']:['arqueiro']){
  for(const perfil of classe==='arqueiro'?['padrao','iniciante','recuperar']:['padrao','iniciante']){
   const grupo=classe==='arqueiro'?(perfil==='recuperar'?perfil:'controle'):'outras';
   lotes[grupo].push(path.join(raiz,[classe,perfil,n].join('-')));
  }
 }
}
const soma=obj=>Object.values(obj).reduce((s,v)=>s+v,0);
fs.mkdirSync(path.dirname(saida),{recursive:true});
fs.mkdirSync(saida);
for(const [grupo,dirs] of Object.entries(lotes)){
 const pasta=path.join(saida,grupo);
 execFileSync(process.execPath,[path.join(__dirname,'consolidar.cjs'),pasta,...dirs],{stdio:'inherit'});
 const {campanhas}=ler(path.join(pasta,'relatorio.json'));
 assert.equal(campanhas.length,dirs.length);
 for(const r of campanhas){
  const {classe,mundo,diagnostico:d,municao:m}=r;
  const perfil=r.comportamento?.nome||'padrao';
  const caso=grupo==='recuperar'?grupo:perfil;
  const dir=path.join(raiz,[classe,caso,mundo].join('-'),'jornada-'+mundo+'-equilibrado-'+classe);
  assert.ok(d&&r.vitoria&&r.persistencia.andares===101&&r.perfil==='equilibrado'&&r.final==='protect'&&!r.experimento);
  assert.equal(m?.variante,grupo==='outras'?undefined:grupo);
  assert.ok(!m||m.disparadas-m.nativas-m.recolhidas===r.flechas);
  assert.equal(soma(d.motivos),r.recuos);
  const diario=fs.readFileSync(path.join(dir,'diario.txt'),'utf8');
  const retiradas=[...diario.matchAll(/^\d+ · \d+ · Recuo .* PV (\S+) vigor (\S+)/gm)];
  assert.equal(retiradas.length,r.recuos);
  assert.equal(retiradas.filter(x=>+x[1]>0&&+x[2]===0).length,soma(d.zerado));
  const a=JSON.parse(ler(path.join(dir,'final.json')).bruto).adv;
  const par=base.filter(c=>c.mundo===mundo&&c.classe===classe&&(c.comportamento?.nome||'padrao')===perfil);
  assert.equal(par.length,1);
  const [antes]=par;
  linhas.push({classe,mundo,caso,dia:r.dia,cultivo:r.diasCultivo,ouro:r.ouro,segundos:r.segundosCombate,
    mortes:r.derrotas,recuos:r.recuos,antes:grupo==='recuperar'?null:{dia:antes.dia,recuos:antes.recuos,segundos:antes.segundosCombate},
    ...d,atrasos:r.comportamento?.decisoes.defesaAtrasada||0,
    ...(m?{...m,D03:r.habilidades.D03||0,grauFinal:G.rank(a,'D03'),equipadaFinal:a.slots.includes(G.catalog.D03.action),
      requisitoD03:G.check(a,G.catalog.D03)}:{})});
 }
}
assert.equal(linhas.length,19);
assert.ok(linhas.some(r=>r.passosGuarda>r.guardas));
for(const r of linhas){
 const controle=linhas.find(c=>c.classe===r.classe&&c.mundo===r.mundo&&c.caso==='padrao');
 assert.ok(controle);
 r.deltaDias=r.dia-controle.dia;
 r.deltaCultivo=r.cultivo-controle.cultivo;
 if(r.classe==='arqueiro')r.deltaGasto=r.ouroGasto-controle.ouroGasto;
}
fs.writeFileSync(path.join(saida,'diagnostico.json'),JSON.stringify(linhas,null,2)+'\n');
console.table(linhas,['classe','mundo','caso','dia','deltaDias','deltaCultivo','deltaGasto','recuos','mortes']);
