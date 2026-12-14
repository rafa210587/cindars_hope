'use strict';
const {readFileSync,writeFileSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const root=process.argv[2],json=name=>JSON.parse(readFileSync(join(root,name),'utf8'));
const manifest=existsSync(join(root,'segmentos.json'))?json('segmentos.json'):null;
const readRows=name=>existsSync(join(root,name))?readFileSync(join(root,name),'utf8').trim().split(/\r?\n/).filter(Boolean).map(x=>JSON.parse(x)):[];
const lines=name=>manifest?[...readRows(name).filter(x=>x.timestamp<=manifest.lastAcceptedTimestamp),...readRows(join(manifest.segment,name))]:readRows(name);
const observing=process.argv[3]==='--acompanhar';
const live=observing?require('./resumo-campanha.cjs').summarize(root,process.argv[4],false):null;
const report=live?.accounts||json('resumo-financeiro.json'),{start,end}=live?.progression||json('resumo-jogabilidade.json');
assert.ok(report.continuous&&report.matches);
const transactions=new Map(lines('transacoes.jsonl').filter(x=>x.after).map(x=>[x.timestamp,x]));
const events=lines('eventos.jsonl'),byTime=new Map(events.map(x=>[x.timestamp,x]));
const days=Array.from({length:end.day-start.day+1},(_,i)=>({day:start.day+i,income:0,outgo:0,transactions:0,groups:{}}));
for(const entry of report.entries){
  let day=entry.source==='comando'?transactions.get(entry.timestamp)?.after.day:byTime.get(entry.timestamp)?.day;
  let action=entry.action;
  if(action==='Aguardar 1 hora'&&entry.delta>0){
    const command=transactions.get(entry.timestamp);
    const receipt=events.find(e=>e.timestamp>=entry.timestamp&&e.day===day&&e.gold===entry.after);
    if(command&&command.before.day+1===day&&receipt?.receipt===entry.delta)action='Remessa liquidada ao amanhecer';
  }
  if(entry.source==='turno'&&entry.delta>0){
    const prior=events.findLast(e=>e.timestamp<entry.timestamp&&Number.isInteger(e.day)&&e.gold===entry.before);
    const next=events.find(e=>e.timestamp>=entry.timestamp&&Number.isInteger(e.day)&&e.gold!==undefined);
    if(next&&next.day===prior?.day+1&&next.gold===entry.after&&next.receipt===entry.delta){
      day=next.day;action='Remessa liquidada ao amanhecer';
    }
  }
  if(day===undefined&&entry.source==='turno'){
    const before=events.findLast(x=>x.day&&x.timestamp<=entry.timestamp),after=events.find(x=>x.day&&x.timestamp>=entry.timestamp);
    if(before?.day===after?.day)day=before?.day;
  }
  assert.ok(Number.isInteger(day)&&days[day-start.day],'Dia ausente na transação de '+entry.timestamp);
  const d=days[day-start.day],group=d.groups[action]||={income:0,outgo:0,transactions:0};
  const side=entry.delta<0?'outgo':'income',qty=Math.abs(entry.delta);
  for(const target of [d,group]){target[side]+=qty;target.transactions++;}
}
let balance=start.gold;
for(const d of days){d.opening=balance;balance+=d.income-d.outgo;d.closing=balance;}
assert.equal(balance,end.gold);
const totals=days.reduce((s,d)=>({income:s.income+d.income,outgo:s.outgo+d.outgo}),{income:0,outgo:0});
const daysWithActivity=days.filter(d=>d.transactions).length;
const out={firstDay:start.day,lastDay:end.day,daysObserved:days.length,daysWithActivity,
  opening:start.gold,closing:end.gold,...totals,net:totals.income-totals.outgo,
  perObservedDay:{income:totals.income/days.length,outgo:totals.outgo/days.length,net:(totals.income-totals.outgo)/days.length},days};
if(!observing){
  writeFileSync(join(root,'caixa-diario.json'),JSON.stringify(out,null,2)+'\n');
  const fmt=n=>n.toLocaleString('pt-BR'),table=['| Dia | Abertura | Entrou | Saiu | Fechamento |','| ---: | ---: | ---: | ---: | ---: |'];
  for(const d of days)table.push('| '+[d.day,d.opening,d.income,d.outgo,d.closing].map(fmt).join(' | ')+' |');
  const summary='Nos '+days.length+' dias observados, entraram '+fmt(out.income)+' e saíram '+fmt(out.outgo)+' moedas. O saldo passou de '+fmt(out.opening)+' para '+fmt(out.closing)+'. '+daysWithActivity+' dias tiveram movimentação. A tabela inclui os dias inicial e final e usa o dia em que o crédito ou débito apareceu na carteira.';
  writeFileSync(join(root,'caixa-diario.md'),'# Entradas e saídas da carteira por dia\n\n'+summary+'\n\n'+table.join('\n')+'\n\n[Valores por operação e dia](caixa-diario.json) · [Lançamentos individuais](resumo-financeiro.json)\n');
}
console.log(root,out.opening,totals,out.net,out.closing,days.length);
