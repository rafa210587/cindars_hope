'use strict';
module.exports=async function({viewport,load,evaluate,click,label,until,assert,errors}){
  await viewport(680,560);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;Aventura.preview(s,'enemies','enemy_rot_beetle');
    const f=s.adv.visited[s.adv.run+'-'+s.adv.floor],e=f.enemies[0];
    const cells=(x,y)=>PisoCaverna.clear(x,y,f.nodes);
    let p;
    for(let j=17;!p&&j<49;j++)for(let i=15;!p&&i<70;i++){
      const x=i/96,y=j/64;
      if(Array.from({length:27},(_,n)=>cells(x+n*.003,y)).every(Boolean)&&Aventura.sight(s,{x,y},{x:x+.078,y}))p={x,y};
    }
    if(!p)throw Error('corredor ausente');
    Object.assign(s,p);Object.assign(e,{x:p.x+.078,y:p.y,next:60});s.adv.grace=999;Estado.salvar(s,'teste');
    window.track=[];const draw=CombateAnimado.drawEnemy;
    CombateAnimado.drawEnemy=function(ctx,s,v,t,e,x,y,...tail){if(e.type==='enemy_rot_beetle')track.push([t,x,y]);return draw.call(this,ctx,s,v,t,e,x,y,...tail)};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('track.length>=5');
  const timing=await evaluate('new Promise(resolve=>{const t=performance.now();requestAnimationFrame(function sample(){if(performance.now()-t<1000)requestAnimationFrame(sample);else resolve(track.slice().filter(p=>p[0]>=track.at(-1)[0]-1));});})');
  const delta=timing.slice(1).map((p,i)=>Math.hypot(p[1]-timing[i][1],p[2]-timing[i][2]));
  console.log(JSON.stringify({frames:delta.length,moving:delta.filter(n=>n>.001).length,max:Math.max(...delta),distance:delta.reduce((a,b)=>a+b,0)}));
  assert.ok(delta.length>=12 && delta.filter(n=>n>.001).length>=delta.length*.72,'deslocamento distribuído pelos quadros do navegador');
  assert.ok(delta.reduce((a,b)=>a+b,0)>20,'criatura em perseguição');
  assert.deepEqual(errors,[]);
};