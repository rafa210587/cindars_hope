'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compare}=require('./guardioes-tempo-r13.cjs');
const base='prototipo/evidencia/pos-correcoes',folder=path.join(base,'campanha-45-r15');
const {seeds}=JSON.parse(fs.readFileSync(path.join(folder,'espelho-arquivista-matriz.json')));
const rows=[];
for(const round of [8,9,11,12]){
  const raw=fs.readFileSync(path.join(base,'campanha-45-r'+round,'partida-final.json'),'utf8');
  for(const seed of seeds)for(const index of [2,3])for(const defend of [false,true]){
    rows.push({seed,round,defend,...compare(index,36,.5,index===2?0:2,{raw,seed,defend})});
  }
}
const range=values=>values.length?[Math.min(...values),Math.max(...values)]:[];
const summary=[];
for(const boss of [...new Set(rows.map(r=>r.id))])for(const defend of [false,true]){
  const sample=rows.filter(r=>r.id===boss&&r.defend===defend),wins=sample.filter(r=>!r.remainingBossHp);
  summary.push({boss,defend,n:sample.length,wins:wins.length,defeats:sample.filter(r=>r.playerDefeated).length,
    timeout:sample.filter(r=>r.remainingBossHp&&!r.playerDefeated).length,
    ttk:range(wins.map(r=>r.firstDamageToDeath)),signals:range(sample.map(r=>r.telegraphs.length))});
}
assert.equal(rows.length,64);
const method='Quatro sementes e quatro equipamentos reais nos dois duelos do andar 101. Aberturas da sequência real e mesma ofensiva da primeira matriz. A segunda política acrescenta bloqueio se a preparação está a até 120 ms do impacto. Limite de 60 s por duelo. Tempo simulado, fora do relógio da campanha.';
fs.writeFileSync(path.join(folder,'duelos-rebalanceados.json'),JSON.stringify({method,summary,rows},null,2));
console.table(summary);
