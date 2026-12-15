'use strict';
// Mesma pose e mesmo instante nos dois quadros. Só a composição final alterna.
module.exports=async({c,load,viewport,evaluate,click,label,until,assert,errors,sleep,walk,fs,path,out})=>{
  const dir=path.join(out,'harmonia');fs.mkdirSync(dir,{recursive:true});
  await viewport(1440,900);
  const residents=process.env.PROTO_MORADORES==='1';
  const cases=residents?[
    ['praca','town',.505,.878,12],['noite','town',.505,.878,20],
    ['estalagem','interior',.5,.56,19,'House_Inn'],['visita','farm',.59,.36,7]
  ]:[['mina','farm',.232,.152],['moradores','town',.505,.848],['cobre','farm',581/1500,.185]];
  for(const [tag,scene,x,y,hour=12,house] of cases){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo();Object.assign(s,{scene:'${scene}',x:${x},y:${y},intro:-1,tutorial:false,hour:${hour}});
      if('${scene}'==='interior')s.house='${house}';
      if('${tag}'==='visita')s.village.visitor='npc_liora';
      window.visibleNPC={};
      Estado.salvar(s,'teste');
      window.counts={};window.original=false;
      for(const [obj,name] of [[HeroiEquipado,'hero'],[ElencoArticulado,'npc'],[ArteAfloramentos,'rock']]){
        const draw=obj.draw;obj.draw=function(ctx,...args){
          if(ctx.canvas.id!=='world')return draw.call(this,ctx,...args);
          const soft=ctx.imageSmoothingEnabled,opacity=ctx.globalAlpha;
          if(soft)counts[name]=(counts[name]||0)+1;
          if(${residents}){
            if(name==='npc'){
              const m=ctx.getTransform(),x=m.e*ctx.canvas.clientWidth/ctx.canvas.width,y=m.f*ctx.canvas.clientHeight/ctx.canvas.height;
              if(x>30&&x<1410&&y>80&&y<850)visibleNPC[args[0].key]={x,y,opacity,soft};
              if(original)ctx.globalAlpha*=.98;
            }
          }else if(original){ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,opacity/.98);}
          const r=draw.call(this,ctx,...args);
          ctx.imageSmoothingEnabled=soft;ctx.globalAlpha=opacity;
          return r;
        };
      }
      const next=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>next(t=>f(window.still||t));
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('counts.hero>5&&document.querySelector("#shade").hidden');
    await sleep(850);
    await evaluate('window.still=performance.now()');
    let clip={x:470,y:270,width:500,height:400,scale:1};
    if(residents){
      await evaluate('window.visibleNPC={}');await sleep(300);
      const visible=await evaluate('visibleNPC');
      const dist=a=>Math.hypot(a.x-720,a.y-450);
      const npc=Object.values(visible).sort((a,b)=>dist(a)-dist(b))[0];
      console.log(tag,visible);
      assert.ok(npc&&Object.values(visible).every(a=>a.soft&&a.opacity===1),tag);
      clip.x=Math.max(0,Math.min(940,Math.round(npc.x-250)));
      clip.y=Math.max(0,Math.min(500,Math.round(npc.y-240)));
    }
    for(const old of [true,false]){
      await evaluate('window.original='+old);await sleep(280);
      const {data}=await c('Page.captureScreenshot',{format:'png',clip});
      fs.writeFileSync(path.join(dir,tag+(old?'-antes':'-depois')+'.png'),Buffer.from(data,'base64'));
    }
    const stats=await evaluate('counts');console.log(tag,stats);
    if(scene==='town')assert.ok(stats.npc>0);
    if(tag==='cobre')assert.ok(stats.rock>0);
    await evaluate('window.still=null');await walk('s',330);
    assert.deepEqual(errors,[]);
  }
};
