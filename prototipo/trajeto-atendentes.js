// Deslocamento visual do atendente. Todos os segmentos usam o mesmo piso e paredes do jogador.
(() => {
  'use strict';
  const W=1536,H=1024,memories=new WeakMap();
  const distance=(a,b)=>Math.hypot((b.x-a.x)*W,(b.y-a.y)*H);
  function clear(a,b,walkable){
    const n=Math.max(1,Math.ceil(distance(a,b)/3));
    for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
    return true;
  }
  function connect(scene,from,end,walkable,nav){
    if(clear(from,end,walkable))return [end];
    if(!nav)return [];
    const steps=nav(scene,from,end);if(!steps.length)return [];
    let previous=from;
    for(const p of steps){if(!clear(previous,p,walkable))return [];previous=p;}
    if(!clear(previous,end,walkable))return [];
    return steps.concat(end);
  }
  function checkpoints(from,to){
    if(from==='front'&&to==='work')return ['gate','back','work'];
    if(from==='work'&&to==='front')return ['back','gate','front'];
    if(from==='front'||to==='front')return ['gate',to];
    return [to];
  }
  function resolve(s,t,id,post,stage,speed,walkable,nav){
    const owner=s.village||s;
    if(!memories.has(owner))memories.set(owner,new Map());
    const memory=memories.get(owner),key=s.house+'/'+id;
    let m=memory.get(key);
    if(!m||m.day!==s.day||t<m.t||t-m.t>5){
      const h=s.hour,returnHour=globalThis.RotinasCidade.stockEnd(id);
      const start=stage==='work'&&h<15.4?'back':
        stage==='back'&&h>=returnHour&&h<returnHour+.4?'work':
        stage==='back'&&h<9.6?'front':stage;
      m={day:s.day,pos:post[start],stage:start,t,stoppedAt:t,points:[],stride:0,dx:0,dy:1};memory.set(key,m);
    }
    if(stage!==m.stage){
      const points=[];let previous=m.pos,complete=true;
      for(const next of checkpoints(m.stage,stage)){
        const segment=connect('interior:'+s.house,previous,post[next],walkable,nav);
        if(!segment.length){complete=false;break;}
        points.push(...segment);previous=post[next];
      }
      m.points=complete?points:[];m.stage=stage;
    }
    let remaining=speed*Math.max(0,t-m.t),traveled=0;
    while(m.points.length&&remaining>0){
      const next=m.points[0],length=distance(m.pos,next);
      if(length<.001){m.points.shift();continue;}
      const step=Math.min(length,remaining),u=step/length;
      m.dx=(next.x-m.pos.x)*W/length;m.dy=(next.y-m.pos.y)*H/length;
      m.pos={x:m.pos.x+u*(next.x-m.pos.x),y:m.pos.y+u*(next.y-m.pos.y)};
      remaining-=step;traveled+=step;
      if(step===length)m.points.shift();
    }
    m.stride+=traveled;m.t=t;
    const moving=m.points.length>0;
    if(moving||traveled>0)m.stoppedAt=t;
    return {x:m.pos.x*W,y:m.pos.y*H,dx:moving?m.dx:0,dy:moving?m.dy:stage==='work'?-1:1,
      moving,distance:m.stride,sinceStop:t-m.stoppedAt,untilMove:0};
  }
  const api={resolve};globalThis.TrajetoAtendentes=api;if(typeof module!=='undefined')module.exports=api;
})();
