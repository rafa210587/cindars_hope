'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const species='enemy_runic_warbeast',special='action_runic_warbeast_special';
function install(approach){
  const q=window.wild={events:[],frames:[],route:null},tick=Aventura.tick,seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const value=tick(s,dt),a=s.adv;
    if(s.scene!=='cave'||q.done)return value;
    const f=a.visited[a.run+'-'+a.floor],live=f.enemies.filter(e=>e.hp>0&&!e.sealed),beasts=live.filter(e=>e.type==='enemy_runic_warbeast');
    const distance=o=>Math.hypot((s.x-o.x)*3072,(s.y-o.y)*2048);
    beasts.sort((u,v)=>distance(u)-distance(v));const e=beasts[0];
    q.start??=a.clock;
    const clock=a.clock;
    const now={t:clock-q.start,x:s.x,y:s.y,hp:s.hp,energy:s.energy,clock,distance:distance(e),near:e.id,pending:e.pending,pack:beasts.length,dead:a.dead};
    q.first??=now;q.last=now;
    if(!q.frames.length||now.t-q.frames.at(-1).t>=.45)q.frames.push(now);
    for(const ev of Aventura.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(['windup','release','impact','dodge','deflect'].includes(ev.kind))q.events.push({kind:ev.kind,t:now.t,art:ev.art,amount:ev.amount,target:ev.target,actor:ev.actor});
    }
    const warning=beasts.find(o=>o.pending?.id==='action_runic_warbeast_special');
    if(!q.tell&&warning){
      q.tell={mob:warning.id,attack:{...warning.pending},hero:now};
      if(approach){
        const shelf={getItem:()=>null,setItem:(k,v)=>{q.copy=v;}};
        if(!Estado.salvar(JSON.parse(JSON.stringify(s)),'teste',shelf))throw Error('Falha de captura');
      }
    }
    if(approach){
      q.done=!!q.tell||a.dead||now.t>50;
      if(!q.done&&(!q.route||clock-q.routed>.45)){
        const nav=q.nav??={nodes:f.nodes};
        q.route=Mundo.path(nav,s,e);q.routed=clock;
      }
      if(!q.done&&q.route){
        while(q.route.length&&distance(q.route[0])<19)q.route.shift();
        const aim=q.route[0]||e,dx=(aim.x-s.x)*3072,dy=(aim.y-s.y)*2048;
        q.keys=[...(Math.abs(dx)>Math.abs(dy)*.45?[dx>0?'d':'a']:[]),...(Math.abs(dy)>Math.abs(dx)*.45?[dy>0?'s':'w']:[])];
      }
    }else{
      q.done=a.dead||now.t>=4;
      const choices=[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]].map(([key,dx,dy])=>{
        let free=0;
        for(let n=8;n<=144;n+=8){
          if(!PisoCaverna.clear(s.x+dx*n/3072,s.y+dy*n/2048,f.nodes))break;
          free=n;
        }
        const n=Math.min(free,70),clearance=Math.min(...live.map(o=>Math.hypot((s.x-o.x)*3072+dx*n,(s.y-o.y)*2048+dy*n)));
        return {key,score:clearance+free*.3};
      });
      q.keys=[choices.sort((u,v)=>v.score-u.score)[0].key];
      q.soon=Math.min(...live.filter(o=>o.pending).map(o=>o.pending.at-clock));
    }
    return value;
  };
}
module.exports=async({load,evaluate,click,press,until,c,sleep,errors,dir})=>{
  const original=fs.readFileSync(path.join(dir,'../arco-64-antes-da-investida.json'),'utf8');
  const sha=raw=>crypto.createHash('sha256').update(raw).digest('hex');
  let fork;
  for(const mode of ['aproximacao','parado','retirada']){
    const approach=mode==='aproximacao',source=approach?original:fork;
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');
    await load();await evaluate('('+install.toString()+')('+approach+')');await click('#start');await until('!!wild.last');
    const held=new Set(),inputs=[];let lastDodge=-10;
    const key=async(k,on,t)=>{await c('Input.dispatchKeyEvent',{type:on?'keyDown':'keyUp',key:k,code:'Key'+k.toUpperCase()});inputs.push({t,k,on});if(on)held.add(k);else held.delete(k);};
    for(let i=0;i<600;i++){
      const o=await evaluate('({keys:wild.keys,soon:wild.soon,done:wild.done,now:wild.last})');
      if(o.done)break;
      const keys=mode==='parado'?[]:o.keys||[];
      for(const k of [...held])if(!keys.includes(k))await key(k,false,o.now.t);
      for(const k of keys)if(!held.has(k))await key(k,true,o.now.t);
      const dash=approach?o.now.distance>190:o.soon!=null&&o.soon<.34;
      if(mode!=='parado'&&dash&&o.now.t-lastDodge>1.5&&o.now.energy>8){await press(' ','Space');inputs.push({t:o.now.t,k:'Space'});lastDodge=o.now.t;}
      await sleep(100);
    }
    for(const k of [...held])await key(k,false,null);
    const result=await evaluate('({first:wild.first,last:wild.last,events:wild.events,frames:wild.frames,tell:wild.tell})');
    fs.writeFileSync(path.join(dir,'organico-'+mode+'.json'),JSON.stringify({hash:sha(source),inputs,...result},null,2));
    console.log(mode,result.last.hp,result.last.t,result.last.distance,result.tell?.mob,result.events.filter(e=>e.kind==='impact'&&e.target==='player').map(e=>[e.art,e.amount]));
    if(approach){
      fork=await evaluate('wild.copy');if(!fork)throw Error('Investida não encontrada');
      fs.writeFileSync(path.join(dir,'organico-aviso.json'),fork);
    }
  }
  if(errors.length)throw Error(errors.join('\n'));
};
