'use strict';
const assert=require('node:assert/strict');
const E=require('../estado'), A=require('../aventura'), V=require('../aldeia');
const booth=require('../barraca-festival').spot;
function duel(stage,mode,spawn=false){
  const s=E.novo();A.init(s);V.init(s);
  Object.assign(s,{day:56,hour:10,scene:'town',x:booth.x,y:booth.y});
  V.act(s,'v:festival:enroll');
  const record=s.village.events.fq_torneio_y1;
  record.wins=stage;
  const gate=V.festivalCheckpoint(s);Object.assign(s,{x:gate.x,y:gate.y});
  V.act(s,'v:festival:bout');
  const e=s.adv.festivalMatch.arena.enemies[0];
  if(!spawn)Object.assign(s,{x:e.x-.007,y:e.y});
  const initialRange=Math.round(Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)*10)/10;
  const seen=new Set(),hits=[],telegraphs=[],releases=[];
  let elapsed=0,ttk=null;
  for(let i=0;i<320&&s.adv.festivalMatch;i++){
    if(mode.includes('espada')&&i%3===0)A.act(s,'av:light');
    if(mode.includes('magia')&&i%12===0)A.act(s,'av:magic');
    if(e.hp<=0&&ttk===null)ttk=elapsed;
    if(mode.includes('guarda')&&e.pending&&s.adv.guard<=s.adv.clock)A.act(s,'av:block');
    if(mode.includes('esquiva')&&e.pending&&e.pending.at-s.adv.clock<=.25)A.act(s,'av:dodge');
    A.tick(s,.125);elapsed+=.125;
    if(e.hp<=0&&ttk===null)ttk=elapsed;
    for(const entry of A.effects(s)){
      if(seen.has(entry))continue;seen.add(entry);
      const range=Math.round(Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)*10)/10;
      if(entry.kind==='impact'&&entry.target==='player')hits.push({elapsed,range,damage:entry.amount});
      if(entry.kind==='windup'&&entry.actor===e.id)telegraphs.push({elapsed,range,art:entry.art});
      if(entry.kind==='release'&&entry.actor===e.id)releases.push({elapsed,range,art:entry.art});
    }
  }
  return {stage:stage+1,type:e.type,mode,initialRange,spawn,ttk,elapsed,hp:s.hp,enemyHp:e.hp,won:record.wins===stage+1,hits,telegraphs,releases};
}
const results=[false,true].flatMap(spawn=>[0,1,2].flatMap(stage=>['parado','espada','magia','espada+magia','espada+magia+guarda','espada+magia+esquiva'].map(mode=>duel(stage,mode,spawn))));
for(const row of results.filter(r=>r.mode==='parado'&&!r.spawn))assert.ok(row.hits.some(h=>h.damage>0),row.type);
const openers=results.filter(r=>r.spawn&&r.mode==='espada+magia');
assert.ok(openers.every(r=>r.won&&r.telegraphs.length));
const champion=openers[2];
assert.ok(champion.releases.some(a=>a.art==='arenaLunge')&&champion.hp<100);
for(const defender of results.filter(r=>r.spawn&&r.stage===3&&/guarda|esquiva/.test(r.mode))){
  assert.ok(defender.won&&defender.hp>champion.hp);
}
console.log(JSON.stringify(results,null,2));

