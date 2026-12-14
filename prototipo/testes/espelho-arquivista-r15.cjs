'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{compare}=require('./guardioes-tempo-r13.cjs');
const seeds=[1492271417,1377371928,1933287346,900624490];
const trials=[];
for(const round of [8,9,11,12]){
 const raw=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r'+round+'/partida-final.json','utf8');
 for(const seed of seeds)for(const boss of [2,3])for(const delay of [0,.5,1,2]){
   const result=compare(boss,36,.5,delay,{raw,seed});
   trials.push({round,seed,...result});
 }
}
const summary=[];
for(const id of ['boss_cindrathel','boss_archivist_of_silence'])for(const delay of [0,.5,1,2]){
 const subset=trials.filter(t=>t.id===id&&t.recoverySeconds===delay),wins=subset.filter(t=>t.firstDamageToDeath!==null);
 const range=arr=>arr.length?[Math.min(...arr),Math.max(...arr)]:[];
 summary.push({id,delay,n:subset.length,wins:wins.length,withTelegraph:subset.filter(t=>t.telegraphs.length).length,playerDamaged:subset.filter(t=>t.damageTaken>0).length,damageRange:range(subset.map(t=>t.damageTaken)),winTtk:range(wins.map(t=>t.firstDamageToDeath))});
}
assert.equal(trials.length,128);assert.ok(trials.every(t=>t.startDurability>0));assert.ok(summary.every(row=>row.n===16));
console.log(JSON.stringify({method:'Quatro mundos de campanhas reais. Progressão, habilidades, equipamento, munição e durabilidade copiados de R8, R9, R11 e R12; acesso ao duelo preparado separadamente. A cada célula, recursos vitais cheios, sem barreira nem consumíveis, aproximação de 36 px com entradas a cada 0,5 s. Primeiro dano à morte somente entre vitórias. Tempo simulado em bancada, não somado à campanha.',seeds,summary,trials},null,2));
