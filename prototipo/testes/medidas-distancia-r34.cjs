'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r34/estrategias/longe');
const read=n=>JSON.parse(fs.readFileSync(path.join(root,n+'.json'),'utf8'));
const xy=(a,b)=>Math.hypot((a.x-b.x)*3072,(a.y-b.y)*2048);
const route=(points)=>points.slice(1).reduce((n,p,i)=>n+xy(points[i],p),0);
const decimal=v=>Math.round(v*10)/10;
const cases=['local-longe1','local-longe2','superficie-longe1','superficie-longe2'];
const out=cases.map(name=>{
  const logs=read(name),detail=read(name+'-eventos'),r=detail.result,rows=logs.rows,first=rows[0],goals=first.pack.map(([id])=>id);
  assert.equal(first.run,188);assert.equal(first.floor,75);assert.equal(first.potions,16);assert.deepEqual(first.pack.map(p=>p[1]),[99,99,99,99,99,99]);
  const flights=[];
  let start=null,escaped=null;
  for(const row of rows){
    if(row.action==='Decisão por vigor')start=row;
    if(row.action==='Superfície alcançada'){
      escaped=row;const points=[start,...detail.ticks.filter(t=>t.t>=start.t&&t.t<row.t&&t.scene==='cave')];
      flights.push({straightPx:decimal(start.stairs),walkPx:decimal(route(points)),seconds:decimal(row.wall-start.wall),hpBefore:start.hp,hpAfter:row.hp,stockBefore:start.potions,stockAfter:row.potions});
    }
    if(row.action==='Retornou ao andar'){assert.deepEqual(row.pack,escaped.pack);assert.equal(row.floor,75);const hit=detail.hits.find(h=>h.t>=row.t&&goals.includes(h.target));flights.at(-1).timeFromReentryToHit=hit?decimal(hit.t-row.t):null;}
  }
  return {...r,flights,firstObservedHP:first.hp,firstObservedDistance:decimal(first.stairs),firstCombatAfterDecision:rows.find(row=>row.action==='Retoma o combate')?.wall??null};
});
assert.ok(out.every(r=>r.hash===out[0].hash&&JSON.stringify(r.targetGroup)===JSON.stringify(out[0].targetGroup)));
const prep=read('preparo-longe').rows;
const data={walkedFromPreviousSave:decimal(route(read('travessia'))),secondsToReachFarGroup:prep.find(r=>r.action==='Grupo distante alcançado').wall,
  checkpointDistance:decimal(prep.at(-1).stairs),checkpointHP:read('comum').hp,results:out};
fs.writeFileSync(path.join(root,'comparacao.json'),JSON.stringify(data,null,2));
for(const r of out)console.log(r.mode,r.groupKills,r.allKills,r.damage,r.hp,r.potions,r.exits,r.died,decimal(r.elapsed),r.flights);
