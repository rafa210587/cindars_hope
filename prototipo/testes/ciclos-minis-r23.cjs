'use strict';
const fs=require('node:fs'),path=require('node:path'),{make,source}=require('./minis-r23.cjs');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
function isolated(floor){
  const p=make(source,floor,'arco',E,A,P),{s,e,f}=p;
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  s.adv.grace=s.adv.clock+80;f.trap=false;delete s.adv.fonteExposure;
  return p;
}
function measure(){
  const summary={};
  for(const floor of [68,70]){
    const {s,e,f}=isolated(floor),a=s.adv,start=a.clock,seen=new WeakSet(),releases=[],heats=[];
    for(let i=0;i<1200;i++){
      A.tick(s,.05);const t=+(a.clock-start).toFixed(2);
      for(const ev of A.effects(s)){
        if(seen.has(ev))continue;seen.add(ev);
        if(ev.actor===e.id&&ev.kind==='release')releases.push({t,action:ev.art});
      }
      // A guarda também abre após uma investida evitada, sem aquecer a caldeira.
      const hot=e.overheatedUntil>a.clock;
      if(hot&&!(e.coreExposed>a.clock))throw Error('Caldeira quente sem núcleo exposto');
      if(hot!==!!heats.at(-1)?.hot)heats.push({t,hot});
    }
    summary[floor]={releases,heats,adds:f.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length};
  }
  const {s,e,f}=isolated(68);e.hp=2;const before=s.adv.kills[e.type]||0;
  A.act(s,'av:light');summary.ward={foe:e.hp,spent:e.deathWardUsed||false,kills:(s.adv.kills[e.type]||0)-before,site:e.soulVessel?.id||null};
  return summary;
}
if(require.main===module){
  const out=measure(),dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r23/duelos');
  fs.writeFileSync(path.join(dir,'ciclos-'+process.argv[2]+'.json'),JSON.stringify(out,null,2));
  console.log(JSON.stringify(out));
}
module.exports={measure,isolated};
