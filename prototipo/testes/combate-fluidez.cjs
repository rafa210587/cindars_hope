'use strict';
// PROTO_FILME_SOM=combos-<rodada> e PROTO_FLUIDEZ=15,25,30,60 em navegador.cjs
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna'),G=require('../grimorio');
require('../aldeia');require('../mochila');
const {prepare}=require('./duelos-r22.cjs');
const fs=require('node:fs');
function preset(n){
 const s=E.novo(),a=s.adv;
 s.scene='cave';s.intro=-1;s.tutorial=false;s.level=Math.round(.75*n);
 a.floor=n;a.world=713;a.awarded=Math.floor(s.level/2);
 const archer=n===25||n===60,part=Math.floor((s.level-1)/3);
 a.attributes={constitution:part,breath:part,dexterity:s.level-1-2*part};
 a.right=archer?'weapon_bow_steel':'weapon_sword_steel';a.durability[a.right]=95;a.left=null;
 a.worn={armor:'item_armor_'+(n===60?'medium_steel':'medium_iron')};
 s.bag.item_ammo_arrow_wood=80;
 const skills=archer?['D05','D06','M05','S08']:['C05','C01','M05','C06'];
 a.slots=skills.map(code=>{const d=G.catalog[code];a.ranks[d.storage]=1;return d.action;});
 s.hp=A.limits(s).hp;s.energy=A.limits(s).energy;s.mana=100;
 globalThis.Mochila.sync(s,true);A.view(s);
 const f=a.visited[a.run+'-'+n],pack=n<30;
 const type=({15:'enemy_orc_grunt',25:'enemy_thorn_archer'})[n]||f.enemies.find(e=>e.boss).type;
 const q=prepare(JSON.stringify(s),n,type,0,'parado',E,A,P,archer?146:58);
 const floor=q.s.adv.visited[a.run+'-'+n];
 if(pack){
  const others=floor.enemies.filter(e=>e.pack===q.e.pack&&e!==q.e);
  for(const [i,e] of others.slice(0,3).entries()){
   const spots=[[30,-44],[36,40],[76,-6],[0,-58],[0,64],[80,42],[-32,48],[-42,-48]];
   for(const [dx,dy] of spots){
    const x=q.e.x+dx*Math.sign(q.e.x-q.s.x)/3072,y=q.e.y+dy/2048;
    if(!P.clear(x,y,floor.nodes)||!A.sight(q.s,q.s,{x,y})||floor.enemies.some(o=>!o.sealed&&Math.hypot((o.x-x)*3072,(o.y-y)*2048)<30))continue;
    Object.assign(e,{x,y,sealed:false,next:q.s.adv.clock+.6+i*.14});break;
   }
  }
 }
 const active=floor.enemies.filter(e=>!e.sealed);
 if(pack&&active.length<3)throw Error('Bando incompleto '+n+' '+active.length);
 return {s:q.s,key:q.key,enemy:type,count:active.length,skills};
}
function observe(){
 const tick=Aventura.tick,seen=new WeakSet();
 window.metrics=[];
 Aventura.tick=(s,dt)=>{
  const r=tick(s,dt),a=s.adv;
  if(s.scene!=='cave')return r;
  const actors=a.visited[a.run+'-'+a.floor].enemies.filter(e=>!e.sealed&&e.hp>0);
  const now=Date.now()-epoch;
  const events=Aventura.effects(s).filter(ev=>!seen.has(ev)).map(ev=>{
   seen.add(ev);return [ev.kind,ev.art,ev.comboStep,ev.amount,ev.finisher,ev.perfectDodge];
  });
  metrics.push([now,a.floor,+a.clock.toFixed(3),s.hp,Math.round(s.energy),actors.length,actors.reduce((sum,e)=>sum+e.hp,0),events]);
  return r;
 };
 window.readBattle=()=>{
  const a=live.adv,foes=a.visited[a.run+'-'+a.floor].enemies.filter(o=>o.hp>0&&!o.sealed);
  const dist=e=>Math.hypot((e.x-live.x)*3072,(e.y-live.y)*2048);
  const e=foes.sort((a,b)=>dist(a)-dist(b))[0];
  if(!e||a.dead)return null;
  const left=k=>(a.cooldowns[k]||0)-a.clock;
  return {dx:(e.x-live.x)*3072,dy:(e.y-live.y)*2048,d:dist(e),hp:live.hp,energy:live.energy,
   danger:Math.min(...foes.filter(o=>o.pending).map(o=>o.pending.at-a.clock),99),
   t:a.clock,weapon:left('weapon'),roll:left('dodge'),breath:left('breathe'),combo:Aventura.comboInfo(live)?.step||0,
   ready:a.slots.map((k,i)=>left(k)<=0&&!(a.grimReady>a.clock)&&
    Aventura.actions(live,'battle').some(row=>row.id==='av:slot:'+i&&!row.disabled)),hpEnemy:e.hp};
 };
}
async function run({evaluate,press,sleep,c,scene,dir}){
 const floors=process.env.PROTO_FLUIDEZ.split(',').map(Number),data=Object.fromEntries(floors.map(n=>[n,preset(n)]));
 await evaluate('window.recomendados='+JSON.stringify(data)+';('+observe.toString()+')();true');
 const key=(k,type)=>c('Input.dispatchKeyEvent',{key:k,code:'Key'+k.toUpperCase(),type});
 let held='';
 async function move(k){if(k===held)return;if(held)await key(held,'keyUp');held=k;if(k)await key(k,'keyDown');}
 const results=[];
 for(const n of floors){
  const q=data[n],archer=n===25||n===60;
  await scene(n);await sleep(370);
  let next=0,skill=0,roll=0,attacks=0;
  const cmds=[],start=Date.now(),deadline=start+(n<30?13500:n===30?36000:52000);
  while(Date.now()<deadline){
   const b=await evaluate('readBattle()');if(!b)break;
   const toward=Math.abs(b.dx)>Math.abs(b.dy)?b.dx>0?'d':'a':b.dy>0?'s':'w';
   if(b.danger>0&&b.danger<.16&&b.roll<=0&&b.energy>8&&(!archer||b.d<85||!roll||b.t>6&&roll<3)&&
      !(archer&&b.weapon>1.1&&b.d>65)){
    await move(roll++%2?(q.key==='w'?'s':'w'):q.key);
    await press(' ','Space');await move('');next=b.t+.26;cmds.push([b.t,'roll']);
   }else{
    await move(!archer&&b.d>36?toward:archer&&b.d>176?toward:'');
    if(b.t>=next){
     const order=archer?[0,2,1,3]:[0,2,3,1];
     const slot=[...order.slice(skill),...order.slice(0,skill)].find(i=>b.ready[i]);
     if(b.energy<42&&b.breath<=0){
      await press('g','KeyG');cmds.push([b.t,'G']);next=b.t+.22;
     }else if((attacks>=3||b.energy<20)&&b.ready[slot]&&b.weapon<=.18&&(archer||b.d<68||slot===2)){
      await press(String(slot+1),'Digit'+(slot+1));cmds.push([b.t,q.skills[slot]]);skill=(order.indexOf(slot)+1)%4;next=b.t+.55;attacks=0;
     }else if(b.weapon<=.085&&b.energy>=12&&b.d<=(archer?186:43)){
      const k=b.combo===2?'q':'x';await press(k,'Key'+k.toUpperCase());cmds.push([b.t,k]);attacks++;next=b.t+.17;
     }
    }
   }
   await sleep(32);
  }
  await move('');await sleep(650);
  results.push({n,type:q.enemy,count:q.count,weapon:q.s.adv.right,level:q.s.level,cmds,last:await evaluate('metrics.at(-1)')});
  console.log(JSON.stringify(results.at(-1)));
 }
 fs.writeFileSync(dir+'/fluidez.json',JSON.stringify({results,frames:await evaluate('metrics')}));
}
module.exports={run,preset};
