'use strict';
const assert=require('node:assert/strict');
const {compare}=require('./guardioes-tempo-r13.cjs');
const pairs=[];
for(let i=0;i<10;i++){
  const delays=i%2===0?[0,2]:[2,0];
  const arms=delays.map(delay=>compare(2,36,.5,delay));
  const ready=arms.find(t=>!t.recoverySeconds),recovery=arms.find(t=>t.recoverySeconds===2);
  assert.deepEqual(ready.build,recovery.build);assert.equal(ready.startDurability,recovery.startDurability);
  assert.equal(ready.maxHp,recovery.maxHp);assert.ok(arms.every(a=>a.damageObservations>0&&(a.remainingBossHp===0||a.playerDefeated||a.elapsed>=59.9)));
  pairs.push({pair:i+1,order:delays,arms});
}
const summary=[0,2].map(delay=>{
  const runs=pairs.flatMap(p=>p.arms).filter(t=>t.recoverySeconds===delay);
  const times=runs.map(t=>t.firstDamageToDeath).filter(t=>t!==null),damage=runs.map(t=>t.damageTaken);
  return {delay,runs:runs.length,wins:times.length,withTelegraph:runs.filter(t=>t.telegraphs.length).length,ttk:times.length?[Math.min(...times),Math.max(...times)]:[],damage:[Math.min(...damage),Math.max(...damage)]};
});
console.log(JSON.stringify({method:'Dez pares determinísticos. Cada luta recarrega a mesma semente, save N56, posição a 36 px, mesma build e entradas a cada 0,5 s. A única diferença dentro de cada par é o instante de liberação do primeiro ataque do chefe. Ordem AB/BA alternada.',summary,pairs},null,2));
