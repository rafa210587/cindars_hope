'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {summarize}=require('./resumo-campanha.cjs');
const av=require('../aventura.js');
const round=Number(process.env.PROTO_CAMPANHA_RODADA||21);
assert.ok(Number.isInteger(round)&&round>=21);
const directory=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r'+round);
const origin=path.join(directory,'../campanha-45-r'+(round-1)+'/partida-final.json');
const rows=name=>fs.readFileSync(path.join(directory,name+'.jsonl'),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const {progression,accounts}=summarize(directory,origin,false);
const rollbacks=rows('transacoes').filter(r=>r.kind==='rollback');
const events=rows('eventos').filter(r=>!rollbacks.some(b=>r.timestamp>b.sourceCheckpoint&&r.timestamp<b.timestamp));
const filename=path.join(directory,'exclusoes-de-atividade.json');
const cuts=fs.existsSync(filename)?JSON.parse(fs.readFileSync(filename,'utf8')):[];
function active(raw){
  return raw-cuts.reduce((sum,c)=>sum+Math.max(0,Math.min(raw,c.endActiveMs)-c.startActiveMs),0);
}
const phaseMs=15*60000;
const group=raw=>groups[Math.min(2,Math.floor(active(raw)/phaseMs))];
const groups=['espada','arco','magia'].map((build,index)=>({build,activeMs:Math.max(0,Math.min(phaseMs+(index===2?10000:0),progression.activeMs-index*phaseMs)),
  floors:[],combatFloors:[],weapons:[],kills:0,falls:0,fallWeapons:[],observedXpGained:0,observedXpLost:0,potionsUsed:0,purchases:0,purchaseCost:0}));
const levelXp=[0,0];
for(let level=1;level<100;level++)levelXp.push(levelXp[level]+av.nextXp(level));
const total=s=>levelXp[s.level]+s.xp;
let prior=progression.start,dead=!!JSON.parse(fs.readFileSync(origin,'utf8')).adv.dead;
for(const e of events){
  const g=group(e.activeMs);
  if(e.action.startsWith('Uso de poção ')&&e.applied)g.potionsUsed++;
  if(!Number.isFinite(e.kills)||!Number.isFinite(e.xp)||!e.scene)continue;
  if(e.scene==='cave'){
    if(!g.floors.includes(e.floor))g.floors.push(e.floor);
    if(e.weapon&&!g.weapons.includes(e.weapon))g.weapons.push(e.weapon);
  }
  if(!dead&&e.dead){g.falls++;g.fallWeapons.push({run:e.run,floor:e.floor,weapon:prior.weapon||prior.equipment?.right||null});}
  const delta=total(e)-total(prior);
  if(delta>0)g.observedXpGained+=delta;
  if(delta<0)g.observedXpLost-=delta;
  g.kills+=e.kills-prior.kills;
  g.end={level:e.level,xp:e.xp,gold:e.gold};
  dead=e.dead;prior=e;
}
for(const e of accounts.entries){
  if(e.delta>=0||!e.action.startsWith('Comprar'))continue;
  const g=group(e.activeMs);g.purchases++;g.purchaseCost-=e.delta;
}
for(const e of rows('confrontos')){
  if(e.illusion||rollbacks.some(b=>e.time>b.sourceCheckpoint&&e.time<b.timestamp))continue;
  const floors=group(e.activeMs).combatFloors;
  if(!floors.includes(e.floor))floors.push(e.floor);
}
for(const g of groups){g.floors.sort((a,b)=>a-b);g.combatFloors.sort((a,b)=>a-b);}
if(process.argv.includes('--gravar')){
  assert.ok(progression.restored);
  assert.equal(groups.reduce((s,g)=>s+g.kills,0),progression.end.kills-progression.start.kills);
  assert.equal(groups.reduce((s,g)=>s+g.falls,0),progression.defeatsCount);
  assert.equal(groups.reduce((s,g)=>s+g.observedXpGained-g.observedXpLost,0),total(progression.end)-total(progression.start));
  fs.writeFileSync(path.join(directory,'frentes.json'),JSON.stringify(groups,null,2)+'\n');
}
console.table(groups.map(g=>({frente:g.build,minutos:(g.activeMs/60000).toFixed(2),andares:g.floors.join(','),abates:g.kills,
  quedas:g.falls,XPganho:g.observedXpGained,XPperdido:g.observedXpLost,poções:g.potionsUsed,compras:g.purchaseCost})));
