'use strict';
const fs=require('node:fs'),path=require('node:path');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19');
const source=fs.readFileSync(path.join(root,'preparo-36-entrada.json'),'utf8');
const rows=[];
const metric=(s,enemies)=>{
  const distances=enemies.map(e=>({distance:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),visible:A.sight(s,s,e),pack:e.pack||e.id}));
  const alert=distances.filter(e=>e.visible&&e.distance<384);
  return {nearest:Math.round(Math.min(...distances.map(e=>e.distance))),nearby:alert.length,packs:new Set(alert.map(e=>e.pack)).size};
};
for(let run=77;run<=84;run++){
  for(const approach of ['marco','escada']){
    const s=E.carregar('teste',{getItem:()=>source}),a=s.adv;
    // A bancada mantém o equipamento, mas começa cada caso em um snapshot novo e descansado.
    a.run=run;a.visited={};a.floor=79;a.conflict=null;a.dot=null;a.fonteExposure=null;a.target=null;a.guard=0;a.barrier=0;a.spellBarrier=null;
    s.hp=A.limits(s).hp;s.energy=A.limits(s).energy;s.mana=A.limits(s).mana;s.scene='cave';
    const cmd=approach==='marco'?'av:check:80':'av:down';
    const result=A.act(s,cmd);
    if(a.floor!==80)throw Error(cmd+' · '+result);
    if(a.grace<=a.clock)throw Error('Chegada sem proteção');
    const f=a.visited[run+'-80'],enemies=f.enemies.filter(e=>e.hp>0&&!e.sealed);
    const entry={...metric(s,enemies),x:s.x,y:s.y};
    const exits=metric({...s,...P.patamar('descent')},enemies);
    const start=a.clock,initialHp=s.hp;
    let firstDamage=null,firstHostileHit=null,hostileDamage=0,low=initialHp;
    const observed=new WeakSet();
    for(let i=0;i<200&&!a.dead;i++){
      A.tick(s,.05);if(firstDamage==null&&s.hp<initialHp)firstDamage=+(a.clock-start).toFixed(2);
      for(const ev of A.effects(s)){
        if(observed.has(ev)||ev.target!=='player'||ev.kind!=='impact'||!ev.creature||!(ev.amount>0))continue;
        observed.add(ev);hostileDamage+=ev.amount;
        if(firstHostileHit===null)firstHostileHit=+(a.clock-start).toFixed(2);
      }
      low=Math.min(low,s.hp);
    }
    rows.push({run,approach,entry,exit:exits,total:enemies.length,firstDamage,firstHostileHit,hostileDamage,lowestHp:low,endHp:s.hp,dead:a.dead});
  }
}
fs.mkdirSync(path.join(root,'provisoes'),{recursive:true});
fs.writeFileSync(path.join(root,'provisoes','entradas-por-semente.json'),JSON.stringify(rows,null,2));
console.table(rows.map(({run,approach,entry,exit,total,firstDamage,lowestHp})=>({run,approach,total,entryAlert:entry.nearby,entryPacks:entry.packs,exitAlert:exit.nearby,nearest:entry.nearest,firstDamage,lowestHp})));
