/* Composição de primeira visita. As coordenadas persistidas seguem a escala dos atores. */
(()=>{
  'use strict';
  const W=1536,H=1024;
  const habitats={
    stone:['rubble','tracks'],fungal:['growth','growth'],ice:['rubble','tracks'],
    fire:['rubble','rubble'],ruins:['rubble','tracks'],abyss:['tracks','rubble'],
    core:['growth','growth'],gate:['tracks','rubble'],archive:['rubble','tracks']
  };
  const dist=(p,q)=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H);
  function visible(mine,a,b){
    const x=a.x*W,y=a.y*H,dx=(b.x-a.x)*W,dy=(b.y-a.y)*H;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(mine.cell*.25)));
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      if(mine.rows[Math.floor((y+dy*t)/mine.cell)]?.[Math.floor((x+dx*t)/mine.cell)]!=='.')return false;
    }
    return true;
  }
  function plan(mine,noise){
    const rooms=mine.chambers.map(([x,y])=>({x:x/W,y:y/H}));
    const zones=[],refuges=[{x:.17,y:.8},{x:.84,y:.23},{x:.5,y:.6},{x:.12,y:.86}];
    // Os pesos da semente desempatarão os salões, mas as chegadas e o espaço
    // entre encontros já ocupados contam mais que um bom sorteio.
    const overlook={x:mine.overlook[0]/W,y:mine.overlook[1]/H};
    for(const [i,role] of ['cache','hazard','lair','lair','quiet'].entries()){
      let best,score=-Infinity;
      for(const [j,p] of rooms.entries()){
        if(zones.some(z=>z.x===p.x&&z.y===p.y))continue;
        if(mine.theme==='ice'&&((j===1&&i!==2)||(j===8&&i!==4)))continue;
        const sep=Math.min(...refuges.map(q=>dist(p,q)),...zones.map(q=>dist(p,q)));
        const track=Math.min(...mine.rail.map(([x,y])=>Math.hypot(x-p.x*W,y-p.y*H)));
        let value=Math.min(sep,320)+noise(j,410+i)*130;
        if(role==='cache')value+=Math.min(track,380)*.85;
        if(mine.theme==='ice'&&((j===1&&i===2)||(j===8&&i===4)))value+=2000;
        if((mine.theme==='abyss'||mine.theme==='fire')&&i===3&&!visible(mine,p,zones[2]))value+=700;
        if((mine.theme==='gate'||mine.theme==='archive')&&dist(p,overlook)<200)value-=640;
        if(value>score){best=p;score=value;}
      }
      zones.push({role,...best});
    }
    const patrolRooms=[zones[2],zones[3],zones[1]];
    for(const p of rooms){
      if(refuges.some(q=>dist(p,q)<185)||zones.some(q=>dist(p,q)<112))continue;
      if((mine.theme==='gate'||mine.theme==='archive')&&dist(p,overlook)<220)continue;
      patrolRooms.push(p);
    }
    return {zones,patrolRooms,trap:noise(85,440)>.22?{}:null,details:[]};
  }
  function broods(count,species,catalog,random){
    const solitary=type=>/stationary|ambush|burrow|protect_anchor/.test(catalog[type].move);
    const social=species.filter(type=>!solitary(type));
    const loners=species.filter(solitary);
    let choices=[];
    const packs=[],soloCount=Math.max(1,Math.round(count*(.13+.05*random())));
    let remaining=count-soloCount;
    while(remaining>0){
      if(!choices.length)choices=(social.length?social:species).slice();
      const [type]=choices.splice(Math.floor(random()*choices.length),1);
      let size=remaining<=6?remaining:4+Math.floor(random()*3);
      if(remaining>6&&remaining-size<3)size=remaining-3;
      packs.push({species:type,size});
      remaining-=size;
    }
    for(let i=0;i<soloCount;i++){
      const pool=loners.length&&i%2===0?loners:species;
      packs.push({species:pool[Math.floor(random()*pool.length)],size:1});
    }
    return packs;
  }
  function dress(mine,f,noise){
    const plan=mine.encounter,theme=mine.theme||'stone';
    const [wallSign,lairSign]=habitats[theme];
    const origins=[
      ...f.nodes.slice(0,4).map(p=>({p,kind:'rubble'})),
      ...plan.zones.filter(z=>z.role==='lair').map(p=>({p,kind:lairSign}))
    ];
    origins.push({p:plan.trap||plan.zones[1],kind:wallSign});
    if(theme==='fungal'||theme==='core')origins.push({p:plan.zones[0],kind:'growth'});
    for(const [i,{p,kind}] of origins.entries()){
      const bearing=noise(i,733)*Math.PI*2;
      for(let j=0;j<8;j++){
        const angle=bearing+(noise(i*8+j,734)-.5)*1.8;
        const reach=16+j*5,x=p.x+Math.cos(angle)*reach/W,y=p.y+Math.sin(angle)*reach/H;
        const col=Math.floor(x*W/mine.cell),row=Math.floor(y*H/mine.cell);
        if(mine.rows[row]?.[col]!=='.'||(plan.trap&&dist({x,y},plan.trap)<15))continue;
        plan.details.push({x,y,kind,size:1-j/8,variant:noise(i*8+j,735)});
      }
    }
  }
  const api={plan,broods,visible,dress};
  globalThis.EncontrosCaverna=api;
  if(typeof module!=='undefined')module.exports=api;
})();
