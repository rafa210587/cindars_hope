'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../evidencia/pos-correcoes');
const round=Number(process.env.PROTO_CAMPANHA_RODADA||35);
assert.ok(round>=35&&round<=39);
const folder=path.join(root,'campanha-45-r'+round);
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const start=read(path.join(root,'campanha-45-r'+(round-1),'partida-final.json'));
const end=read(path.join(folder,'partida-final.json'));
const rows=fs.readFileSync(path.join(folder,'confrontos.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const species=[...new Set([...Object.keys(start.adv.kills),...Object.keys(end.adv.kills),...rows.map(e=>e.species)])];
const counts=species.map(id=>{
 const records=rows.filter(r=>r.species===id);
 const persisted=(end.adv.kills[id]||0)-(start.adv.kills[id]||0);
 const conflicts=records.filter(e=>e.counterDeltaSinceSample!=null&&e.counterDeltaSinceSample!==e.sameSpeciesDeathsAtSample)
  .map(e=>({id:e.id,run:e.run,floor:e.floor,time:e.time,delta:e.counterDeltaSinceSample,localCount:e.sameSpeciesDeathsAtSample,feedback:e.feedback}));
 return {id,persisted,local:records.length,illusions:records.filter(e=>e.illusion).length,missingCounterProbe:records.filter(e=>e.counterDeltaSinceSample==null).length,conflicts};
}).filter(v=>v.local||v.persisted);
const local=counts.reduce((n,e)=>n+e.local,0),persisted=counts.reduce((n,e)=>n+e.persisted,0);
const summary=read(path.join(folder,'resumo-jogabilidade.json'));
assert.equal(persisted,summary.end.kills-summary.start.kills);
const output={local,persisted,distinctLocal:new Set(rows.map(e=>e.id)).size,bySpecies:counts,discrepancies:counts.filter(x=>x.local!==x.persisted)};
fs.writeFileSync(path.join(folder,'abates-por-origem.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({local,persisted,distinctLocal:output.distinctLocal,discrepancies:output.discrepancies.map(v=>[v.id,v.local,v.persisted])}));
