// Fachadas da praça alta. As coordenadas seguem as soleiras, os anexos
// e o mecanismo do relógio, que continuam sendo atores independentes.
(()=>{
  'use strict';
  const cache=new Map(),ink='#281a19',brass='#bd8036',sun='#ffe39a',oak='#794120';
  function construir(p){
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=p.w*3;cv.height=p.h*3;g.scale(3,3);g.translate(-p.x,-p.y);
    const chapel=p.id==='predio-templo';
    const stones=chapel?['#b39369','#c19f71','#bfa37e','#cfb183']:['#9a8a76','#a99b85','#a69983','#baa990'];
    const light=chapel?'#fce2b1':'#ebd6ab',shade=chapel?'#7a5331':'#665345';
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    function path(pts){
      g.beginPath();for(const pt of pts)g.lineTo(...pt);
    }
    function poly(c,...pts){path(pts);g.closePath();g.fillStyle=c;g.fill();}
    function stroke(c,w,...pts){
      path(pts);g.lineWidth=w;g.strokeStyle=c;g.lineJoin='round';g.stroke();
    }
    function circle(c,x,y,r){
      g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
    function beam(...pts){
      stroke(ink,4,...pts);stroke(oak,2.7,...pts);
      stroke(brass,1.45,...pts);stroke(sun,.55,...pts.map(([x,y])=>[x,y-.52]));
    }
    function block(x,y,w,h,n){
      box(ink,x,y,w,h);box(stones[n%4],x+.45,y+.42,w-.9,h-.77);
      box(light,x+.48,y+.46,w-.96,.65);box(light,x+.5,y+.8,.6,h-1.5);
      box(shade,x+w-1.7,y+1.1,1.2,h-1.5);box(shade,x+1,y+h-1.1,w-1.6,.77);
      if(n%3===1)box('#fff5cc66',x+w*.3,y+1.8,w*.26,.57);
      if(n%4===3)box('#60432f66',x+w*.24,y+h*.63,.93,.66);
    }
    function wall(x,y,w,h){
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();box(ink,x,y,w,h);
      for(let j=0;j<h/5;j++)for(let i=0;i<w/10+1;i++)
        block(x+i*10-(j%2)*5,y+j*5,10.25,5.2,(i*7+j*3+(i*j)%3));
      box('#3a231d59',x,y,w,4);box('#331d1744',x+w-4,y,4,h);
      g.restore();
    }
    function pillar(x,y,end,w=10){
      const count=Math.ceil((end-y)/7),step=(end-y)/count;
      box(ink,x-w/2-1,y,w+2,end-y);
      for(let i=0;i<count;i++)block(x-w/2,y+i*step,w,step+.2,i);
      for(const b of [y,end-6]){
        block(x-w/2-1,b,w+2,6,3);block(x-w/2-2,b,w+4,3,2);
      }
    }
    // As duas águas mantêm a densidade das telhas, inclusive nas mansardas.
    function roof(a,b,c,d,low=false){
      g.save();path([a,b,c,d]);g.closePath();g.clip();box('#121829',p.x,p.y,p.w,p.h);
      const tiles=low?['#12233d','#163057','#203965','#152d50']:['#1a3a67','#234883','#28538a','#16345f'];
      const lerp=(u,v,f)=>[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f];
      const n=Math.max(2,Math.round((c[1]+d[1]-a[1]-b[1])/9));
      for(let j=0;j<n;j++){
        const left=lerp(a,d,j/n),right=lerp(b,c,j/n),l=lerp(a,d,(j+1)/n),r=lerp(b,c,(j+1)/n);
        const m=Math.max(2,Math.round((right[0]-left[0])/5));
        for(let i=-1;i<m;i++){
          const t=(i+j%2*.5)/m,q=t+.96/m;
          const u=lerp(left,right,t),v=lerp(left,right,q),s=lerp(l,r,t),e=lerp(l,r,q);
          poly(tiles[(i+5+j*7+(i*j%3))%4],u,v,e,s);
          stroke('#0b1428',.77,s,e);stroke('#0a1329',.44,u,s);
          stroke('#09152a88',.96,u,v);
          stroke(low?'#375a7c':'#4976aa',.63,lerp(u,s,.72),lerp(v,e,.72));
          if((i+j)%4===0)stroke('#7095aa',.53,lerp(u,s,.65),lerp(u,s,.46));
        }
      }
      const veil=g.createLinearGradient(a[0],a[1],d[0],d[1]);
      veil.addColorStop(0,'#95c7f42b');veil.addColorStop(.65,'#01091d08');veil.addColorStop(1,'#040f26a5');
      box(veil,p.x,p.y,p.w,p.h);
      g.restore();
      stroke('#150d0d99',3.2,[d[0],d[1]+2.6],[c[0],c[1]+2.6]);
      beam(d,a,b,c);beam(d,c);
    }
    function spire(x,y){
      block(x-3,y-4,6,5,3);poly(ink,[x-3,y-4],[x,y-14],[x+3,y-4]);
      poly(brass,[x-2,y-4],[x,y-13],[x+1.7,y-4]);box(sun,x-1,y-9,1,5);
      circle(ink,x,y-13,1.8);circle(sun,x,y-13,1.1);
    }
    function gable(x,y,w,h){
      const a=[x-w,y+h],b=[x,y],c=[x+w,y+h];
      poly('#dec290',a,b,c);beam(a,c);beam(b,[x,y+h]);
      for(const s of [-1,1])beam([x,y+h],[x+s*w*.48,y+h*.52]);
      stroke(ink,7,a,b,c);stroke('#1e3d69',5,a,b,c);beam(a,b,c);
      stroke('#321609a8',1.5,[a[0]+5,a[1]-1],[x,y+6],[c[0]-5,c[1]-1]);
    }
    function window(x,y,w,h){
      const r=w/2;
      const pts=[[x-r,y+h],[x-r,y+r],[x-r*.73,y+r*.5],[x,y],[x+r*.73,y+r*.5],[x+r,y+r],[x+r,y+h]];
      stroke(ink,5,...pts);stroke(brass,3,...pts);stroke(sun,1.4,...pts);
      poly('#271932',...pts);g.save();path(pts);g.clip();
      for(let j=0;j<4;j++)for(let i=-2;i<2;i++){
        const u=x+i*w/4,v=y+j*h/4;
        const color=['#2d418f','#0d70ba','#3565b2','#552a8e'][(i+2+j)%4];
        box(color,u+.52,v+.5,w/4-.92,h/4-.92);
        box('#80effa',u+1,v+1,.65,h*.11);box('#683b21',u,v,1,h/4);
      }
      stroke(brass,2,[x,y+2],[x,y+h]);stroke(sun,.75,[x,y+3],[x,y+h-1]);
      stroke(brass,2,[x-r,y+h*.48],[x+r,y+h*.48]);
      for(const d of [-1,1]){
        poly('#ffd86a',[x+d*w*.21,y+4],[x+d*w*.3,y+h*.32],[x+d*w*.16,y+h*.43],[x+d*w*.1,y+h*.34]);
        box('#efa824',x+d*w*.23-1,y+h*.55,2,h*.28);
        box('#fffaaf',x+d*w*.23-.62,y+h*.55,1.24,h*.22);
      }
      g.restore();block(x-r-3,y+h,w+6,3,3);
    }
    function banner(x,y,w,h){
      for(const [i,c] of [ink,'#ecb753','#123065'].entries()){
        const k=i*1.2,r=w/2-k;
        poly(c,[x-r,y+k],[x+r,y+k],[x+r,y+h*.72],[x,y+h-k],[x-r,y+h*.72]);
      }
      box('#244884',x-w*.25,y+3,w*.3,h*.64);
      for(const [a,b] of [[-.17,.32],[.17,.32],[0,.59]]){
        const u=x+a*w,v=y+b*h;
        poly('#f5a71c',[u-2.7,v],[u-.7,v-1],[u,v-3],[u+1,v-1],[u+2.7,v],[u+1,v+1],[u,v+3],[u-1,v+1]);
        box('#fff49d',u-1,v-1,1.6,1.6);
      }
      beam([x-w/2,y],[x+w/2,y]);
    }
    function lamp(x,y){
      box(ink,x-2.8,y,5.6,8);box('#aa5021',x-2,y+1,4,6);box('#ffbe33',x-1.5,y+1,3,4);
      box('#fffac4',x-.7,y+1,1.4,3);circle(brass,x,y-1,1);
      const halo=g.createRadialGradient(x,y+3,0,x,y+3,10);
      halo.addColorStop(0,'#ffe485ae');halo.addColorStop(.34,'#ff8d2464');halo.addColorStop(1,'#ec6b0a00');
      box(halo,x-10,y-7,20,20);
    }
    function belfry(x,y,w,h){
      wall(x-w/2,y,w,h);box(ink,x-w*.29,y+6,w*.58,h-8);circle(ink,x,y+7,w*.29);
      for(const s of [-1,1])pillar(x+s*(w/2-2),y,y+h,6);
      block(x-w/2-2,y+h-4,w+4,5,3);
      gable(x,y-9,w*.45,10);
      poly('#ad6517',[x-3,y+7],[x+3,y+7],[x+4,y+14],[x+6,y+16],[x-6,y+16],[x-4,y+14]);
      box('#6b3b1d',x-1,y+2,2,5);box('#c08a41',x-1,y+3,.75,3);
      circle(brass,x,y+8,3);box(sun,x-2,y+7,1.25,7);box('#ffcd60',x-5,y+15,10,1);
      stroke('#673416',.75,[x-4,y+13.7],[x+4,y+13.7]);
      box('#ffc55d',x-2,y+12,5,.7);box('#ffea9e',x-1,y+6,2,.7);
      circle(brass,x,y+17,1.6);
    }
    if(chapel){
      wall(293,121,174,87);wall(442,160,35,48);
      for(const x of [293,341,360,443,475])pillar(x,126,208,6);
      for(let i=0;i<16;i++)block(302+i*11,206,11,4.5,i);
      roof([336,69],[398,87],[362,146],[292,120]);
      // As pilastras e os vitrais seguem a perspectiva do telhado da nave.
      for(let i=0;i<5;i++){
        const x=300+i*14,y=128+i*5;
        window(x,y,8,Math.max(17,163-y));
        box('#08154451',x-4,y+3,8,162-y);
        if(i<4)pillar(x+7,y+1,167,3.5);
      }
      roof([396,87],[443,79],[475,144],[417,157],true);
      roof([420,139],[462,140],[485,168],[442,173]);
      window(467,174,10,26);
      wall(370,76,59,139);
      roof([395,19],[405,19],[424,61],[376,61]);
      for(const s of [-1,1])spire(400+20*s,59);
      belfry(400,59,39,28);banner(400,12,17,20);
      gable(400,91,36,43);
      wall(377,133,46,74);
      window(400,111,19,33);
      for(const s of [-1,1]){
        pillar(400+23*s,124,215,10);
        block(394+23*s,151,12,4,3);
        lamp(400+23*s,186);
        roof([400+33*s-5,148],[400+33*s+5,148],[400+47*s+9,178],[400+47*s-9,178],s>0);
        banner(400+48*s,179,17,32);
      }
      stroke(ink,9,[377,183],[384,169],[400,156],[416,169],[423,183]);
      stroke('#1b4176',7,[377,183],[384,169],[400,156],[416,169],[423,183]);
      beam([377,183],[384,169],[400,156],[416,169],[423,183]);
      box(ink,390,177,20,38);
    }else{
      wall(781,145,178,76);
      for(let i=0;i<16;i++)block(781+i*11,217,11,5,i);
      box('#c5a16b',781,151,178,25);
      for(let x=780;x<960;x+=13)beam([x,148],[x,175]);
      beam([781,174],[958,174]);
      roof([774,84],[856,84],[846,151],[781,151]);
      roof([884,91],[955,91],[966,151],[894,151],true);
      for(const [x,y] of [[774,84],[955,91]])spire(x,y);
      for(const x of [781,956])pillar(x,152,221,7);
      for(const x of [809,930]){
        gable(x,119,23,31);spire(x,122);
        for(const d of [-1,1]){
          pillar(x+d*21,149,176,4);
          beam([x+d*9,169],[x+d*18,153]);
        }
        window(x,144,14,22);
        for(const d of [-1,1])beam([x+d*10,168],[x+d*10,149]);
        block(x-20,166,40,4,3);
        for(let i=-3;i<=3;i++)block(x+i*5-1.5,170,3,6,3);
      }
      wall(840,94,60,130);
      roof([866,12],[875,12],[897,68],[844,68]);
      belfry(871,67,42,28);banner(871,10,19,23);
      for(const s of [-1,1])spire(871+22*s,68);
      gable(871,94,29,27);
      box('#9f7442',847,117,47,19);
      for(const s of [-1,1]){
        pillar(870+27*s,115,224,9);
        beam([871+20*s,136],[871+20*s,118]);
      }
      beam([848,138],[892,138]);window(870,143,16,22);
      for(const s of [-1,1]){
        beam([870+10*s,163],[870+21*s,142]);
        block(869+18*s,157,4,7,2);
      }
      block(846,165,48,4,2);
      for(let x=848;x<895;x+=5)block(x,169,3.5,8,3);
      block(846,177,48,4,3);banner(870,163,18,18);
      banner(949,180,15,32);box(ink,857,189,24,36);
      for(const [r,c] of [[16,ink],[15,brass],[14,sun],[13,oak]])circle(c,871.5,124.5,r);
    }
    return globalThis.SoloCidade?.relevo?.(cv)??cv;
  }
  function desenhar(ctx,p){
    if(!cache.has(p.id))cache.set(p.id,construir(p));
    ctx.save();ctx.scale(1536/1250,1024/833);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cache.get(p.id),p.x,p.y,p.w,p.h);ctx.restore();
  }
  function mostrador(ctx){
    ctx.save();ctx.translate(871.5,124.5);ctx.scale(1.35,1.24);
    ctx.fillStyle='#f4dfb0';ctx.beginPath();ctx.arc(0,0,12.5,0,Math.PI*2);ctx.fill();
    for(let j=0;j<60;j++){
      ctx.fillStyle=j%5?'#b39768':'#5c3b24';
      ctx.fillRect(j%5?-.17:-.52,-11.9,j%5?.34:1.04,j%5?.86:j%15?2:3.1);
      ctx.rotate(Math.PI/30);
    }
    ctx.restore();
  }
  globalThis.MonumentosCidade={desenhar,mostrador};
})();
