'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const round=Number(process.env.PROTO_CAMPANHA_RODADA||32);
assert.ok(round>=32&&round<=39);
const folder=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r'+round);
const rows=file=>fs.readFileSync(path.join(folder,file+'.jsonl'),'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const events=rows('eventos'),tx=rows('transacoes');
assert.ok(!tx.some(e=>e.kind==='rollback'));
const label=e=>Math.min(2,Math.floor(e.activeMs/900000));
const purchases=tx.filter(e=>e.delta<0&&/Comprar · /.test(e.action));
const escapes=events.filter(e=>e.action==='Retirada antecipada R29');
const ends=events.filter(e=>e.action==='Desfecho da retirada R29');
const actors=['espada','arco','magia'];
const episodes=[];
const scans=[...events.filter(e=>e.scene),...purchases.map(e=>({...e,scene:e.before.scene,purchase:true}))].sort((a,b)=>a.timestamp.localeCompare(b.timestamp));
let visit;
for(const e of scans){
  if(e.scene!=='town'){visit=null;continue;}
  if(!visit){visit={phase:label(e),startMs:e.activeMs,purchases:0,potions:0,cost:0};episodes.push(visit);}
  if(e.purchase){visit.purchases++;visit.cost-=e.delta;if(/Poção/i.test(e.action))visit.potions++;}
}
const phases=actors.map((build,phase)=>{
  const requests=escapes.filter(e=>e.phase===phase);
  const returns=requests.map(e=>ends.find(v=>v.start===e.start&&v.run===e.run));
  const reasons={};for(const e of requests)reasons[e.reason]=(reasons[e.reason]||0)+1;
  const sales=purchases.filter(e=>label(e)===phase);
  return {build,retreats:requests.length,arrived:returns.filter(e=>e&&!e.ko).length,KO:returns.filter(e=>e?.ko).length,
    open:returns.filter(e=>!e).length,reasons,townVisits:episodes.filter(e=>e.phase===phase).length,
    visitsWithPurchases:episodes.filter(e=>e.phase===phase&&e.purchases).length,
    potionTransactions:sales.filter(e=>/Poção/i.test(e.action)).length,buyTransactions:sales.length,totalCost:-sales.reduce((n,e)=>n+e.delta,0)};
});
const report={scope:'Visitas delimitadas por quadros de cidade, com compras conciliadas aos movimentos de ouro. Uma compra de flechas pode conter várias unidades.',phases,visitsWithPurchases:episodes.filter(e=>e.purchases)};
if(round>=33)report.movement=actors.map((build,phase)=>{
 const trials=events.filter(e=>e.phase===phase&&e.action==='Recuperação de vigor em movimento R'+round);
 return {build,steps:trials.length,gainedWithoutHPDrop:trials.filter(e=>e.energyAfter>e.energyBefore&&e.hp>=e.hpBefore).length,
   hpDropped:trials.filter(e=>e.hp<e.hpBefore).length,noGain:trials.filter(e=>e.energyAfter<=e.energyBefore).length};
});
fs.writeFileSync(path.join(folder,'abastecimento-e-retiradas.json'),JSON.stringify(report,null,2)+'\n');
console.table(phases.map(({reasons,...x})=>x));
