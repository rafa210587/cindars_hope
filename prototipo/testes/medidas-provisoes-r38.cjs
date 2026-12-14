'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r38/provisoes');
const modes=['tres-1','tres-2','tres-3','onze-1','onze-2','onze-3','tres-recarga','onze-recarga'];
const runs=modes.map(m=>JSON.parse(fs.readFileSync(path.join(root,m+'.json'))));
function control(d){
 const {log,stock,...rest}=d.cfg;
 const copy={...stock};delete copy.item_consumable_potion_hp_small;
 return {source:d.result.sourceSha,stock:copy,...rest};
}
for(const d of runs)assert.deepEqual(control(d),control(runs[0]));
const results=runs.map(d=>{
 const {result:r,decision:q,last,arrival,reentered,first}=d;
 const end=arrival||last;
 const fleeing=q?d.heals.filter(h=>h.t>q.t):[];
 const restored=reentered?reentered.floor===d.cfg.floor&&reentered.run===d.cfg.run&&arrival.goal.every(([id,hp])=>reentered.goal.find(e=>e[0]===id)?.[1]===hp):null;
 if(restored!==null)assert.ok(restored);
 if(r.mode.endsWith('recarga'))assert.ok(d.restore);
 const stock=first.stock;
 assert.equal(stock,r.mode.startsWith('tres')?3:11);
 return {id:r.mode,stock,outcome:arrival?'Superfície':last.dead?'KO':last.goal.every(g=>g[1]<=0)?'Vitória antes do limiar':'Tempo limite',
  groupPersisted:restored,reloaded:!!d.restore,initialHp:first.hp,finalHp:end.hp,stockLeft:end.stock,
  finalGroupHp:end.goal.reduce((n,e)=>n+e[1],0),exitDecisionHp:q?.hp,decisionDistance:q?.stairs,lastDistance:arrival?0:last.stairs,
  nearbyAtDecision:q?.pressure,potionsInFlight:fleeing.length,actualHealingInFlight:fleeing.reduce((n,h)=>n+h.after-h.before,0),
  dosesUsed:d.heals.length,arrows:first.arrows-end.arrows,goldInPurse:end.gold,secondsAfterDecision:q?end.t-q.t:null,wall:r.elapsed};
});
const fmt=n=>n==null?'—':Math.round(n);
const row=r=>'| '+[r.id,r.outcome,r.exitDecisionHp??'—',r.finalHp,r.dosesUsed,r.stockLeft,r.actualHealingInFlight,r.arrows,fmt(r.secondsAfterDecision),fmt(r.decisionDistance),r.nearbyAtDecision??'—',r.reloaded?'Sim':'—'].join(' | ')+' |';
const head=['| Ensaio | Resultado | PV na decisão | PV ao fim | Poções usadas | Sobraram | PV curados na rota | Flechas | Fuga (s) | Escada na decisão (px) | Hostis a 180 px | Recarga |','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|'];
const note=['# Retirada com três ou onze poções',
 'O mesmo arqueiro de nível 77 abriu seis cópias independentes do andar 85, expedição 188. Em cada tentativa havia 148/150 PV, 60 flechas, a mesma arma e cinco Abyssal Void Reavers feridos com 350 PV conjuntos. Para liberar o mesmo espaço nas mochilas cheias, o piloto descartou uma semente de trigo em todas as cópias. No estoque reduzido, dividiu a pilha de onze poções e confirmou o descarte de cinco e de três pelos comandos do inventário. A verificação comparou estoques, ficha e estado das criaturas antes de iniciar o combate.',
 'O piloto bebia ao chegar a 66% da vida, despachava a rota normal à escada depois da terceira dose e refazia a rota caso ficasse parado. Durante a fuga usou somente o mapa e o atalho de poção. Um jogador também pode tentar abrir passagem com esquiva manual. As criaturas continuaram agindo e o piloto podia derrotar o grupo antes do limiar.',
 [...head,...results.slice(0,6).map(row)].join('\n'),
 'Nas seis tentativas principais, cada estoque permitiu uma fuga e uma vitória antes da decisão. Houve também um KO por estoque. Na derrota com onze poções, as oito doses restantes recuperaram 418 PV durante a retirada. O arqueiro ainda caiu a 1.454 px da escada, após quase 23 segundos. Na derrota com três, a bolsa já estava vazia e o arqueiro caiu 10 segundos depois, a 1.358 px da escada. Em ambas as derrotas, as 223.964 moedas deixaram a carteira. O jogo mantém o ouro no corpo para recuperação.',
 '## Verificação suplementar de gravação e recarga',
 'Mais duas tentativas repetiram o protocolo com gravação pelo menu e recarga completa no Chromium. O teste conferiu andar, expedição, estado de derrota, poções na mochila e vida individual das cinco criaturas.',
 [...head,...results.slice(6).map(row)].join('\n')];
if(fs.existsSync(path.join(root,'esquiva/resultado-longe.md')))note.push('## Esquiva manual no cerco',
 'A comparação adicional repete dois bloqueios naturais a partir do instante em que a rota parou, com três tentativas por resposta em cada trecho. [Cerco a 473 px](esquiva/resultado.md) · [Cerco a 1.456 px](esquiva/resultado-longe.md)');
fs.writeFileSync(path.join(root,'resultado.md'),note.join('\n\n')+'\n');
fs.writeFileSync(path.join(root,'comparacao.json'),JSON.stringify(results,null,2));
console.log(results.map(r=>[r.id,r.outcome,r.stockLeft,r.reloaded]));
