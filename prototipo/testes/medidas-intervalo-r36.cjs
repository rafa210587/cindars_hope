'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r36/intervalo');
const set=JSON.parse(fs.readFileSync(path.join(dir,'comparacao.json')));assert.equal(set.length,6);
assert.equal(new Set(set.map(r=>r.sourceSha)).size,1);
const source=JSON.parse(fs.readFileSync(path.join(dir,'../../campanha-45-r32/retirada/ponto-comum.json')));
const floor=source.adv.visited[source.adv.run+'-'+source.adv.floor],warden=floor.enemies.find(e=>e.hp>0&&e.type==='enemy_drow_shadow_warden');
assert.ok(warden&&!warden.pending&&!warden.pack&&!source.adv.conflict&&!warden.provokedUntil);
assert.ok(!floor.enemies.some(e=>e.hp>0&&e.type==='enemy_ninrorin_echo_shade'));
const rows=set.map(r=>{
  const sample=JSON.parse(fs.readFileSync(path.join(dir,r.mode+'.json')));
  const intervals=sample.uses.slice(1).map((u,i)=>u.t-sample.uses[i].t);
  const restricted=new Set(sample.blocked.map(at=>sample.uses.findLastIndex(u=>u.t<=at.t)));
  assert.ok(intervals.every(x=>x>=r.interval));
  const wardenDistance=Math.min(...sample.ticks.map(t=>Math.hypot((t[5]-warden.x)*3072,(t[6]-warden.y)*2048)));
  assert.ok(wardenDistance>384);assert.ok(!sample.hits.some(h=>h.target===warden.id||['wardenBash','wardenCleave','echoWail','echoTouch'].includes(h.art)));
  return {replica:Number(r.mode.split('-')[1]),interval:r.interval,outcome:r.won?'vitória':r.died?'derrota':'tempo esgotado',seconds:r.seconds,hp:r.healthLeft,stockLeft:sample.last.stock,potions:r.potions,healing:r.healing,
    bossDamage:r.bossDamage,bossLeft:r.bossLeft,sub2:intervals.filter(x=>x<2).length,blockedIntervals:restricted.size,blockedPolls:sample.blocked.length,minGap:r.minGap,secondsUnderQuarter:r.secondsUnderQuarter,dodges:r.dodges,wardenDistance};
});
const groups=[0,2].map(interval=>{
  const g=rows.filter(v=>v.interval===interval),sum=k=>g.reduce((n,r)=>n+r[k],0),median=k=>g.map(r=>r[k]).sort((a,b)=>a-b)[1];
  return {interval,n:g.length,wins:g.filter(r=>r.outcome==='vitória').length,deaths:g.filter(r=>r.outcome==='derrota').length,potions:sum('potions'),healing:sum('healing'),medianSurvival:median('seconds'),medianBossDamage:median('bossDamage'),blockedIntervals:sum('blockedIntervals'),blockedPolls:sum('blockedPolls'),sub2:sum('sub2')};
});
fs.writeFileSync(path.join(dir,'medidas.json'),JSON.stringify({groups,rows},null,2));console.table(groups);console.table(rows);
