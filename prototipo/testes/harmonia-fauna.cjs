'use strict';
module.exports=async({c,load,viewport,evaluate,click,label,until,assert,errors,sleep,fs,path,out})=>{
  const dir=path.join(out,'harmonia');fs.mkdirSync(dir,{recursive:true});
  await viewport(1152,740);
  for(const [name,x,y,animals] of [
    ['pasto',280,658,['cow','goat','sheep']],['aves',545,748,['chicken','duck','rabbit']],
    ['porco',280,658,['pig']],['rot_beetle'],['goblin_warchief'],['corrupted_bone_knight']
  ]){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo(),animals=${JSON.stringify(animals||null)};
      s.intro=-1;s.tutorial=false;s.hour=11;
      if(animals){
        s.village.homesBuilt.push('barn','coop');
        for(const id of animals)s.village.herd['animal_'+id]={fed:1,neglect:0,days:0,stock:0,growing:0,bond:4};
        s.x=${x||0}/1500;s.y=${y||0}/1000;
      }else Aventura.preview(s,'enemies','enemy_${name}');
      if(!Estado.salvar(s,'teste'))throw Error('save inválido');
      window.samples={};window.old=false;
      const source=animals?ArteRebanho:CriaturasAnimadas,paint=source.draw;
      source.draw=function(ctx,...args){
        if(ctx.canvas.id!=='world')return paint(ctx,...args);
        const key=animals?args[0].key:args[1],draw=ctx.drawImage;
        ctx.drawImage=function(img,...a){
          const m=this.getTransform(),k=this.canvas.clientWidth/this.canvas.width;
          samples[key]={x:Math.round(m.e*k),y:Math.round(m.f*k),soft:this.imageSmoothingEnabled,alpha:this.globalAlpha};
          if(old)this.imageSmoothingEnabled=false;
          try{return draw.call(this,img,...a)}finally{this.imageSmoothingEnabled=samples[key].soft;}
        };
        try{return paint(ctx,...args)}finally{ctx.drawImage=draw}
      };
      // Parar também a simulação do inimigo durante a comparação das duas composições.
      const tick=Aventura.tick;
      Aventura.tick=(...args)=>window.fixed?undefined:tick(...args);
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=f=>raf(t=>f(window.fixed??t));
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('Object.keys(samples).length>0');
    await sleep(700);await evaluate('window.fixed=performance.now();const frozenDate=Date.now();Date.now=()=>frozenDate');await sleep(200);
    const samples=await evaluate('samples');console.log(name,samples);
    const all=Object.values(samples);
    if(animals)assert.deepEqual(Object.keys(samples).sort(),animals.slice().sort());
    assert.ok(all.every(a=>a.soft&&a.alpha===1));
    const focus=all.sort((a,b)=>Math.abs(a.x-576)-Math.abs(b.x-576))[0];
    const clip={x:Math.max(0,Math.min(552,focus.x-300)),y:Math.max(0,Math.min(380,focus.y-222)),width:600,height:360,scale:1};
    for(const old of [true,false]){
      await evaluate('window.old='+old);await sleep(230);
      const {data}=await c('Page.captureScreenshot',{format:'png',clip});
      fs.writeFileSync(path.join(dir,name+(old?'-antes':'-depois')+'.png'),Buffer.from(data,'base64'));
    }
    assert.deepEqual(errors,[]);
  }
};
