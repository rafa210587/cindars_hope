/* Âncoras em pixels das ilustrações vale.webp (1500 × 1000) e cidade.webp (1250 × 833).
   Os recortes se deformam no próprio lugar, preservando as cores, o desenho e a perspectiva. */
(() => {
  'use strict';
  const WORLD_W=1536,WORLD_H=1024,TAU=Math.PI*2;
  const farm={
    w:1500,h:1000,
    // Base da copa, largura e altura. O primeiro vértice corresponde ao broto superior.
    crowns:[[45,220,82,103],[105,228,77,104],[168,169,54,90],[327,282,59,112],
      [424,296,58,85],[338,333,76,63],[466,340,68,64],[516,416,64,72],[454,474,61,71],
      [140,474,81,111],[369,448,66,103],[69,667,71,102],[220,842,66,76],
      [285,868,64,92],[423,862,75,98],[650,890,83,92],[792,865,66,106],
      [898,892,75,99],[1096,895,69,85],[1333,872,82,90],[1429,798,82,102],
      [1431,391,73,99],[1369,189,60,99],[1188,147,54,97],[790,135,54,102],
      [1042,77,73,90],[524,162,61,98],[84,391,92,77],[26,505,58,87]],
    // Cultivos ilustrados, separados do canteiro atualizado pelo estado da campanha.
    stems:[[719,437,52,83],[666,558,40,70],[804,555,45,64],[887,271,24,34],
      [958,591,28,44],[1233,773,32,44],[1289,303,28,47],[1366,624,23,39],
      [300,306,24,31],[548,314,23,27],[553,536,22,22],[173,703,21,33]],
    water:[
      [[1246,58],[1270,59],[1269,115],[1298,152],[1313,207],[1320,261],[1329,324],[1325,399],[1316,421],[1282,421],[1290,379],[1293,320],[1296,281],[1284,223],[1272,171],[1243,119]],
      [[1270,474],[1317,473],[1302,523],[1276,559],[1252,578],[1234,577],[1250,547]],
      [[1040,591],[1124,577],[1203,581],[1256,565],[1308,587],[1343,641],[1357,704],[1310,752],[1229,776],[1153,781],[1093,791],[1040,777],[999,755],[978,717],[1038,702],[1114,692],[1093,647],[1039,651]]
    ],
    chimneys:[[907,126,.7],[733,612,.50],[1053,425,.76]],
    windows:[[925,252,14,15],[1002,230,13,14],[1066,259,13,15],[1152,282,8,13],
      [621,656,14,12],[754,677,10,10]],
    falls:[[1259,66,17,44],[1266,551,19,17]],
    fountain:[251,409,35],boats:[[1060,670,66,28]],forge:[1050,470,8]
  };
  const town={
    w:1250,h:833,
    crowns:[[59,114,55,83],[139,92,44,75],[271,163,38,67],[270,244,45,57],
      [473,199,31,62],[540,98,36,63],[742,222,45,54],[791,317,56,54],
      [1089,161,53,67],[1099,247,46,54],[1226,361,52,82],[1226,498,55,91],
      [1049,496,42,63],[976,519,42,64],[775,496,42,57],[516,512,40,58],
      [443,504,43,65],[400,504,43,57],[167,473,48,69],[69,542,39,57],
      [568,651,46,62],[418,651,44,73],[327,666,61,58],[65,756,64,83],
      [258,795,70,90],[430,760,69,83],[542,773,51,68],[796,786,62,72],
      [923,773,73,68],[1081,785,65,91],[1202,731,59,85]],
    stems:[[503,655,32,37],[861,644,28,42],[354,642,28,31],[1180,618,44,27],
      [67,692,26,29],[23,641,19,24],[217,686,26,44],[829,552,26,36]],
    water:[
      [[97,77],[115,68],[104,102],[79,132],[66,175],[45,183],[52,144],[63,113]],
      [[52,223],[75,218],[72,250],[67,284],[52,311],[41,361],[53,401],[29,404],[19,361],[33,304]],
      [[52,446],[86,446],[119,479],[119,511],[154,532],[126,566],[106,588],[115,612],[159,635],[196,639],[218,631],[244,610],[274,611],[285,634],[269,674],[232,692],[170,710],[114,696],[77,675],[56,641],[20,637],[0,600],[0,517],[39,502]]
    ],
    chimneys:[[126,236,.58],[1026,249,1],[894,478,.6],[756,578,.44],[951,581,.54],[1043,450,.4]],
    windows:[[121,322,6,9],[158,335,6,9],[190,325,7,10],[157,366,6,9],[217,354,6,9],
      [434,352,5,8],[466,352,5,8],[817,349,4,7],[1050,348,6,9],[1126,348,6,9],[1082,286,6,9],[1031,365,9,10],
      [473,532,6,8],[457,553,5,8],[489,554,5,8],[574,537,6,8],[739,507,6,8],[759,532,6,8],
      [914,527,6,8],[890,552,6,8],[938,552,6,8],[728,622,6,8],[749,647,5,8],[929,636,6,8],[811,378,6,6]],
    falls:[[57,251,14,49],[75,463,20,21]],fountain:[634,351,29],
    boats:[[134,614,45,22]],forge:[1031,369,8],
    wheel:[302,577,16,20],
    flags:[[399,12,15,24],[875,7,17,24],[579,117,13,31],[680,120,13,30],
      [349,181,13,28],[450,181,13,27],[548,280,12,32],[718,280,13,32],
      [585,681,13,38],[670,683,14,37],[792,583,12,22],[814,584,13,23]]
  };
  const areas={farm,town};
  const dimensions=(a,x,y,c,pad)=>x+pad>=c.left*a.w/WORLD_W&&x-pad<=c.right*a.w/WORLD_W&&
    y+pad>=c.top*a.h/WORLD_H&&y-pad<=c.bottom*a.h/WORLD_H;
  const wave=(t,n)=>Math.sin(t*.92+n)*.61+Math.sin(t*1.53+n*.61)*.39;
  function polygon(ctx,points){ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();}
  function imageRegion(ctx,image,a,x,y,w,h,dx=x,dy=y,dw=w,dh=h) {
    // width já desconta o fator da arte HD; naturalWidth contaria os pixels ampliados duas vezes.
    const kx=(image.width||image.naturalWidth)/a.w,ky=(image.height||image.naturalHeight)/a.h;
    ctx.drawImage(image,x*kx,y*ky,w*kx,h*ky,dx,dy,dw,dh);
  }
  // A máscara mantém o ponto de contato com o chão parado. Cada faixa copia a própria arte.
  function sway(ctx,img,a,plant,t,gust,mode){
    const [cx,base,w,h]=plant,left=cx-w/2,top=base-h,seed=cx*.031+base*.019;
    const foliage=mode==='crown',cloth=mode==='flag';
    const profile=foliage?[[.5,0],[.63,.24],[.78,.30],[.73,.39],[.90,.58],[.84,.64],[1,.85],[.76,.95],[.5,1],[.23,.95],[0,.83],[.17,.61],[.11,.57],[.31,.35],[.27,.30],[.41,.21]]:
      cloth?[[0,0],[1,0],[.98,.82],[.52,1],[.04,.84]]:[[.12,.12],[.45,0],[.81,.07],[1,.30],[.93,.96],[.56,1],[.12,.96],[0,.28]];
    ctx.save();polygon(ctx,profile.map(([u,v])=>[left+u*w,top+v*h]));ctx.clip();
    const bands=foliage?7:4;
    for(let i=0;i<bands;i++){
      const v=i/bands,anchor=cloth?v:1-v,dy=Math.floor(v*h),bh=Math.ceil((i+1)*h/bands)-dy;
      const d=Math.round((wave(t*.9,seed)+.3*Math.sin(t*2.7+seed+v))*gust*anchor*(foliage?3.3:2.4));
      imageRegion(ctx,img,a,left-d,top+dy,w,bh,left,top+dy,w,bh);
    }
    ctx.restore();
  }
  function ripple(ctx,x,y,r,t,alpha){
    const f=t%1,w=(.17+.83*f)*r;
    ctx.strokeStyle='rgba(157,219,223,'+alpha*(1-f)+')';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(x,y,w,w*.26,0,.05,2.9);ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,y,w*.88,w*.22,0,3.4,5.8);ctx.stroke();
  }
  function water(ctx,img,a,t,c,layered=false){
    for(const zone of a.water){
      const xs=zone.map(p=>p[0]),ys=zone.map(p=>p[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      if(!dimensions(a,(left+right)/2,(top+bottom)/2,c,Math.max(right-left,bottom-top)/2+3))continue;
      ctx.save();polygon(ctx,zone);ctx.clip();
      for(let y=top;y<bottom;y+=7){
        const d=Math.round(2.6*Math.sin(y*.12+t*2.2)+.9*Math.sin(t*3.6-y*.04));
        imageRegion(ctx,img,a,left,y,right-left,7,left+d,y,right-left,7);
      }
      for(let i=0;i<20;i++){
        const x=left+(right-left)*(((i*47+23)%101)/101);
        const y=top+(bottom-top)*(((i*71+11)%103)/103);
        ripple(ctx,x,y,6+i%10,t*(.24+i%4*.05)+i*.271,.42);
      }
      ctx.restore();
    }
    for(const [x,y,w,h] of a.falls){
      if(!dimensions(a,x,y,c,h+15))continue;
      for(let i=0;i<9;i++){
        const f=(t*(.81+i%4*.08)+i*.327)%1;
        ctx.fillStyle='rgba(172,234,243,'+(.24+.40*Math.sin(Math.PI*f))+')';
        ctx.fillRect(Math.round(x-w/2+((i+.4)/9)*w+Math.sin(f*6+i)),Math.round(y+f*h),i%3===0?2:1,Math.min(7,h*(1-f)));
      }
      for(let i=0;i<3;i++)ripple(ctx,x+i*3-3,y+h+2,w*.72,t*.89+i*.33,.78);
    }
    const [x,y,r]=a.fountain;
    if(!layered&&dimensions(a,x,y,c,r+10)){
      basin(ctx,a,t);
      for(let i=0;i<7;i++){
        const f=(t*.9+i*.3)%1;
        ctx.fillStyle='rgba(181,246,255,'+(.4*Math.sin(f*Math.PI))+')';
        ctx.fillRect(Math.round(x+(i-3)*2.1),Math.round(y-3-Math.sin(f*Math.PI)*10),1,2);
      }
    }
    for(const [bx,by,bw,bh] of a.boats){
      if(!dimensions(a,bx,by,c,bw))continue;
      ctx.save();ctx.beginPath();ctx.ellipse(bx,by,bw*.53,bh*.54,-.19,0,TAU);ctx.clip();
      ctx.translate(bx,by);ctx.rotate(.018*Math.sin(t*1.4));ctx.translate(-bx,-by);
      imageRegion(ctx,img,a,bx-bw*.55,by-bh*.75,bw*1.1,bh*1.5,bx-bw*.55,by-bh*.75+Math.round(Math.sin(t*1.4)),bw*1.1,bh*1.5);
      ctx.restore();ripple(ctx,bx,by+bh*.44,bw*.55,t*.41,.42);
    }
  }
  function turnWheel(ctx,img,a,t){
    const [x,y,rx,ry]=a.wheel,angle=t*.64;
    ctx.save();ctx.translate(x,y);ctx.transform(rx,-3,4,-ry,0,0);
    ctx.beginPath();ctx.arc(0,0,.89,0,TAU);ctx.clip();
    // A imagem de origem contém os raios e o espaço escuro entre eles.
    // Retifica-se a elipse antes de girar, mantendo o cubo no eixo da pintura.
    ctx.rotate(angle);ctx.transform(ry/(rx*ry-12),-3/(rx*ry-12),4/(rx*ry-12),-rx/(rx*ry-12),0,0);
    imageRegion(ctx,img,a,x-23,y-25,46,50,-23,-25,46,50);ctx.restore();
    // Cada pá perde a água ao sair do canal, na lateral de jusante.
    for(let i=0;i<3;i++){
      const phase=(angle*8/TAU+i*.13)%1;
      const dx=x-19-3*phase+i,dy=y+12+phase*phase*10;
      ctx.fillStyle='rgba(170,219,216,'+(.85*(1-phase))+')';ctx.fillRect(Math.round(dx),Math.round(dy),1,2);
    }
  }
  const entrances=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
  function attachedDoors(ctx,img,visible){
    for(const entry of entrances.entries){
      const [sx,sy,sw,sh]=entry.source;
      const [x,y,w,h]=entry.leaf;
      if(!visible(x,y,w,h+12))continue;
      // Reaproveita madeira e caixilho da própria fachada, preservando a linha dos pés.
      if(entry.id==='Registry'||entry.id==='Prison'||entry.id==='Archive'){
        imageRegion(ctx,img,town,848,227,42,22,x-4,y+h,w+8,12);
      }
      if(entry.inset||sw!==w||sh!==h)imageRegion(ctx,img,town,sx-2,sy-2,sw+4,sh+3,x-2,y-2,w+4,h+3);
    }
  }
  function clock(ctx,hour){
    if(!Number.isFinite(hour))return;
    globalThis.MonumentosCidade?.mostrador(ctx);
    ctx.save();ctx.translate(871.5,124.5);ctx.scale(1.35,1.24);
    const hand=(turn,radius,width,color)=>{
      const a=turn*TAU-Math.PI/2,x=Math.cos(a)*radius,y=Math.sin(a)*radius;
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-x*.13,-y*.13);ctx.lineTo(x,y);ctx.stroke();
    };
    hand(hour/12,6.3,2.1,'#493824');hand(hour%1,9.4,1.2,'#493824');
    ctx.fillStyle='#b08a54';ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const doorTimes=new WeakMap();
  function door(ctx,img,s,t,part,drawLeaf){
    const requested=s.village?.door||'',old=doorTimes.get(s);
    if(!requested&&!old)return;
    let track=old;
    if(requested&&old?.id!==requested){
      track={id:requested,start:t,startAngle:0,opening:true};doorTimes.set(s,track);
    }else if(!!requested!==track.opening){
      const elapsed=Math.max(0,t-track.start)/.48;
      const current=Math.max(0,Math.min(1,track.startAngle+(track.opening?elapsed:-elapsed)));
      track={id:track.id,start:t,startAngle:current,opening:!!requested};doorTimes.set(s,track);
    }
    const elapsed=Math.max(0,t-track.start)/.48;
    const f=Math.max(0,Math.min(1,track.startAngle+(track.opening?elapsed:-elapsed)));
    if(!f&&!requested){doorTimes.delete(s);return;}
    const entry=entrances.byId[track.id.replace('House_','')];if(!entry)return;
    const [x,y,w,h]=part?[part.x,part.y,part.w,part.h]:entry.leaf;
    renderLeaf(ctx,img,part,drawLeaf,entry,track.id,x,y,w,h,f*f*(3-2*f));
  }
  // A cortina corre a partir da costura central. A portinhola gira pelo lado direito.
  function passage(ctx,id,x,y,w,h,f){
    const guarda=id==='GateKeeper';
    ctx.save();ctx.translate(x,y);
    const rect=(cor,u,v,a,b)=>{ctx.fillStyle=cor;ctx.fillRect(u,v,a,b);};
    rect('#281914',-2,-2,w+4,h+4);
    for(let i=0;i<4;i++)rect(['#bd8a54','#8c5b32','#68412a','#432c22'][i],0,h-i*2-2,w,2);
    for(const u of [-2,w]){
      rect(guarda?'#655952':'#67341e',u,-1,2,h+2);
      rect(guarda?'#b6a489':'#ce9047',u,-1,.7,h);
      if(guarda)for(let j=4;j<h;j+=5)rect('#392e29',u,j,2,.5);
    }
    if(guarda){
      ctx.save();ctx.translate(w,0);ctx.transform(-Math.cos(f*1.46),-.11*f,0,1,0,0);
      rect('#331d13',0,0,w,h);
      for(let i=0;i<6;i++){
        const u=i*w/6;
        rect(i%2?'#794121':'#8e5429',u+.25,.4,w/6-.5,h-.8);
        rect('#be7f42',u+.5,1,.4,h-2);
        rect('#502b1b',u+1.6,12+i%3,.3,5);
      }
      for(const v of [2,h-5]){
        rect('#251f20',0,v,w,2.8);rect('#766e65',0,v+.4,w-1,.8);
        for(const u of [1,5,12,16])rect('#d6ad6c',u,v+.6,.7,.7);
      }
      rect('#241a14',3,6,w-6,6);rect('#c69357',3,12,w-6,.5);
      for(let u=4;u<w-3;u+=2.4){
        rect('#514c46',u,6,1.2,6);rect('#aaa08b',u,6,.45,6);
      }
      rect('#37211b',w-4,14,2,4);rect('#f4bb5c',w-4,14.5,1.5,1.5);
      ctx.restore();
    }else{
      for(const lado of [0,1])for(let v=0;v<h;v++){
        const a=Math.max(1.5,w/2*(1-f*(.52+.29*Math.sin(Math.PI*v/h))));
        const u=lado?w-a:0;
        rect(v>=h-3?'#e99b44':'#a33120',u,v,a,1);
        for(let j=0;j<3;j++){
          rect(v>=h-3?'#ffdb83':'#dc5030',u+(j+.22)*a/3,v,a/8,1);
          rect('#57211b88',u+(j+.8)*a/3,v,a/14,1);
        }
        rect('#f7ba60',lado?u:u+a-.5,v,.5,1);
      }
      for(let i=-2;i<w+2;i+=3.5){
        rect((i+2)%7?'#fce3ab':'#a82b16',i,-2,3.5,2.5);
        rect('#4b1b1366',i,.5,3.5,.7);
      }
    }
    ctx.restore();
  }
  function renderLeaf(ctx,img,part,drawLeaf,entry,address,x,y,w,h,f){
    if(part&&['MarketHall','GateKeeper'].includes(entry.id)){passage(ctx,entry.id,x,y,w,h,f);return;}
    const angle=f*1.44,leaf=Math.max(2,w*Math.cos(angle));
    if(drawLeaf&&angle===0)return;
    // O batente e a soleira não giram junto com a folha.
    const inset=drawLeaf?1:0;
    ctx.save();
    const slope=drawLeaf?.inclinacao;
    if(slope)ctx.transform(1,slope,0,1,0,-slope*(x+w/2));
    ctx.beginPath();ctx.roundRect(x+inset,y+inset,w-2*inset,h-2*inset,[w*.42,w*.42,0,0]);ctx.clip();
    const interiors=globalThis.InterioresUrbanos||require('./interiores-urbanos.js');
    interiors.threshold(ctx,address,x,y,w,h);
    if(drawLeaf){
      const curtain=entry.id==='MarketHall';
      const split=curtain||['Temple','Chamber','Manor','Blacksmith'].includes(entry.id);
      const span=w/(split?2:1),scale=curtain?1-.66*Math.sin(angle):leaf/w;
      for(let i=0;i<(split?2:1);i++){
        const side=i?-1:1,pivot=x+(i?w-1:1),left=x+i*span;
        ctx.save();ctx.translate(pivot,y);ctx.transform(scale,curtain?0:-side*.14*Math.sin(angle),0,1,0,0);
        ctx.translate(-pivot,-y);ctx.beginPath();ctx.rect(left,y,span,h);ctx.clip();
        ctx.save();ctx.scale(town.w/WORLD_W,town.h/WORLD_H);(drawLeaf.plana||drawLeaf)(ctx);ctx.restore();
        ctx.fillStyle='rgba(38,23,15,'+f*.32+')';ctx.fillRect(left,y,span,h);ctx.restore();
      }
    }else{
      imageRegion(ctx,img,town,...(part?[x,y,w,h]:entry.source),x,y,leaf,h);
      ctx.fillStyle='rgba(38,23,15,'+f*.32+')';ctx.fillRect(x,y,leaf,h);
    }
    ctx.restore();
  }
  // A transparência conserva o cais, a roda, as rochas e a copa na margem.
  let fishDeck;
  function fisheryBridge(ctx){
    if(!fishDeck&&typeof Image==='function'){
      fishDeck=new Image();fishDeck.src='arte/ponte-peixaria.png';
    }
    if(!fishDeck?.complete||!fishDeck.naturalWidth)return;
    ctx.drawImage(fishDeck,MascaraPassarela.x,MascaraPassarela.y);
  }
  function background(ctx,s,cam,image,t,layered=false){
    const a=areas[s.scene];if(!a||!image)return;
    ctx.save();ctx.scale(WORLD_W/a.w,WORLD_H/a.h);
    const storm=s.village?.weather==='Tempestade'?1.65:s.village?.weather==='Chuva'?1.28:1;
    const gust=storm*(.93+.35*Math.sin(t*.31));
    if(!layered)for(const [list,mode] of [[a.crowns,'crown'],[a.stems,'stem']]){
      for(const plant of list){
        if(a===farm&&globalThis.FazendaComponentes&&list===a.crowns&&[466,516,454,140,369].includes(plant[0]))continue;
        if(dimensions(a,plant[0],plant[1]-plant[3]/2,cam,plant[3]*.65))sway(ctx,image,a,plant,t,gust,mode);
      }
    }
    water(ctx,image,a,t,cam,layered);
    if(a.wheel&&dimensions(a,a.wheel[0],a.wheel[1],cam,28))turnWheel(ctx,image,a,t);
    for(const [x,y,w,h] of a.flags||[]){
      const pole=x;
      if(dimensions(a,pole,y,cam,h+5))sway(ctx,image,a,[pole,y+h,w,h],t,gust,'flag');
    }
    if(a===town){
      if(dimensions(a,871,124,cam,16))clock(ctx,s.hour);
      if(dimensions(a,336,290,cam,55))awning(ctx,image,a,309,276,55,27,t);
      for(const m of marketFronts){
        const [x,y,w,h]=m.cloth;
        if(dimensions(a,x+w/2,y+h/2,cam,w))awning(ctx,image,a,x,y,w,h,t);
      }
      if(dimensions(a,210,518,cam,90))fisheryBridge(ctx);
      attachedDoors(ctx,image,(x,y,w,h)=>dimensions(a,x+w/2,y+h/2,cam,Math.max(w,h)));
      door(ctx,image,s,t);
    }else if(!layered&&dimensions(a,987,370,cam,35))awning(ctx,image,a,963,355,47,18,t);
    for(let i=1;i<a.crowns.length;i+=3){
      const [x,y,w,h]=a.crowns[i];
      if(!dimensions(a,x,y,cam,h))continue;
      const span=5+i%3,f=(t*.87+i*1.71)%span;
      if(f>=1.95)continue;
      const q=f/1.95;
      ctx.save();ctx.globalAlpha=Math.min(q*6,1,(1-q)*6)*.85;
      detailFrame(ctx,'leaf',x+w*.13+q*23+Math.sin(q*9+i)*7,y-h*.38+q*35,t+i,.67);ctx.restore();
    }
    ctx.restore();
  }
  const clips={ember:[0,.12],curtain:[1,.19],drip:[2,.13],leaf:[3,.16],foam:[4,.13]};
  let detail;
  function detailFrame(ctx,id,x,y,t,scale=1){
    if(!detail&&typeof Image==='function'){
      detail=new Image();detail.src='arte/ambiente-detalhes.png';
    }
    if(!detail?.complete||!detail.naturalWidth)return;
    const [row,hold]=clips[id],i=Math.floor(t/hold)%8;
    ctx.drawImage(detail,40*i,36*row,40,36,Math.round(x-20*scale),Math.round(y-29*scale),40*scale,36*scale);
  }

  // Base de ordenação e contorno traçado na arte original. O chão entre os recortes
  // continua acessível; só a silhueta da frente esconde quem passa atrás dela.
  const silhouettes={
    farm:[
      ['casa',306,[[917,198],[932,197],[932,184],[952,184],[952,173],[961,172],[963,186],[978,184],[1028,153],[1040,151],[1107,191],[1105,234],[1098,240],[1098,291],[1064,298],[1063,309],[1015,309],[1015,299],[921,299],[920,241],[913,239]]],
      ['fonte',429,[[179,394],[187,383],[215,374],[232,374],[236,364],[243,366],[247,349],[242,342],[249,332],[255,338],[258,345],[254,350],[254,369],[268,376],[278,373],[285,375],[287,380],[299,384],[313,396],[311,411],[300,423],[278,433],[228,435],[200,429],[180,415]]],
      ['pinho',440,[[362,333],[369,352],[374,357],[372,361],[383,374],[378,378],[390,393],[384,399],[393,405],[386,416],[378,420],[372,431],[370,440],[362,440],[362,423],[349,420],[339,415],[335,408],[341,400],[335,394],[348,381],[343,376],[354,361],[352,357]]],
      ['pinho',474,[[137,373],[145,389],[141,395],[153,409],[150,414],[161,430],[157,436],[166,445],[162,454],[151,458],[144,460],[142,473],[133,474],[131,459],[119,455],[111,449],[115,442],[107,435],[118,421],[116,415],[125,403],[122,400]]]
    ],
    town:[
      ['camara',223,[[762,145],[770,75],[835,75],[840,40],[850,27],[866,10],[877,12],[894,45],[895,80],[954,80],[964,146],[955,154],[954,219],[896,221],[894,227],[844,227],[838,221],[781,220],[776,152]]],
      ['padaria',377,[[401,302],[407,287],[443,264],[452,267],[488,299],[496,313],[486,321],[485,373],[416,377],[408,367],[407,312]]],
      ['alquimia',416,[[796,352],[807,312],[844,286],[853,290],[872,306],[882,291],[915,296],[918,320],[911,336],[909,407],[878,417],[804,414],[805,360]]],
      ['ferraria',387,[[970,337],[986,312],[1008,305],[1014,279],[1014,268],[1026,260],[1037,270],[1039,282],[1099,266],[1144,312],[1158,333],[1148,342],[1147,375],[1104,393],[1072,406],[1044,393],[1001,388],[978,376]]],
      ['peixaria',568,[[203,517],[219,501],[300,478],[327,512],[322,522],[317,547],[324,555],[325,577],[315,589],[289,595],[277,584],[247,576],[217,561],[215,529]]],
      ['pip',567,[[426,530],[432,497],[474,483],[504,516],[508,539],[500,542],[500,564],[443,567],[437,553],[435,539]]],
      ['tovin',572,[[540,538],[548,512],[574,487],[585,485],[614,517],[619,538],[609,545],[609,568],[549,573],[547,548]]],
      ['solar',551,[[681,516],[686,485],[738,464],[762,489],[776,512],[769,521],[764,549],[691,552],[686,528]]],
      ['dagna',570,[[831,530],[839,502],[867,494],[875,482],[938,478],[952,528],[951,541],[945,547],[945,566],[878,572],[849,562],[842,539]]],
      ['residencia',664,[[684,629],[695,597],[731,573],[765,597],[779,624],[771,631],[768,657],[699,664],[696,636]]],
      ['residencia',676,[[877,642],[887,614],[928,585],[954,606],[969,600],[974,602],[975,627],[982,644],[969,650],[967,674],[891,679],[887,649]]],
      ['templo',217,[[281,130],[295,107],[314,84],[319,72],[342,80],[362,84],[373,58],[382,47],[382,30],[394,28],[395,12],[403,10],[410,20],[415,44],[418,58],[431,77],[442,72],[476,112],[494,139],[487,147],[486,204],[465,212],[439,210],[433,220],[372,220],[367,211],[300,209],[294,196],[291,148]]],
      ['taverna',372,[[104,278],[126,262],[131,244],[145,245],[148,253],[198,239],[207,224],[223,225],[227,239],[230,265],[241,288],[239,304],[218,312],[213,351],[200,363],[171,372],[147,366],[118,364],[111,352],[110,308],[97,302]]],
      ['fonte',381,[[597,336],[607,329],[617,327],[623,320],[626,309],[624,302],[631,297],[638,300],[642,315],[643,326],[655,328],[668,335],[677,344],[678,355],[671,366],[653,377],[630,381],[609,376],[592,367],[587,355],[588,347]]],
      ['barraca',331,[[310,286],[321,278],[353,283],[365,289],[358,303],[353,305],[352,324],[340,331],[311,327],[311,306],[307,304]]],
      ['pinho',493,[[569,444],[573,455],[579,462],[576,465],[584,476],[581,481],[574,485],[573,493],[568,493],[566,485],[557,481],[554,474],[561,465],[559,463]]]
    ]
  };
  // Teto, mercadoria e suportes têm contornos independentes: o vão entre eles deixa ver a rua.
  const marketFronts=[
    {name:'azul',foot:392,cloth:[261,345,49,29],parts:[
      [[261,353],[278,348],[300,340],[303,346],[315,355],[315,360],[280,373],[273,369],[261,360]],
      [[263,356],[267,358],[267,384],[263,385]],[[278,369],[282,368],[282,391],[278,392]],
      [[311,357],[314,356],[314,380],[311,381]],[[264,376],[301,365],[312,371],[312,379],[281,391],[264,384]]]},
    {name:'verde',foot:410,cloth:[337,357,51,27],parts:[
      [[341,369],[349,365],[357,353],[371,359],[389,365],[389,369],[372,386],[341,376]],
      [[342,373],[345,374],[345,397],[342,398]],[[370,382],[373,383],[373,403],[370,405]],
      [[386,367],[389,367],[389,396],[386,397]],[[336,387],[372,379],[388,384],[388,396],[370,405],[349,410],[334,405]]]},
    {name:'vermelha',foot:442,cloth:[228,378,50,32],parts:[
      [[225,395],[234,389],[242,380],[259,387],[274,394],[274,399],[254,414],[224,404]],
      [[224,400],[227,401],[227,432],[224,433]],[[252,408],[255,409],[255,440],[252,442]],
      [[272,398],[275,397],[275,433],[272,435]],[[226,422],[247,411],[273,418],[273,434],[249,442],[225,433]]]},
    {name:'dupla',foot:459,cloth:[350,396,56,32],parts:[
      [[341,414],[346,414],[354,409],[392,394],[402,400],[408,408],[408,412],[369,428],[356,416],[349,419],[342,420]],
      [[392,396],[400,391],[404,383],[411,393],[424,397],[424,401],[410,412],[403,409]],
      [[344,416],[347,416],[347,450],[344,452]],[[366,424],[370,425],[370,458],[366,459]],
      [[404,409],[408,408],[408,445],[404,447]],[[420,399],[423,398],[423,431],[420,434]],
      [[347,440],[394,422],[409,424],[422,418],[423,433],[402,445],[370,459],[346,452]]]}
  ];
  function marketMasks(s,cam,img,t){
    return marketFronts.flatMap(({name,foot,cloth,parts})=>{
      const [x,y,w,h]=cloth;
      if(!dimensions(town,x+w/2,(y+foot)/2,cam,85))return [];
      return [{x:(x+w/2)*WORLD_W/town.w,y:foot*WORLD_H/town.h,height:(foot-y)*WORLD_H/town.h,market:name,draw(ctx){
        ctx.save();ctx.scale(WORLD_W/town.w,WORLD_H/town.h);
        ctx.beginPath();
        for(const shape of parts){
          ctx.moveTo(...shape[0]);
          for(let i=1;i<shape.length;i++)ctx.lineTo(...shape[i]);
          ctx.closePath();
        }
        ctx.clip('nonzero');imageRegion(ctx,img,town,x-14,y-10,w+30,foot-y+12);
        awning(ctx,img,town,x,y,w,h,t);
        ctx.restore();
      }}];
    });
  }
  function marketLamp(cam,img){
    if(!dimensions(town,328,437,cam,38))return [];
    return [{x:328*WORLD_W/town.w,y:469*WORLD_H/town.h,height:65*WORLD_H/town.h,draw(ctx){
      ctx.save();ctx.scale(WORLD_W/town.w,WORLD_H/town.h);
      polygon(ctx,[[318,413],[320,408],[323,407],[325,403],[330,405],[331,409],[334,413],[333,421],[329,423],[329,447],[332,452],[333,465],[330,469],[324,468],[321,464],[323,452],[325,449],[325,423],[319,420]]);
      ctx.clip();imageRegion(ctx,img,town,318,403,17,67);ctx.restore();
    }}];
  }
  function masks(s,cam,getImage,t){
    const a=areas[s.scene];if(!a)return [];
    const img=getImage(s.scene==='farm'?'referencias/vale.webp':'referencias/cidade.webp');
    if(!img)return [];
    const fixed=silhouettes[s.scene].flatMap(([kind,foot,points])=>{
      if(a===farm&&(kind==='pinho'&&globalThis.FazendaComponentes||kind==='fonte'&&globalThis.CamadasVale?.batch(getImage)))return [];
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      if(r*WORLD_W/a.w<cam.left||l*WORLD_W/a.w>cam.right||bottom*WORLD_H/a.h<cam.top||top*WORLD_H/a.h>cam.bottom)return [];
      return [{x:(l+r)*.5*WORLD_W/a.w,y:foot*WORLD_H/a.h,height:(foot-top)*WORLD_H/a.h,draw(ctx){
        ctx.save();ctx.scale(WORLD_W/a.w,WORLD_H/a.h);
        polygon(ctx,points);ctx.clip();imageRegion(ctx,img,a,l,top,r-l,bottom-top);
        if(kind==='pinho')sway(ctx,img,a,[(l+r)/2,foot,r-l,foot-top],t,s.village?.weather==='Tempestade'?1.7:1,'crown');
        if(kind==='fonte')basin(ctx,a,t);
        if(kind==='peixaria')turnWheel(ctx,img,a,t);
        if(kind==='camara')clock(ctx,s.hour);
        if(kind==='barraca')awning(ctx,img,a,309,276,55,27,t);
        if(a===town){attachedDoors(ctx,img,(x,y,w,h)=>x<r&&x+w>l&&y<bottom&&y+h>top);if(s.village?.door||doorTimes.has(s))door(ctx,img,s,t);}
        ctx.restore();
      }}];
    });
    return a===town?fixed.concat(marketMasks(s,cam,img,t),marketLamp(cam,img)):fixed;
  }
  function awning(ctx,img,a,x,y,w,h,t){
    ctx.save();
    polygon(ctx,[[x+w*.19,y],[x+w*.96,y+h*.22],[x+w,y+h*.35],[x+w*.89,y+h],[x,y+h*.68]]);
    ctx.clip();
    if(a===town){
      // Costura superior presa à travessa. A dobra corre através do tecido e a
      // barra livre leva a maior parte da rajada, sem mover os caibros.
      const gust=.36+.64*(.5+.5*Math.sin(t*.9+x*.017));
      for(let i=0;i<6;i++){
        const u=i/6,left=x+u*w,width=w/6+.5;
        const seam=y+h*.22*u,depth=h*.70;
        const fold=Math.sin(t*3.4-u*5+x*.07)*gust;
        for(let j=0;j<3;j++){
          const v=j/3,top=seam+v*depth,bottom=top+depth/3;
          const lift=fold*v*v*2.8,next=fold*(v+1/3)**2*2.8;
          imageRegion(ctx,img,a,left,top,width,bottom-top,left+v*fold*.8,top+lift,width+.4,bottom-top+next-lift+.35);
        }
        const lit=.08*Math.abs(fold);
        ctx.fillStyle=fold>0?'rgba(255,230,174,'+lit+')':'rgba(66,44,46,'+lit+')';
        ctx.fillRect(left,seam+depth*.45,width,depth*.55);
      }
    }else for(let i=0;i<4;i++){
      const left=x+i*w/4,dy=Math.round(Math.sin(t*2.1+i*.85+x)*1.4);
      imageRegion(ctx,img,a,left,y,w/4+1,h,left,y,w/4+1,h+dy);
    }
    ctx.restore();
  }
  function basin(ctx,a,t){
    if(a===town){
      // Três bicas do pedestal. A água termina no tanque superior e transborda
      // pelas laterais; a estátua e a escada de pedra ficam intactas.
      for(const [x,spout,basin,width] of [[634,329,345,4],[623,335,343,2],[645,335,343,2]]){
        ctx.save();
        for(let i=0;i<3;i++){
          const run=(t*(1.6+i*.09)+i*.33)%1;
          ctx.fillStyle=i===0?'#acf4ec':'#6ad4db';
          ctx.fillRect(Math.round(x+(i-1)*width*.46),Math.round(spout+(basin-spout-3)*run),1,2+i%2);
        }
        for(let i=0;i<4;i++){
          const phase=(t*1.55+i*.25)%1,dx=(i%2?-1:1)*(2+i*.42)*phase;
          ctx.fillStyle='rgba(206,252,243,'+(.88*(1-phase))+')';
          ctx.fillRect(Math.round(x+dx),Math.round(basin-3*Math.sin(phase*Math.PI)),1,1);
        }
        ripple(ctx,x,basin+1,width*1.6,t*1.3+x*.07,.7);ctx.restore();
      }
      return;
    }
    const [x,y,r]=a.fountain;
    for(let i=0;i<3;i++)ripple(ctx,x,y,r-3,t*.48+i/3,.78);
    for(const dx of [-r*.33,0,r*.33])detailFrame(ctx,'foam',x+dx,y-1+Math.abs(dx)*.18,t+Math.abs(dx)*.12,.76);
  }
  function prop(ctx,key,x,y,h,t){
    if(key==='forge'||key==='fireplace'){
      fire(ctx,x,y-h*.33,Math.max(4,h*.11),t);
      detailFrame(ctx,'ember',x,y-h*.30,t+x*.07,h/92);
    }
    if(key==='streetlamp')fire(ctx,x,y-h*.72,4,t);
  }

  function smoke(ctx,x,y,scale,t,wind){
    for(let i=0;i<9;i++){
      const f=(t*.235+i/9)%1,r=(1.5+5.5*f)*scale;
      const dx=(Math.sin(f*6+x)*3.3+wind*f*13)*f*scale,dy=f*49*scale;
      ctx.fillStyle='rgba(211,209,183,'+(.55*(1-f)*Math.min(1,f*10))+')';
      ctx.beginPath();ctx.ellipse(Math.round(x+dx),Math.round(y-dy),r,r*.75,0,0,TAU);ctx.fill();
    }
  }
  function fire(ctx,x,y,r,t){
    const flicker=1+.16*Math.sin(t*8.6+x)+.12*Math.cos(t*12);
    const g=ctx.createRadialGradient(x,y,1,x,y,r*2.8*flicker);
    g.addColorStop(0,'#ffbf5db8');g.addColorStop(.45,'#eb7b1940');g.addColorStop(1,'#e6701300');
    ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);
    for(let i=0;i<4;i++){
      const f=(t*(.8+i*.12)+i*.32)%1,dx=(i-1.5)*2;
      ctx.fillStyle='rgba(255,211,104,'+(.8*(1-f))+')';ctx.fillRect(Math.round(x+dx+Math.sin(f*6)*f*3),Math.round(y-f*r*2),1,2);
    }
  }
  function indoor(ctx,s,cam,t,windows=[]){
    const night=s.hour>=18||s.hour<6;
    for(const {x,y} of windows){
      const px=x/WORLD_W;
      if(x<cam.left-80||x>cam.right+80||y>cam.bottom+120)continue;
      const beam=ctx.createLinearGradient(x,y,x+23,y+110);
      beam.addColorStop(0,night?'#c0d9ef35':'#ffe7ab4a');beam.addColorStop(1,'#fff0bc00');
      ctx.fillStyle=beam;polygon(ctx,[[x-11,y+5],[x+11,y+5],[x+61,y+112],[x+8,y+112]]);ctx.fill();
      detailFrame(ctx,'curtain',x,y+14,t+px*17,1.03);
      for(let i=0;i<10;i++){
        const phase=(t*.08+i*.171)%1,dx=Math.sin(t*.51+i+px*13)*6;
        ctx.fillStyle='rgba(255,232,186,'+Math.sin(phase*Math.PI)*.65+')';
        ctx.fillRect(x-7+i*1.8+phase*32+dx,y+7+phase*82,1.4,1.4);
      }
    }
  }
  function cavern(ctx,cam,t,floor,hash){
    if(!hash||!floor)return;
    // Pontos de infiltração são estáveis para o mesmo layout de caverna.
    for(let i=0;i<6;i++){
      const x=(.19+hash(i,37,floor)*.62)*WORLD_W,y=(.28+hash(i,51,floor)*.48)*WORLD_H;
      if(x<cam.left-20||x>cam.right+20||y<cam.top-15||y>cam.bottom+35)continue;
      ctx.fillStyle='#587b823b';ctx.beginPath();ctx.ellipse(x,y,10,2,0,0,TAU);ctx.fill();
      const time=(t+i*.53)%2.76;if(time<1.04)detailFrame(ctx,'drip',x,y,time,.86);
    }
    // Mesmos índices, seed e posições dos grupos de estalactites e cogumelos do andar.
    for(let i=0;i<17;i++){
      const x=(.044+.92*hash(i,4,floor))*WORLD_W,y=(i%2?.144:.915)*WORLD_H;
      if(x<cam.left-22||x>cam.right+22||y<cam.top-70||y>cam.bottom+67)continue;
      if(i%3){
        const f=(t*.45+i*.318)%1,dx=x+(hash(i,7,floor)-.5)*12;
        if(f<.56){
          ctx.fillStyle='rgba(177,211,218,'+(.35+.3*f)+')';ctx.fillRect(Math.round(dx),Math.round(y-5+145*f*f),1.5,3);
        }else ripple(ctx,dx,y+40,8,(f-.56)/.44,.49);
      }else{
        const phase=.24+.11*Math.sin(t*1.7+i),g=ctx.createRadialGradient(x,y-18,1,x,y-18,17);
        g.addColorStop(0,'rgba(144,185,163,'+phase+')');g.addColorStop(1,'#89ad9600');
        ctx.fillStyle=g;ctx.fillRect(x-18,y-36,36,36);
      }
    }
  }
  function foreground(ctx,s,cam,t){
    ctx.save();
    const a=areas[s.scene];
    if(a){
      ctx.scale(WORLD_W/a.w,WORLD_H/a.h);
      const wind=.35+Math.sin(t*.24);
      const farm=s.scene==='farm',casa=farm&&s.village?.cabana;
      const propria=casa&&!casa.legacy;
      const yard=farm&&(globalThis.OficinaQuintal?.jogo||propria&&!casa.forno);
      for(const [x,y,k] of a.chimneys)if(!(yard&&x===1053||propria&&x===907)&&dimensions(a,x,y-16,cam,60))smoke(ctx,x,y,k,t+x*.121,wind);
      const [x,y,r]=a.forge;
      if(!yard&&dimensions(a,x,y,cam,38)){fire(ctx,x,y,r,t);detailFrame(ctx,'ember',x,y+1,t,.70);}
      for(const [wx,wy,w,h] of a.windows){
        if(propria&&wx>=925&&wx<=1066||!dimensions(a,wx,wy,cam,20))continue;
        const f=.68+.18*Math.sin(t*2.8+wx)+.09*Math.sin(t*5.7+wy),night=s.hour>=18||s.hour<6;
        // Vidraça acesa só à noite, em degradê: retângulos chapados viravam blocos sobre a arte HD.
        if(night){
          for(const px of [wx-w*.45,wx+w*.10]){
            const pane=ctx.createLinearGradient(0,wy-h*.4,0,wy+h*.4);
            pane.addColorStop(0,'rgba(255,214,128,'+f*.30+')');pane.addColorStop(1,'rgba(255,170,70,'+f*.55+')');
            ctx.fillStyle=pane;ctx.beginPath();ctx.roundRect(px,wy-h*.4,w*.37,h*.8,Math.min(w,h)*.08);ctx.fill();
          }
          const glow=ctx.createRadialGradient(wx,wy,1,wx,wy,17);
          glow.addColorStop(0,'rgba(255,193,89,'+f*.38+')');glow.addColorStop(1,'#ffa94a00');
          ctx.fillStyle=glow;ctx.fillRect(wx-18,wy-18,36,36);
        }
      }
    }
    ctx.restore();
  }
  function townBridge(ctx){
    ctx.save();ctx.scale(WORLD_W/town.w,WORLD_H/town.h);fisheryBridge(ctx);ctx.restore();
  }
  const civicSteps={
    'porta-Registry':{slope:0,sourceX:851},
    'porta-Prison':{slope:0,sourceX:872},
    'porta-Archive':{slope:.16,sourceX:850,archive:true}
  };
  // A parede lateral do Arquivo desce para leste. Patamar e espelhos
  // acompanham essa inclinação e terminam antes da mureta do jardim.
  function archiveLanding(ctx,source){
    function limestone(shape,sx,sy,sw,sh,shade){
      const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]);
      const l=Math.min(...xs),t=Math.min(...ys),w=Math.max(...xs)-l,h=Math.max(...ys)-t;
      ctx.save();polygon(ctx,shape);ctx.clip();
      imageRegion(ctx,source,town,sx,sy,sw,sh,l,t,w,h);
      if(shade){ctx.fillStyle=shade;ctx.fillRect(l,t,w,h);}
      ctx.restore();
    }
    // Cada fileira usa o tampo e a face de um degrau do edifício vizinho.
    const tiers=[[-4,20,-3,2],[-4.5,22,2,6.5],[-5,24,6.5,11]];
    limestone([[-5,10],[25,10],[25,12.5],[-3,12]],852,238,31,2,'#473e2a38');
    for(const [index,[l,r,t,b]] of tiers.entries()){
      const sampleY=index===1?234:226,shift=index===1?2:0;
      limestone([[l,t],[r,t],[r+1,b-1.5],[l-.5,b-1.5]],853+shift,sampleY,33,5,'#56473425');
      limestone([[l-.5,b-1.5],[r+1,b-1.5],[r+1,b],[l-.5,b]],853+shift,sampleY+5,33,3,'#67544319');
    }
    // Curta ombreira em cada lateral segura a terra fora do primeiro patamar.
    for(const x of [-5,19]){
      limestone([[x,-3],[x+3,-3],[x+5,3],[x+2,3]],851,227,7,4,'#e3d4b529');
      limestone([[x+2,3],[x+5,3],[x+5,5],[x+2,5]],855,232,7,3,'#5b49342b');
    }
  }
  function landing(ctx,p,source){
    const step=civicSteps[p.id];
    if(!step||!source)return;
    const width=p.w+1;
    ctx.save();ctx.scale(WORLD_W/town.w,WORLD_H/town.h);
    ctx.translate(p.x-.5,p.y+p.h-1);ctx.transform(1,step.slope,0,1,0,-width*step.slope/2);
    if(step.archive){archiveLanding(ctx,source);ctx.restore();return;}
    // Os mesmos degraus de calcário da Câmara conectam o vão ao passeio.
    // O primeiro piso entra no batente e o último se alarga junto à rua.
    for(let row=0;row<2;row++){
      const side=1+row,x=-side,w=width+2*side,y=row*4;
      imageRegion(ctx,source,town,step.sourceX,228+row*5,14,5,x,y,w,4);
    }
    ctx.restore();
  }
  // Contornos em pixels da própria peça. A parte rígida é pintada uma vez;
  // a parte suspensa reutiliza exatamente os pixels e o alfa da fachada atual.
  const movingParts={
    'predio-mercado':[
      {hinge:[326,279],reach:25,breeze:2.6,points:[[326,279],[360,285],[355,296],[351,306],[312,300],[312,296],[319,291]]}
    ],
    'predio-alquimia':[
      {hinge:[846,369],reach:14,breeze:1.1,points:[[834,369],[860,369],[862,381],[861,383],[858,379],[851,380],[847,379],[839,380],[835,378],[832,382],[832,379]]}
    ],
    'letreiro-da-pousada':[
      {hinge:[245,306],reach:18,swing:.074,points:[[233,307],[255,307],[255,324],[253,326],[233,326]]}
    ],
    'varal-do-solar':[
      {hinge:[792,565],reach:13,breeze:1.8,points:[[787,562],[790,565],[793,565],[795,564],[796,564],[796,577],[793,577],[787,576]]},
      {hinge:[805,566],reach:13,breeze:2.2,points:[[800,565],[802,566],[803,568],[807,568],[808,566],[809,566],[809,579],[800,578]]},
      {hinge:[818,565],reach:14,breeze:2.4,points:[[813,565],[815,565],[817,567],[820,566],[821,564],[823,563],[824,563],[824,577],[821,577],[818,578],[813,579]]}
    ]
  };
  const laundrySupports=[
    [[779,560],[782,560],[783,578],[783,582],[780,584],[780,574]],
    [[829,557],[831,558],[831,580],[829,581],[829,566]],
    [[781,560],[786,561],[791,564],[800,565],[805,567],[814,565],[822,563],[830,560],
      [830,562],[822,565],[814,567],[805,569],[799,567],[790,566],[785,563],[781,562]]
  ];
  function townOutline(ctx,points){
    const sx=WORLD_W/town.w,sy=WORLD_H/town.h;
    ctx.moveTo(points[0][0]*sx,points[0][1]*sy);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0]*sx,points[i][1]*sy);
    ctx.closePath();
  }
  function laundryGround(ctx,p,draw){
    const sx=WORLD_W/town.w,sy=WORLD_H/town.h;
    ctx.save();
    for(const points of laundrySupports.concat(movingParts[p.id].map(part=>part.points))){
      ctx.beginPath();ctx.rect((p.x-1)*sx,(p.y-1)*sy,(p.w+2)*sx,(p.h+2)*sy);
      townOutline(ctx,points);ctx.clip('evenodd');
    }
    draw(ctx);ctx.restore();
  }
  function townBody(ctx,p,draw,t){
    if(p.tipo==='barco'){
      const x=(p.x+p.w*.52)*WORLD_W/town.w,y=(p.y+p.h*.67)*WORLD_H/town.h;
      const swell=wave(t,1.8);
      ctx.save();ctx.translate(x,y+swell*.95*WORLD_H/town.h);
      ctx.rotate(.022*wave(t,3.1));ctx.translate(-x,-y);
      draw(ctx);ctx.restore();return;
    }
    const parts=movingParts[p.id];
    if(!parts){draw(ctx);return;}
    const sx=WORLD_W/town.w,sy=WORLD_H/town.h;
    const outline=points=>townOutline(ctx,points);
    ctx.save();ctx.beginPath();
    if(p.tipo==='varal'){
      for(const points of laundrySupports)outline(points);
      ctx.clip();
    }else{
      ctx.rect((p.x-1)*sx,(p.y-1)*sy,(p.w+2)*sx,(p.h+2)*sy);
      for(const part of parts)outline(part.points);
      ctx.clip('evenodd');
    }
    draw(ctx);ctx.restore();
    for(const part of parts){
      const [x,y]=part.hinge,phase=x*.068,gust=wave(t,phase);
      if(p.id==='predio-alquimia'||p.id==='predio-mercado'){
        // A bainha que levanta revela o avesso do toldo, ainda na sombra da fachada.
        ctx.save();ctx.beginPath();outline(part.points);
        ctx.fillStyle=p.id==='predio-alquimia'?'#402444':'#633826';ctx.fill();ctx.restore();
      }
      ctx.save();ctx.translate(x*sx,y*sy);
      if(part.swing){
        ctx.rotate(part.swing*(.72*Math.sin(2.05*t+phase)+.28*gust));
      }else{
        const fold=gust*.72+.28*Math.sin(t*2.38+phase);
        ctx.transform(1,0,fold*part.breeze/part.reach,1-.08*Math.abs(fold),0,0);
      }
      ctx.translate(-x*sx,-y*sy);ctx.beginPath();outline(part.points);ctx.clip();
      draw(ctx);ctx.restore();
    }
  }
  function forgeTongues(ctx,t){
    // Piso de brasas e três línguas com ritmos diferentes dentro da boca de pedra.
    const tick=Math.floor(t*12)/12;
    ctx.fillStyle='#b94716';ctx.fillRect(1024,375,14,1);
    for(const [x,height,width,phase] of [[1026,6,2,1],[1030,12,3,3],[1034,8,2,0]]){
      const h=Math.round(height*(.78+.19*Math.sin(tick*6.8+phase)+.13*Math.sin(tick*9.7-phase)));
      for(let row=0;row<h;row++){
        const u=row/h,tip=Math.round(Math.sin(tick*6+phase-u*3)*2.4*u);
        const r=Math.ceil(width*(1-u));
        ctx.fillStyle=u<.72?'#ef7a1b':'#f8a12f';ctx.fillRect(x+tip-r,375-row,2*r,1);
        if(u<.6){ctx.fillStyle=u<.28?'#ffdf72':'#ffc044';ctx.fillRect(x+tip-r+1,375-row,r,1);}
      }
    }
    for(let i=0;i<3;i++){
      const p=(t*.72+i*.32)%1;
      if(p>.68)continue;
      ctx.fillStyle=p<.32?'#fcd27b':'#de8838';
      ctx.fillRect(Math.round(1027+i*3+2*Math.sin(7*p+i)),Math.round(368-12*p),1,1);
    }
  }
  function bakerySteam(ctx,x,y,t){
    // Fitas finas se desprendem em intervalos e somem dentro da vitrine.
    for(let i=0;i<2;i++){
      const life=(t*.46+i*.5)%1;
      if(life>.78)continue;
      const alpha=.57*Math.min(1,life*8,(.78-life)*5);
      for(let j=0;j<5;j++){
        const lift=life*12+j,bend=1.45*Math.sin(lift*.44-t*1.3+i);
        ctx.fillStyle='rgba(255,236,198,'+alpha*(1-j*.12)+')';
        ctx.fillRect(Math.round(x+i*3+bend+life*2),Math.round(y-lift),1,1);
      }
    }
  }
  function alchemyCrystal(ctx,t){
    // O núcleo permanece dentro do suporte violeta, ao lado da porta.
    const frame=Math.floor(t*12)/12,flux=.5+.5*Math.sin(frame*2.6);
    const y=374+Math.round(Math.sin(frame*2)*1.4);
    for(const [w,dy,color] of [[1,-3,'#c783ed'],[3,-2,'#dd98ef'],[5,-1,'#b15bd0'],[3,1,'#9d4db5'],[1,2,'#773d90']]){
      ctx.fillStyle=color;ctx.fillRect(808-Math.floor(w/2),y+dy,w,2);
    }
    ctx.fillStyle=flux>.45?'#ffe1fa':'#eca8f3';ctx.fillRect(807,y-2,1,3);
    for(let i=0;i<3;i++){
      const f=(frame*.45+i/3)%1;
      ctx.fillStyle='rgba(230,168,246,'+(.8*Math.sin(f*Math.PI))+')';
      ctx.fillRect(Math.round(808+Math.sin(f*6+i)*3),Math.round(373-f*10),1,1);
    }
  }
  function gardenVisitor(ctx,x,y,t,night){
    const phase=(t+(night?2:0))%8;
    const travel=Math.min(1,Math.max(0,(phase-.9)/5.8));
    const arc=Math.sin(travel*Math.PI);
    const dx=x+arc*(13+Math.cos(travel*TAU)*4),dy=y-arc*9+Math.sin(travel*TAU*2)*2;
    const left=Math.round(dx),top=Math.round(dy),open=Math.sin(t*(arc>.05?18:3))>.1;
    ctx.fillStyle=night?'#dbc697':'#df9745';
    ctx.fillRect(left-(open?2:1),top-1,open?2:1,2);
    ctx.fillRect(left+1,top-(open?2:1),open?2:1,2);
    ctx.fillStyle=night?'#7e705e':'#664823';ctx.fillRect(left,top,1,2);
  }
  // Cascata: a própria arte desce em rolagem contínua, recortada aos pixels de água
  // (azuis e espuma), e somada por cima da imagem parada; a base ganha espuma.
  const cascatas=new Map(),RES_CASCATA=3;
  function cascataFluindo(ctx,p,t,drawLeaf){
    if(typeof document==='undefined'||!drawLeaf)return false;
    let c=cascatas.get(p.id);
    if(!c){
      const w=Math.ceil(p.w*RES_CASCATA),h=Math.ceil(p.h*RES_CASCATA);
      const arte=document.createElement('canvas');arte.width=w;arte.height=h;
      const g=arte.getContext('2d');
      g.setTransform(RES_CASCATA*town.w/WORLD_W,0,0,RES_CASCATA*town.h/WORLD_H,-p.x*RES_CASCATA,-p.y*RES_CASCATA);
      drawLeaf(g);g.setTransform(1,0,0,1,0,0);
      let dados;
      try{dados=g.getImageData(0,0,w,h);}
      catch(error){
        if(error.name!=='SecurityError')throw error;
        // Em file:// a arte pode ser desenhada, mas seus pixels não podem ser lidos.
        cascatas.set(p.id,{vazia:true});return false;
      }
      const px=dados.data;let agua=0;
      const mascara=document.createElement('canvas');mascara.width=w;mascara.height=h;
      const mg=mascara.getContext('2d'),md=mg.createImageData(w,h);
      for(let i=0;i<px.length;i+=4){
        const r=px[i],gg=px[i+1],b=px[i+2],a=px[i+3];
        const ehAgua=a>200&&((b>r+28&&b>85)||(r+gg+b>600&&b>=r));
        if(ehAgua){md.data[i+3]=255;agua++;}
      }
      if(agua<40){cascatas.set(p.id,c={vazia:true});return false;}
      mg.putImageData(md,0,0);
      // Só a água rola: rochas e margens ficam fora da textura que desce.
      g.globalCompositeOperation='destination-in';g.drawImage(mascara,0,0);g.globalCompositeOperation='source-over';
      const quadro=document.createElement('canvas');quadro.width=w;quadro.height=h;
      c={arte,mascara,quadro,w,h};cascatas.set(p.id,c);
    }
    if(c.vazia)return false;
    const q=c.quadro.getContext('2d'),desloc=(t*34*RES_CASCATA)%c.h;
    q.globalCompositeOperation='copy';q.drawImage(c.arte,0,desloc-c.h);
    q.globalCompositeOperation='source-over';q.drawImage(c.arte,0,desloc);
    q.globalCompositeOperation='destination-in';q.drawImage(c.mascara,0,0);
    ctx.save();ctx.globalAlpha=.55;ctx.drawImage(c.quadro,p.x,p.y,p.w,p.h);ctx.restore();
    // Fios claros caindo e espuma onde a água bate embaixo.
    for(let i=0;i<7;i++){
      const f=(t*(1.1+i%3*.17)+i*.37)%1,x=p.x+p.w*(.3+((i*37)%41)/41*.4);
      ctx.fillStyle='rgba(225,247,255,'+(.5*Math.sin(Math.PI*f))+')';
      ctx.fillRect(x,p.y+p.h*.1+p.h*.8*f,1,4);
    }
    for(let i=0;i<3;i++)ripple(ctx,p.x+p.w*(.35+i*.15),p.y+p.h-2,p.w*.25,t*1.1+i*.33,.7);
    return true;
  }
  const animatedPieces=new Set(['poste','agua','cascata','predio','banca','porta']);
  const animatedIds=new Set(['relogio-camara','fonte-central','roda-peixaria']);
  const stillCoins=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function finanCoin(g,stand,t){
    // Pendurada no canto interno da lona. O furo quadrado repete a moeda do mercado.
    const [left,top,width,height]=stand.cloth;
    const x=left+Math.round(width*.44),y=top+height;
    const half=stillCoins?.matches?4:Math.round(3+1.1*Math.sin(t*2.3+left));
    g.fillStyle='#321b19';g.fillRect(x-1,y-5,3,8);
    g.fillRect(x-half-1,y+3,half*2+3,7);g.fillRect(x-half+1,y+1,half*2-1,11);
    g.fillStyle='#bf6b2a';g.fillRect(x-half,y+4,half*2+1,5);g.fillRect(x-half+1,y+2,half*2-1,9);
    g.fillStyle='#ffca5b';g.fillRect(x-half,y+4,half*2,4);g.fillRect(x-half+1,y+3,half*2-2,6);
    g.fillStyle='#fff6bf';g.fillRect(x-half+1,y+3,half,1);g.fillRect(x,y-3,1,5);
    g.fillStyle='#512914';g.fillRect(x-1,y+5,half===2?1:3,3);
  }
  function townPiece(ctx,s,p,image,t,drawLeaf,bancaModular=false){
    if(!animatedPieces.has(p.tipo)&&!animatedIds.has(p.id))return;
    if(!image&&(p.id==='roda-peixaria'||p.tipo==='banca'&&!bancaModular))return;
    ctx.save();ctx.scale(WORLD_W/town.w,WORLD_H/town.h);
    if(p.tipo==='poste'&&(s.hour>=17||s.hour<7)){
      const dusk=s.hour>=17?Math.min(1,s.hour-17):Math.min(1,7-s.hour);
      // O vidro ocupa as linhas 14–19 da peça original (19 px de largura).
      // A seção do fuste varia com o poste e não desloca o foco de luz.
      const width=Math.min(p.w-1,12),x=p.x+p.w*.5,y=p.y+.5+width*16.5/19;
      const flame=.88+.08*Math.sin(t*3.1+p.x)+.04*Math.sin(t*7.6+p.y);
      const r=width*(.88+.16*flame),halo=ctx.createRadialGradient(x,y,0,x,y,r);
      halo.addColorStop(0,'rgba(255,221,135,'+(.57*flame*dusk)+')');
      halo.addColorStop(.36,'rgba(255,182,76,'+(.27*flame*dusk)+')');
      halo.addColorStop(1,'rgba(246,159,45,0)');
      ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    if(p.tipo==='agua'){
      const index=p.id==='agua-lago-do-moinho'?2:0,zone=town.water[index];
      ctx.save();polygon(ctx,zone);ctx.clip();
      for(let i=0;i<14;i++)ripple(ctx,p.x+(i*67)%p.w,p.y+(i*43)%p.h,5+i%5,t*.28+i*.23,.34);
      ctx.restore();
    }else if(p.tipo==='cascata'){
      if(cascataFluindo(ctx,p,t,drawLeaf))return void ctx.restore();
      for(let i=0;i<5;i++){
        const f=(t*.8+i*.21)%1;ctx.fillStyle='rgba(197,235,247,.4)';
        ctx.fillRect(p.x+p.w*(.4+i*.045),p.y+p.h*f,1,3);
      }
    }
    if(p.tipo==='predio'){
      const belongs=(x,y)=>x>=p.x&&x<p.x+p.w&&y>=p.y-10&&y<p.y+p.h;
      for(const [x,y,k] of town.chimneys)if(belongs(x,y))smoke(ctx,x,y,k,t+x*.121,.35+Math.sin(t*.24));
      const noite=s.hour>=18||s.hour<6;
      for(const [x,y,w] of town.windows)if(belongs(x,y)){
        const raio=w*(noite?4:2.8);
        const halo=ctx.createRadialGradient(x,y,0,x,y,raio);
        halo.addColorStop(0,noite?'#ffcc53b0':'#ffbf414d');
        halo.addColorStop(.36,noite?'#ff941957':'#ff8b142b');
        halo.addColorStop(1,'#ff760000');
        ctx.fillStyle=halo;ctx.fillRect(x-raio,y-raio,2*raio,2*raio);
      }
      if(p.id==='predio-ferraria'){ctx.save();ctx.translate(0,-7);forgeTongues(ctx,t);ctx.restore();}
      if(p.id==='predio-padaria'){
        smoke(ctx,456,266,.65,t,.38+Math.sin(t*.24));
        bakerySteam(ctx,431,354,t);
      }
      if(p.id==='predio-alquimia')alchemyCrystal(ctx,t);
      const night=s.hour>=18||s.hour<6;
      if(p.id==='predio-pip'&&!night&&s.village?.weather!=='Tempestade')gardenVisitor(ctx,453,563,t,false);
      if(p.id==='predio-tovin'&&night&&s.village?.weather!=='Tempestade')gardenVisitor(ctx,615,558,t,true);
    }
    if(p.id==='relogio-camara'){
      ctx.save();ctx.translate(0,-9);clock(ctx,s.hour);ctx.restore();
    }
    if(p.id==='fonte-central')basin(ctx,town,t);
    if(p.id==='roda-peixaria')turnWheel(ctx,image,town,t);
    if(p.tipo==='banca'){
      const stand=marketFronts.find(a=>'banca-'+a.name===p.id);
      if(stand){
        // As quinas, pregos e sombras seguem os montantes inclinados de cada banca.
        if(!bancaModular)for(const post of stand.parts){
          if(post.length!==4)continue;
          const [[x,y],[right],,[,foot]]=post;
          ctx.fillStyle='#2f170d55';ctx.fillRect(x-2,foot-1,right-x+5,2);
          ctx.fillStyle='#422116bd';ctx.fillRect(right-1,y+2,1,foot-y-2);
          ctx.fillStyle='#e4a958b0';ctx.fillRect(x+1,y+3,1,foot-y-5);
          for(const r of [y+5,foot-4]){
            ctx.fillStyle='#44261b';ctx.fillRect(x,r,right-x,2);
            ctx.fillStyle='#e8b567';ctx.fillRect(x+1,r,1,1);
          }
        }
        if(!bancaModular)awning(ctx,image,town,...stand.cloth,t);
        finanCoin(ctx,stand,t);
      }
    }
    if(p.tipo==='porta'){
      const entry=entrances.byId[p.id.slice(6)],active=s.village?.door||doorTimes.get(s)?.id;
      if(entry){
        const address='House_'+entry.id;
        if(!drawLeaf?.inclinacao&&!['MarketHall','GateKeeper','Fishery'].includes(entry.id)){
          const foot=p.y+p.h;
          ctx.fillStyle='#2f1d1559';ctx.fillRect(p.x-1,foot-1,p.w+2,2);
          ctx.fillStyle='#ffd99366';ctx.fillRect(p.x+1,foot,p.w-2,1);
          for(const edge of [p.x-1,p.x+p.w]){
            ctx.fillStyle='#301a1277';ctx.fillRect(edge,p.y+p.h*.45,1,Math.floor(p.h*.55));
          }
        }
        const amount=globalThis.PercursoNoturno?.opening(s,address)||0;
        if(!drawLeaf?.passagem&&['MarketHall','GateKeeper'].includes(entry.id))passage(ctx,entry.id,p.x,p.y,p.w,p.h,0);
        if(!globalThis.MobiliarioVaalara?.compose&&(entry.id==='Inn'||entry.id==='CarvalhoTorto')){
          ctx.save();ctx.translate(p.x-11,p.y+4);
          const mark=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
          mark(-1,-2,12,1,'#30211a');mark(0,-1,9,11,'#38251b');mark(1,0,7,9,'#855325');
          if(entry.id==='Inn'){
            mark(5,3,3,4,'#f6ca75');mark(6,4,1,2,'#664021');mark(2,2,4,6,'#edb650');mark(2,1,4,2,'#fff3cc');
          }else{
            mark(4,4,1,4,'#ffc37a');mark(2,2,5,4,'#5c822d');mark(3,1,3,3,'#c5c851');
          }
          ctx.restore();
        }
        if(active===address)door(ctx,image,s,t,p,drawLeaf);
        else if(amount)renderLeaf(ctx,image,p,drawLeaf,entry,address,p.x,p.y,p.w,p.h,amount);
      }
    }
    ctx.restore();
  }
  globalThis.AmbienteAnimado={passagem:passage,aguaFonte:(g,t)=>basin(g,farm,t),townBridge,townBody,townPiece,laundryGround,landing,background,foreground,interior:indoor,cave:cavern,masks,prop};
})();
