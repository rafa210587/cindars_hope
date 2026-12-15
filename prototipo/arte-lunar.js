// Luz, cultivo e criatura usam a mesma malha da instalação e não avançam o calendário.
(()=>{
  'use strict';
  const ink='#22203e',plum='#584d95',blue='#547cdb',sky='#8de7ff',light='#fff6cf',brass='#da8e43',gold='#ffd76a',green='#408a71',mint='#9fe8a4';
  const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function px(g,c,x,y,w=1,h=1){
    g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function star(g,x,y,c){
    px(g,c,x-2,y,5);px(g,c,x,y-2,1,5);px(g,light,x,y);
  }
  function glow(g,x,y,size){
    for(const r of [size,Math.round(size*.68),Math.round(size*.36)]){
      g.fillStyle='#99caff28';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
  }
  function orchid(g,p,x,y,t){
    const age=p.age||0,open=!!p.bloom;
    g.save();g.translate(Math.round(x),Math.round(y));
    if(p.zone==='greenhouse'&&p.slot>=4)g.scale(.75,.75);
    const wave=reduced()?0:Math.sin(t*2+x),pulse=wave>0;
    px(g,'#35232d99',-7,-2,15,4);
    if(!age){
      for(const i of [-4,3]){
        px(g,ink,i-1,-3,5,4);px(g,blue,i,-2,3,2);px(g,sky,i+1,-2,2);
      }
      g.restore();return;
    }
    const h=age>=6?17:3+age*2;
    px(g,ink,-1,-h,3,h+1);px(g,mint,0,-h,1,h);
    for(const side of [-1,1]){
      for(let j=0;j<Math.min(7,age+3);j++){
        const u=j*side,v=-j-(side>0?2:0);
        px(g,ink,u-1,v-1,3,4);px(g,green,u,v,1,3);px(g,mint,u,v,1);
      }
    }
    if(age<3){g.restore();return;}
    px(g,green,-1,-h,3,h);px(g,mint,0,-h,1,h);
    g.translate(Math.round(wave),-h);
    if(!open){
      px(g,ink,-3,-4,7,8);px(g,ink,-1,-6,3,11);
      px(g,age===6?blue:green,-2,-3,5,6);px(g,age===6?sky:mint,-1,-5,2,6);
      if(age===6){px(g,light,-1,-5,2,2);star(g,5,-5,sky);}
    }else{
      glow(g,0,-1,pulse?15:12);
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        // Pétalas laterais largas, sépalas azul-escuras e labelo em creme.
        px(g,ink,2,-7,5,11);px(g,ink,5,-9,4,9);px(g,ink,7,-7,4,5);
        px(g,plum,3,-6,4,9);px(g,blue,5,-8,3,9);px(g,sky,7,-6,3,4);
        px(g,blue,3,-5,5,5);px(g,sky,5,-4,4,3);px(g,light,6,-5,2,2);
        px(g,light,6,-8,2,2);px(g,light,8,-6,2,2);
        px(g,ink,3,0,6,5);px(g,ink,5,2,3,5);
        px(g,blue,3,1,5,3);px(g,sky,5,3,2,3);
        px(g,light,2,-2,3,3);px(g,gold,2,0);
        g.restore();
      }
      px(g,ink,-3,-9,7,7);px(g,blue,-2,-10,5,8);px(g,sky,-1,-9,3,7);px(g,light,0,-9,1,4);
      px(g,ink,-3,-2,7,7);px(g,light,-2,-2,5,7);px(g,light,-1,4,3,2);
      px(g,brass,-1,0,3,3);px(g,gold,0,0,2,2);
      star(g,pulse?-11:10,pulse?-8:-11,sky);
    }
    g.restore();
  }
  function lens(g,x,y,t){
    g.save();g.translate(x,y);
    px(g,ink,-11,-3,22,5);px(g,brass,-9,-3,18,3);px(g,gold,-7,-4,14,2);
    px(g,ink,-4,-17,8,14);px(g,plum,-3,-15,6,11);px(g,sky,-2,-14,2,9);
    for(const a of [-14,-9]){px(g,ink,-6,a,12,4);px(g,gold,-5,a+1,10,2);}
    glow(g,0,-23,17);
    for(let i=-10;i<=10;i++){
      const w=Math.round(Math.sqrt(103-i*i));
      px(g,ink,-w-1,-24+i,w*2+3);
      px(g,i<0?gold:brass,-w,-24+i,w*2+1);
      if(w>4)px(g,i<-3?blue:plum,3-w,-24+i,2*w-5);
    }
    for(let j=-6;j<=6;j++){
      const w=Math.round(Math.sqrt(39-j*j));
      px(g,sky,-w,-24+j,Math.max(1,Math.round(w*.75)));
    }
    star(g,3,-24+Math.sin(t*2),light);px(g,light,-3,-35,5,2);g.restore();
  }
  function moth(g,x,y,t,active,pet){
    g.save();g.translate(Math.round(x),Math.round(y));
    const flap=active?Math.round(3+Math.sin(t*12)*2):0;
    glow(g,0,2,active?12:5);
    for(const d of [-1,1]){
      g.save();g.scale(d,1);
      const w=2+flap;
      px(g,ink,1,-4,w+2,7);px(g,ink,w,-6,3,7);px(g,ink,1,2,w+1,5);
      if(active&&flap>=2){
        px(g,ink,w+1,-8,3,6);px(g,sky,w+1,-7,2,4);
        px(g,ink,w-1,4,3,4);px(g,blue,w,5,1,2);
      }
      px(g,plum,1,-3,w+1,6);px(g,sky,w,-5,2,5);px(g,blue,2,2,w,4);
      px(g,light,w-1,-2,2,2);px(g,gold,2,3,2,2);px(g,light,2,-7);px(g,ink,1,-6,1,2);
      g.restore();
    }
    px(g,ink,-2,-4,5,10);px(g,light,-1,-3,3,3);px(g,brass,-1,1,3,4);px(g,gold,-1,3,3,3);
    if(pet){px(g,'#ed6676',-3,-11,7,2);px(g,'#ffaf9e',-2,-12,2);px(g,'#ffaf9e',1,-12,2);px(g,'#ed6676',-1,-9,3,2);}
    g.restore();
  }
  function draw(g,s,t){
    const v=s.village,l=v.lunar?.lens;
    if(!l||v.anexo||!globalThis.AgriculturaLunar)return;
    const glass=l.area==='greenhouse';
    if(glass?FazendaVisual.room(s)!=='greenhouse'||v.glassRoom!==l.room:v.farmArea!==l.area||FazendaVisual.room(s))return;
    if(reduced())t=0;
    const cells=AgriculturaLunar.lensCells(l),x=glass?1181:l.x,y=glass?220:l.y;
    const show=v.lunar.moth,active=show&&s.hour>=18&&s.hour<23&&!['Chuva','Tempestade'].includes(v.weather);
    g.save();
    if(!glass)for(const p of cells){
      for(const sign of [-1,1]){
        if(Math.abs(p.x-x)===64)px(g,'#a4deff99',p.x+sign*11,p.y+7,2);
        if(Math.abs(p.y-y)===48)px(g,'#a4deff99',p.x-4,p.y+sign*9,9);
      }
    }
    for(const [i,p] of v.plots.entries()){
      if(!glass&&(!active||p.seed!==AgriculturaLunar.seed))continue;
      if(glass&&(p.zone!=='greenhouse'||!cells.some(c=>c.slot===p.slot)))continue;
      const site=FazendaVisual.location(i,s);if(!site)continue;
      const X=site.x*1500,Y=(site.soilY??site.y)*1000;
      if(glass){px(g,ink,X-4,Y+5,9,4);px(g,sky,X-3,Y+6,7,2);}
      if(!active||p.seed!==AgriculturaLunar.seed||p.bloom)continue;
      if(p.age===6)star(g,X,Y-31,gold);
      else if(!p.watered){px(g,ink,X-2,Y-27,5,6);px(g,sky,X-1,Y-27,3,5);px(g,light,X,Y-28);}
    }
    lens(g,x,y,t);
    if(show){
      const dx=s.x*1500-x,dy=s.y*1000-y,follow=active&&Math.hypot(dx/32,dy/24)<=6;
      const mx=follow?x+dx+16+Math.sin(t*1.7)*4:x-12,my=follow?y+dy-24+Math.cos(t*2.3)*4:y-23;
      moth(g,mx,my,t,active,show.pet===s.day);
    }
    g.restore();
  }
  globalThis.ArteLunar={draw,orchid};
})();
