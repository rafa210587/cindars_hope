'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=async({c,load,evaluate,click,press,until,sleep,record,errors})=>{
  const folder=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/minichefes'),raw=fs.readFileSync(path.join(folder,'matriarca-durante-aviso.json'),'utf8');
  const profile=process.env.PROTO_FUGA_MATRIARCA_R19;
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
  await evaluate('('+function(){
    const tick=Aventura.tick,observer=window.dive19={events:[],ids:new WeakSet(),hero:null};
    Aventura.tick=(s,dt)=>{
      observer.hero=s;const outcome=tick(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(x=>x.type==='enemy_ashwing_matriarch');
      for(const event of Aventura.effects(s))if(!observer.ids.has(event)){
        observer.ids.add(event);observer.events.push({art:event.art,kind:event.kind,amount:event.amount,hero:s.hp,foe:e.hp,actor:event.actor,target:event.target,clock:a.clock});
      }
      return outcome;
    };
  }.toString()+')()');
  const project=function(){
    const s=dive19.hero||Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(x=>x.type==='enemy_ashwing_matriarch');
    return {x:s.x,y:s.y,hp:s.hp,energy:s.energy,clock:a.clock,ex:e.x,ey:e.y,eid:e.id,foe:e.hp,uses:e.uses||0,exposure:Math.max(0,(e.landedUntil||0)-a.clock),windup:e.pending?.at-a.clock||0};
  };
  const read=()=>evaluate('('+project.toString()+')()');
  const start=await read();
  const candidates=await evaluate('('+function(){
    const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor];
    return [['a',-1,0],['d',1,0],['s',0,1],['w',0,-1]].map(([k,x,y])=>{
      const tx=s.x+x*63/3072,ty=s.y+y*63/2048;
      const clear=[12,24,36,48,63].every(n=>PisoCaverna.clear(s.x+x*n/3072,s.y+y*n/2048,f.nodes));
      const nearest=Math.min(...f.enemies.filter(e=>e.hp>0&&!e.sealed).map(e=>Math.hypot((tx-e.x)*3072,(ty-e.y)*2048)));
      return {k,clear,nearest};
    }).filter(v=>v.clear).sort((l,r)=>r.nearest-l.nearest);
  }.toString()+')()');
  const inputs=[],key=(k,type)=>c('Input.dispatchKeyEvent',{type,key:k,code:'Key'+k.toUpperCase()});
  const step=async(k,time)=>{inputs.push({k,time});await key(k,'keyDown');await sleep(time);await key(k,'keyUp');};
  let release,end;
  await record('pos-correcoes/campanha-45-r19/minichefes/mergulho-'+profile,async()=>{
    await click('#start');
    if(profile==='recuar'){
      if(!candidates.length)throw Error('Sem rota livre de saída');
      await step(candidates[0].k,470);
    }
    await until("dive19.hero?.adv.visited[dive19.hero.adv.run+'-55'].enemies.find(e=>e.type==='enemy_ashwing_matriarch').uses>0");
    release=await read();
    if(profile==='recuar'){
      for(let i=0;i<12;i++){
        const s=await read(),dx=(s.ex-s.x)*3072,dy=(s.ey-s.y)*2048;
        if(!s.hp||!s.foe||!s.exposure)break;
        if(Math.hypot(dx,dy)<66){
          await evaluate('('+function(){
            const s=dive19.hero,f=s.adv.visited[s.adv.run+'-55'],e=f.enemies.find(x=>x.type==='enemy_ashwing_matriarch');
            const c=document.getElementById('world'),m=c.getContext('2d').getTransform(),b=c.getBoundingClientRect();
            c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:b.left+(e.x*1536*m.a+m.e)*b.width/c.width,clientY:b.top+(e.y*1024*m.d+m.f)*b.height/c.height}));
          }.toString()+')()');
          inputs.push({k:'q'});await press('q','KeyQ');await sleep(180);
        }else await step(Math.abs(dx)>Math.abs(dy)?dx>0?'d':'a':dy>0?'s':'w',130);
      }
    }
    await sleep(500);end=await read();
  },Infinity);
  const events=await evaluate('dive19.events');
  fs.writeFileSync(path.join(folder,'mergulho-'+profile+'.json'),JSON.stringify({profile,sha256:crypto.createHash('sha256').update(raw).digest('hex'),start,release,end,inputs,events,errors},null,2));
  console.log(JSON.stringify({profile,release,end,impacts:events.filter(e=>e.art==='action_ashwing_matriarch_special'&&e.target==='player'),errors}));
  if(errors.length)throw Error(errors.join('\n'));
};
