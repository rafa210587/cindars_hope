'use strict';
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna'),D=require('../aventura-dados'),G=require('../grimorio'),R=require('../populacao-caverna');
require('../aldeia');require('../mochila');global.QuadrosMundo??={};require('../mundo');
function start(world=713){
 const s=E.novo(),a=s.adv;
 Object.assign(s,{intro:-1,tutorial:false,scene:'cave',level:8});
 Object.assign(a,{world,run:1,floor:9,right:'weapon_sword_steel',left:null,worn:{armor:'item_armor_medium_iron'},attributes:{strength:3,constitution:2,breath:2}});
 a.durability[a.right]=100;
 a.slots=['C05','C01','M05','M10'].map(code=>{const d=G.catalog[code];a.ranks[d.storage]=1;return d.action;});
 if(process.env.PROTO_POCOES)s.bag.item_consumable_potion_hp_small=Number(process.env.PROTO_POCOES);
 s.hp=A.limits(s).hp;s.energy=A.limits(s).energy;s.mana=100;
 Mochila.sync(s,true);A.arrive(s,P.patamar('ascent'));
 return s;
}
function driver(A,P,M){
 let route=[],dest='',next=0,refresh=0,prev,last=0;
 const dist=(s,e)=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);
 return function decide(s){
  const a=s.adv,t=a.clock,f=a.visited[a.run+'-'+a.floor];
  if(!f||a.dead||s.hp<=0||a.floor>=11)return {done:true};
  const actors=f.enemies.filter(e=>!e.sealed&&e.hp>0),boss=actors.find(e=>e.boss);
  const target=boss||{...P.patamar('descent'),stair:true},key=a.floor+'-'+(boss?.id||'exit');
  const around=actors.filter(e=>dist(s,e)<165&&A.sight(s,s,e)).sort((x,y)=>dist(s,x)-dist(s,y));
  const foe=around[0],d=foe?dist(s,foe):999;
  let action='',point;
  if(!boss&&dist(s,target)<33&&s.y>=target.y-.004&&A.actions(s,'descent').some(r=>r.id==='av:down'&&!r.disabled)){
   return {x:0,y:0,action:'av:down'};
  }
  if(dest!==key||!route.length||t>refresh){
   route=M.path({nodes:f.nodes},s,target);dest=key;refresh=t+3;
  }
  while(route.length&&dist(s,route[0])<10)route.shift();
  point=route[0]||target;
  if(d<=45||foe===boss&&foe&&d<110)point=foe;
  const dx=(point.x-s.x)*3072,dy=(point.y-s.y)*2048,len=Math.hypot(dx,dy)||1;
  let x=dx/len,y=dy/len;
  const potion='item_consumable_potion_hp_small';
  if(t>=next&&s.hp<=.6*A.limits(s).hp&&s.bag[potion]&&!Mochila.useInfo(s,potion).blocked){
   next=t+.45;return {x,y,action:'pack:food:'+potion};
  }
  if(t>=next&&foe){
   const slots=A.actions(s,'battle'),ready=k=>slots.some(r=>r.id==='av:'+k&&!r.disabled);
   const danger=around.find(e=>e.pending&&e.pending.at-t<.17&&e.pending.at>t&&dist(e,s)<85);
   if(danger&&s.energy>28&&ready('dodge')&&d<50){
    action='dodge';x=-dy/len;y=dx/len;
   }else if(d<64&&ready('slot:0'))action='slot:0';
   else if(d<140&&s.mana>=18&&ready('slot:3'))action='slot:3';
   else if(d<120&&s.mana>=15&&ready('slot:2'))action='slot:2';
   else if(d<40&&ready('slot:1'))action='slot:1';
   else if(d<40&&ready('light'))action=A.comboInfo(s)?.step===2&&ready('heavy')?'heavy':'light';
   else if(s.energy<17&&ready('breathe'))action='breathe';
   if(action)next=t+(action==='dodge'?.30:.20);
  }
  if(!prev||dist(s,prev)>9){prev={x:s.x,y:s.y};last=t;}
  if(t-last>.65&&d>45){route=[];if(t-last>1.1){x=-dy/len;y=dx/len;last=t;}}
  return {x,y,action:action?'av:'+action:'',distance:d};
 };
}
function attempt(world){
 const s=start(world),a=s.adv,decide=driver(A,P,Mundo),dt=.05;
 let boss=false;const rows=[];
 for(let i=0;i<2400;i++){
  const f=a.visited[a.run+'-'+a.floor],q=decide(s);
  const b=f.enemies.find(e=>e.boss),kills=Object.values(a.kills).reduce((n,k)=>n+k,0);
  if(i%200===0||q.done||q.action==='av:down'||b&&!b.hp&&!boss)rows.push([Math.round(a.clock),a.floor,s.hp,kills,b?.hp,Math.round(s.x*100),Math.round(s.y*100)]);
  if(b&&!b.hp)boss=true;
  if(q.done)break;
  const step=121*A.speed(s)*dt;
  if(!(a.rootUntil>a.clock))P.move(s,s.x+q.x*step/3072,s.y+q.y*step/2048,f.nodes,f.enemies.filter(e=>e.hp>0&&!e.sealed));
  const dir=Math.round(Math.atan2(q.y,q.x)*4/Math.PI);
  a.heading=['right','downright','down','downleft','left','upleft','up','upright'][(dir+8)%8];
  if(q.action?.startsWith('pack:'))Mochila.act(s,q.action);
  else if(q.action)A.act(s,q.action);
  A.tick(s,dt);
 }
 return rows;
}
if(require.main===module){
 const current=R.orcamento;
 for(const world of process.argv.slice(2).map(Number))for(const [dense,extra] of [[1,1],[0,0],[1,0],[0,1]]){
  R.orcamento=dense?current:n=>35+Math.round((n-1)*.39);
  D.guardianBalance.boss.extra=extra?1.4:1;D.guardianBalance.mini.extra=extra?1.1:1;
  console.log(world,dense,extra,JSON.stringify(attempt(world)));
 }
}
module.exports={start,driver};
async function film({evaluate,scene,sleep,dir}){
 const fs=require('fs'),world=Number(process.env.PROTO_SEMENTE||713);
 await evaluate('window.recomendados={9:{s:'+JSON.stringify(start(world))+",key:'d'}};true");
 await scene(9);await sleep(500);
 await evaluate('('+observe.toString()+')('+driver.toString()+');true');
 for(let i=0;i<65;i++){
  await sleep(2000);
  const r=await evaluate('[progress.done,progress.frames.at(-1)?.slice(0,7),progress.error]');
  if(i%5===0||r[0])console.log(r);
  if(r[0]||r[2])break;
 }
 await sleep(1300);
 const data=await evaluate('progress');
 fs.writeFileSync(dir+'/fluidez.json',JSON.stringify(data));
 if(data.error)throw Error(data.error);
}
function observe(driver){
 const decide=driver(Aventura,PisoCaverna,Mundo),seen=new WeakSet();
 const log=window.progress={results:[],frames:[]};
 let last=0,ended;
 function step(){
  try{
   const s=filmeApi.state(),a=s.adv,t=Date.now()-epoch;
   if(ended&&t-ended>1000)return;
   if(t-last<42){requestAnimationFrame(step);return;}
   last=t;
   const f=a.visited[a.run+'-'+a.floor],b=f.enemies.find(e=>e.boss);
   const kills=Object.values(a.kills).reduce((n,k)=>n+k,0);
   if(a.floor!==log.results.at(-1)?.n){
    if(log.results.length)logAudio.push([t,'scene',a.floor]);
    log.results.push({n:a.floor,level:s.level,weapon:a.right,cmds:[],total:f.enemies.length,boss:b?.maxHp});
   }
   const ev=Aventura.effects(s).filter(o=>!seen.has(o)).map(o=>{seen.add(o);return [o.kind,o.art,o.comboStep,o.amount,o.finisher,o.perfectDodge]});
   log.frames.push([t,a.floor,+a.clock.toFixed(2),s.hp,Math.round(s.energy),kills,b?.hp??null,ev,s.x,s.y,s.level]);
   const q=decide(s);
   filmeMapa.steer(q.x||0,q.y||0);
   if(q.done){log.done=true;ended??=t;}
   else if(q.action){
    log.results.at(-1).cmds.push([a.clock,q.action==='av:breathe'?'G':q.action]);
    filmeApi.action(q.action);
   }
   requestAnimationFrame(step);
  }catch(e){log.error=e.stack;}
 }
 step();
}
module.exports.film=film;
