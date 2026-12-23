// Duas composições do mesmo tick. O lado anterior usa o desenho original
// dos eventos aliados. A ordenação de atores e a pegada são comuns.
globalThis.filmarCiclo=(()=>{
 const make=(w,h)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;
   return c.getContext('2d',{willReadFrequently:true});
 };
 const before=make(960,560),base=make(200,192),pair=make(400,192);
 const fx=CombateAnimado.drawEffects;
 let frame;
 CombateAnimado.drawEffects=function(ctx,state,v,t,W,H,...args){
   if(!frame||ctx.canvas!==frame.canvas)return fx.apply(this,arguments);
   const m=ctx.getTransform(),{member,e}=frame;
   const point=p=>m.transformPoint({x:p.x*W,y:p.y*H});
   const u=point(member),target=point(e),hero=point(state);
   const x=Math.round((Math.min(u.x,target.x,hero.x)+Math.max(u.x,target.x,hero.x))/2)-100,y=Math.round((Math.min(u.y,target.y,hero.y)+Math.max(u.y,target.y,hero.y))/2)-130;
   Object.assign(frame,{x,y,u,target,hero});
   base.drawImage(ctx.canvas,x,y,200,192,0,0,200,192);
   before.resetTransform();before.drawImage(ctx.canvas,x,y,200,192,x,y,200,192);
   before.setTransform(m);before.imageSmoothingEnabled=ctx.imageSmoothingEnabled;
   const revised=PoderesVisuais.drawAllyEvent;
   try{
     if(revised)PoderesVisuais.drawAllyEvent=null;
     fx.call(this,before,state,v,t,W,H,...args);
   }finally{if(revised)PoderesVisuais.drawAllyEvent=revised}
   frame.painted=true;
   return fx.apply(this,arguments);
 };
 // Áreas de triagem, não máscaras anatômicas. Comparar com o quadro sem partículas.
 function score(f){
   const b=base.getImageData(0,0,200,192).data,p=pair.getImageData(0,0,400,192).data;
   const out=[];
   for(const [pt,dy] of [[f.u,38],[f.hero,38],[f.target,32],[f.u,18]]){
     let old=0,now=0;
     for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
       const x=Math.round(pt.x)-f.x+i,y=Math.round(pt.y)-f.y-dy+j;
       if(x<0||x>=200||y<0||y>=192)continue;
       const s=(200*y+x)*4,k=(400*y+x)*4;
       const changed=n=>Math.abs(b[s]-p[n])+Math.abs(b[s+1]-p[n+1])+Math.abs(b[s+2]-p[n+2])>=130;
       old+=changed(k);now+=changed(k+800);
     }
     out.push(old,now);
   }
   return out;
 }
 return ({s,a,e,member,canvas,skill,ally,dir,draw,tick,tactics,dirs,setFrame,status,advanceCamera})=>launch=>{
   Aventura.effects(s).length=0;
   if(skill==='N2'||skill==='N4'){
     launch('N1');member.next=tactics.ready;
     while(a.clock+.05<tactics.ready)tick();
   }
   tactics.last=Object.fromEntries(Grimorio.kits.get(ally).ids.filter(x=>x!==skill).map(x=>[x,a.clock+120]));
   advanceCamera();
   const start=a.clock,rows=[],sheets=[];
   let q,last=0,step=0,at,end=0,sheet,tail,expires=0;
   function capture(ms){
     frame={before,canvas,member,e};setFrame(frame);
     try{
       draw();
       const f=frame,z=status();
       if(!f.painted||!z.origin||!z.foe)throw Error('Cena incompleta '+[ally,skill,dir,ms,z.foe]);
       if(globalThis.atlasAntes){
         const n=rows.length;
         pair.drawImage(atlasAntes[Math.floor(n/32)],400*(n%4)+200,192*Math.floor(n%32/4),200,192,0,0,200,192);
       }else pair.drawImage(before.canvas,f.x,f.y,200,192,0,0,200,192);
       if(globalThis.preparoAnterior&&ms<1000){
         const n=ms/100;
         pair.drawImage(preparoAnterior,400*(n%4),192*Math.floor(n/4),200,192,0,0,200,192);
       }
       pair.drawImage(canvas,f.x,f.y,200,192,200,0,200,192);
       const i=rows.length%32;
       if(!i)sheet=make(1600,1536);
       sheet.drawImage(pair.canvas,400*(i%4),192*Math.floor(i/4));
       rows.push([ms,step,e.hp,+z.portraitPass,...score(f)]);
       if(i===31)sheets.push(sheet.canvas.toDataURL().split(',')[1]);
     }finally{frame=null}
   }
   for(let n=0;n<=2000;n++){
     const ms=n*50;
     if(n)tick();
     if(!q){
       q=a.grimCasts?.find(c=>c.ally===ally);
       if(q){
         if(q.id!==skill||member.lastTechnique!==skill||dirs[(8-member.dir)%8]!==dir)throw Error('Escolha divergente '+[ally,skill,q.id,dir]);
         at=ms;member.next=tactics.ready=a.clock+120;
       }else if(n>40)throw Error('Sem ativação '+[ally,skill,dir]);
     }
     if(q){
       if(q.step!==step){step=q.step;last=ms;end=Math.max(end,last+1400)}
       const r=a.rites;
       for(const obj of [r?.buffs?.[skill],r?.summons?.[ally],...(r?.zones||[]),a.grimWard,a.grimSupport]){
         if(obj?.ally===ally&&obj.id===skill&&Number.isFinite(obj.until))end=Math.max(end,Math.round((obj.until-start)*1000)+1400);
       }
     }
     // Certas auras usam o relógio do aventureiro em vez de rites.
     // Depois da animação, continuar a simulação em passos de 50 ms.
     if(q){
       const timers=[a.revealUntil,a.retreatUntil,a.antidoteUntil,a.linkUntil,a.camp?.end,a.wardUntil,a.vowUntil,a.rescueUntil];
       if(a.barrier>0&&a.grimPair?.key===ally&&a.grimPair.id===skill)timers.push(a.grimPair.until);
       for(const until of timers)if(Number.isFinite(until))expires=Math.max(expires,Math.round((until-start)*1000));
     }
     if(tail==null&&q&&step===q.p.count&&ms>=end&&!(n%2)&&expires>ms)tail=ms;
     const sample=tail==null?n%2===0:(ms-tail)%500===0;
     if(sample)capture(ms);
     if(q&&step===q.p.count&&ms>=end&&sample&&(tail==null||ms>=expires+500)){
       if(rows.length%32)sheets.push(sheet.canvas.toDataURL().split(',')[1]);
       return {sheets,log:{ally,skill,dir,enemy:e.type,at,last,ms,tail,expires,pulses:step,expected:q.p.count,rows}};
     }
   }
   throw Error('Ciclo sem fim '+[ally,skill,dir]);
 };
})();
