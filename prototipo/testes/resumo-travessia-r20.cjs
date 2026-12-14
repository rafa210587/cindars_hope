'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20');
const lines=name=>{
  const f=path.join(root,name+'.jsonl');return fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse):[];
};
const events=lines('eventos'),bosses=lines('guardioes'),pressure=lines('pressao'),fights=lines('confrontos');
const observed=events.filter(e=>e.scene&&Number.isFinite(e.gameClock)&&Number.isFinite(e.run));
const inside=e=>e&&e.scene==='cave'&&e.floor===80&&!e.dead;
const starts=observed.filter((e,i)=>inside(e)&&(!inside(observed[i-1])||observed[i-1].run!==e.run));
const round=n=>Math.round(n*100)/100;
const peaked=(arr,access)=>arr.length?Math.max(...arr.map(access)):null;
const rows=[];
for(const start of starts){
  const end=observed.find(e=>e.activeMs>start.activeMs&&(!inside(e)||e.run!==start.run));
  const data=events.filter(e=>e.run===start.run&&e.activeMs>=start.activeMs&&(!end||e.activeMs<=end.activeMs));
  const b=bosses.filter(e=>e.run===start.run&&e.floor===80&&e.activeMs>=start.activeMs&&(!end||e.activeMs<=end.activeMs));
  const win=b.find(e=>e.hp===0),firstDrop=b.find((e,i)=>i>0&&e.hp<b[i-1].hp);
  const fight=fights.find(e=>e.run===start.run&&e.floor===80&&e.boss&&e.activeMs>=start.activeMs&&(!end||e.activeMs<=end.activeMs));
  const frames=pressure.filter(e=>e.run===start.run&&e.floor===80&&win&&e.clock>=win.gameClock&&(!end||e.clock<=end.gameClock+.01));
  const pos=frames.filter(e=>e.kind==='posição'),hits=frames.filter(e=>e.kind==='impact'&&e.damage>0);
  const byEnemy={};for(const hit of hits)byEnemy[hit.creature||'sem espécie']=(byEnemy[hit.creature||'sem espécie']||0)+hit.damage;
  const first=pos[0],last=pos.at(-1),ap=data.find(e=>e.action==='Fim da aproximação antes do duelo');
  rows.push({run:start.run,entryMs:start.activeMs,weapon:start.weapon,initialPotions:start.potions,
    initialHP:start.hp,approach:ap?{distance:ap.distance,elapsed:ap.elapsed,hp:ap.hp}:null,
    guardsObserved:b.length>0,lowestBossHp:b.length?Math.min(...b.map(e=>e.hp)):null,
    bossDefeated:!!win,firstBossHp:b[0]?.hp??null,
    duelSeconds:win&&firstDrop?round(win.gameClock-firstDrop.gameClock):null,
    firstDamageToDefeatSeconds:Number.isFinite(fight?.gameMs)?round(fight.gameMs/1000):null,interruptedDuel:fight?.interrupted??null,
    bossDefeatedAt:win?.gameClock??null,hpAtWin:win?.heroHP??null,end:end?(end.dead||end.run!==start.run?'queda':end.scene==='cave'?'andar '+end.floor:'recuo'):'em curso',
    endClock:end?.gameClock??null,afterVictorySeconds:win&&end?round(end.gameClock-win.gameClock):null,
    firstDistance:first?.stairs??null,lastDistance:last?.stairs??null,minDistance:pos.length?Math.min(...pos.map(e=>e.stairs)):null,
    nearbyPeak:peaked(pos,e=>e.near),maxSimultaneousWindups:peaked(pos,e=>e.pending),
    hits:hits.length,damage:hits.reduce((n,e)=>n+e.damage,0),byEnemy,
    kills:fights.filter(e=>e.run===start.run&&e.floor===80&&!e.illusion&&e.activeMs>=start.activeMs&&(!end||e.activeMs<=end.activeMs)).length,
    consumed:data.filter(e=>e.applied&&e.action.startsWith('Uso de poção ')&&(!end||e.activeMs<=end.activeMs)).length});
}
const write=process.argv.includes('--gravar');
if(write)fs.writeFileSync(path.join(root,'travessias-medidas.json'),JSON.stringify(rows,null,2)+'\n');
console.table(rows.map(r=>({run:r.run,arma:r.weapon?.slice(7),poções:r.consumed,chefe:r.lowestBossHp,duelo:r.duelSeconds,pós:r.afterVictorySeconds,perto:r.minDistance,dano:r.damage,fim:r.end})));
