'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const folder=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r28');
const rows=file=>fs.readFileSync(path.join(folder,file+'.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events=rows('eventos'),pressure=rows('pressao'),tx=rows('transacoes');
assert.ok(!tx.some(v=>v.kind==='rollback'),'Rever séries após rollback');
const route=[];
for(let i=0;i<events.length;i++){
 const r=events[i];if(r.action!=='Retirada após perda de vida durante a recuperação')continue;
 const terminal=events.slice(i+1).find(e=>e.action==='Pausa solicitada'||e.action==='Retirada após perda de vida durante a recuperação'||
  e.run===r.run&&(e.dead||e.action==='Perda de XP exibida na derrota')||
  e.scene&&e.scene!=='cave'||e.action==='Checkpoint reaberto, conferência integral');
 route.push({activeMs:r.activeMs,run:r.run,floor:r.floor,hp:r.hp,potions:r.potions,
  result:!terminal?'sem desfecho':terminal.action==='Pausa solicitada'?'pausa antes da chegada':terminal.action===r.action?'decisão renovada':terminal.dead||terminal.action==='Perda de XP exibida na derrota'?'KO no caminho':terminal.scene==='cave'?'campanha encerrada no piso':'superfície',
  endMs:terminal?.activeMs,arrivalHP:terminal?.hp,arrivalScene:terminal?.scene});
}
const fallen=new Map();
for(const e of events)if(e.dead&&e.scene&&!fallen.has(e.run))fallen.set(e.run,e);
const falls=[...fallen.values()].map(e=>{
 const end=pressure.find(p=>p.run===e.run&&p.floor===e.floor&&p.dead);
 const recent=!end?[]:pressure.filter(p=>p.run===e.run&&p.floor===e.floor&&p.kind==='impact'&&p.clock>=end.clock-2&&p.clock<=end.clock+.15);
 const prior=events.findLast(v=>v.scene&&!v.dead&&v.run===e.run&&v.activeMs<e.activeMs&&Number.isFinite(v.xp));
 const receipt=events.find(v=>v.action==='Perda de XP exibida na derrota'&&v.run===e.run);
 return {run:e.run,floor:e.floor,activeMs:e.activeMs,gameClock:end?.clock,xpReceipt:receipt?.lost??null,lastObservedXpBeforeKO:prior?.xp,xpAfter:e.xp,
  lastTwoSeconds:recent.map(p=>({secondsToKO:Math.round((end.clock-p.clock)*1000)/1000,creature:p.creature,action:p.art,hp:p.hp,damage:p.damage,guarded:p.guarded}))};
});
const pauses=events.filter(e=>e.action==='Pausa solicitada'||e.action==='Início ou retomada').map(e=>({action:e.action,timestamp:e.timestamp,activeMs:e.activeMs,run:e.run,floor:e.floor,scene:e.scene}));
const potions=events.filter(e=>e.action.startsWith('Uso de poção ')&&e.applied),continuous=[],crossPause=[];
for(let i=1;i<potions.length;i++){
 const cur=potions[i],prev=potions[i-1];if(cur.run!==prev.run||cur.floor!==prev.floor)continue;
 const paused=pauses.some(e=>e.action==='Pausa solicitada'&&e.timestamp>prev.timestamp&&e.timestamp<cur.timestamp);
 (paused?crossPause:continuous).push({activeMs:cur.activeMs-prev.activeMs,wallMs:Date.parse(cur.timestamp)-Date.parse(prev.timestamp)});
}
const output={strategy:{desiredStock:8,initialStockInherited:true,potionHpFraction:.55,voluntaryPotionIntervalMs:8500,
  recoveryEvacuation:'Após a primeira recarga, sair pela escada quando PV cai abaixo de 60% durante a espera. A partida da caverna encerra essa decisão.',
  lowStockEvacuation:'Com até duas poções e PV abaixo de 80%, procurar a saída. O uso de emergência com baixa reserva requer menos de 40% de vida.'},
  route,falls,pauses,minimumContinuousPotionMs:Math.min(...continuous.map(x=>x.activeMs)),crossPause,
  farm:events.filter(e=>['Início da pesca na campanha R28','Peixe recolhido no cais R28','Peixe grelhado encomendado R28','Refeição da pesca conferida','Peixe grelhado do cais consumido','Fim da visita ao cais R28'].includes(e.action))};
fs.writeFileSync(path.join(folder,'retiradas-e-impactos.json'),JSON.stringify(output,null,2)+'\n');
console.log({retiradas:route.length,superficie:route.filter(v=>v.result==='superfície').length,quedas:falls.length,pausas:pauses.filter(e=>e.action==='Pausa solicitada').length});
