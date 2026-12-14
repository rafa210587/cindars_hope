'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r37/retirada');
const ids=['cedo-1','cedo-2','cedo-3','tarde-1','tarde-2','tarde-3'];
const runs=ids.map(id=>JSON.parse(fs.readFileSync(path.join(root,id+'.json'))));
const summarize=d=>{
 const {first,decision,arrival,last,reentered,result}=d;
 const end=arrival||last;
 assert.equal(result.sourceSha,runs[0].result.sourceSha);
 assert.deepEqual(d.cfg,runs[0].cfg);
 const path=d.samples.filter(p=>decision&&p.scene==='cave'&&p.t>=decision.t);
 const walked=path.slice(1).reduce((sum,p,i)=>sum+Math.hypot((p.x-path[i].x)*3072,(p.y-path[i].y)*2048),0);
 const state=reentered?reentered.run===d.cfg.run&&reentered.floor===d.cfg.floor&&arrival.goal.every(([id,hp])=>reentered.goal.find(e=>e[0]===id)?.[1]===hp):null;
 return {id:result.mode,outcome:arrival?'Superfície':last.dead?'KO':last.goal.every(e=>e[1]<=0)?'Vitória antes do limiar':'Tempo limite',groupRestored:state,time:result.elapsed,
  distance:decision?.stairs??null,walked:decision?walked:null,remainingDistance:decision?(arrival?0:end.stairs):null,hpDecision:decision?.hp,hpFinal:end.hp,
  alerted:decision?.pressure??null,potionsUsed:first.stock-end.stock,potionsWhileLeaving:decision?decision.stock-end.stock:null,
  arrowsUsed:first.arrows-end.arrows,gold:end.gold-first.gold,secondsAfterDecision:decision?end.t-decision.t:null,
  groupHpAtDecision:decision?.goal.reduce((a,g)=>a+g[1],0),groupHpAtEnd:end.goal.reduce((a,g)=>a+g[1],0)};
};
const results=runs.map(summarize);
fs.writeFileSync(path.join(root,'comparacao.json'),JSON.stringify(results,null,2));
const format=n=>n==null?'—':n.toFixed(0);
const rows=results.map(r=>'| '+[r.id,r.outcome,format(r.distance),format(r.walked),format(r.remainingDistance),format(r.secondsAfterDecision),(r.hpDecision??'—')+' → '+r.hpFinal,
  r.potionsUsed+' ('+(r.potionsWhileLeaving??'—')+')',r.arrowsUsed,r.groupRestored===null?'—':r.groupRestored?'Sim':'Mudou'].join(' | ')+' |');
const report=['# Quando abandonar o combate no andar 85',
 'Seis cópias independentes do mesmo arqueiro de nível 77, com 148/150 PV, 11 poções e 60 flechas. Cinco Abyssal Void Reavers tinham em conjunto 350 PV. Outros hostis podiam entrar em combate. O piloto usou o arco meteórico, Flecha Sangrante, Linha Perfurante e esquiva. Bebeu poções a 66% da vida. O grupo permaneceu ativo durante toda a travessia.',
 'Na retirada antecipada, o piloto marcou a escada logo após consumir a primeira poção. Na tardia, após a nona. Usou o mapa para caminhar até a escada e continuou bebendo poções no percurso. A distância à escada é em linha reta e o percurso é a soma dos deslocamentos amostrados. O relógio começa na abertura e a coluna de tempo abaixo começa na decisão. Reentrada significa retornar pela entrada da caverna e conferir os PV individuais dos cinco integrantes.',
 ['| Ensaio | Resultado | Distância na decisão (px) | Percorrido após decidir (px) | Faltou (px) | Tempo de fuga (s) | PV decisão → fim | Poções totais (na fuga) | Flechas | Mesmo grupo e PV na volta |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|---|',...rows].join('\n'),
 'Sair após a primeira poção preservou de oito a nove frascos nas três tentativas. Esperar até a nona permitiu derrotar o grupo uma vez antes de fugir. As outras duas tentativas tardias chegaram à superfície consumindo a última poção disponível. Nenhuma das seis terminou em KO. O ouro líquido ficou inalterado em todas. O tempo real destes ensaios paralelos fica fora da duração da campanha.'];
fs.writeFileSync(path.join(root,'resultado.md'),report.join('\n\n')+'\n');
console.table(results.map(({id,outcome,hpFinal,potionsUsed,secondsAfterDecision,remainingDistance,groupRestored})=>({id,outcome,hpFinal,potionsUsed,secondsAfterDecision,remainingDistance,groupRestored})));
