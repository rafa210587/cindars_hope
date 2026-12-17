// Peças urbanas na escala da pintura 1250 × 833. As posições, os pés e a
// profundidade continuam vindo de CidadeComponentes, inclusive no editor.
(() => {
  'use strict';
  const wellId='poco-do-curral',density=3,cache=new Map();
  const handles=p=>p.id===wellId||p.tipo==='poste';
  const ink='#2c2021',iron='#34303a',glint='#8a8180',brass='#aa6731',light='#e9ac54';
  function oval(b,x,y,rx,ry,color){
    for(let j=-ry;j<=ry;j++){
      const half=Math.round(rx*Math.sqrt(1-(j/(ry+.4))**2));
      b.box(color,x-half,y+j,2*half+1,1);
    }
  }
  function band(b,y,width,h=5,bronze=false){
    const x=-Math.floor(width/2);
    b.box(ink,x,y,width,h);
    b.box(bronze?brass:iron,x+1,y+1,width-2,h-2);
    b.box(bronze?light:glint,x+2,y+1,width-5,1);
    b.box(bronze?'#ffd678':'#746977',x+3,y+1,2,h-2);
    b.box('#1c182370',-x-4,y+2,3,h-2);
  }
  function base(b,h){
    const tall=h>115;
    b.shade(2,-5,36,10);
    b.shade(0,-3,25,6);
    const shaft=tall?9:8;
    band(b,-h+34,shaft,h-36);
    for(const y of [-h+42,-23])band(b,y,shaft+4,5,true);
    if(tall){
      const knot=-Math.floor(h*.35);
      band(b,knot-6,13,7);band(b,knot,15,4,true);
      for(let i=0;i<8;i++)band(b,knot+3+i,13-Math.floor(i/2),3);
      for(let i=0;i<13;i++)band(b,-h+47+i,14-Math.floor(i/2),3);
      b.box('#b99058',-2,-h+48,2,7);
    }
    for(let i=0;i<10;i++){
      const w=10+Math.round(i*.73);
      band(b,-22+i,w,4);
    }
    band(b,-16,21,6,true);
    b.stone(-11,-11,23,9,1);
    b.box('#513f3d',4,-10,5,7);
    band(b,-5,27,6);
  }
  function crown(b,h){
    const top=-h+1;
    // Volutas de ferro que apoiam a lanterna.
    for(const sign of [-1,1]){
      const curve=[[1,48],[7,44],[9,38],[14,35],[17,37],[16,41],[13,40]];
      for(let j=1;j<curve.length;j++){
        const [x,y]=curve[j-1],[u,v]=curve[j];
        b.line(ink,x*sign-1,top+y-1,u*sign-1,top+v-1,3);
        b.line('#79644e',x*sign-1,top+y-1,u*sign-1,top+v-1);
      }
      b.box(light,14*sign-1,top+36,2,2);
    }
    band(b,top+34,16,7);
    for(let i=0;i<17;i++){
      const w=10-Math.floor(i/6);
      b.box(ink,-w,top+17+i,w*2+1,1);
      b.box('#9f6334',-w+2,top+17+i,w*2-3,1);
      b.box('#e9ae58',-w+3,top+17+i,w*2-6,1);
      b.box('#fbdc95',-w+3,top+17+i,3,1);
      b.box('#482d22',2,top+17+i,2,1);
    }
    band(b,top+31,20,5,true);
    band(b,top+14,28,6);
    for(let j=0;j<10;j++){
      const w=3+j;
      b.box(ink,-w,top+5+j,w*2+1,1);
      b.box('#514550',1-w,top+5+j,w,1);
      b.box(iron,1,top+5+j,w-2,1);
      b.box('#a38d73',2-w,top+5+j,2,1);
    }
    oval(b,0,top+4,4,4,ink);oval(b,-1,top+3,2,2,light);
    b.box('#fff3ad',-2,top+2,2,1);
  }
  function lampLight(g,p,hour,time){
    const dusk=Math.min(1,Math.max(0,hour-17,7-hour));
    if(!dusk)return;

    const flame=.88+.08*Math.sin(time*3.1+p.x)+.04*Math.sin(time*7.6+p.y);
    const y=p.y-p.pe+8.8;
    if(p.pe-p.y>=45){
      g.fillStyle='rgba(255,227,133,'+dusk*flame+')';
      for(const side of [-1,1])g.fillRect(side*6.3-1.2,y+5,2.5,4);
    }
    const k=dusk*flame,r=13+flame*2;
    const halo=g.createRadialGradient(0,y,0,0,y,r);
    halo.addColorStop(0,'rgba(255,233,151,'+.78*k+')');
    halo.addColorStop(.33,'rgba(255,184,67,'+.36*k+')');
    halo.addColorStop(1,'rgba(246,159,45,0)');
    g.fillStyle=halo;g.fillRect(-r,y-r,r*2,r*2);
    g.fillStyle='rgba(255,246,173,'+k+')';
    g.fillRect(-1.8,y-1.7,2,3.5);g.fillRect(1.35,y-1.7,.6,3.5);
  }
  // As juntas acompanham a curva do poço. As pedras laterais ficam mais
  // estreitas que as frontais na projeção.
  function masonry(b){
    b.shade(4,-19,144,24);
    b.shade(0,-15,119,17);
    const colors=['#948473','#897565','#a19582','#8e8075','#a48c74'];
    for(let i=-57;i<=57;i++){
      const angle=Math.asin(i/57),arc=Math.round(17*Math.cos(angle));
      for(let row=2;row>=0;row--){
        const u=(angle+1.6)*5+row*.53;
        const joint=u-Math.floor(u),n=(Math.floor(u)+3*row)%5;
        const y=-48+arc+row*10+(n===3?1:0);
        b.box(ink,i,y,1,13);
        if(joint<.1||Math.abs(i)>55)continue;
        b.box(colors[n],i,y+1,1,9);
        b.box('#d1b890',i,y+1,1,1);
        if(joint<.23)b.box('#c7b29b',i,y+2,1,6);
        if(joint>.83)b.box('#604c45',i,y+3,1,7);
        if((i+row*5)%7===0)b.box('#54434488',i,y+5,1,2);
        if(i>33||i<-46)b.box('#27193256',i,y+1,1,9);
        if(row===2&&i%13<3)b.box('#5f652d90',i,y+8,1,3);
      }
    }
    oval(b,0,-48,58,19,ink);
    oval(b,0,-48,56,17,'#b9a385');
    oval(b,0,-48,53,15,'#ddc099');
    for(let i=0;i<18;i++){
      const a=(i+.4)*Math.PI/9;
      b.line('#463337',55*Math.cos(a),-48+17*Math.sin(a),40*Math.cos(a),-48+10*Math.sin(a),2);
    }
    oval(b,0,-48,43,12,'#32262c');
    oval(b,0,-45,40,8,'#163441');
    oval(b,0,-43,37,6,'#23596a');
    for(let i=0;i<5;i++)b.box('#569296',-29+i*12,-46+i%3*2,6+i,1);
  }
  function windlass(b){
    for(const x of [-50,39]){
      b.wood(x,-94,12,51,2);
      b.box('#492620',x+8,-90,3,43);
      b.box(brass,x,-51,12,4);
      b.box(light,x+2,-51,6,1);
      b.line(ink,x+3,-73,x+(x<0?19:-12),-89,5);
      b.line('#bd783a',x+4,-73,x+(x<0?20:-11),-89,2);
    }
    b.wood(-53,-78,108,10);
    for(let i=-20;i<1;i+=3){
      b.box('#623b22',i,-79,4,13);b.box('#d9a456',i,-78,2,11);
      b.box('#ffe099',i,-77,2,3);
    }
    b.box(ink,-12,-67,4,17);b.box('#ebba6d',-11,-67,2,17);
    for(const u of [-45,45]){
      oval(b,u,-73,6,6,ink);oval(b,u,-73,4,4,brass);oval(b,u-1,-74,2,2,light);
    }
    b.line(ink,53,-74,57,-61,5);b.line(glint,54,-73,58,-60,2);
    b.wood(55,-61,11,7);
    // Balde com aduelas, cintas e alça própria.
    for(const u of [-19,-1])b.line(iron,-11,-64,u,-54,2);
    for(let i=0;i<15;i++){
      const w=10-Math.floor(i/5);
      b.box(ink,-10-w,-55+i,w*2+1,1);
      for(let x=2-w;x<w-1;x++)b.box((x+12)%5?'#b06d31':'#6e3a20',x-10,-55+i,1,1);
    }
    oval(b,-10,-55,11,4,ink);oval(b,-10,-55,9,2,'#396672');
    for(const y of [-52,-45]){b.box(iron,-19,y,19,3);b.box(glint,-17,y,10,1);}
  }
  function canopy(b){
    b.wood(-58,-90,117,9,1);
    const slate=['#67596a','#635b6c','#584f61','#716376'];
    for(let row=0;row<3;row++){
      const w=53+row*5;
      const y=-114+row*10;
      for(let x=-w;x<=w;x++){
        const k=x+w+row%2*7,u=k%14,j=Math.floor(k/14);
        const h=11+Math.min(3,u,13-u);
        b.box('#261c29',x,y,1,h);
        if(u&&Math.abs(x)<w-1){
          b.box(slate[(j+3*row)%4],x,y+1,1,h-3);
          b.box('#968897',x,y+h-4,1,1);b.box('#21193255',x,y+1,1,3);
          if((k+row*6)%17===0)b.box('#b5a6a333',x,y+5,1,2);
          if(u<3)b.box('#9b8b93',x,y+2,1,h-6);
          if(u>11)b.box('#342838',x,y+2,1,h-5);
        }
      }
    }
    for(let i=-52;i<50;i+=13){
      b.box(ink,i,-119,14,7);b.box('#665b69',i+1,-118,12,5);b.box('#aa9391',i+2,-118,9,1);
      b.box('#403442',i+10,-116,2,3);
    }
    for(const u of [-50,50]){
      oval(b,u,-116,5,5,ink);oval(b,u,-116,4,4,'#876950');
      oval(b,u-1,-117,2,2,'#c69759');
    }
  }
  function wings(b,h){
    for(const side of [-1,1]){
      const x=side*19,y=-h+26;
      b.line(ink,0,y+3,x,y+10,5);
      b.line(brass,0,y+4,x,y+11,2);
      b.box(ink,x-9,y+8,19,5);
      b.box(glint,x-7,y+9,14,1);
      oval(b,x,y+23,9,15,ink);
      oval(b,x,y+22,6,11,brass);
      oval(b,x,y+21,4,9,'#efb554');
      b.box('#ffdb85',x-3,y+15,3,12);
      b.box(iron,x+1,y+13,2,18);
      b.box(ink,x-5,y+34,11,4);
    }
  }
  function sprite(p){
    const well=p.id===wellId,h=(p.pe-p.y)*density;
    const key=well?'well':'post'+h;
    if(cache.has(key))return cache.get(key);
    const canvas=document.createElement('canvas');
    canvas.width=well?160:66;canvas.height=well?138:h+18;
    const x=canvas.width/2,y=canvas.height-10;
    const g=canvas.getContext('2d');g.translate(x,y);
    const b=ModulosCenario.brush(g);
    if(well){masonry(b);windlass(b);canopy(b);}
    else{
      oval(b,0,-3,17,9,ink);
      oval(b,-1,-5,16,7,'#735a47');
      oval(b,-2,-6,14,5,'#b39570');
      base(b,h);if(h>=135)wings(b,h);crown(b,h);
    }
    const layer={canvas,x,y};
    cache.set(key,layer);return layer;
  }
  const pequenos=new Set(['poste-14','poste-pousada']);
  const luzes=new Map();
  function luz(nome,cores){
    if(luzes.has(nome))return luzes.get(nome);
    const cv=document.createElement('canvas');cv.width=cv.height=192;
    const g=cv.getContext('2d'),grad=g.createRadialGradient(96,96,0,96,96,96);
    for(const [pos,cor] of cores)grad.addColorStop(pos,cor);
    g.fillStyle=grad;g.fillRect(0,0,192,192);
    luzes.set(nome,cv);return cv;
  }
  let cidade,postes;
  // O véu noturno escurece o cenário primeiro. A luz difusa incide no piso
  // e a parte mais quente acompanha o vidro de cada braço do lampião.
  function iluminar(g,cam,t){
    const mapa=globalThis.CidadeComponentes;
    if(!mapa||typeof document==='undefined')return;
    if(cidade!==mapa){cidade=mapa;postes=mapa.catalogo.filter(p=>p.tipo==='poste');}
    const piso=luz('piso',[[0,'#ffce739e'],[.34,'#ffb84669'],[.69,'#ff9a282b'],[1,'#ff982000']]);
    const vidro=luz('vidro',[[0,'#fff7bde6'],[.12,'#ffe68aab'],[.4,'#ffad394d'],[1,'#ff9c2300']]);
    const sx=1536/1250,sy=1024/833;
    g.save();g.scale(sx,sy);g.imageSmoothingEnabled=true;
    for(const p of postes){
      const x=p.x+p.w/2,y=p.pe;
      if((x+50)*sx<cam.left||(x-50)*sx>cam.right||(y+36)*sy<cam.top||
        (y-60)*sy>cam.bottom||mapa.removida(p.id))continue;
      const k=pequenos.has(p.id) ? .83 : 1,h=p.alturaLuz||Math.min(43,p.pe-p.y+1);
      const par=h>=40,r=(par?49:41)*k;
      g.globalAlpha=.51+.018*Math.sin(t*3+p.x);
      g.drawImage(piso,x-r,y-4-r*.75,r*2,r*1.5);
      g.globalAlpha*=.68;
      const vidroEm=(u,v)=>g.drawImage(vidro,x+(u-19)*k,y-(h*v+19)*k,38*k,38*k);
      if(par){vidroEm(-6.8,.59);vidroEm(6.8,.68);}
      else vidroEm(0,.68);
    }
    g.restore();
  }
  function draw(ctx,p,hour,time){

    ctx.save();ctx.scale(1536/1250,1024/833);
    ctx.translate(p.x+p.w/2,p.pe);
    // A luz e a luminária ficam juntas, sem mover o apoio físico do mastro.
    if(pequenos.has(p.id))ctx.scale(.83,.83);
    if(p.tipo==='poste'&&globalThis.MoveisCidade){
      const h=p.alturaLuz||Math.min(43,p.pe-p.y+1);
      const par=h>=40;
      if(MoveisCidade.rua(ctx,par?1:2,par?28:13,h)){
        for(const side of par?[-1,1]:[0]){
          ctx.save();ctx.translate(side*6.8,0);
          lampLight(ctx,{x:p.x,y:-h*(par?(side<0 ? .59 : .68):.68)-8.8,pe:0},hour,time);
          ctx.restore();
        }
        ctx.restore();return;
      }
    }
    const {canvas,x,y}=sprite(p);
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(canvas,-x/density,-y/density,canvas.width/density,canvas.height/density);
    if(p.id===wellId){
      ctx.fillStyle='rgba(175,231,215,'+(.5+.35*Math.sin(time*3))+')';
      ctx.fillRect(2+Math.round(Math.sin(time*1.9)*2)/3,-14.5,3,.45);
      ctx.fillRect(7+Math.round(Math.sin(time*2.2)*3)/3,-13.8,1.8,.45);
    }else lampLight(ctx,p,hour,time);
    ctx.restore();
  }
  const api={handles,draw,iluminar};
  globalThis.PocoLampioes=api;
  if(typeof module!=='undefined')module.exports=api;
})();
