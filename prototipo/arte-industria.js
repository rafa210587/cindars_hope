// A produção avança no calendário. Só os mecanismos em marcha usam o relógio da cena.
(()=>{
  'use strict';
  const ink='#32202b',shade='#67362b',wood='#a45832',amber='#de913e',sun='#ffca62',cream='#fff0be';
  const iron='#345263',steel='#619091',glint='#b5d7c7',wine='#a1354e',berry='#e35357',green='#85be52';
  const round=Math.round;
  function brush(g){
    function r(c,x,y,w,h){g.fillStyle=c;g.fillRect(round(x),round(y),w,h);}
    function framed(c,x,y,w,h,light=cream){
      r(ink,x,y,w,h);r(c,x+1,y+1,w-2,h-2);r(light,x+1,y+1,w-2,1);
    }
    function oval(c,x,y,w,h){
      g.fillStyle=c;g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,Math.PI*2);g.fill();
    }
    return {r,framed,oval};
  }
  function steam(g,x,y,t,color='#ffedccbb'){
    const {r}=brush(g);
    for(let i=0;i<5;i++){
      const a=(t*.7+i*.2)%1;
      r(color,x+Math.sin(a*6+i)*3,y-a*10,a<.6?3:2,a<.6?2:1);
    }
  }
  function machine(g,id,t,on){
    const {r,framed,oval}=brush(g),s=on?Math.sin(t*6):0;
    r('#140f1988',-10,-2,21,3);
    for(const x of [-8,5])framed(wood,x,-5,4,5,amber);
    if(id==='cloth'){
      framed(iron,-8,-18,16,14,steel);
      for(let i=-6;i<=6;i+=2)r(i%4?glint:cream,i,-17,1,11);
      for(const x of [-10,7])framed(wood,x,-21,4,20,amber);
      framed(wood,-11,-20,22,4,sun);
      framed(wine,-8,-8,16,7,berry);
      r(sun,-7,-4,14,1);r(cream,-5,-7,1,4);r(cream,4,-7,1,4);
      framed(amber,-4+s*5,-13,8,4);
    }else if(id==='essence'){
      framed(iron,-9,-6,18,5,steel);framed(amber,-6,-21,14,4);
      framed(wood,6,-19,3,9,sun);framed(amber,-6,-19,4,7);
      oval(ink,-4,-10,7,7);oval('#8770ad',-4,-10,6,6);
      r('#c99be3',-9,-10,10,3);r('#efdcff',-7,-14,2,4);
      framed(iron,4,-8,7,7,glint);r('#e8acff',5,-5,5,3);
      if(on)r('#eed5ff',7,-11+(t*3%1)*4,2,2);
    }else if(id==='jam'){
      framed(shade,-10,-6,20,5,wood);
      for(let i=-6;i<=6;i+=4)r(on?sun:ink,i,-5,2,on?2+round(Math.sin(t*8+i)):2);
      for(const x of [-11,6])framed(amber,x,-15,6,5);
      framed(wood,-9,-15,18,10,amber);r(amber,-7,-13,10,6);r(sun,-6,-12,2,4);
      framed(wine,-10,-17,20,5,berry);r(cream,-6,-15,5,1);
      if(on)steam(g,0,-17,t);
    }else if(id==='mayo'){
      framed(iron,-9,-5,18,4,glint);framed(steel,-9,-21,5,18,glint);
      framed(iron,-8,-21,16,7,steel);r(cream,-7,-19,9,1);r(sun,4,-18,2,2);
      r(glint,1,-14,2,6);r(cream,1+3*s,-12,2,4);
      framed(steel,-5,-10,15,6,cream);r(sun,-3,-9,11,2);r(glint,-2,-5,9,1);
    }else if(id==='seeds'){
      framed(wood,-8,-12,17,11,amber);framed(iron,-10,-20,20,5,glint);
      for(let i=0;i<5;i++)r(steel,-8+i,-16+i,16-2*i,1);
      framed(shade,-6,-9,12,7,sun);
      for(let i=0;i<3;i++)r(i===1?green:sun,-4+i*3,-7+(on?(t*5+i)%3:2),2,2);
      framed(amber,6,-11,5,5);
    }else{
      framed(wood,-8,-17,16,16,amber);
      for(let i=-6;i<7;i+=4)r(amber,i,-15,2,12);
      for(const y of [-16,-7])framed(iron,-9,y,18,4,steel);
      if(id==='butter'){
        framed(wood,-2,-23+s*3,4,11,sun);framed(amber,-6,-24+s*3,12,4);
        r(cream,-6,-13,12,2);r(cream,-5,-12,2,3);
      }else{
        framed(amber,-5,-20,10,5);framed(wine,-4,-13,8,8,berry);
        r(sun,-2,-11,4,3);r(cream,-1,-11,2,1);
        if(on)steam(g,0,-19,t,'#ffe97c');
      }
    }
  }
  function preview(kind){
    const el=document.createElement('canvas');
    el.width=el.height=32;el.setAttribute('aria-hidden','true');
    el.style.cssText='width:48px;height:48px;float:left;margin-right:8px;image-rendering:pixelated;pointer-events:none';
    const g=el.getContext('2d');g.translate(16,29);machine(g,kind,0,false);return el;
  }
  function status(g,x,y,job,day){
    if(!job)return;
    const {r,framed}=brush(g);
    if(job.ready>day){
      framed(iron,x-9,y,18,5,steel);
      r(sun,x-8,y+1,Math.floor(16*(day-job.start)/(job.ready-job.start)),3);
      return;
    }
    const id=job.output||'',fine=/_fine/.test(id);
    g.save();g.translate(x,y);
    framed('#e5efb2',-9,-12,18,17,cream);
    r(ink,-3,5,6,2);r(ink,-1,7,2,2);r(green,-2,4,4,2);
    if(/cloth|felt/.test(id)){
      for(let i=0;i<3;i++)framed(i===1?steel:wine,-6+i,-4-i*3,10,5,glint);
    }else if(/butter/.test(id)){
      framed(amber,-6,-7,12,8,sun);r(cream,-5,-5,9,2);
    }else if(/flour|feed|seed|fertilizer/.test(id)){
      framed(wood,-6,-7,12,9,amber);r(ink,-4,-10,8,3);r(amber,-3,-9,6,1);
      r(/flour/.test(id)?cream:/feed/.test(id)?sun:green,-4,-5,8,5);
      if(/seed/.test(id))r(cream,-1,-4,3,3);
    }else if(/roe/.test(id)){
      for(let i=0;i<5;i++)framed(berry,-6+i%3*4+2*Math.floor(i/3),-5-Math.floor(i/3)*4,5,5,sun);
    }else{
      const drink=/mead|essence/.test(id);
      framed(/essence/.test(id)?'#a85cbe':/jam/.test(id)?berry:/pickle/.test(id)?green:/mead/.test(id)?amber:cream,-5,-7,10,9,cream);
      framed(drink?wood:wine,drink?-3:-5,-10,drink?6:10,4,sun);r(cream,-3,-5,2,4);
      if(/duck/.test(id))r(amber,0,-4,4,3);
    }
    if(fine){r(ink,1,-12,7,7);r(sun,4,-11,1,5);r(sun,2,-9,5,1);}
    g.restore();
  }
  function shed(g,v,t,day){
    const {r,framed}=brush(g);
    for(const left of [-79,19]){
      framed(shade,left,-65,61,57,amber);r(ink,left+2,-61,57,46);
      for(let i=0;i<9;i++)r('#47282c',left+4+6*i,-54,5,39);
      framed(wood,left-1,-14,63,9,sun);
      for(let i=0;i<6;i++)r(shade,left+6+i*10,-10,2,2);
    }
    for(let i=0;i<6;i++){
      const x=(i<3?-69:29)+20*(i%3),job=v.stationJobs?.['shed:'+i],id=v.machines?.[i];
      g.save();g.translate(x,-14);
      if(id){
        g.scale(.875,.875);machine(g,id,t+i,job?.ready>day);
      }else{
        framed(iron,-8,-5,16,5,steel);r(amber,-4,-13,9,2);r(amber,-1,-16,3,8);
      }
      g.restore();
      status(g,x,-45,job,day);
    }
  }
  function mill(g,v,t,day){
    const {r,framed}=brush(g);
    for(let i=0;i<4;i++){
      const x=[-45,-28,28,45][i],job=v.stationJobs?.['mill:'+i];
      framed(shade,x-8,-12,16,12,amber);r(wood,x-6,-7,12,4);
      if(!job)continue;
      const color=job.recipe==='feed'?sun:cream;
      r(color,x-5,-12,10,4);r(color,x-3,-14,6,3);
      if(job.ready>day)steam(g,x,-15,t+i,color+'a0');
      status(g,x,-21,job,day);
    }
  }
  function pond(g,v,t,day){
    const p=v.pond,job=v.stationJobs?.['pond:0'];
    const {r,framed,oval}=brush(g);
    for(const side of [-1,1]){
      const x=side*76-6;
      for(let i=0;i<7;i++){
        const h=10+(i*7)%13;
        const base=-44+i%3;
        r('#385627',x+2*i,base-h,2,h);r('#97bc47',x+2*i,base-h,1,h-1);
        if(i%2)r(wood,x+2*i-1,base-4-h,3,7);
        r(glint,x+2*i-2,base,4,1);
      }
      for(let i=0;i<5;i++){
        const a=side*(66-i*5),b=-59+i%3*4;
        oval('#2b7451',a,b,6,3);oval('#8cbc52',a,b-1,5,2);
        if(i===2){r('#ffd5db',a-2,b-5,5,4);r(sun,a-1,b-3,3,2);}
      }
      framed(wood,side*16-2,-26,6,17,sun);
    }
    if(!p?.count)return;
    const color=p.species==='item_fish_amber_trout'?amber:p.species==='item_fish_mirrorfin'?'#d9dffe':glint;
    for(let i=0;i<p.count;i++){
      const a=t*.8+i*2.17,x=(i%3-1)*41+12*Math.sin(a),y=-62+Math.floor(i/3)*27+7*Math.cos(a);
      g.save();g.translate(round(x),round(y));g.scale(Math.cos(a)>0?1:-1,1);
      oval('#21516488',0,4,9,3);r(iron,-4,-4,9,8);r(iron,-6,-2,13,4);
      r(color,-4,-3,9,6);r(color,-6,-1,12,3);r(cream,-2,2,6,1);
      r(cream,-3,-2,5,1);r(ink,4,-1,2,2);r(color,-3,-5,4,2);
      const flap=round(Math.sin(t*5+i));
      for(let j=0;j<4;j++)r(color,-10+j,-3+flap+j,1,7-2*j);
      r(iron,-2,0,1,1);r(iron,0,-1,1,1);r(iron,1,1,1,1);
      r('#b5edee',-12,3,5,1);r('#b5edee',-12,-4,4,1);g.restore();
    }
    framed(wood,21,-21,27,14,sun);
    for(let i=0;i<7;i++)r(i<p.feed?sun:shade,24+i*3,-17,2,6);
    for(let i=0;i<3;i++)framed(i<p.nights?green:iron,-47+i*9,-18,8,8,cream);
    status(g,0,-19,job,day);
  }
  function compost(g,v,t,day){
    const {r,framed}=brush(g),job=v.stationJobs?.['compostBin:0'];
    for(const x of [-29,22])framed(wood,x,-26,7,26,sun);
    framed(shade,-23,-27,46,9,amber);
    for(let i=0;i<(v.waste||0);i++)r([green,amber,'#c5d562'][i%3],-20+(i*13%38),-23-(i%4),4,3);
    if(job?.ready>day)for(let i=0;i<3;i++)steam(g,-14+i*14,-25,t+i*.31);
    framed(ink,-14,-15,28,9,amber);r(green,-12,-12,v.waste||0,4);
    status(g,0,-30,job,day);
  }
  const render={shed,mill,pond,compostBin:compost};
  function draw(g,s,t){
    const v=s.village;
    for(const l of ValeSul.lots(v)){
      if(!l.built||!render[l.id])continue;
      const x=l.c*32+16*l.w,y=(l.r+l.h)*24;
      const m=g.getTransform();
      if(m.a*(x+l.w*16)+m.e<0||m.a*(x-l.w*16)+m.e>g.canvas.width||
         m.d*y+m.f<0||m.d*(y-100)+m.f>g.canvas.height)continue;
      g.save();g.translate(x,y);render[l.id](g,v,t,s.day);g.restore();
    }
  }
  const turning=(v,day)=>[0,1,2,3].some(i=>v.stationJobs?.['mill:'+i]?.ready>day);
  globalThis.ArteIndustria={draw,preview,turning};
})();
