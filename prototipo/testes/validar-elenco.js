(async()=>{
  const H=HabitantesAnimados,profiles=RotinasCidade.profiles;
  const art={},keys=Object.keys(profiles);
  await Promise.all([...keys.filter(k=>k!=='npc_nymiriano'),'oficios'].map(async id=>{
    const src='arte/habitantes/'+id+'.png',im=art[src]=new Image();im.src='../'+src;await im.decode();
  }));
  const c=document.createElement('canvas');c.width=c.height=144;
  const g=c.getContext('2d',{willReadFrequently:true});
  let frames=0,minWalk=20;
  const checks=[];
  for(const key of keys)for(let i=0;i<8;i++){
    const radians=i*Math.PI/4,poses=new Set();
    for(let n=0;n<60;n++){
      const moving=n<20;
      const a=H.body(key,'npc',{x:72,y:119,dx:Math.cos(radians),dy:Math.sin(radians),
        moving,distance:n,sinceStop:n/5},96,n/5);
      a.activity=profiles[key][n<40?'work':'after'][0];
      if(!moving)a.clock=a.sinceStop=H.period(a.activity)*(n%20)/20;
      g.clearRect(0,0,144,144);
      H.draw(g,a,url=>art[url]);
      const rgba=new Uint32Array(g.getImageData(0,0,144,144).data.buffer);
      let edges=0,count=0,hash=1;
      for(let j=0;j<rgba.length;j++){
        if((rgba[j]>>>24)<64)continue;
        const x=j%144,y=Math.floor(j/144);
        if(x<2||x>141||y<2||y>141)edges++;
        count++;hash=Math.imul(hash^rgba[j]^j,16777619);
      }
      if(edges||count<400)checks.push({key,i,n,edges,count});
      if(moving)poses.add(hash);
      frames++;
    }
    minWalk=Math.min(minWalk,poses.size);
    if(poses.size<13)checks.push({key,i,poses:poses.size});
  }
  if(checks.length)throw Error(JSON.stringify(checks.slice(0,12)));
  return {actors:keys.length,frames,minWalk,edgeContacts:0};
})()
