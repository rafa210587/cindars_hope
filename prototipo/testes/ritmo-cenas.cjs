'use strict';
function instrument(){
  let last=0,ms=[],events=[],frames=[],start=performance.now(),lastHeartbeat=start;
  setInterval(()=>{
    const t=performance.now();
    if(t-lastHeartbeat>100)events.push({at:now(),intervalo:Math.round(t-lastHeartbeat)});
    lastHeartbeat=t;
  },25);
  const now=()=>Math.round(performance.now()-start);
  new PerformanceObserver(list=>{
    for(const e of list.getEntries()){
      if(e.duration>50)events.push({at:Math.round(e.startTime-start),duration:Math.round(e.duration),
        scripts:e.scripts?.map(s=>[s.sourceURL.split('/').at(-1),s.sourceFunctionName,Math.round(s.duration)])});
    }
  }).observe({type:'long-animation-frame'});
  for(const [mod,k] of [[Estado,'salvar'],[Estado,'tempo'],[Aventura,'tick'],[AtmosferaRural,'draw'],[BiomasCaverna,'ground'],[Aventura,'view']]){
    const fn=mod[k];
    mod[k]=function(...args){
      if(k==='ground')window.drawn=args[2].floor;
      const t=performance.now(),v=fn.apply(this,args),dur=performance.now()-t;
      if(dur>10||k==='salvar')events.push({at:now(),k,dur:Math.round(dur)});
      return v;
    };
  }
  function sample(t){
    if(last){ms.push(t-last);if(t-last>50)frames.push([now(),Math.round(t-last)]);}
    last=t;requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
  window.report=()=>{
    ms.sort((a,b)=>a-b);
    const result={n:ms.length,fps:+(1000*ms.length/ms.reduce((a,b)=>a+b,0)).toFixed(1),
      p95:+(ms[Math.ceil(ms.length*.95)-1]||0).toFixed(1),max:Math.round(ms.at(-1)),frames:frames.slice(0,6),events:events.slice(0,8)};
    ms=[];frames=[];events=[];start=performance.now();return result;
  };
}
module.exports=async({area,mode,evaluate,c,sleep})=>{
  await evaluate('('+instrument+')()');
  if(mode==='andares'){
    await evaluate(`(()=>{
      const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage;
      ctx.drawImage=function(img,...params){
        if(img instanceof ImageBitmap&&img.width===2304&&img.height===1536)window.lastFloor=img;
        return draw.call(this,img,...params);
      };
    })()`);
    const interact=async()=>{
      for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'e',code:'KeyE'});
    };
    await sleep(900);
    console.log('Preparação',await evaluate('report().max'));
    if(process.env.FASE==='aproximacao'){
      await sleep(3500);
      console.log('Exterior',await evaluate('report().frames'));
    }
    for(const floor of [1,2,3,2,1,0,1,2]){
      if(await evaluate('camp.scene')==='cave'){
        // Isola o custo da troca. Posiciona a cópia no patamar e usa o menu real.
        const down=await evaluate('camp.adv.floor<'+floor);
        await evaluate('report()');
        await evaluate("Object.assign(camp,PisoCaverna.patamar('"+(down?'descent':'ascent')+"'));true");
        await sleep(750);
        const landing=await evaluate('report()');
        await interact();
        await sleep(600);
        const menu=await evaluate('report()');
        const label=floor===0?'Sair para a fazenda':(down?'Descer':'Subir')+' ao andar '+floor;
        const ok=await evaluate(`(()=>{
          const button=[...document.querySelectorAll('#panelBody button')].find(b=>b.textContent.startsWith('${label}'));
          if(!button||button.disabled)return false;
          button.click();return true;
        })()`);
        console.log(label,'patamar',landing.max,'menu',menu.max);
        if(!ok)throw Error('Escada indisponível '+label);
      }else await interact();
      await sleep(1600);
      if(!floor){
        if(await evaluate('camp.scene')!=='farm')throw Error('Não saiu da mina');
        console.log('Saída',await evaluate('report().max'));
        continue;
      }
      const data=await evaluate(`(()=>{
        const a=camp.adv,f=a.visited[a.run+'-'+a.floor];window.refs??={};refs[a.floor]??=f;
        a.grace=a.clock+90;
        return [camp.scene,a.floor,!!f&&refs[a.floor]===f&&window.drawn===f.layout,report()];
      })()`);
      const [scene,id,stable,r]=data;
      console.log(scene,id,stable,r.fps,r.p95,r.max,JSON.stringify(r.frames),JSON.stringify(r.events).slice(0,180));
      if(scene!=='cave'||id!==floor||!stable)throw Error('Andar divergente');
    }
    const result=await evaluate(`(()=>{
      const ids=generated.map(({world,run,floor})=>{
        const ref=Aventura.previewFloor({adv:{world,run,visited:{}}},floor.depth);
        if(JSON.stringify(ref)!==JSON.stringify(floor))throw Error('Sorteio divergente '+floor.depth);
        return floor.depth;
      });
      const f=refs[2],ref=BiomasCaverna.buildGround(0,f.layout,1536,1024,PisoCaverna.layoutNoise,f.terrain);
      const cv=document.createElement('canvas');cv.width=ref.width;cv.height=ref.height;
      const g=cv.getContext('2d',{willReadFrequently:true});
      function pixels(image){g.drawImage(image,0,0);return g.getImageData(0,0,cv.width,cv.height).data;}
      const a=pixels(ref),b=pixels(lastFloor);
      let error=0;
      for(let i=0;i<a.length;i++)error+=Math.abs(a[i]-b[i]);
      return {ids,w:cv.width,h:cv.height,mae:error/a.length};
    })()`);
    console.log('Conferência',result);
    const visual=await evaluate(`(()=>{
      const dose=document.querySelector('.cinto .dose');
      const background=getComputedStyle(dose).backgroundImage;
      const demo=dose.cloneNode(true);dose.parentElement.append(demo);
      const seconds=demo.querySelector('small');
      seconds.textContent='';
      const idle=getComputedStyle(demo,'::after').content;
      seconds.textContent='2s';demo.style.setProperty('--tempo','180deg');
      const cooldown=getComputedStyle(demo,'::after').backgroundImage;
      demo.remove();
      const cv=document.createElement('canvas');cv.width=cv.height=320;
      const g=cv.getContext('2d',{willReadFrequently:true});
      function render(draw){
        g.save();g.fillStyle='#292021';g.fillRect(0,0,320,320);g.imageSmoothingEnabled=false;
        g.translate(160,230);g.scale(2.75,2.75);draw(g);g.restore();
        return g.getImageData(0,0,320,320).data;
      }
      function diff(a,b){let sum=0;for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);return sum/a.length;}
      const original=render(ctx=>{
        const glow=ctx.createRadialGradient(0,-29,1,0,-29,27);
        glow.addColorStop(0,'#f4d181b3');glow.addColorStop(1,'#edc26100');
        ctx.fillStyle=glow;ctx.fillRect(-28,-58,56,56);
      });
      const pulse=t=>render(ctx=>BiomasCaverna.landmark(ctx,{x:0,y:0,band:0,kind:'vista'},t));
      return {belt:background.includes('data:image/png'),idle,cooldown:cooldown.includes('conic-gradient'),
        altar:diff(original,render(BiomasCaverna.altarLight)),motion:diff(pulse(.1),pulse(2.4))};
    })()`);
    console.log('Luz e cinto',visual);
    if(!visual.belt||visual.idle!=='none'||!visual.cooldown||visual.altar>1||visual.motion<=0)throw Error('Falha na conferência visual');
    // Cobrir as faixas mais profundas sem mudar a expedição medida.
    for(const depth of [11,26,41,56,71,86,100]){
      const ok=await evaluate(`(async()=>{
        const adv={world:91,run:2,visited:{}},index=generated.length;
        BiomasCaverna.prepare({adv},${depth},1536,1024);
        for(let i=0;i<100&&generated.length===index;i++)await new Promise(resolve=>setTimeout(resolve,50));
        const ref=Aventura.previewFloor({adv:{...adv}},${depth});
        return generated[index]?.floor.depth===${depth}&&JSON.stringify(ref)===JSON.stringify(generated[index].floor);
      })()`);
      if(!ok)throw Error('Prévia divergente no andar '+depth);
    }
    console.log('Plantas e habitantes de todas as faixas conferidos');
    if(![1,2,3].every(n=>result.ids.includes(n))||result.mae>3)throw Error('Prévia de piso divergente');
    return;
  }
  if(mode==='entrada'){
    await sleep(2000);
    console.log('Perto',await evaluate('document.getElementById("near").textContent'));
    await evaluate('report()');
    for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'e',code:'KeyE'});
    await sleep(4000);
    const scene=await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).scene');
    console.log('Entrada',scene,JSON.stringify(await evaluate('report()')));
    if(scene!=='cave')throw Error('Não entrou na caverna');
    return;
  }
  if(mode==='trace'){
    const totals={},large=[],threads={};
    const done=new Promise(resolve=>module.exports.finish=resolve);
    module.exports.events=rows=>{
      for(const {name,dur,tdur,tid,pid,ph,args} of rows){
        const id=pid+'/'+tid;
        if(name==='thread_name')threads[id]=args.name;
        if(ph!=='X'||!dur)continue;
        if(dur>35000)large.push([id,name,Math.round(dur/1000),Math.round(tdur/1000)]);
        const r=totals[name]??={sum:0,n:0,max:0};
        r.sum+=dur;r.n++;r.max=Math.max(r.max,dur);
      }
    };
    await c('Tracing.start',{categories:'devtools.timeline,cc,blink,renderer.scheduler,viz,gpu,skia,v8',options:'record-until-full'});
    await evaluate('report()');
    if(area==='mina'){
      await sleep(600);
      for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key:'e',code:'KeyE'});
    }
    await sleep(area==='mina'?2400:1500);
    const report=await evaluate('report()');
    await c('Tracing.end');await done;
    console.log(area,JSON.stringify(report),large.slice(0,40).map(([id,...other])=>[threads[id],...other]));
    console.log(Object.entries(totals).sort((a,b)=>b[1].sum-a[1].sum).slice(0,20).map(([k,r])=>[k,Math.round(r.sum/1000),r.n,Math.round(r.max/1000)]));
    return;
  }
  for(const phase of ['parado','andando']){
    const gaps=[],start=performance.now();
    let last=start;
    const heartbeat=setInterval(()=>{
      const t=performance.now();
      if(t-last>100)gaps.push([Math.round(t-start),Math.round(t-last)]);
      last=t;
    },25);
    heartbeat.unref();
    if(phase==='parado')await sleep(area==='mina'?16000:6000);
    else for(const key of ['d','a','s','w','a','d']){
      const code='Key'+key.toUpperCase();
      await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
      await sleep(850);
      await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});
    }
    const sample=await evaluate('report()');
    clearInterval(heartbeat);
    console.log(area,phase,JSON.stringify({...sample,pausasNode:gaps}));
  }
};
