'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r26/duelos');
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name+'.json'),'utf8'));
const before=read('antes'),after=read('depois'),rows=[];
for(const [i,base] of before.entries()){
  assert.deepEqual(base.cfg,after[i].cfg);assert.deepEqual(base.cfg.stock,before[0].cfg.stock);
  for(const [build,trial] of [['antes',base],['depois',after[i]]]){
    const {cfg,policy,steps,events}=trial,first=steps[0],last=steps.at(-1),t=x=>+(x-first.t).toFixed(3);
    const phases=steps.filter((s,index)=>!index||s.phase!==steps[index-1].phase).map(s=>({fase:s.phase,segundo:t(s.t),pv:s.foe}));
    const actions=events.filter(e=>e.actor===cfg.id&&['windup','release'].includes(e.kind)&&!['phase','status_frenzy'].includes(e.art)).map(e=>({segundo:t(e.t),momento:e.kind,acao:e.art}));
    const casts=actions.filter(x=>x.acao==='guardianBrood');
    let result='tempo';
    if(!last.foe&&!last.hp)result='duplo KO';else if(!last.foe)result='vitória';else if(!last.hp)result='derrota';
    rows.push({build,seed:cfg.world,policy,resultado:result,tempo:t(last.t),pvHeroi:last.hp,pvGuardiao:last.foe,filhotes:last.brood.length,
      chamado:casts.some(x=>x.momento==='release')?'concluído':casts.some(x=>x.momento==='windup')?'anunciado':'ausente',phases,actions});
  }
}
const spaces=read('salas-lotacao');
const geometry=[false,true].map(congested=>{
  const sets=spaces.filter(s=>s.congested===congested),counts=sets.map(s=>s.nearest);
  return {ocupacao:congested?'concentrada em bancada':'original',salas:sets.length,proximosMin:Math.min(...counts),proximosMax:Math.max(...counts),
    comDoisSemSobrepor:sets.filter(s=>s.spawned===2&&s.free&&s.called).length};
});
fs.writeFileSync(path.join(dir,'medidas.json'),JSON.stringify({rows,geometry},null,2));
console.table(rows.map(({build,seed,policy,resultado,tempo,pvHeroi,pvGuardiao,filhotes,chamado})=>({build,seed,policy,resultado,tempo,pvHeroi,pvGuardiao,filhotes,chamado})));console.table(geometry);
