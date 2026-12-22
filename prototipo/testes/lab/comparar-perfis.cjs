'use strict';
// Complementa o painel produzido por consolidar.cjs. Não executa nem altera as campanhas.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [raiz,saida]=process.argv.slice(2);
assert.ok(raiz&&saida,'Informe a pasta dos lotes e o painel consolidado.');
const {campanhas}=JSON.parse(fs.readFileSync(path.join(saida,'relatorio.json')));
const mundos=[192,441,713,987,1321], classes=Object.keys(require('./classes.cjs').classes);
const perfis=['padrao',...require('./comportamento.cjs').nomes];
const marcos=[20,50,75,95,100,101], linhas=[];
for(const perfil of perfis)for(const classe of classes)for(const mundo of mundos){
  const matches=campanhas.filter(c=>c.mundo===mundo&&c.classe===classe&&(c.comportamento?.nome||'padrao')===perfil);
  assert.equal(matches.length,1,[perfil,classe,mundo].join('/'));
  const [c]=matches;
  assert.ok(c.perfil==='equilibrado'&&c.final==='protect'&&!c.municao&&!c.experimento);
  const dir=path.join(raiz,perfil,'jornada-'+mundo+'-equilibrado-'+classe);
  const diario=fs.readFileSync(path.join(dir,'diario.txt'),'utf8');
  const cultivo=[...diario.matchAll(/Cultivo e remessas · (\d+) dias · saldo (\d+)/g)];
  const recuos=[...diario.matchAll(/^(\d+) · (\d+) · Recuo (\S+) .* PV (\S+) vigor (\S+)/gm)];
  assert.equal(c.diasCultivo,cultivo.reduce((s,m)=>s+Number(m[1]),0));
  if(c.vitoria){
    assert.equal(recuos.length,c.recuos);
    assert.equal(c.persistencia.andares,101);
    assert.ok(cultivo.length&&c.encontros>0);
  }
  const r={perfil,classe,mundo,concluiu:+c.vitoria,andar:c.andar,dia:c.dia,cultivo:c.diasCultivo,
    preparo:+cultivo[0]?.[1]||0,ciclos:c.ciclosCultivo,foraCultivo:c.dia-1-c.diasCultivo,ouro:c.ouro,
    nivel:c.nivel,encontros:c.encontros,segundos:c.segundosCombate,recuos:c.recuos,
    semVigor:recuos.filter(m=>+m[4]>0&&+m[5]===0).length,
    recuosPor100:c.encontros?100*c.recuos/c.encontros:null,mortes:c.derrotas,
    pocoes:c.pocoes,flechas:c.flechas,missoes:c.missoes};
  for(const n of marcos){
    const m=c.marcos.find(x=>x.andar===n);
    for(const k of ['dia','ouro','nivel','recuos'])r[k+n]=m?.[k]??null;
  }
  linhas.push(r);
}
assert.equal(campanhas.length,linhas.length);
const cols=Object.keys(linhas[0]);
const csv=[cols.join(';'),...linhas.map(r=>cols.map(k=>k==='recuosPor100'?r[k]?.toFixed(2).replace('.',','):r[k]).join(';'))];
fs.writeFileSync(path.join(saida,'campanhas.csv'),'\uFEFF'+csv.join('\r\n')+'\r\n');

function med(xs){
  if(!xs.length||!xs.every(Number.isFinite))return '—';
  xs.sort((a,b)=>a-b);
  return ((xs[Math.floor(xs.length/2)]+xs[Math.ceil(xs.length/2)-1])/2).toLocaleString('pt-BR',{maximumFractionDigits:1});
}
const md=['# Fase 3 · resultados por perfil e classe','',
  '[Painel de maturidade](../../MATURIDADE.md) · [Jornadas](index.html) · [Dados por campanha](campanhas.csv)','',
  'Mundos 192, 441, 713, 987 e 1321. Personalidade equilibrada e final Proteger. Medianas das campanhas concluídas. Mortes e recuos sem vigor usam contagens somadas.','',
  '| Perfil | Classe | Concluídas | Dia final | Cultivo | Fora do cultivo | Ouro final | Combate (min) | Recuos por 100 encontros | Sem vigor / recuos | Mortes |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
const row=xs=>md.push('| '+xs.join(' | ')+' |');
for(const p of perfis)for(const c of classes){
  const g=linhas.filter(r=>r.perfil===p&&r.classe===c&&r.concluiu);
  const sum=k=>g.reduce((a,r)=>a+r[k],0);
  row([p,c,g.length+'/5',...['dia','cultivo','foraCultivo','ouro'].map(k=>med(g.map(r=>r[k]))),
    med(g.map(r=>r.segundos/60)),med(g.map(r=>r.recuosPor100)),sum('semVigor')+' / '+sum('recuos'),sum('mortes')]);
}
md.push('','Cultivo soma financiamento inicial e reposições, incluindo espera pela colheita. Fora do cultivo são os dias transcorridos desde o dia 1 menos esse financiamento. O saldo final inclui o último reabastecimento. O combate mede tempo simulado. Sem vigor conta recuos com o personagem vivo e vigor zero no fim da tentativa, sem inferir a causa.','',
  '## Diferenças pareadas','',
  'Cada linha mantém o mesmo mundo e a outra dimensão fixa. As colunas são medianas independentes das diferenças entre duas vitórias. O sinal positivo indica que o primeiro grupo registrou mais. A contagem de campanhas mais longas considera os dias até o final.','',
  '| Comparação | Pares | Mais longas | Δ dias | Δ cultivo | Δ fora do cultivo | Δ ouro | Δ combate (min) | Δ recuos por 100 |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|');
function comparar(k,a,b){
  const outro=k==='classe'?'perfil':'classe';
  const pares=linhas.filter(x=>x[k]===a&&x.concluiu).map(x=>[x,linhas.find(y=>
    y[k]===b&&y[outro]===x[outro]&&y.mundo===x.mundo&&y.concluiu)]).filter(([,y])=>y);
  row([a+' − '+b,pares.length,pares.filter(([x,y])=>x.dia>y.dia).length,
    ...['dia','cultivo','foraCultivo','ouro','segundos','recuosPor100'].map(m=>med(pares.map(([x,y])=>(x[m]-y[m])/(m==='segundos'?60:1))))]);
}
for(const a of ['arqueiro','mago'])comparar('classe',a,'guerreiro');
comparar('classe','arqueiro','mago');
for(const a of perfis.slice(1))comparar('perfil',a,'padrao');
md.push('','## Primeiro registro de cada marco','',
  'Medianas por classe entre as vitórias dos cinco perfis. O agente registra os marcos após a visita à superfície, incluindo espera de história e preparo. A unidade de cada célula é dia / nível / recuos acumulados.','',
  '| Classe | '+marcos.join(' | ')+' |','|---|'+'---:|'.repeat(marcos.length));
for(const c of classes){
  const g=linhas.filter(r=>r.classe===c&&r.concluiu);
  row([c,...marcos.map(n=>['dia','nivel','recuos'].map(k=>med(g.map(r=>r[k+n]))).join(' / '))]);
}
fs.writeFileSync(path.join(saida,'MATRIZ.md'),md.join('\n')+'\n');
console.log(linhas.length,'campanhas,',linhas.filter(x=>x.concluiu).length,'conclusões.');
