'use strict';
const fs=require('node:fs'),path=require('node:path');
const A=require('../aventura'),E=require('../estado'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
const output=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/elites/distribuicao.json');
const depths=[1,5,6,10,25,40,55,56,65,70,71,75,80,85,99,100,101];
const rows=depths.map(depth=>{
  let slots=0,named=0,intrinsic=0,both=0,withoutNamed=0;
  const byAffix={Frenzied:0,Armored:0,Vampiric:0,Volatile:0,Warded:0};
  for(let seed=1;seed<=24;seed++){
    const s=E.novo();s.scene='cave';Object.assign(s.adv,{world:seed,run:77,floor:depth});
    A.view(s);
    const original=s.adv.visited['77-'+depth].enemies.filter(e=>/-e\d+$/.test(e.id));
    let perMap=0;
    for(const e of original){
      slots++;
      if(D.enemies[e.type].elite)intrinsic++;
      if(e.eliteAffix){perMap++;named++;byAffix[e.eliteAffix]++;if(D.enemies[e.type].elite)both++;}
    }
    if(!perMap)withoutNamed++;
  }
  return {depth,slots,named,intrinsic,both,withoutNamed,byAffix};
});
const eligible=rows.filter(r=>r.depth>=6),slots=eligible.reduce((n,r)=>n+r.slots,0),named=eligible.reduce((n,r)=>n+r.named,0);
const out={worldSeeds:[1,24],run:77,maps:depths.length*24,eligibleSlots:slots,named,percent:named*100/slots,rows};
fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');
console.log(out.maps,slots,named,out.percent);
