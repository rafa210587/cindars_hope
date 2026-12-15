// Pés em pixels de mundo. A parte pública usa a mesma malha do jogador.
(() => {
  'use strict';
  const W=1536,H=1024,cache=new WeakMap();
  const world=()=>globalThis.Mundo||require('./mundo.js');
  const normalized=p=>({x:p.x/W,y:p.y/H});
  const pixels=p=>({x:p.x*W,y:p.y*H});
  function bedroom(geom,id){
    const bed=geom.furniture.find(p=>p.sprite==='bed'&&p.name==='bed_'+id);
    const door=bed&&geom.doors.find(d=>d.id===bed.room);
    return door?{bed,door}:null;
  }
  function clear(geom,id,x,y){
    const room=bedroom(geom,id);
    return world().interiorClear(geom,x,y,room?.bed.room,room?.door);
  }
  function segment(a,b,free){
    const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)*2));
    for(let i=0;i<=n;i++)if(!free(a.x+dx*i/n,a.y+dy*i/n))return false;
    return true;
  }
  function publicRoute(geom,a,b){
    const map=world(),free=(x,y)=>map.interiorClear(geom,x,y);
    if(!free(a.x,a.y)||!free(b.x,b.y))return [];
    if(segment(a,b,free))return [a,b];
    const steps=map.path('interior:'+geom.house,normalized(a),normalized(b)).map(pixels);
    // Descarte desvios de grade só se TODA a sola puder atravessar a diagonal.
    steps.push(b);
    const points=[a];
    for(let i=0;i<steps.length;){
      let j=steps.length-1;
      while(j>=i&&!segment(points.at(-1),steps[j],free))j--;
      if(j<i)return [];
      points.push(steps[j]);i=j+1;
    }
    return points;
  }
  function route(geom,id){
    if(!cache.has(geom))cache.set(geom,new Map());
    const plans=cache.get(geom);
    if(plans.has(id))return plans.get(id);
    const room=bedroom(geom,id);
    if(!room)return null;
    const {bed,door}=room;
    const outside={x:door.x,y:door.y+12*door.side};
    const inside={x:door.x,y:door.y-12*door.side};
    const feet={x:bed.x,y:bed.y+12};
    const points=publicRoute(geom,{x:W/2,y:geom.frame.b},outside);
    if(!points.length)return null;
    const pass=(x,y)=>world().interiorClear(geom,x,y,bed.room,door);
    // Conserve o centro da porta mesmo quando a rota é reprodutível em linha reta.
    for(const p of [{x:door.x,y:door.y},inside,feet]){
      if(!segment(points.at(-1),p,pass))return null;
      points.push(p);
    }
    const plan={points,door,bed};
    plans.set(id,plan);
    return plan;
  }
  const api={route,publicRoute,clear};
  globalThis.CaminhoQuartos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
