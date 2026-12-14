'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r35/cura');
const primary=fs.readdirSync(dir).filter(n=>/^(66|76)-\d+\.json$/.test(n));
const validated=fs.readdirSync(path.join(dir,'validado')).filter(n=>/^(66|76)-\d+-pressao-validado\.json$/.test(n)).map(n=>path.join('validado',n));
const rows=[...primary,...validated].map(name=>{const {result:r,uses}=JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));assert.ok(uses.every(u=>u.before<=r.thresholdHP&&u.after<=150&&u.after-u.before===u.restored));assert.equal(uses.length,r.potions);
  const maxPerPotion=Math.round(r.thresholdHP/(r.percent/100)*.35);
  return {...r,scenario:name.includes('pressao')?'guardiao-550':'guardiao-272',wastedAtCap:r.potions*maxPerPotion-r.healing,nominalHeal:maxPerPotion};});
const summaries=[];
for(const scenario of new Set(rows.map(r=>r.scenario))){
  const all=rows.filter(r=>r.scenario===scenario);
  assert.equal(new Set(all.map(r=>r.sourceSha)).size,1);
  assert.equal(new Set(all.map(r=>JSON.stringify([r.target,r.weapon,r.gear,r.slots,r.spell,r.initialStock,r.attributes,r.savedMana,r.savedVigor]))).size,1);
  for(const percent of [66,76]){
    const runs=all.filter(r=>r.percent===percent),sum=key=>runs.reduce((n,r)=>n+r[key],0);
    assert.ok(runs.length>=2);
    summaries.push({scenario,percent,trials:runs.length,wins:runs.filter(r=>r.won).length,defeats:runs.filter(r=>r.died).length,timeouts:runs.filter(r=>!r.won&&!r.died).length,
      potions:sum('potions'),healing:sum('healing'),wastedAtCap:sum('wastedAtCap'),minObserved:Math.min(...runs.map(r=>r.minHealth)),secondsUnderQuarter:sum('secondsUnderQuarter'),
      seconds:runs.map(r=>Math.round(r.seconds*10)/10),bossEnd:runs.map(r=>r.bossLeft),hpEnd:runs.map(r=>r.healthLeft),potionsPerRun:runs.map(r=>r.potions),healingPerRun:runs.map(r=>r.healing)});
  }
}
fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify({summaries,rows},null,2));console.log(JSON.stringify(summaries,null,2));
