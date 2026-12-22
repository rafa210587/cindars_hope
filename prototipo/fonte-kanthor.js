// Deuses de Vaalara §5. O monumento ocupa a mesma base da fonte-central.
// Malha local de meio pixel da pintura urbana. Água e reflexos ficam independentes.
(()=>{
  'use strict';
  const ink='#251f23',deep='#393941',steel='#60616a',mid='#898a89',light='#c4c2ae',pearl='#eee4c6';
  const bronze='#805023',gold='#daa142',shine='#ffdf86',dark='#29232a';
  let relief;
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const inlays=[[-48,295,'senya','#e17b57'],[0,304,'alihana','#dadfdd'],[48,295,'nyx','#a58bc8']];
  function lunarInlay({oval,dot}){
    // As três luas ficam embutidas na fiada frontal, sem ocultar o jardim.
    for(const [x,y,,c] of inlays){
      oval(x,y+1,9,8,ink);oval(x,y,8,7,bronze);oval(x,y-1,7,6,gold);
      oval(x,y,6,5,'#16243a');oval(x,y,4,4,c);
      if(x)oval(x+Math.sign(x)*2,y-1,3,3,'#16243a');
      dot(x-5,y-5,shine,4);dot(x-1,y+5,gold,3);
    }
  }
  function tools(g){
    function dot(x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function line(x,y,u,v,c,w=1){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w,w);
    }
    function oval(x,y,w,h,c){
      for(let j=-h;j<=h;j++){
        const r=Math.round(w*Math.sqrt(1-j*j/(h*h)));
        dot(x-r,y+j,c,r*2+1);
      }
    }
    function poly(c,...p){
      const ys=p.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const cut=[];
        for(let i=0;i<p.length;i+=2){
          const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
          if((a>y)!==(b>y))cut.push(Math.round(p[i]+(y-a)*(p[j]-p[i])/(b-a)));
        }
        cut.sort((a,b)=>a-b);
        for(let i=0;i<cut.length;i+=2)dot(cut[i],y,c,cut[i+1]-cut[i]+1);
      }
    }
    return {dot,line,oval,poly};
  }
  // O topo, o bisel e as juntas compartilham os mesmos ângulos na elipse.
  function cantaria({oval,line,dot},y,w,h,altura,n){
    oval(0,y+altura+3,w+1,h,ink);
    oval(0,y+altura+1,w,h,'#574940');
    oval(0,y+altura-2,w,h,'#887c69');
    oval(0,y+4,w,h,'#564d43');
    oval(0,y+1,w,h,'#a6977c');
    oval(-1,y-1,w-2,h-1,'#d7c29b');
    oval(0,y,w-6,h-4,'#a89b81');
    for(let i=0;i<n*2;i++){
      const a=Math.PI*i/n,x=Math.cos(a)*w,v=Math.sin(a)*h;
      line(x*.86,y+v*.86,x,y+v,'#635445',2);
      line(x*.86-1,y+v*.86-1,x-1,y+v-1,light);
      if(i>n)continue;
      line(x,y+v+1,x,y+v+altura+1,'#362f2e',2);
      line(x+2,y+v+3,x+2,y+v+altura-2,'#c5b897');
      const q=a+1.5/n;
      if(i<n)dot(w*Math.cos(q),y+h*Math.sin(q)+5,'#b8ac91',1+i%3,2);
    }
  }
  function canteiro({oval,dot},w,h,y,centro,period){
    const folhas=[['#264523','#648a31','#9ac652','#49803a'],['#1c3819','#607820','#819824','#455a19'],
      ['#592a1c','#973c1e','#de872d','#af5620'],['#355368','#708fa1','#bdd4e3','#89abbc']][period];
    const flores=[['#fb95ab','#e490cb','#fce3ee','#fff6ce'],['#e7ad36','#e07237','#e8e0c3','#ffd454'],
      ['#c95023','#db7124','#df8634','#ffbc48'],['#dbeefa','#cee5ee','#fbffff','#e4f4ff']][period];
    let s=centro?421:723;
    const rnd=n=>Math.floor((s=(Math.imul(s,1664525)+1013904223)>>>0)*n/4294967296);
    for(let i=0;i<130;i++){
      // As duas laterais avançam do fundo para a frente para que os
      // tufos não cubram as flores do lado poente.
      const a=-Math.PI/2+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/65,r=.95+rnd(12)/100;
      const x=Math.round(Math.cos(a)*w*r),v=Math.round(y+Math.sin(a)*h*r);
      if(centro&&Math.abs(x)<16&&v>y)continue;
      oval(x,v+2,7,5,folhas[0]);
      oval(x-1,v,6,5,folhas[3]);
      for(let j=0;j<10;j++){
        const u=x-6+rnd(11),b=v-5+rnd(7);
        dot(u,b,folhas[rnd(4)],3,3);
        dot(u,b,rnd(2)?folhas[2]:folhas[1],2);
      }
      if(rnd(4)){
        const u=x-4+rnd(7),b=v-rnd(6);
        oval(u,b+1,3,3,folhas[0]);
        oval(u,b,period===3?5:2,2,flores[rnd(4)]);
        dot(u-1,b-2,period===3?'#fff':'#fff3b4',2,2);
      }
    }
  }
  function alberca({oval,dot,line},wet){
    oval(0,224,52,26,'#412d23');
    if(!wet){
      oval(0,225,49,24,'#363238');
      oval(0,228,46,20,'#605651');
      oval(0,231,42,16,'#877663');
      for(const x of [-32,-15,15,32])line(x,222,x+Math.sign(x)*5,239,'#594b42');
      for(const [x,y] of [[-23,235],[29,230],[11,241],[-32,229]]){
        oval(x,y+1,4,2,'#594331');dot(x-2,y-1,'#d58b36',5,2);dot(x,y-2,'#f3bf61',2);
      }
      return;
    }
    oval(0,225,49,24,'#063845');
    oval(0,227,47,22,'#106277');
    oval(0,229,43,19,'#16889f');
    oval(0,230,36,15,'#169db0');
    for(let i=0;i<41;i++){
      const u=Math.round(Math.sin(i*47)*35),v=Math.round(Math.cos(i*23)*14);
      dot(u-2,230+v,i%2?'#49d3d7':'#10697e',2+i%5);
    }
    for(const s of [-1,1]){
      line(s*45,235,s*39,240,'#58e8e9',2);
      line(s*36,241,s*30,243,'#96e9df');
    }
  }
  function scales({dot,line,oval},x,y){
    line(x,y-2,x,y+22,ink,4);line(x+1,y-2,x+1,y+21,gold,2);
    line(x-13,y+2,x+15,y+2,ink,4);line(x-13,y+2,x+15,y+2,shine,2);
    for(const s of [-1,1]){
      const u=x+1+s*12;
      for(const d of [-1,1])line(u,y+4,u+d*5,y+13,bronze,2);
      oval(u,y+14,7,3,bronze);dot(u-6,y+12,shine,13,2);dot(u-4,y+14,gold,9,2);
    }
    oval(x+1,y,3,3,bronze);oval(x+1,y-1,2,2,shine);
    dot(x-5,y+20,bronze,14,4);dot(x-3,y+20,shine,10,2);
  }
  function guardian(p){
    const {dot,line,oval,poly}=p;
    // Manto de pedra e botas sobre o pedestal.
    poly(ink,-30,59,30,56,43,160,5,155,-37,162);
    poly(deep,-26,70,17,97,35,155,-30,155);
    for(const d of [-1,1]){
      const x=d*16;
      oval(x,166,14,5,ink);oval(x,163,12,5,steel);
      dot(x-8,161,light,12,2);
      dot(x-9,123,ink,19,40);dot(x-7,124,steel,14,39);dot(x-5,132,mid,6,28);
      line(x-5,133,x-4,156,light,2);
      oval(x,131,9,7,deep);oval(x-1,129,7,5,mid);dot(x-5,126,light,7,2);
    }
    poly(ink,-20,85,22,85,33,122,0,136,-34,123);
    for(let i=-3;i<=3;i++){
      const u=i*7;poly(i%2?steel:mid,i*5-3,88,i*5+3,88,u+5,130-Math.abs(i)*3,u-6,130-Math.abs(i)*3);
      line(i*5-3,95,u-5,126-Math.abs(i)*3,deep,2);
      line(u-4,127-Math.abs(i)*3,u+4,127-Math.abs(i)*3,gold,2);
    }
    // Placas chanfradas com filetes dourados.
    poly(ink,-34,49,-9,37,12,37,32,49,22,97,-23,97);
    poly(steel,-30,50,0,42,28,49,19,92,-19,92);
    poly(mid,-27,51,-5,47,1,74,-20,82);
    poly(light,-28,52,-16,49,-5,53,-23,59);
    for(let i=0;i<3;i++){
      const y=70+i*7;
      line(-20,y,0,y+7,deep,3);line(0,y+7,19,y,deep,3);
      line(-19,y-1,-1,y+5,light,2);line(0,y+5,18,y-1,mid,2);
    }
    dot(-21,90,ink,43,8);dot(-20,91,bronze,41,4);oval(0,93,6,6,ink);oval(0,92,4,4,gold);dot(-2,89,shine,3,3);
    for(const d of [-1,1]){
      const u=27*d;
      oval(u,58,16,15,ink);oval(u,56,14,13,steel);oval(u-2,53,12,10,mid);
      oval(u-5,50,7,5,light);line(u-6,47,u+1,46,pearl,2);
      line(u-13,60,u,66,deep,3);line(u,66,u+12,60,deep,3);
      line(u-12,60,u,64,gold,2);line(u,64,u+12,59,bronze,2);
    }
    // Espada apoiada na laje.
    poly(ink,-42,101,-30,101,-31,155,-36,168,-42,156);
    poly(light,-40,104,-33,104,-34,156,-36,164,-40,155);
    line(-36,105,-36,157,steel,2);line(-40,108,-39,148,pearl);
    dot(-52,99,ink,32,6);dot(-51,100,gold,30,3);dot(-50,100,shine,18,1);
    dot(-40,81,ink,8,19);dot(-38,82,bronze,4,17);
    oval(-36,102,5,5,bronze);oval(-37,101,3,3,shine);
    for(let i=0;i<4;i++){
      const x=-34-i,y=71+6*i;
      oval(x,y,9,6,ink);oval(x,y-1,8,5,steel);oval(x-2,y-2,5,3,mid);dot(x-6,y-4,light,5,2);
    }
    // Escudo de prata, balança em baixo-relevo.
    for(let j=0;j<61;j++){
      const w=Math.min(23,7+j*2,Math.ceil((61-j)*.9)),x=33,y=70+j;
      for(const [pad,c] of [[0,ink],[2,light],[4,bronze],[6,mid],[8,steel]]){
        if(w>pad)dot(x-w+pad,y,c,(w-pad)*2+1);
      }
      if(w>15)dot(x-w+2,y,pearl,2,1);
    }
    scales(p,32,85);
    // Rosto severo, mechas esculpidas e olhos com incrustação de ouro.
    oval(0,31,17,20,ink);oval(0,29,14,17,steel);oval(-3,29,11,15,mid);
    poly(light,-11,20,1,19,-2,30,-11,32);
    for(const d of [-1,1]){
      line(d*3,29,d*11,26,ink,3);dot(d*7-1,30,gold,5,3);dot(d*7,30,shine,3,2);
      line(d*12,32,d*6,41,deep,3);
    }
    line(-1,30,-3,36,light,2);line(-4,38,5,38,ink,2);
    poly(dark,-17,34,-19,18,-12,10,2,6,15,12,19,24,16,42,11,28,9,20,-4,23,-11,22,-13,35);
    for(let i=0;i<5;i++)line(-15+i*5,18+Math.sin(i)*3,-8+i*5,10+i,steel,2);
    line(-14,24,-10,14,pearl,2);line(-10,14,-4,11,light,2);line(9,15,14,25,light,2);
    line(-9,42,0,48,deep,3);line(0,48,10,40,deep,3);
    for(const d of [-1,1])line(d*16,46,0,61,gold,2);
    oval(0,61,4,5,bronze);oval(-1,60,2,3,shine);
  }
  let ultimaEstacao;
  function sunflowers({line,oval,dot}){
    for(const side of [-1,1])for(const [u,v,h] of [[68,236,26],[78,247,20],[60,264,23],[47,277,14]]){
      const x=u*side,y=v-h;
      line(x,v,x,y,'#263b1e',3);line(x,v-2,x,y,'#879332');
      for(const a of [-1,1]){
        oval(x+a*4,y+10+a,5,3,'#354b18');dot(x+a*5-2,y+9+a,'#98ac37',4,2);
      }
      oval(x,y,9,9,'#663515');
      for(let j=0;j<8;j++){
        const dx=Math.round(6*Math.cos(j*Math.PI/4)),dy=Math.round(6*Math.sin(j*Math.PI/4));
        oval(x+dx,y+dy,3,3,dy>0?'#e58b15':'#ffcf27');
        dot(x+dx-1,y+dy-2,'#fff189',2,2);
      }
      oval(x,y,5,5,'#ab5514');oval(x,y,4,4,'#522817');dot(x-2,y-2,'#d2832b',2,2);
    }
  }
  function build(period,wet){
    const cv=document.createElement('canvas');cv.width=204;cv.height=320;
    const g=cv.getContext('2d');g.translate(104,0);
    const p=tools(g),{oval,dot}=p;
    oval(0,256,98,63,'#281c187a');
    cantaria(p,246,94,57,11,14);
    oval(0,246,86,50,'#413221');
    canteiro(p,74,44,244,false,period);
    cantaria(p,226,61,33,14,9);
    alberca(p,wet);
    // Contorno da bacia com hera baixa, sem obstruir o jato central.
    canteiro(p,65,36,234,true,period);
    if(period===1)sunflowers(p);
    oval(0,213,30,12,ink);
    dot(-27,185,deep,55,28);
    for(let j=-2;j<=2;j++){
      const x=j*10;
      dot(x-4,190,j%2?steel:mid,8,24);
      dot(x-3,190,j<0?light:mid,2,20);
    }
    // As botas terminam em y=171 e a ponta da espada em x=-36.
    cantaria(p,168,42,13,14,9);
    oval(0,168,36,9,steel);
    oval(-2,168,33,6,deep);
    for(const x of [-19,0,19]){
      oval(x,x?207:201,6,5,ink);
      oval(x,x?208:202,4,3,wet?'#3395a5':'#403533');
    }
    guardian(p);
    lunarInlay(p);
    // Pátina irregular e luz sobre as arestas voltadas para cima e à esquerda.
    const pixels=g.getImageData(0,0,cv.width,cv.height),data=pixels.data,raw=data.slice();
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]!==255)continue;
      const x=i/4%cv.width,y=Math.floor(i/4/cv.width);
      const grain=((Math.imul(x+Math.imul(y,127),0x962858b7)>>>16)%17)-8;
      const shade=grain+Math.min(20,Math.max(-21,(raw[i]-raw[i-4-cv.width*4])*.22))+(104-x)*.13;
      for(let c=0;c<3;c++)data[i+c]+=shade;
    }
    g.putImageData(pixels,0,0);
    return cv;
  }
  function draw(g,p,t,hero,day=hero?.day){
    const period=globalThis.AtmosferaRural?.season?.(day||1)||0;
    const wet=!!hero?.adv?.fragments?.includes('water'),key=period*2+Number(wet);
    if(!relief||key!==ultimaEstacao){relief=build(period,wet);ultimaEstacao=key;}
    g.save();g.scale(1536/1250,1024/833);g.translate(p.x,p.y);g.scale(.5,.5);
    g.imageSmoothingEnabled=false;
    g.drawImage(relief,0,0);
    g.translate(104,0);
    if(hero&&(hero.hour>=18||hero.hour<6)){
      const moon=globalThis.CicloLunar?.phase(hero.day).moon;
      const sparkle=motion?.matches?0:Math.round(Math.sin(t*2)*2);
      for(const [u,v,id,color] of inlays){
        if(moon!==id&&moon!=='convergencia')continue;
        g.fillStyle=color;
        g.fillRect(u-5,v+6,11,2);
        g.fillStyle=pearl;
        g.fillRect(u-2+sparkle,v-7,5,2);
        g.fillRect(u+sparkle,v-9,2,6);
      }
    }
    if(!wet){g.restore();return;}
    if(motion?.matches)t=0;
    for(const [x,y,h,w] of [[0,202,34,5],[-19,208,20,3],[19,208,20,3]]){
      for(let i=0;i<h;i++){
        const u=x+Math.round(Math.sin(i*.34-t*6)),k=(i-Math.floor(t*42))%11;
        g.fillStyle='#1683a9';g.fillRect(u-w,y+i,2*w+1,1);
        g.fillStyle='#48dae2';g.fillRect(u-w+1,y+i,w+1,1);
        if(k===0||k===-1){g.fillStyle='#baffff';g.fillRect(u-2,y+i,4,1);}
      }
      for(let i=0;i<7;i++){
        const k=(t*1.7+i/7)%1;
        g.fillStyle=i%2?'#e0ffff':'#5be6ed';
        g.fillRect(x+Math.round((i-3)*4*k),y+h-Math.round(Math.sin(k*3.14)*6),2,2);
      }
    }
    g.restore();
  }
  // A aparição usa a mesma escultura da praça, sem água nem pedestal.
  const apparitions=[];
  function drawOath(ctx,x,y,p,rank){
    if(!apparitions[rank]){
      const cv=document.createElement('canvas');cv.width=120;cv.height=174;
      const g=cv.getContext('2d');g.translate(60,0);
      guardian(tools(g));
      // Metal azulado e ouro, preservando o desenho e a balança do monumento.
      const tones=new Map([[ink,'#101528'],[dark,'#111930'],[deep,'#172742'],
        [steel,'#2c5073'],[mid,'#508eaa'],[light,'#9ddae1'],[pearl,'#fff2ba'],
        [bronze,'#a15b24'],[gold,'#ffbf49'],[shine,'#fff5c5']].map(([a,b])=>
          [parseInt(a.slice(1),16),parseInt(b.slice(1),16)]));
      const pixels=g.getImageData(0,0,120,174),data=pixels.data;
      for(let i=0;i<data.length;i+=4){
        if(!data[i+3])continue;
        const c=tones.get(data[i]*65536+data[i+1]*256+data[i+2]);
        if(c!==undefined){data[i]=c>>16;data[i+1]=(c>>8)&255;data[i+2]=c&255;}
      }
      g.putImageData(pixels,0,0);
      // A borda inferior da aparição se desfaz em faixas de pedra.
      if(rank<3){
        const end=rank===1?86:137;
        g.globalCompositeOperation='destination-out';
        g.fillStyle='#000';
        for(let i=0;i<6;i++){
          g.globalAlpha=(i+1)/7;
          g.fillRect(-60,end-18+i*3,120,3);
        }
        g.globalAlpha=1;g.fillRect(-60,end,120,174-end);
      }
      apparitions[rank]=cv;
    }
    const width=[0,64,72,80][rank],height=Math.round(width*174/120);
    const rise=Math.min(1,p*4),fade=Math.min(1,(1-p)*3.6);
    const top=Math.round(y-[0,78,94,114][rank]+12*(1-rise)**2+3*(1-fade));
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha*=rise*fade*(.88+.12*Math.cos((p-.25)*Math.PI*2));
    const reveal=Math.ceil(height*Math.min(1,.28+rise));
    ctx.drawImage(apparitions[rank],0,0,120,174*reveal/height,Math.round(x)-width/2,top,width,reveal);
    ctx.restore();
  }
  globalThis.FonteKanthor={draw,drawOath};
})();
