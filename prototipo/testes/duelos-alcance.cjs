'use strict';
const A=require('../aventura'),D=require('../aventura-dados'),fs=require('node:fs'),path=require('node:path');
const create=()=>{const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);s.adv.world=713;return s;};
const ref=create();A.view(ref);
const enemies=ref.adv.visited['1-1'].enemies;
function duel(id,type,attack,kite){
  const s=create(),a=s.adv;
  const e={...enemies.find(e=>e.type===type),id:'teste',pack:null,x:s.x+(kite?256:128)/3072,y:s.y,hp:120,maxHp:120};
  e.postX=e.x;e.postY=e.y;
  a.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  a.right=id;a.left=null;a.durability[id]=100;a.target=e.id;s.bag.item_ammo_arrow_wood=100;
  const values=Object.fromEntries(A.stats(s).map(row=>[row.id,row.value]));
  let energy=0,hits=0,first=null,hurt=0,damage=0;
  for(let i=0;i<600&&!a.dead&&e.hp>0;i++){
    const dx=(e.x-s.x)*3072,dy=(e.y-s.y)*2048,d=Math.hypot(dx,dy);
    if(!A.weaponTargetInReach(s,e.id)){
      const move=Math.min(121*A.speed(s)/30,Math.max(0,d-values.reach+.2));
      if(d){s.x+=move*dx/d/3072;s.y+=move*dy/d/2048;}
    }else if((a.cooldowns.weapon||0)<=a.clock+1e-8){
      const en=s.energy;A.act(s,'av:'+attack);
      energy+=en-s.energy;


    }
    if(kite&&d>0&&d<values.reach-2&&s.x>.17){
      a.heading='left';
      const back=Math.min(121*A.speed(s)/30,values.reach-d-1);
      s.x-=back*dx/d/3072;s.y-=back*dy/d/2048;
    }
    const hp=s.hp,prior=e.hp;A.tick(s,1/30);hurt+=Math.max(0,hp-s.hp);
    if(e.hp<prior){first??=(i+1)/30;hits++;damage+=prior-e.hp;}
  }
  return {id,type,attack,kite,range:values.reach,hits,first,time:+a.clock.toFixed(2),energy,hurt,damage,won:e.hp<=0};
}
const rows=[];
for(const id of Object.keys(D.weapons))for(const type of ['enemy_kobold_scout','enemy_cracked_bone','enemy_stone_rat'])for(const attack of ['light','heavy'])for(const kite of [false,true])rows.push(duel(id,type,attack,kite));
fs.writeFileSync(path.join(__dirname,'../evidencia/duelos-alcance.json'),JSON.stringify(rows,null,2));
console.log('duelos',rows.length,'vitorias',rows.filter(x=>x.won).length);
for(const id of Object.keys(D.weapons)){
  const batch=rows.filter(x=>x.id===id&&!x.kite);
  const avg=(key,attack)=>+(batch.filter(r=>r.attack===attack).reduce((v,r)=>v+r[key],0)/3).toFixed(1);
  console.log(id,...['light','heavy'].map(a=>['time','energy','hurt','hits'].map(k=>avg(k,a)).join('/')));
}
