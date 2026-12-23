// Figurino de Sael. Coordenadas da primeira célula de cada vista (96 px).
globalThis.SaelCamadas=(()=>{
  'use strict';
  // Cada máscara lista faixas [altura, esquerda inclusiva, direita exclusiva].
  // Cabeça, gola e cabelo compartilham a mesma escala nos dois eixos.
  const views=[
    {x:54,top:4,head:[0,30,78,36,30,78,38,40,69,41,49,59],
      coat:[37,46,60,41,40,65,57,43,64,66,43,63,69,44,62]},
    {x:48,top:5,head:[0,29,74,37,29,74,39,35,64,42,40,55],
      coat:[38,44,58,43,39,60,58,41,62,66,41,63,70,42,60]},
    {x:47,top:14,head:[10,26,71,42,26,71,44,32,57,47,39,49],
      coat:[43,44,52,48,41,55,62,39,55,70,40,55]},
    {x:45,top:18,head:[15,22,67,47,22,67,50,32,57],
      coat:[47,37,53,52,34,54,65,36,53,70,33,56,77,32,60,81,34,55]},
    {x:45,top:20,head:[16,26,68,47,26,68,51,36,55],
      coat:[48,39,53,53,37,53,65,37,52,72,34,55,80,32,56,84,40,53]}
  ];
  function trace(ctx,rows){
    ctx.beginPath();
    for(let i=0;i<rows.length;i+=3)ctx.lineTo(rows[i+1],rows[i]);
    for(let i=rows.length-3;i>=0;i-=3)ctx.lineTo(rows[i+2],rows[i]);
    ctx.closePath();ctx.clip();
  }
  function layer(ctx,img,row,mask,source,target,flip){
    ctx.save();ctx.translate(...target);ctx.scale(flip?-1:1,1);
    ctx.translate(-source[0],-source[1]);trace(ctx,mask);
    let x=96,right=0;
    for(let i=0;i<mask.length;i+=3){x=Math.min(x,mask[i+1]);right=Math.max(right,mask[i+2]);}
    const y=mask[0],h=mask[mask.length-3]-y;
    ctx.drawImage(img,x,row*96+y,right-x,h,x,y,right-x,h);ctx.restore();
  }
  const fabric=['#091417','#102729','#163638','#20504d','#34605a'];
  const pants=['#101414','#152020','#1d2c2a','#263a37','#30463f'];
  // Pivôs em relação à gola projetada. Primeiro o braço livre, depois o da rede.
  // O primeiro par de cada lado é a costura. O segundo é o punho em repouso.
  const arms=[
    [[10,1,15,23],[-10,1,-15,20]],
    [[9,1,15,23],[-8,2,-14,20]],
    [[4,1,8,23],[-4,2,-14,18]],
    [[-10,-2,-15,19],[10,-2,15,17]],
    [[-8,-3,-12,16],[7,-2,12,16]]
  ];
  function seam(row,flip,s){
    const mirror=(row===1||row===2||row===4)&&flip;
    const [sx,sy,wx,wy]=arms[row][Number((s>0)!==mirror)];
    const sign=mirror?-1:1;
    return [sx*sign,sy,wx*sign,wy];
  }
  function attach(p,a,work){
    const row=Math.floor(a.frame/5);
    // O braço livre avança com o pé oposto. A rede percorre um arco menor.
    const swing=p.walk&&!work?Math.cos(a.stepFrame*Math.PI/10-.24):0;
    // A passada parte da bacia. O peito avança um pouco mais que o cinto.
    // O peso da rede limita a oscilação sem puxar a cabeça junto com a mão.
    const lean=p.walk&&!work?Math.round(p.dx*(row===2?2:1)):0;
    const chest=[p.chest[0]+lean,p.chest[1],p.chest[2]];
    const limbs=p.limbs.map(l=>{
      const bearing=l.s>0;
      // Espelhar a direção, preservando a mão que carrega a rede.
      const [sx,sy,wx,wy]=seam(row,a.flip,l.s);
      const at=(x,y,z)=>[chest[0]+Math.round(x),chest[1]+Math.round(y),z];
      const shoulder=at(sx,sy,l.shoulder[2]);
      const arc=swing*(bearing?-1.5:5);
      const reach=row===2?(bearing?13:-7)*p.dx:wx;
      const horizontal=reach+p.dx*arc;
      // A mão descreve um arco, sem alongar o braço quando passa atrás do corpo.
      const radius=row===2?(bearing?Math.hypot(reach-sx,15):22):Math.hypot(wx-sx,wy-sy);
      const drop=Math.sqrt(Math.max(0,radius**2-(horizontal-sx)**2));
      const hand=work?l.hand:at(horizontal,sy+drop+p.dy*arc*.18,l.hand[2]);
      // A dobra acompanha o eixo da manga. A rede pesa no antebraço,
      // enquanto o braço livre flexiona mais ao voltar para trás.
      const vx=hand[0]-shoulder[0],vy=hand[1]-shoulder[1];
      const span=Math.max(1,Math.hypot(vx,vy));
      const outward=Math.sign(sx);
      const bend=outward*(bearing?1.8:2.2)-p.dx*(bearing?3:2.5-swing*.8);
      const half=x=>Math.round(x*2)/2;
      const elbow=[half(shoulder[0]+vx*.49+vy/span*bend),
        half(shoulder[1]+vy*.49-vx/span*bend),l.elbow[2]];
      return {...l,shoulder,elbow,hand};
    });
    return {...p,chest,limbs,lean};
  }
  function fit(opt,a,img){
    const row=Math.floor(a.frame/5),v=views[row],flip=a.flip;
    const c=opt.costume;
    opt.stance.seam=s=>seam(row,flip,s);
    opt.stance.span=row===2?9:12;
    // Unidades do atlas por unidade do esqueleto. O quadro da pose só move os encaixes.
    const scale=75/(96*.85);
    const start=p=>[p.chest[0],p.chest[1]-35-(row<2?2:0)];
    opt.portrait=(ctx,p)=>{
      const [x,y]=start(p);
      ctx.save();ctx.translate(x+Math.sign(p.lean||0),y);ctx.scale(scale,scale);
      layer(ctx,img,row,v.head,[v.x,v.top],[0,0],flip);
      ctx.restore();
    };
    c.panel=(ctx,p,{part,dot})=>{
      const [x,y]=start(p),back=row>=3,side=row===2;
      const collar=v.coat[0]-v.top,neck=[x,y+Math.round(collar*scale)];
      part(dot(neck,0,-2),dot(neck,0,7),6,9,fabric);
      part(dot(neck,0,5),p.hip,side?8:10,side?8:10,fabric);
      if(back||side){
        // Lateral e costas têm painéis inteiros de tecido, livres dos punhos.
        const h=p.hip[1]+15-neck[1],w=side?8:11;
        const drift=Math.round(-p.dx*(side?4:2)+Math.sin(p.phase)*1.4)-(p.lean||0);
        ctx.save();ctx.translate(...neck);
        ctx.beginPath();ctx.moveTo(-w,3);ctx.lineTo(w,3);ctx.lineTo(w,h-14);
        ctx.lineTo(drift+w+2,h-2);ctx.lineTo(drift,h+1);
        ctx.lineTo(drift-w-2,h-1);ctx.lineTo(-w,h-14);ctx.closePath();ctx.clip();
        ctx.fillStyle='#0c1819';ctx.fillRect(-24,0,48,h+2);
        for(let i=0;i<h-1;i++){
          const d=Math.max(0,(i-h+14)/14),r=w+Math.round(d*2)-1;
          ctx.drawImage(img,36,3*96+Math.floor(60+i*14/h),18,1,Math.round(d*drift)-r,i,2*r,1);
        }
        ctx.restore();
      }else{
        for(const s of [-1,1]){
          const hem=dot(p.hip,s*11-p.dx*3,10);
          part(dot(p.hip,s*8,-3),hem,4,3,fabric);
        }
      }
      ctx.save();ctx.translate(...neck);ctx.scale(scale,scale);
      ctx.beginPath();ctx.rect(-30,-1,60,back?22:36);ctx.clip();
      layer(ctx,img,row,v.coat,[v.x,v.coat[0]],[0,0],flip);
      ctx.restore();
    };
    c.armArt=(ctx,{shoulder,elbow,hand},p,{part,between})=>{
      const cuff=between(elbow,hand,.68);
      // A manga gira na costura. A sobreposição cobre o encontro com o antebraço.
      part(shoulder,elbow,5,5,fabric);
      part(elbow,cuff,5,4,fabric);
      part(cuff,hand,3,3,fabric);
      ctx.save();ctx.translate(shoulder[0],shoulder[1]);
      const tilt=Math.atan2(shoulder[0]-elbow[0],elbow[1]-shoulder[1]);
      const reverse=shoulder[0]<p.chest[0];
      // A pala é costurada à gola. Só a parte abaixo dela acompanha o cotovelo.
      ctx.rotate((p.armed?Math.sin(tilt):tilt)*.36+(reverse?-.22:.22));
      layer(ctx,img,0,[40,64,68,46,64,71,54,65,75,57,66,74],[66,44],[0,0],reverse);
      ctx.restore();
      part(cuff,cuff,4,4,['#081619','#102329','#16353a','#21474a','#245652']);
      part(hand,hand,3.4,3,['#041529','#082757','#0e438e','#135fb3','#1d7ad3']);
    };
    const leg=c.leg;
    c.leg=(ctx,bones,p,d)=>{
      const stride=row===2&&p.walk?Math.round((bones.foot[0]-p.hip[0])*.16):0;
      const foot=d.dot(bones.foot,stride,row===0?0:row===1?-1:row>=3?-3:-2);
      const knee=d.dot(bones.knee,Math.round(stride*.5),0);
      leg(ctx,{...bones,knee,foot},p,d);
      d.part(bones.thigh,knee,6,5,pants);
    };

  }
  function tail(ctx,p,img){
    const sign=Math.abs(p.dx)<.1?(p.back?-1:1):-Math.sign(p.dx);
    ctx.save();ctx.translate(p.hip[0]+sign*9,p.hip[1]+16);
    ctx.rotate(sign*Math.sin(p.phase)*.09);
    ctx.save();ctx.scale(sign,1);
    ctx.beginPath();ctx.moveTo(-7,-6);ctx.quadraticCurveTo(-3,-1,3,1);
    ctx.strokeStyle='#0c1931';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#2667aa';ctx.lineWidth=1;ctx.stroke();ctx.restore();
    layer(ctx,img,0,[58,80,90,69,79,90,76,74,88,78,68,85,83,66,82],[68,78],[0,0],sign<0);
    ctx.restore();
  }
  function net(ctx,img,pt,back,p){
    ctx.save();ctx.translate(pt[0],pt[1]);
    // O fundo da rede segue a passada com atraso, sem afastar a alça da mão.
    if(p?.walk)ctx.rotate(.13*Math.sin(p.phase-.55)*(p.dx||.45));
    ctx.scale(.89,.89);
    layer(ctx,img,0,[60,32,40,68,26,41,84,22,40,92,22,40],[38,63],[0,0],back);
    ctx.restore();
  }
  return {attach,net,id:'sael-camadas',fit,tail};
})();

/* Roupa e anatomia locais. O corpo inteiro é desenhado por Oficina.paint.
   Cabeças e adornos vêm da coluna neutra das folhas 5 × 5. */
globalThis.ElencoArticulado=(()=>{
  'use strict';
  const colors={
    wine:'291819 482423 733231 943f3a c96249',
    iron:'0d1927 1d2e41 344963 637c90 a6b6be',coal:'101015 1e1d23 323039 454650 787883',
    oak:'281a13 412a1a 644024 955e2f c38c56',hide:'321b10 633215 995322 bf7933 edb764',
    flax:'604026 996d41 c99e65 e7c690 ffe9bc',cream:'645043 9d815e c9ae86 f2d6ae fff5d5',
    plum:'241533 412457 58357d 8a5aa9 be8cdb',sky:'0d1b34 162f58 23467e 4064a0 7197d2',
    moss:'19190e 302f18 494923 696837 989457',pine:'132313 263e17 445c1b 709124 b6c858',jade:'062322 0a3933 13564e 227c6a 54b598',
    rose:'381216 601b25 8a2930 b1433b dd7057',umber:'211b13 382813 584327 896a3a b89158',
    skin:'753816 ab5f29 e49b4c f6bd6f ffe1aa',pale:'805141 b67a53 eeb780 ffda9d fff1cb',
    olive:'29330c 465114 718220 9cab32 cccf60',orc:'142412 233c21 42613a 719351 a0bb72',
    azure:'132a55 224780 407ac2 73aff4 c1e8ff',sea:'071829 0e3447 165467 297c92 52afbf',
    silver:'212331 454759 6c7281 a2a6a8 e8e4d0',ash:'262630 343644 495365 677785 91a1ac'
  };
  for(const [k,v] of Object.entries(colors))colors[k]=v.split(' ').map(s=>'#'+s);
  // Altura relativa, largura, ombro, respiração, traje, tecido, manga,
  // mãos, pernas, botas, capa, topo, queixo, raio e centro por vista.
  const cast={
    corvus:[.83,.99,7,3.4,'robe','cream','sky','pale','sky','oak','sky',13,55,14,[46,43,51,49,48]],
    dagna:[.83,1.12,9,2.5,'leather','umber','oak','skin','coal','oak',null,10,51,18,[46,52,51,48,43]],
    eiran:[.81,.95,7,2.4,'leather','pine','pine','skin','oak','umber',null,12,48,20,[47,44,46,48,47]],
    gruta:[.81,1.18,10,2.1,'robe','rose','cream','orc','rose','oak',null,13,48,20,[46,44,44,47,48]],
    gurd:[.85,1.18,10,2.2,'leather','orc','orc','orc','coal','coal',null,10,47,17,[48,45,49,48,48]],
    hess:[.86,1.15,10,3.1,'leather','umber','umber','umber','umber','oak',null,2,46,22,[43,42,43,48,46]],
    hund:[.86,1.18,10,2.7,'leather','coal','orc','orc','coal','coal',null,9,47,17,[47,44,47,48,48]],
    maelor:[.83,.87,7,3,'leather','coal','coal','ash','coal','coal',null,11,46,18,[49,45,48,48,46]],
    mara:[.83,.91,7,2.6,'leather','jade','jade','oak','oak','oak',null,6,47,17,[48,45,49,48,47]],
    mella:[.85,1.15,8,2,'robe','flax','cream','skin','oak','oak',null,4,47,18,[46,44,47,48,47]],
    mirela:[.83,1.15,8,2.3,'robe','rose','flax','skin','rose','oak',null,11,47,22,[47,44,45,48,48]],
    nimble:[.82,1.02,8,1.9,'leather','umber','pine','skin','oak','skin',null,5,49,22,[47,45,47,48,47]],
    orlan:[.82,1.09,9,2.6,'leather','oak','cream','skin','umber','oak',null,9,46,18,[46,45,45,48,47]],
    ozzra:[.8,.93,7,2.1,'leather','umber','umber','olive','umber','oak',null,9,48,23,[49,45,44,48,47]],
    pip:[.77,1.07,8,1.8,'leather','umber','flax','skin','umber','skin',null,12,56,21,[45,44,43,44,46]],
    renko:[.77,1.06,8,2.2,'leather','moss','moss','orc','umber','oak',null,5,51,25,[46,44,49,48,47]],
    sael:[.85,.91,7,3.2,'leather','sea','sea','azure','coal','coal',null,4,45,20,[50,46,48,48,47]],
    savra:[.8,1,8,2.7,'leather','pine','pine','olive','pine','olive',null,5,49,22,[47,44,44,48,48]],
    sylveth:[.81,.94,7,2.5,'leather','pine','pine','pale','flax','oak',null,8,49,20,[46,46,46,48,47]],
    thalindra:[.84,.92,7,3,'robe','sky','sky','pale','sky','oak','sky',9,47,18,[48,45,48,48,48]],
    tibbet:[.80,1.08,8,2.8,'robe','cream','cream','skin','cream','oak',null,10,55,21,[46,44,48,48,47]],
    tovin:[.81,1.12,9,2.4,'leather','sky','cream','skin','coal','oak',null,10,53,18,[45,44,46,48,47]],
    vaalara_wanderer_01:[.84,1.08,8,2.9,'robe','ash','ash','olive','ash','oak','ash',8,48,22,[48,45,47,48,47]],
    velorin:[.85,1,8,3.2,'robe','iron','iron','pale','iron','coal','ash',8,55,16,[46,43,49,48,47]],
    yael:[.84,.92,7,2.3,'leather','sky','sky','azure','iron','oak',null,5,46,19,[45,44,48,48,48]],
    zrix:[.79,1.13,10,2.6,'leather','umber','umber','oak','umber','oak',null,16,49,23,[49,39,53,48,39]],
    alaric:[.81,1.06,9,2.7,'steel','iron','iron','iron','iron','iron',null,12,51,17,[48,45,49,48,48]],
    brumdar:[.79,1.17,10,2.9,'leather','oak','skin','oak','oak','oak',null,10,57,19,[49,50,46,50,49]],
    liora:[.85,1.05,8,2.8,'robe','cream','cream','pale','cream','hide','plum',8,48,21,[48,47,48,49,48]],
  };
  cast.nymiriano=[.84,.98,8,3.5,'robe','sea','sea','azure','sky','oak',null,10,44,17,[47,44,43,47,44]];
  // Grade local do esqueleto. Altura de quadril, caixa torácica, cintura,
  // profundidade de perfil, braço, coxa, abertura dos pés e largura final.
  // As medidas de roupa e pele são independentes das colisões do mapa.
  const shape={
    alaric:[25,13,10,10,6,6,1,1.25],brumdar:[24,13,11,11,6,7,2,1.19],
    corvus:[27,11,10,9,4.6,5,1.4,1.17],dagna:[23,14,12,10,5,6,1.6,1.28],
    eiran:[24,10,8,8,4,5,0,1.13],gruta:[24,13,12,11,5.6,6.5,2,1.24],
    gurd:[25,16,11,12,7,6,2,1.20],hess:[25,13,11,10,5,7,1,1.16],
    hund:[26,13,10,10,6,6,1,1.2],liora:[24,10,9,9,4,5,0,1.15],
    maelor:[28,9,7,7,4,5,0,1.08],mara:[27,9,8,8,4,5,0,1.08],
    mella:[22,12,12,11,5,6,1,1.24],mirela:[23,11,9,9,5,6,0,1.15],
    nimble:[22,11,9,9,5,6,1,1.19],orlan:[22,13,13,11,5,7,1,1.29],
    ozzra:[21,10,8,8,4,5,0,1.12],pip:[21,10,9,8,4,5,1,1.16],
    renko:[22,11,10,9,5,6,1,1.20],sael:[29,10,8,8,4,5,0,1.1],
    savra:[21,11,10,9,5,6,1,1.18],sylveth:[24,10,8,8,4,5,0,1.11],
    thalindra:[28,10,8,8,4,5,0,1.13],tibbet:[22,11,11,10,5,6,1,1.18],
    tovin:[22,12,11,10,5,6,1,1.21],vaalara_wanderer_01:[23,12,10,10,5,6,1,1.22],
    velorin:[27,12,10,10,5,6,1,1.21],yael:[29,9,7,7,4,5,0,1.04],
    zrix:[24,14,12,11,6,7,1,1.24]
  };
  shape.nymiriano=[26,11,9,9,5,5,1,1.13];
  // Centro do gibão nas cinco vistas, linha da cintura e barra, centro da
  // manga e da bota na vista frontal. Os recortes acompanham ossos distintos.
  const tailoring={
    alaric:[[48,45,48,48,48],66,78,66,54],brumdar:[[49,50,49,51,47],60,79,69,42],
    corvus:[[46,42,48,50,49],61,84,32,44],dagna:[[46,53,54,48,43],59,79,68,56],
    eiran:[[47,44,47,48,48],62,75,61,42],gruta:[[46,42,43,47,48],63,81,29,56],
    gurd:[[47,43,47,48,47],64,76,69,56],hess:[[41,40,41,51,50],60,80,59,31],
    hund:[[46,44,45,48,48],61,74,66,55],liora:[[48,44,48,48,49],61,86,58,48],
    maelor:[[50,45,49,47,48],60,70,63,44],mara:[[48,46,49,48,48],61,80,62,53],
    mella:[[46,43,47,46,47],60,83,29,52],mirela:[[46,43,46,47,48],59,85,31,51],
    nimble:[[48,45,47,48,48],66,76,64,40],orlan:[[46,45,48,47,48],62,80,65,39],
    ozzra:[[47,44,45,48,48],66,78,61,42],pip:[[44,42,43,51,46],68,77,57,53],
    renko:[[47,44,49,48,47],64,76,61,39],sael:[[54,47,49,48,48],61,74,68,57],
    savra:[[45,44,45,48,48],63,79,59,37],sylveth:[[47,45,46,48,47],63,77,33,52],
    thalindra:[[48,46,49,48,48],59,84,64,49],tibbet:[[46,44,48,48,47],66,84,67,36],
    tovin:[[45,44,46,48,47],64,76,66,36],vaalara_wanderer_01:[[48,45,47,48,47],62,82,35,42],
    velorin:[[46,43,49,48,47],61,84,32,44],yael:[[47,44,48,48,48],60,72,62,52],
    zrix:[[49,42,48,47,42],64,78,66,48]
  };
  tailoring.nymiriano=[[47,43,42,47,43],57,80,34,47];
  function patch(ctx,sheet,pt,x,y,w,h,rx,ry,flip=false,row=0){
    ctx.save();ctx.translate(pt[0],pt[1]);if(flip)ctx.scale(-1,1);
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.clip();
    ctx.drawImage(sheet,x-w,y+row*96-h,w*2,h*2,-rx,-ry,rx*2,ry*2);
    ctx.restore();
  }
  // O tecido se move com o quadril. Nenhuma mão, arma ou mecha vem da capa.
  function drape(ctx,p,top,end,neck,base,drift,palette,border,trim,stole=false){
    const length=end-top[1];
    for(let j=0;j<=length;j++){
      const t=j/length,cx=Math.round(top[0]+drift*t),w=Math.round(neck+(base-neck)*t);
      let last,start=-w;
      for(let x=-w;x<=w+1;x++){
        const v=x/w,edge=w-Math.abs(x),h=length-j-Math.round(v*v*3);
        const pleat=Math.cos(v*10+1.2*t)-v*.65+t*.45;
        let col=palette[pleat<-.7?1:pleat<.35?2:pleat<1.1?3:4];
        if(stole){
          const band=Math.abs(x-Math.round(p.dx*w*.7));
          if(band<4)col=band===3?trim:colors.sky[band<2?2:1];
        }
        if(h<0||x>w)col=null;
        else if(!edge||!h)col=ink;
        else if(h===1||edge===1)col=border;
        else if(h===2||edge===2)col=trim;
        if(col!==last){
          if(last){ctx.fillStyle=last;ctx.fillRect(cx+start,top[1]+j,x-start,1)}
          last=col;start=x;
        }
      }
    }
  }
  const mantles={
    corvus:['sky','#14203c','#e3b352',16],velorin:['iron','#172136','#b3d1df',17],
    liora:['plum','#3d1c51','#e6b367',18],thalindra:['sky','#18233e','#f1c673',15]
  };
  function mantle(ctx,p,id,leg){
    const [pal,edge,trim,r]=mantles[id],side=Math.abs(p.dx)>.95;
    const drift=Math.round((p.walk?2:1)*Math.sin(p.phase-.7)-p.dx*(side?9:5));
    drape(ctx,p,[p.chest[0]-Math.round(p.dx*4),p.chest[1]-4],p.hip[1]+leg-6,
      side?6:10,side?10:r,drift,colors[pal],edge,trim);
  }
  function vestment(ctx,p,leg,waist,scale){
    const [x,y]=p.hip,side=Math.abs(p.dx)>.95;
    const hem=y+leg-8,sway=Math.round(Math.sin(p.phase-.6)*(p.walk?1.6:.4));
    drape(ctx,p,[x,y-2],hem,Math.round(waist),Math.round((waist+6)*scale),sway,
      colors.cream,colors.sky[1],'#d6a34a',!p.back);
    if(!p.back){
      const mid=p.chest[0]+Math.round(p.dx*(side?6:4));
      for(let j=p.chest[1]-3;j<y-2;j++){
        const w=j<p.chest[1]+2?4:3;
        ctx.fillStyle=colors.sky[0];ctx.fillRect(mid-w,j,2*w+1,1);
        ctx.fillStyle=gold;ctx.fillRect(mid-w+1,j,2*w-1,1);
        ctx.fillStyle=colors.sky[2];ctx.fillRect(mid-w+2,j,2*w-3,1);
      }
    }
    const buckle=x+Math.round(p.dx*(side?7:5));
    ctx.fillStyle=colors.sky[0];ctx.fillRect(x-9,y-3,19,5);
    ctx.fillStyle=colors.sky[2];ctx.fillRect(x-8,y-2,17,3);
    ctx.fillStyle=gold;ctx.fillRect(x-8,y-2,17,1);
    if(!p.back){
      ctx.fillStyle='#734421';ctx.fillRect(buckle-2,y-3,5,5);
      ctx.fillStyle='#f3ca65';ctx.fillRect(buckle-1,y-2,3,3);
      ctx.fillStyle='#fff2a3';ctx.fillRect(buckle-1,y-2,1,1);
    }
  }
  // A passada é medida no esqueleto local, separada da velocidade no mapa.
  const strideById={
    alaric:1.04,brumdar:1.25,corvus:.87,dagna:1.09,eiran:1.04,gruta:.97,
    gurd:1.13,hess:1.07,hund:1.11,liora:.92,maelor:1.06,mara:.97,
    mella:.9,mirela:.96,nimble:.91,orlan:.97,ozzra:.86,pip:.96,
    renko:.92,sael:1.08,savra:.93,sylveth:.99,thalindra:.94,tibbet:.88,
    tovin:.94,vaalara_wanderer_01:.93,nymiriano:.92,velorin:.89,yael:1.03,zrix:1.05
  };
  // Acabamento na costura do punho, sem alterar pele, cabelo ou equipamento.
  // A largura acompanha o braço. Os dois lados recebem a luz pela esquerda.
  const cuffs={
    alaric:['iron','#d7ae58'],dagna:['oak','#b88b62'],eiran:['pine','#cb9a4f'],
    gruta:['cream','#9e5332'],hess:['umber','#c68142'],liora:['plum','#edbd6c'],
    maelor:['coal','#8292af'],mara:['jade','#efc685'],mella:['cream','#c47747'],
    mirela:['rose','#fac257'],nimble:['oak','#afbc61'],orlan:['oak','#dcb883'],
    ozzra:['umber','#4da8ac'],pip:['hide','#f6cb74'],renko:['moss','#cf8f41'],
    sael:['sea','#63ccd1'],savra:['pine','#edb240'],sylveth:['pine','#c4dd76'],
    thalindra:['sky','#deaf65'],tibbet:['cream','#b38242'],tovin:['sky','#dfb456'],
    nymiriano:['sea','#90e3e8'],velorin:['iron','#c4d2d4'],yael:['sky','#9cc4ef'],
    zrix:['oak','#c19259']
  };
  function cuffSeam(ctx,id,elbow,hand,r){
    const trim=cuffs[id];if(!trim)return;
    const [cloth,thread]=trim;
    const x=Math.round(elbow[0]*.34+hand[0]*.66),y=Math.round(elbow[1]*.34+hand[1]*.66);
    const dx=hand[0]-elbow[0],dy=hand[1]-elbow[1],length=Math.hypot(dx,dy);
    if(length<3)return;
    const w=Math.min(4,Math.round(r*.72));
    for(let i=-w;i<=w;i++)for(let j=-1;j<=1;j++){
      ctx.fillStyle=j===0&&Math.abs(i)<w?thread:colors[cloth][j<0?2:0];
      ctx.fillRect(x+Math.round((i*dy+j*dx)/length),y+Math.round((j*dy-i*dx)/length),1,1);
    }
  }
  const neckline={
    alaric:[45,46,47,42,44],dagna:[46,46,46,53,51],eiran:[48,52,51,45,46],
    gurd:[44,45,44,42,42],hess:[45,46,47,49,49],hund:[44,44,44,45,45],
    liora:[46,46,45,55,50],maelor:[48,48,49,45,44],mara:[46,49,48,44,46],
    mirela:[47,46,46,55,54],nimble:[47,47,47,47,47],orlan:[47,47,47,45,45],
    ozzra:[49,48,47,46,46],pip:[48,48,48,45,45],renko:[47,47,47,46,46],
    savra:[49,48,50,50,49],sylveth:[47,46,46,47,46],thalindra:[44,44,45,51,50],
    tibbet:[50,49,49,47,47],tovin:[54,54,55,45,46],zrix:[48,49,47,49,49],
    nymiriano:[43,42,41,47,46],velorin:[49,49,49,50,50],yael:[46,47,47,48,47]
  };
  const profileInset={eiran:8,liora:9,maelor:8,mirela:9,nimble:8,ozzra:8,pip:7,renko:8,sael:8,
    savra:8,sylveth:8,thalindra:9,tibbet:9,tovin:8,velorin:9,yael:8};
  function clothes(id,a,sheet,build,hemScale){
    const [centers,belt,end,sleeve,boot]=tailoring[id],row=Math.floor(a.frame/5);
    const [leg,chest,waist,depth,arm,thigh]=build,fit=cast[id];
    const cloth=colors[fit[5]],fabric=colors[fit[6]],skin=colors[fit[7]],pants=colors[fit[8]],shoes=colors[fit[9]];
    const small=id==='nimble'||id==='pip',side=row===2;
    return {
      cape(ctx,p){mantle(ctx,p,id,leg)},
      panel(ctx,p,{part,dot}){
        const inset=id==='orlan'?(side?2:row===0?1:3):id==='mella'&&!side?2:0;
        const r=(side?depth:chest)-inset,b=(side?Math.min(waist,depth):waist)-inset;
        const skirt=fit[4]==='robe'||['mara','orlan','dagna','brumdar','hess','savra','sylveth'].includes(id);
        const hem=id==='gruta'?leg-9:id==='mella'?leg-8:id==='dagna'?(p.back&&p.compactHem?8:12):id==='brumdar'?11:skirt?Math.min(leg-5,Math.round((end-belt)*.68)):8;
        const sway=Math.round(Math.sin(p.phase-.6)*(p.walk?2:1));
        const [x,y]=p.hip,top=p.chest[1]-6;
        ctx.save();ctx.beginPath();ctx.rect(-80,-104,160,104+y+hem);ctx.clip();
        part(p.chest,p.hip,id==='gurd'?r-5:r,b,cloth);
        ctx.restore();
        if(id==='gurd'&&row===0){
          // As duas alças ficam dentro dos braços, com a fivela na bacia.
          ctx.drawImage(sheet,31,34,33,29,p.chest[0]-14,top-1,28,y-top+1);
          ctx.drawImage(sheet,32,63,31,13,x-13,y,26,10);
          return;
        }
        if(id==='corvus'){vestment(ctx,p,leg,b,hemScale);return;}
        if(row>=3&&(id==='gurd'||id==='hund')){
          // A nuca cobre a borda reta do painel entre os ombros.
          patch(ctx,sheet,dot(p.chest,0,-6),centers[3],42,13,8,r-1,8,a.flip,3);
        }
        // A barra abre abaixo do cinto sem incluir os braços da folha.
        // Os perfis dos dois anões têm um braço pintado sobre o gibão.
        // Use só o miolo do colete e a barra limpa, mesmo ao mover o cotovelo.
        const dwarf=id==='dagna'||id==='brumdar';
        const apron=['orlan','gruta','mella'].includes(id);
        // O perfil dos orcs inclui o braço inteiro, até a luva. O miolo
        // frontal deixa a silhueta livre para a passada articulada.
        if(id==='hess'&&row>=3){
          // Couro entre as ombreiras. A cauda e a cabeça entram em seus próprios planos.
          patch(ctx,sheet,dot(p.chest,0,1),49,54,10,9,r+1,12,a.flip,3);
          patch(ctx,sheet,dot(p.hip,0,3),41,71,8,6,b,8,a.flip,0);
          part(dot(p.hip,-b,0),dot(p.hip,b,0),2,2,colors.oak);
          return;
        }
        const orcProfile=side&&(id==='gurd'||id==='hund');
        // As mangas e os dedos pintados sobre o perfil não pertencem ao tronco.
        const cleanSide=side&&(id==='hess'?9:profileInset[id]);
        const source=id==='zrix'?(row>=3?3:0):id==='thalindra'&&row<3?0:id==='gruta'?(row>=3?4:0):orcProfile||cleanSide?0:dwarf||apron?(row>=3?3:0):row;
        // Começar no tecido abaixo da mandíbula, sem duplicar queixo no peito.

        const cx=centers[source],srcTop=neckline[id]?.[source]??Math.max(35,belt-25);
        // Excluir o fundo branco entre braço e tronco e o pergaminho da mão antiga.
        const width=id==='gurd'&&row===3?12:id==='thalindra'?8:id==='zrix'?(source===0?6:10):cleanSide||(orcProfile?11:apron?12:dwarf?(id==='dagna'?14:13):side?depth+3:Math.round(chest*1.24));
        const opening=dwarf||id==='orlan'?1:apron?3:skirt?(fit[4]==='robe'?6:3):1;
        const flare=Math.round((b+opening)*hemScale-b);
        const shift=p.chest[0]-x;
        if(orcProfile){
          // Base contínua sob a alça, inclusive com o braço à frente do corpo.
          part(dot(p.chest,-p.dx*6,-5),dot(p.chest,-p.dx*7,3),6,6,cloth);
          patch(ctx,sheet,dot(p.chest,-p.dx*2,-7),47,44,10,7,10,6,a.flip,3);
        }
        ctx.save();ctx.translate(x,y);if(a.flip)ctx.scale(-1,1);
        ctx.beginPath();
        const delta=shift*(a.flip?-1:1);
        ctx.moveTo(delta-r,top-y);ctx.lineTo(delta+r,top-y);
        ctx.lineTo(b+1,0);ctx.lineTo(b+flare+sway,hem-3);ctx.lineTo(b+flare+sway-2,hem-1);
        ctx.lineTo(sway,hem+1);ctx.lineTo(-b-flare+sway+2,hem-1);ctx.lineTo(-b-flare+sway,hem-3);ctx.lineTo(-b-1,0);ctx.closePath();ctx.clip();
        const edge=id==='gurd'&&row===3?12:id==='zrix'?10:cleanSide||(id==='hess'?13:apron?12:dwarf?(id==='dagna'?11:12):width+(skirt?flare:0)),drawWidth=r+flare+1;
        // Painéis superior e inferior têm escalas próprias para manter a fivela no quadril.
        if(dwarf&&row===1)ctx.translate(-1,0);
        const baker=id==='mella'&&source===0;
        // A tábua e os dedos da padeira pertencem à camada das mãos.
        const seam=baker?49:belt;
        if((side||row===1)&&['orlan','maelor','thalindra','nymiriano'].includes(id)){
          // A frente aponta para a esquerda neste espaço. No giro a abertura
          // da roupa chega à silhueta e a lateral ocupa o centro do tronco.
          if(p.dx*(a.flip?-1:1)>0)ctx.scale(-1,1);
          const w=Math.ceil(drawWidth+Math.abs(delta)+2);
          const band=(sx,sy,sw,sh,left,right,from,to)=>{
            ctx.drawImage(sheet,sx,sy,sw,sh,left,from,right-left,to-from);
          };
          const neck=top-y;
          if(id==='orlan'){
            // O avental envolve a cintura. O colete continua por baixo do braço.
            const join=side?-5:4;
            band(48,3*96+45,9,18,join,w,neck,1);
            band(51,3*96+63,8,16,join,w,1,hem+1);
            band(side?44:37,46,side?12:19,19,-r-2,join,neck,1);
            band(side?44:36,65,side?10:18,15,-w,join,1,hem+1);
          }else if(id==='maelor'){
            band(39,3*96+44,14,24,-w,w,neck,hem+1);
            if(!side)band(44,44,14,22,-r-2,4,neck,hem-2);
          }else{
            const blue=id==='thalindra';
            const join=side?-b:-4;
            // Faixas sem medalhão nem cabelo, com a barra bordada da túnica.
            band(51,blue?50:48,blue?6:4,blue?11:12,-w,w,neck,1);
            if(blue)band(52,62,9,18,-w,w,1,hem+1);
            else{
              band(51,60,4,10,-w,w,1,hem-6);
              // A folha de perfil traz os dois arabescos inteiros, abaixo da mão.
              band(38,2*96+70,18,7,-b-flare,b+flare,hem-7,hem+1);
            }
            if(!side)band(blue?42:40,44,13,blue?18:16,join-7,join+6,neck,1);
            band(blue?46:44,blue?62:60,10,blue?17:20,join-(side?4:6),join+(side?2:6),1,hem+1);
          }
          ctx.restore();return;
        }
        if(baker&&side){
          patch(ctx,sheet,[delta,-9],47,49,10,6,r+1,11,false,3);
          ctx.drawImage(sheet,32,2*96+68,28,14,-drawWidth,0,drawWidth*2,hem+1);
          ctx.restore();return;
        }
        if(id==='gruta'){
          // Vestido de fundo e avental acompanham a rotação do peito.
          // A fivela fica inteira no painel superior e a saia começa abaixo dela.
          const front=row===0,diag=row===1;
          const dir=a.flip?-1:1;
          const buckle=front?0:Math.round(p.dx*dir*(side?10:6));
          const waistY=3,apronWidth=front?11:diag?10:6;
          const green=['#1e170f','#292410','#373319','#494624','#625b30'];
          part([delta,top-y+7],[0,hem-5],r,b+3,green);
          if(side)patch(ctx,sheet,[delta-3,-10],30,49,5,6,7,9,false);
          if(row>=3||side||diag){
            // As pregas verdes vêm da saia, abaixo do cabelo e acima dos pés.
            const start=side?-r-1:diag?4:-drawWidth;
            const stop=side?0:drawWidth;
            if(row>=3)ctx.drawImage(sheet,32,3*96+63,32,19,start,-2,stop-start,hem+3);
            else ctx.drawImage(sheet,32,3*96+67,13,15,start,-1,stop-start,hem+2);
          }
          if(row<3){
            const sx=diag?33:38,sw=diag?21:19,sy=diag?96:0;
            const neckline=side?46:42;
            ctx.drawImage(sheet,sx,sy+neckline,sw,65-neckline,delta+buckle-apronWidth,top-y,apronWidth*2,waistY+y-top);
            ctx.drawImage(sheet,sx,sy+65,sw,16,buckle-apronWidth-1,waistY,apronWidth*2+2,hem+1-waistY);
          }
          ctx.restore();return;
        }
        if(id==='renko'){
          part([delta,top-y],[0,hem],r+1,b+flare+1,colors.wine);
          // Miolo do casaco sem o punho nem a moeda pintados na folha.
          if(row>=3)ctx.drawImage(sheet,40,3*96+51,16,17,-b,top-y,b*2,hem+y-top);
          else patch(ctx,sheet,[delta,-6],46,56,6,6,r-2,6);
          const seam=row===1?5:row===2?-6:0;
          part([delta+seam,top-y],[seam,hem],2,2,colors.umber);
          if(row<2)for(const h of [-9,-5])patch(ctx,sheet,[seam,h],cx,belt,2,2,2,2);
          part([-b,1],[b,1],3,3,colors.umber);
          if(row<2)patch(ctx,sheet,[row?5:0,1],cx,belt,5,4,4,3);
          ctx.restore();return;
        }
        if(orcProfile&&id==='gurd'){
          ctx.drawImage(sheet,36,srcTop,12,seam-srcTop,delta,top-y,r+1,y-top);
          ctx.drawImage(sheet,37,3*96+srcTop,10,seam-srcTop,delta-r-1,top-y,r+1,y-top);

        }else ctx.drawImage(sheet,cx-width,source*96+srcTop,width*2,seam-srcTop,-r-1,top-y,2*r+2,y-top);
        if(orcProfile){
          // A fivela fica na frente do quadril, fora do arco do cotovelo.
          part([-6,3],[6,3],5,5,pants);
          part([-9,0],[9,0],3,3,colors.umber);
          ctx.drawImage(sheet,cx-10,belt-3,20,5,-10,-2,20,5);
          patch(ctx,sheet,[10,0],cx,belt-1,4,4,3,3);
        }else{
          if(id==='nymiriano'&&row===0){
            // Na folha frontal os punhos ocupam x 31–38 e 56–62 até a barra azul.
            const split=Math.round((hem+1)*(70-belt)/(end-belt));
            ctx.drawImage(sheet,39,belt,16,70-belt,-drawWidth,0,drawWidth*2,split);
            ctx.drawImage(sheet,34,70,26,end-70,-drawWidth,split,drawWidth*2,hem+1-split);
            ctx.restore();return;
          }
          const start=baker?68:belt;
          ctx.drawImage(sheet,cx-edge,source*96+start,edge*2,end-start,-drawWidth,0,drawWidth*2,hem+1);
        }
        ctx.restore();
      },
      armArt(ctx,{shoulder,elbow,hand,s},p,{part,between}){
        if(id==='gurd'||id==='hund'){
          // A face externa do braço vem da coluna neutra. Mantenha o volume
          // mesmo quando o antebraço aponta para a câmera.
          const gurd=id==='gurd',r=gurd?Math.max(6.35,arm*.86):arm,flip=s<0;
          const biceps=between(shoulder,elbow,.32);
          if(gurd&&row===0){
            part(shoulder,elbow,r-.75,r-2,skin);
            part(elbow,hand,r-1,r-3,skin);
            patch(ctx,sheet,elbow,70,49,5,5,5,5,s>0);
            ctx.save();ctx.translate(shoulder[0],shoulder[1]);
            if(s>0)ctx.scale(-1,1);
            ctx.rotate(Math.atan2((s>0?-1:1)*(shoulder[0]-elbow[0]),elbow[1]-shoulder[1])+.17);
            ctx.drawImage(sheet,63,33,16,21,-6,-6,13,18);ctx.restore();
            const wrist=between(elbow,hand,.47);
            patch(ctx,sheet,wrist,71,59,6,6,r,6,s>0);
            patch(ctx,sheet,hand,70,67,5,5,5,5,s>0);
            return;
          }
          if(side){
            const root=[shoulder[0]-Math.sign(p.dx)*3,shoulder[1]-2];
            part(root,elbow,r+1,r-2,skin);
            patch(ctx,sheet,root,gurd?67:65,gurd?41:35,6,6,r,r,flip);
          }
          part(shoulder,elbow,r,r-2,skin);
          part(elbow,hand,r-1,r-3,skin);
          patch(ctx,sheet,biceps,gurd?68:66,gurd?44:43,6,9,r,r+2,flip);
          if(side&&gurd){
            patch(ctx,sheet,[shoulder[0],shoulder[1]-2],67,41,6,7,r,r,flip);
          }
          if(!gurd)patch(ctx,sheet,shoulder,65,35,7,5,r+1,5,flip);
          if(gurd)patch(ctx,sheet,elbow,70,49,5,5,5,5,flip);
          const cuff=between(elbow,hand,.38);
          ctx.save();
          ctx.translate(...cuff);
          ctx.rotate(Math.atan2(elbow[0]-hand[0],hand[1]-elbow[1]));
          patch(ctx,sheet,[0,0],gurd?71:68,gurd?59:54,6,5,r-.5,5,flip);
          ctx.restore();
          part(hand,hand,r-2,r-2,skin);
          patch(ctx,sheet,hand,gurd?70:68,gurd?66:62,5,4,r-2,r-3,flip);
          return;
        }
        if(id==='gruta'){
          const bend=between(elbow,between(shoulder,hand,.5),.35);
          const wrist=between(bend,hand,.64);
          part(shoulder,bend,arm,arm-.6,colors.cream);
          part(bend,wrist,arm-.5,arm-1,colors.cream);
          patch(ctx,sheet,between(shoulder,bend,.25),29,48,5,5,arm-1,arm-1,s<0);
          part(wrist,hand,4,3.6,colors.orc);
          cuffSeam(ctx,id,bend,hand,arm);
          part(hand,hand,3.6,3.6,colors.orc);
          return;
        }
        if(id==='corvus'){
          const cuff=between(elbow,hand,.58);
          part(shoulder,elbow,arm+1,arm,colors.cream);
          part(shoulder,between(shoulder,elbow,.33),arm+1,arm+1,colors.sky);
          part(elbow,cuff,arm,arm+.5,colors.cream);
          part(cuff,cuff,arm,arm,colors.sky);
          const badge=between(shoulder,elbow,.22);
          ctx.fillStyle='#142346';ctx.fillRect(badge[0]-3,badge[1]+1,7,2);
          ctx.fillStyle=gold;ctx.fillRect(badge[0]-3,badge[1]+1,7,1);
          ctx.fillRect(badge[0],badge[1]-1,1,4);
          ctx.fillStyle=shine;ctx.fillRect(badge[0],badge[1]+1,1,1);
          ctx.fillStyle=gold;ctx.fillRect(cuff[0]-2,cuff[1],5,1);
          part(hand,hand,3,3,skin);return;
        }
        const flip=sleeve<48?s<0:s>0;
        const r=arm-.25;
        const cuff=between(elbow,hand,.68);
        part(shoulder,elbow,r,r-.5,fabric);
        part(elbow,hand,r-.5,3,fabric);
        const armor=['brumdar','dagna','alaric','hund','hess'].includes(id);
        const y=armor?44:49;
        patch(ctx,sheet,shoulder,sleeve,y,6,7,armor?r+1.4:r,armor?r+1.4:r+1,flip);
        patch(ctx,sheet,elbow,sleeve+(sleeve<48?-2:2),55,5,6,r,r,flip);
        patch(ctx,sheet,cuff,sleeve+(sleeve<48?-2:2),id==='orlan'?53:60,5,5,4,4,flip);
        if(id==='savra'){
          part(shoulder,elbow,r,r-.5,fabric);
          patch(ctx,sheet,shoulder,59,50,5,5,r,r,flip);
        }
        if(id==='renko'){
          part(shoulder,elbow,r,r-.5,colors.wine);
          patch(ctx,sheet,shoulder,37,55,4,4,r,r,flip);
        }
        cuffSeam(ctx,id,elbow,hand,r);
        part(hand,hand,3,3,skin);
        if(['dagna','brumdar','alaric','orlan','nimble'].includes(id))
          patch(ctx,sheet,hand,sleeve+2,66,5,5,3.6,3.6,flip);
      },
      leg(ctx,{thigh:root,knee,foot,roll},p,{part,dot,between}){
        // Projeção da ponta da bota em direção à câmera.
        const tipY=({savra:[2,1,0,0,-1],hess:[1,1,0,-1,-2],zrix:[0,0,0,-2,0]})[id]?.[row]??0;
        const toe=dot(foot,p.dx*(small?3:4),p.dy-1+roll+tipY);
        if(id==='gurd'){
          const ankle=dot(foot,0,-3);
          part(root,knee,thigh-.5,thigh-1,colors.umber);
          part(knee,ankle,thigh-1,4,colors.umber);
          patch(ctx,sheet,between(root,knee,.6),39,74,5,4,5,4,false);
          patch(ctx,sheet,between(knee,ankle,.5),40,81,5,4,5,4,false);
          patch(ctx,sheet,toe,40,86,6,5,5,4,false);
          return;
        }
        part(root,knee,thigh+1,thigh,pants);
        const ankle=dot(foot,0,-3);
        const compact=id==='dagna'||id==='brumdar';
        part(knee,ankle,thigh,small?3:4,compact?colors.coal:small?pants:shoes);
        part(ankle,toe,4,small?3:4,shoes);
        patch(ctx,sheet,between(knee,ankle,compact?.19:.38),boot,small?76:compact?83:80,5,5,thigh-.4,5,p.dx<0);
        patch(ctx,sheet,toe,boot,87,6,5,small?4.5:5.2,small?3:3.9,p.dx<0);
      }
    };
  }
  const usesProp=(id,a,work)=>work&&!['sleep','listen','guard','greet'].includes(a.activity)&&!['liora','mella','tibbet','tovin'].includes(id);
  const pairedProp=(work,id)=>[3,5,16,17,21,23].includes(work.row)||id==='gurd'&&[10,11].includes(work.row);
  // Ajustes em unidades do esqueleto. Compensar o comprimento no quadril
  // mantém o porte ao alongar o tórax, sem escalar cabelo ou equipamento.
  const torsoFit={hess:2,gurd:5,savra:2};
  // Relação com o porte pintado nas cinco vistas. Uma escala por morador,
  // nunca por rumo ou fase, para preservar os contatos durante o giro.
  const sizeFit={alaric:.98,corvus:.96,eiran:.97,gruta:.98,gurd:.97,hess:.93,hund:.98,
    liora:.97,maelor:.97,mara:.98,mella:1.01,nimble:1.03,orlan:1.02,ozzra:1.03,
    renko:1.03,savra:1.01,sylveth:1.03,thalindra:.95,vaalara_wanderer_01:.87,
    nymiriano:.96,velorin:.95,yael:.98,zrix:1.04};
  const groundFit={alaric:2,corvus:3,dagna:1,eiran:3,gruta:3,gurd:3,hess:3,hund:3,
    liora:1,maelor:2,mara:2,mella:3,mirela:2,nimble:2,orlan:3,ozzra:1,pip:1,renko:1,
    sael:0,savra:3,sylveth:1,thalindra:2,tibbet:2,tovin:1,vaalara_wanderer_01:2,
    nymiriano:5,velorin:3,yael:2,zrix:8};
  function stance(id,span,a,work){
    // A pausa ereta não deve recuar a cabeça atrás do peito.
    const u=work?.contact||0,bend=Math.max(0,work?.bend||0),hands=[null,null];
    if(id==='liora'){
      hands[0]=[10,-6,31];
      hands[1]=[11,5,28+(work?4*Math.sin(a.clock*14):0)];
    }else if(id==='mella'){
      hands[0]=[13+3*u,-10,25+u*3];hands[1]=[13+3*u,10,25+u*3];
    }else if(work&&a.activity!=='sleep'){
      const high=a.activity==='craft'?35-14*u:26-work.reach;
      hands[1]=[6+10*u,9-4*u,high];
      if(['read','trade','cook','craft'].includes(a.activity))hands[0]=[10,-6,26+2*u];
    }
    if(['corvus','velorin'].includes(id)){
      const profile=a.sector===0||a.sector===4;
      const cross=a.sector===3||a.sector===7;
      hands[0]=id==='velorin'?[profile?22:cross?-3:10,profile?-8:-19,25]:[profile?27:cross?-5:8,profile?-8:-21,30];
    }
    if(['ozzra','savra','tibbet','renko','nimble'].includes(id))hands[1]=[7+5*u,id==='savra'&&!work?18:14,29+3*u];
    if(!work&&['ozzra','renko','nimble','tibbet','zrix','dagna'].includes(id)){
      if(a.sector%4===0)hands[1]=[19,7,28];
      if(a.sector===5||a.sector===7)hands[1]=[a.sector===5?-8:10,18,28];
    }
    if(id==='savra'&&!work)hands[1]=[a.sector%4===0?20:12,19,26];
    if(id==='tibbet'&&!work&&[1,2,3,6].includes(a.sector))hands[1]=[a.sector===1?0:8,18,26];
    if(id==='gruta'){
      span=15;
      // A mão livre passa por fora da saia na diagonal frontal.
      if(a.sector===3&&!work)hands[1]=[10-3*Math.cos((a.stepFrame||0)*Math.PI/10),19,21];
      hands[0]=[a.sector%4===0?13:a.sector===3?6:9,-14,29];
    }
    if(id==='zrix'&&!work&&[1,2,3,6].includes(a.sector))hands[1]=[10,14,29];
    if(id==='tovin')hands[0]=[8+5*u,-14,31];
    if(id==='sael'&&a.sector===2&&!work)hands[1]=[6,14,24];
    if(id==='pip'){
      hands[0]=[8+7*u,-11,28+4*u];hands[1]=[7,11,28];
    }
    if(id==='mirela')hands[0]=[8,-14,28];
    if(id==='tovin')hands[1]=[7,13,26];
    if(id==='nimble')hands[1]=[10+4*u,13,24+6*u];
    if(id==='dagna'||id==='sylveth')hands[1]=[5,14,23];
    // Os objetos de ofício substituem o adorno de mão. A mão próxima
    // acompanha o objeto de perfil e as duas palmas o apoiam de frente.
    if(usesProp(id,a,work)){
      const pair=pairedProp(work,id);
      const side=a.sector===4||a.sector===3||a.sector===5?0:1;
      const reach=work.row===16?15+3*u:pair?12+4*u:9+6*u;
      const lift=work.row===16?26+7*u:a.activity==='craft'?36-14*u:26-work.reach;
      for(let i=0;i<2;i++){
        if(pair||i===side)hands[i]=[reach,(i?1:-1)*(pair?5:11),lift];
        else if(!(['corvus','velorin'].includes(id)&&i===0))hands[i]=null;
      }
    }
    if(work&&a.activity==='guard'){
      hands[0]=[6,-10,24+u];hands[1]=[7+u,8,24+2*u];
    }
    if(work&&a.activity==='greet'){
      hands[1]=[5+u*3,13+5*Math.sin((a.sinceStop??a.clock)*10)*u,23+20*u];
      hands[0]=null;
    }
    if(id==='orlan'&&a.moving&&!work&&(a.sector===1||a.sector===3)){
      // Na diagonal frontal o avental esconde o braço em recuo. Conservar
      // a fase do passo e levar o alvo do punho à frente antes de resolver o cotovelo.
      const s=a.sector===3?1:-1;
      const swing=s*Math.cos((a.stepFrame||0)*Math.PI/10-.24);
      hands[s>0?1:0]=[10-5*swing,s*17,21+swing*swing];
    }
    if(id==='gurd'&&work){
      const near=[3,4,5].includes(a.sector)?0:1,sign=near?1:-1;
      if(a.activity==='greet'){
        hands[1-near]=null;
        hands[near]=[8+4*u,sign*(18+5*Math.sin((a.sinceStop??a.clock)*10)*u),22+26*u];
      }
      if(a.activity==='pray'){
        hands[0]=[12,-4,32+5*u];
        hands[1]=[12,4,32+5*u];
      }
      if(a.activity==='listen'){
        hands[1-near]=null;
        hands[near]=[7,sign*14,25+20*u];
      }
      if(a.activity==='fish')hands[near]=[16+2*u,sign*14,28+2*u];
      if(a.activity==='deliver'){
        hands[0]=[12+6*u,-7,29];
        hands[1]=[12+6*u,7,29];
      }
    }
    if(a.activity==='sleep')hands.fill(null);
    const [hip,chest,,,,,spread]=shape[id];
    return {torso:torsoFit[id]||0,strideScale:strideById[id],compact:id==='dagna'||id==='brumdar',span:Math.max(span,chest-2)+Math.round((shoulderFit[id]||0)*.75),hip,spread,hands,forward:bend*.68,bend:bend*.76,turn:work?.32*u:0};
  }
  // O retrato acompanha a cabeça projetada. A mandíbula afunila antes
  // da gola para excluir o ombro e os objetos ao lado do rosto.
  // Contorno inferior por vista. Cada trio é y, margem esquerda e direita.
  // Inclui as orelhas, tranças e abas. Exclui ombreiras e itens da folha.
  // As folhas de Corvus e Velorin usam o mesmo desenho para a cabeça.
  const elderViews=[[33,29,62,40,36,56,51,41,52,57,44,49,60,46,47],[33,26,59,40,29,49,49,33,44,55,35,42,60,37,39],[29,34,66,35,35,66,39,34,67,45,30,64,52,29,64,56,31,63],[31,35,68,35,34,67,41,40,61,50,41,61,56,45,58,62,49,52],[31,31,61,39,33,62,43,41,64,49,44,65,54,49,60,59,54,57]];
  const masks={
    vaalara_wanderer_01:[[23,24,73,30,28,70,35,35,61,43,40,58,49,46,53],[23,24,59,30,26,57,36,25,52,41,26,49,45,29,44,49,33,39],[29,39,76,37,35,76,40,36,76,43,55,76,47,60,74,49,65,70],[33,34,72,36,35,66,41,37,62],[31,26,58,38,26,61,43,25,47,47,31,40]],
    alaric:[[39,29,68,46,34,62,52,39,58],[40,27,64,48,31,56,52,34,50],[37,31,66,45,35,65,52,48,61],[39,32,65,47,34,61],[38,30,64,49,35,59]],
    gruta:[[30,24,73,36,31,65,41,38,56,45,44,51],[30,27,65,35,31,57,40,33,52,44,36,47],[29,37,66,36,45,65,42,48,64,47,51,60],[33,25,74,40,34,74,49,35,76,57,38,69,63,45,60,66,50,53],[33,29,69,39,38,70,43,44,74,50,46,74,55,49,73,61,53,68,65,59,63]],
    hess:[[32,21,63,38,24,60,44,29,49],[32,20,58,41,23,51,46,28,41],[35,20,55,43,19,44,47,24,38],[42,30,68,50,33,64],[35,36,67,40,32,70,50,37,67]],
    liora:[[35,29,70,41,30,68,46,43,54],[36,27,70,42,29,64,46,30,54,48,32,36],[37,31,67,44,31,61,48,45,56],[43,29,68,51,28,65,57,31,61,62,35,51,65,41,46],[40,27,66,46,38,71,54,41,70,59,50,68,62,55,60]],
    maelor:[[39,30,70,45,38,60,49,44,56],[40,32,69,46,39,56,49,45,52],[39,31,65,46,39,61,50,50,57],[40,27,63,48,35,57],[39,29,64,48,36,58]],
    mara:[[36,31,65,44,34,61,48,41,55],[37,29,65,44,33,54,51,37,46],[38,29,67,46,39,63,52,50,59],[37,31,66,43,36,60,46,43,51],[38,33,67,44,37,59,47,43,53]],
    mella:[[32,23,64,39,33,59,42,40,51],[32,26,69,41,34,56,45,40,50],[37,24,64,46,37,62,49,47,56],[42,29,67,49,34,61],[37,29,66,48,42,60]],
    mirela:[[44,20,72,46,36,58,48,42,52,49,45,49],[43,25,74,45,35,53,47,39,48,48,42,45],[43,30,73,46,35,56,48,40,47,49,43,45],[36,25,71,45,28,68,53,32,65,56,37,62,59,39,59,61,46,54],[35,27,71,43,27,61,47,29,54,53,31,51,56,35,49,59,37,46,61,40,42]],
    orlan:[[34,27,65,43,34,60,47,40,53],[35,27,65,43,30,56,47,35,49],[40,29,64,46,29,50,50,34,43],[38,30,65,45,37,58],[38,30,67,46,39,61]],
    ozzra:[[38,23,74,46,32,65,52,41,56],[37,23,70,45,31,58,51,35,48],[38,27,68,46,31,57,51,35,48],[37,25,72,44,30,64,52,33,60],[40,25,72,51,32,60]],
    sael:[[34,30,76,40,37,67,44,45,58],[34,30,73,42,37,56,45,40,50],[38,29,69,45,34,56,48,38,44],[43,25,68,49,36,60],[40,26,67,49,30,52]],
    savra:[[36,21,70,42,27,64,48,39,54],[34,26,69,39,32,63,44,32,54,48,34,42],[36,28,68,41,30,63,44,27,58,47,27,52,51,34,42],[43,27,67,51,33,60],[43,28,69,50,37,63]],
    sylveth:[[34,23,70,43,32,61,47,40,54],[35,30,70,44,34,59,48,39,49],[37,28,66,46,36,63,50,52,59],[39,27,68,50,36,59],[38,26,66,48,33,60]],
    thalindra:[[34,26,70,40,35,61,43,43,54],[36,27,63,42,32,52,45,36,44],[37,26,66,40,32,63,44,46,61,46,53,57],[38,27,69,46,33,64,53,36,60,58,42,55,61,47,50],[36,30,65,42,35,68,46,49,70,51,52,69,56,57,65,60,61,63]],
    yael:[[35,23,70,43,32,61,47,40,53],[38,24,68,46,31,55,50,37,45],[40,28,68,49,36,63,52,51,59],[43,27,69,50,36,58],[40,26,67,50,35,60]],
    eiran:[[38,26,72,45,32,65,51,41,54],[38,24,74,46,29,59,49,33,53,51,39,50,53,43,47],[37,24,70,45,31,68,52,48,62],[42,25,70,51,34,61],[40,25,75,51,38,65]],
    zrix:[[36,28,69,43,34,65,49,45,54],[37,18,61,44,20,50,48,24,45,50,26,38,51,31,34],[34,29,79,39,32,79,42,34,74,46,37,60,51,42,53,54,46,49],[35,29,68,40,34,63,46,41,55,50,47,50],[34,19,60,37,29,60,43,31,62,49,39,65,54,47,66,58,57,64]],
    nymiriano:[[37,26,68,40,36,58,43,43,51,45,45,49],[38,26,65,41,34,47,43,39,44,45,40,42],[35,26,65,38,32,45,40,36,39],[42,26,67,45,36,59,48,40,55,51,44,51,53,46,48],[37,23,65,39,37,65,43,40,66,49,46,65,53,48,61,56,50,57,57,54,56]],
    gurd:[[30,30,65,36,34,61,45,38,58],[30,25,57,38,28,53,46,33,48],[31,40,75,38,45,73,46,53,66],[29,33,63,36,36,60,42,40,56],[30,25,58,37,29,48,42,32,46]],
    hund:[[30,34,64,36,33,61,45,38,56],[20,34,55,29,33,57,38,31,52,43,36,46],[31,42,70,38,44,68,45,51,64],[24,34,59,34,36,56,38,44,50],[24,28,54,33,30,48,37,36,44]],
    dagna:[[32,20,72,40,24,69,47,33,59,51,36,56],[31,28,78,39,32,71,44,35,60,51,39,57],[31,29,78,40,32,82,46,42,68,50,45,51],[31,17,79,44,19,75,56,24,70,62,36,58],[34,16,67,42,17,52,54,17,48,60,25,41]],
    pip:[[37,19,72,45,25,63,54,35,54],[38,19,68,49,26,55,55,35,52],[38,17,66,48,22,52,56,28,43],[34,25,71,42,29,64,46,44,56],[34,26,71,42,34,64,46,49,55]],
    nimble:[[38,17,78,44,31,65,49,40,56],[38,22,73,43,33,59,49,36,49],[39,22,78,47,40,66,52,52,61],[39,22,70,47,33,60],[38,20,66,47,33,59]],
    brumdar:[[31,24,74,37,34,65,48,35,62,57,41,56],[32,23,73,39,30,56,55,32,49],[32,24,75,39,27,48,53,29,43],[31,23,73,37,37,64,54,39,61,59,45,54],[32,22,72,43,29,52,55,33,45]],
    renko:[[38,12,81,44,27,67,54,36,56],[37,18,80,42,29,61,49,34,54,55,38,49],[36,22,81,41,39,70,48,47,67,54,56,64],[38,16,78,49,33,61],[39,23,78,47,28,58,52,32,46]],
    tibbet:[[32,26,78,42,28,71,48,33,61,59,42,52,65,46,48],[33,27,76,44,29,60,53,34,51,60,38,45,63,41,43],[34,30,77,47,44,72,55,53,67,62,60,64],[31,17,68,42,23,68,52,33,58],[35,30,76,46,30,67,53,33,56]],
    tovin:[[33,16,75,42,29,61,53,30,55,60,39,48],[33,17,75,42,24,57,56,29,47],[35,18,73,43,32,56,50,34,49,56,35,42,60,36,38],[35,24,70,42,35,62,46,42,54],[34,27,72,41,36,64,45,40,57]],
    corvus:elderViews,velorin:elderViews
  };
  function edges(points,y){
    let i=0;
    while(i+3<points.length&&points[i+3]<y)i+=3;
    if(y<=points[0]||i+3===points.length)return [points[i+1],points[i+2]];
    const t=(y-points[i])/(points[i+3]-points[i]);
    return [1,2].map(k=>Math.round(points[i+k]*(1-t)+points[i+k+3]*t));
  }
  const shoulderFit={eiran:1,maelor:2,mara:2,ozzra:2,pip:2,thalindra:2,tibbet:2,
    yael:2,nymiriano:-1,dagna:2,gurd:2,hess:0,hund:1,renko:2,sael:1,tovin:2,vaalara_wanderer_01:1};
  const neckFit={
    alaric:[3,3],maelor:[2,3],eiran:[1,0],nymiriano:[3,0],mirela:[2,0],orlan:[3,1],mara:[1,1],thalindra:[2,3],
    yael:[2,3],liora:[1,2],corvus:[1,1],dagna:[1,1],velorin:[1,1],
    nimble:[2,2],ozzra:[3,2],pip:[3,1],renko:[2,2],sylveth:[1,1]
  };
  const heads=new WeakMap();
  // Compensação do topo visível por vista, em pixels do manequim.
  // Medida em ciclo completo com os pés no mesmo eixo. Mantém o balanço da marcha.
  const crownLift={
    alaric:[-3,0,1,-3,3],
    brumdar:[-2,-1,2,0,-1],
    corvus:[-1,-1,-1,2,0],
    dagna:[-1,-2,-1,2,-1],
    eiran:[-2,3,1,0,-1],
    gruta:[-1,-1,1,1,-1],
    gurd:[-3,-3,0,-1,-1],
    hess:[0,3,0,2,5],
    hund:[-2,2,2,2,2],
    liora:[-2,-2,3,3,0],
    maelor:[-1,0,1,0,1],
    mara:[-3,1,3,4,0],
    mella:[-3,-1,3,4,4],
    mirela:[-1,-1,0,2,-2],
    nimble:[-5,-1,0,7,4],
    orlan:[-2,-1,1,2,1],
    ozzra:[0,0,1,0,-1],
    pip:[-1,0,2,0,-1],
    renko:[-4,1,4,3,4],
    sael:[-6,-5,2,5,9],
    savra:[-3,-3,4,3,7],
    sylveth:[-3,-1,3,0,0],
    thalindra:[0,1,1,-1,1],
    tibbet:[0,0,1,1,0],
    tovin:[1,0,-1,1,1],
    vaalara_wanderer_01:[-2,1,2,2,1],
    nymiriano:[1,2,0,-1,-1],
    velorin:[-1,-1,0,2,1],
    yael:[-4,3,4,2,4],
    zrix:[1,3,1,-2,-3]
  };
  // A nuca encontra a gola em cada vista (frente, 3/4, perfil, costas, 3/4 de costas).
  // Não recalcular a altura pela extensão da barba, do cabelo ou da touca.
  const napeY={
    alaric:[41,41,42,41,41],brumdar:[45,45,45,45,45],dagna:[40,40,41,40,41],
    eiran:[42,42,42,42,42],gruta:[40,40,40,40,40],gurd:[39,39,39,39,39],
    hess:[34,34,42,44,44],hund:[38,38,39,38,38],liora:[40,40,40,40,40],
    maelor:[40,40,40,40,40],mara:[39,39,39,39,39],mella:[36,36,37,36,36],
    mirela:[39,39,39,39,39],nimble:[38,38,38,38,38],orlan:[39,39,39,39,39],
    ozzra:[39,39,39,39,39],pip:[45,45,45,45,45],renko:[39,39,39,39,39],
    sael:[35,35,35,35,35],savra:[39,39,39,39,39],sylveth:[38,38,38,38,38],
    tibbet:[42,42,42,42,42],tovin:[41,41,41,41,41],velorin:[42,42,42,42,42],
    yael:[37,37,37,37,37],nymiriano:[37,37,37,37,37]
  };
  // Vistas com mudança de centro ou profundidade. [x, y, avanço, altura da gola].
  const collars={
    hess:[[42,34,0,8],[42,34,0,8],[42,42,0,8],[50,44,0,8],[51,44,0,8]],
    sael:[[54,35,0,8],[46,35,0,8],[48,35,0,8],[48,35,0,8],[47,35,0,8]],
    gruta:[[48,41,0,7],[46,41,0,7],[48,42,0,7],[47,40,0,7],[46,41,0,7]],
    corvus:[[46,42,0,7],[44,42,0,7],[50,42,0,7],[49,42,0,7],[47,42,0,7]],
    thalindra:[[48,39,0,7],[45,40,1,7],[48,41,0,7],[48,40,0,7],[49,40,0,7]],
    zrix:[[49,44,0,7],[39,43,0,7],[51,43,0,7],[48,42,0,7],[42,41,0,7]],
    vaalara_wanderer_01:[[48,41,0,6],[40,42,0,6],[55,42,0,6],[48,41,0,6],[44,41,0,6]]
  };
  // O intervalo entre mechas deixa livre a área da manga e da harpa.
  const lioraLocks=[
    [[40,32,41,46,28,39,51,31,35,54,33,34],[40,59,67,46,62,69,50,64,68,53,65,66]],
    [[39,55,65,44,58,69,50,62,71,55,62,67,58,63,65]],
    [[40,34,47,46,30,47,51,31,44,58,30,44,62,35,44,65,39,41]]
  ];
  // Cabelo que passa por trás dos ombros, no mesmo pivô da face.
  // A borda acompanha os cachos da vista de três quartos.
  const grutaUnderHair=[32,46,64,46,55,73,51,59,76,54,60,75,55,61,72,57,61,73,58,62,74,59,62,71,60,63,68,62,64,66];
  const rearLocks={
    gruta:[
      [[26,31,40,39,24,35,46,23,26],[26,56,64,39,61,76,47,70,75]],
      [[26,51,73,37,58,77,43,63,78,48,68,77,52,73,80,55,76,78,56,76,77]],
      [[24,35,48,35,24,46,43,19,40,46,18,36,50,17,33,54,16,32,62,22,27,67,23,25]]
    ]
  };
  const headLocks={
    gruta:[
      [[34,35,41,49,33,40,57,35,37],[34,57,63,49,57,63,57,59,62]],
      [[33,33,37,47,30,35,55,31,33],[34,50,57,48,48,55,57,49,53]],
      [[32,48,52,45,46,52,57,48,53,61,49,51]],[],
      [[35,36,40,42,32,37,48,31,34]]
    ],
    nymiriano:[
      [[36,29,39,44,29,39,48,26,35,54,28,34,58,30,32],[36,54,63,44,55,65,48,59,66,54,61,65,58,62,64]],
      [[38,29,34,43,31,37,48,29,34,53,31,32],[36,47,64,41,46,66,45,52,67,50,55,66,55,57,63,59,59,61]],
      [[35,44,63,39,45,65,43,47,66,49,49,65,55,49,62,61,53,58]],
      [[42,27,36,46,28,34,52,31,32],[42,59,67,46,60,66,52,61,63]]
    ],
    mirela:[
      [[44,22,35,48,23,35,52,25,31,56,26,28],[44,58,68,48,58,67,52,61,66,55,63,65]],
      [[43,26,35,48,26,35,51,29,32,53,30,31],[43,53,69,47,53,69,51,57,66,55,60,62]],
      [[43,55,71,48,49,70,53,56,69,56,56,66,60,57,61,62,58,60]]
    ],
    liora:lioraLocks,
    thalindra:[
      [[32,30,36,45,28,34,52,30,32],[32,60,66,45,62,68,52,64,66]],
      [[32,55,62,39,56,65,45,59,69,49,61,67,53,62,63]],
      [[32,32,40,40,27,42,49,26,37,55,29,32]],
    ],
    corvus:[
      [],
      [[31,51,57,37,52,58,41,55,57]],
      [[38,53,65,43,57,65,50,59,65,55,62,64]]
    ]
  };
  function portrait(ctx,p,a,sheet,fit,work,rear=false){
    const row=Math.floor(a.frame/5);
    const id=a.key.slice(4),build=shape[id],mask=masks[id][row];
    const pin=collars[id]?.[row];
    const sign=a.flip?-1:1,center=pin?.[0]??fit[14][row],cy=row*96;
    const traveller=id==='vaalara_wanderer_01';
    const zoom=(build[0]+46)/(96*fit[0])*(traveller?1.16:1);
    const zoomX=traveller?zoom:zoom/(fit[1]*.35+build[7]*.65);
    const view=rear?row+5:row;
    const locks=rear?rearLocks[id]?.[row]:headLocks[id==='velorin'?'corvus':id]?.[row];
    if(rear&&!locks)return;
    const bottom=locks?Math.max(rear?(row===1?63:0):mask.at(-3),...locks.map(lock=>lock.at(-3))):mask.at(-3);
    function copyRow(target,y,ox,oy){
      // Complete o volume oculto usando mechas das costas, sem copiar a manga.
      if(rear&&id==='gruta'&&(row===1||row===2)&&y>=32&&y<63){
        const [start,end]=edges(grutaUnderHair,y);
        const width=row===2?Math.min(18,64-y):end-start;
        const left=row===2?Math.round(36-(y-32)*.36):start;
        target.drawImage(sheet,40,3*96+30+Math.floor((y-32)*.8),width,1,left-ox,y-oy,width,1);
      }
      if(locks){
        for(const lock of locks)if(y>=lock[0]&&y<lock.at(-3)){
          const [x,end]=edges(lock,y);
          target.drawImage(sheet,x,cy+y,end-x,1,x-ox,y-oy,end-x,1);
        }
        if(rear||y>=mask.at(-3))return;
      }
      // A ponta do chifre tem poucos pixels. Abrir só a copa antes da
      // redução mantém as duas curvas legíveis sem mover olhos ou nuca.
      if(id==='hess'){
        const [top,base,extra]=[[4,20,2],[8,23,2],[14,25,1],[19,34,3],[22,35,3]][row];
        if(y<base){
          if(y<top)return;
          const [l,r]=edges(mask,y);
          const widen=Math.round(extra*Math.min(1,(base-y)/6));
          if(row===0||row===1||row===4){
            // A raiz curva para fora. Só os pixels laterais acompanham
            // o arco. Preservar a crista, a altura das pontas e os olhos.
            const front=row===0,diag=row===1,t=(y-top)/(base-top);
            const innerL=diag?36:front?34:46,innerR=diag?47:front?50:55;
            const curve=Math.sin(Math.PI*t);
            const sourceY=y+Math.round((front?-1.5:-.7)*curve);
            // Alongar na horizontal deslocando a ponta inteira. A largura
            // do osso é independente do alcance e a raiz não sai do crânio.
            const sweep=front?0:Math.round((diag?3:4)*Math.sin(Math.PI*(.18+.82*t)));
            const bow=front?Math.round(curve-3*(1-t)):
              Math.round(curve-2*(1-t));
            const project=x=>Math.round(l-widen+(x-l)*(r-l+2*widen)/(r-l));
            const left=project(innerL),right=project(innerR);
            target.drawImage(sheet,l,cy+sourceY,innerL-l,1,l-ox-widen-bow-sweep,y-oy,left-l+widen+bow,1);
            // Manter o centro da crista intacto. Só as bordas da raiz
            // preenchem o espaço entre o chifre e a testa.
            if(sweep){
              target.drawImage(sheet,innerL,cy+y,2,1,left-ox-sweep,y-oy,sweep,1);
              target.drawImage(sheet,innerR-2,cy+y,2,1,right-ox,y-oy,sweep,1);
            }
            target.drawImage(sheet,innerL,cy+y,innerR-innerL,1,left-ox,y-oy,right-left,1);
            target.drawImage(sheet,innerR,cy+sourceY,r-innerR,1,right-ox+sweep,y-oy,r+widen+bow-right,1);
          }else target.drawImage(sheet,l,cy+y,r-l,1,l-ox-widen,y-oy,r-l+2*widen,1);
          return;
        }
      }
      if(id==='eiran'&&row===1&&y>=47){
        // A sombra afunila da bochecha até o pescoço, sem trazer a gola da folha.
        const [l,u]=edges([47,35,52,49,37,51,51,40,48,53,42,46],y);
        target.fillStyle='#4a210d';target.fillRect(l-ox,y-oy,u-l,1);
        if(y<52){
          target.fillStyle=y<50?'#efb96c':'#bb6931';
          target.fillRect(l+1-ox,y-oy,u-l-2,1);
        }
        return;
      }
      const [l,u]=edges(mask,y);
      // A copa tem arte própria. Conserve apenas as orelhas, o nariz e a face por baixo.
      if(id==='vaalara_wanderer_01'&&y<[22,22,26,28,30][row])return;
      // De perfil, a ombreira antiga fica entre cabelo e barba.
      if(mask===elderViews[2]&&y>=39){
        const hair=Math.round(47-(y-39)*.84);
        if(y<46)target.drawImage(sheet,l,cy+y,hair-l,1,l-ox,y-oy,hair-l,1);
        else target.drawImage(sheet,50,3*96+y,hair-l,1,l-ox,y-oy,hair-l,1);
        const beard=y<43?54:59;
        if(u>beard)target.drawImage(sheet,beard,cy+y,u-beard,1,beard-ox,y-oy,u-beard,1);
      }else target.drawImage(sheet,l,cy+y,u-l,1,l-ox,y-oy,u-l,1);
    }
    const anchor=pin?.[1]??napeY[id][row];
    const [side=0,diagonal=0]=neckFit[id]||[];
    const advance=pin?.[2]??(row===2?side:row===1?diagonal:0);
    const offsetX=row===0&&id==='yael'?-2:Math.sign(p.dx)*advance;
    // Formar a máscara na resolução original, sem descartar linhas de olhos
    // e contornos antes da redução final para a câmera.
    const inspect=work?.row===16?work.contact:0;
    const lift=crownLift[id][row];
    const rise=lift;
    const scaleY=zoom;
    const collarY=(pin?.[3]??8)-rise-(traveller?2:0)+(id==='velorin'?2:0);
    // A nuca do Gurd acompanha o peito também nas diagonais da passada.
    const neckX=p.walk&&(row===0||id==='gurd'&&!work)?p.chest[0]:p.head[0];
    ctx.save();ctx.translate(neckX+Math.round(offsetX*zoomX+(id==='velorin'?p.dx*3:0)),p.head[1]+Math.round(2*inspect)+collarY);
    if(typeof sheet==='object'&&typeof document!=='undefined'){
      // Inclinar a máscara inteira. Girar as linhas individualmente abre
      // frestas entre as fileiras de pixels no rosto.
      if(!heads.has(sheet))heads.set(sheet,[]);
      const views=heads.get(sheet);
      if(!views[view]){
        const surface=Object.assign(document.createElement('canvas'),{width:96,height:96});
        const out=surface.getContext('2d');
        if(traveller)hoodLining(out,row);
        for(let y=0;y<bottom;y++){
          copyRow(out,y,0,0);
        }
        if(id==='vaalara_wanderer_01')hood(out,row,false);
        views[view]=surface;
      }
      ctx.rotate(p.dx*.22*inspect);ctx.scale(sign*zoomX,scaleY);
      ctx.drawImage(views[view],-center,-Math.round(anchor));
      ctx.restore();return;
    }
    ctx.scale(sign*zoomX,scaleY);

    if(traveller){
      ctx.save();ctx.translate(-center,-Math.round(anchor));
      hoodLining(ctx,row);ctx.restore();
    }
    for(let y=0;y<bottom;y++){
      copyRow(ctx,y,center,Math.round(anchor));
    }
    if(id==='vaalara_wanderer_01'){
      ctx.translate(-center,-Math.round(anchor));
      hood(ctx,row,false);
    }
    ctx.restore();
  }
  // Coordenadas da copa em cada vista. A borda inferior também guia a costura.
  const hoods=[
    [33,26,38,17,46,12,55,12,61,17,65,25,62,36,58,31,49,24,42,28,35,37],
    [30,30,35,21,43,16,51,17,57,23,62,33,56,36,53,41,48,33,42,28,36,28,30,30],
    [39,32,43,24,52,18,60,18,69,23,73,27,67,28,60,34,55,43,51,40,51,36,45,33],
    [33,31,36,24,42,20,49,18,57,21,63,26,65,34,63,42,56,47,47,49,37,43],
    [29,30,33,22,41,17,49,18,57,22,63,30,65,38,60,44,49,48,38,46,34,39,32,34]
  ];
  const travelling=[
    {cloth:['#151829','#22283a','#30394e','#424f68','#576783','#8291a7'],trim:'#d6a659'},
    {cloth:['#121d2a','#1c3040','#294a54','#39616a','#50777c','#749494'],trim:'#79b6ac'}
  ];
  // A abertura é independente da máscara do PNG. A forração fecha a nuca
  // e o maxilar até a gola mesmo quando a cabeça se afasta dos ombros.
  function hoodBand(ctx,color,rows){
    ctx.fillStyle=color;
    for(let y=rows[0];y<rows.at(-3);y++){
      const [l,r]=edges(rows,y);
      if(l<r)ctx.fillRect(l,y,r-l,1);
    }
  }
  function hoodLining(ctx,row){
    const pal=travelling[0].cloth;
    const shell=[
      [22,37,61,29,32,66,39,33,65,47,36,62,52,42,57,54,47,52],
      [25,35,56,31,29,62,40,29,61,48,32,57,53,37,50,54,40,46],
      [24,47,66,31,39,70,41,39,69,48,43,68,52,49,63,54,54,60],
      [26,39,60,33,32,66,42,33,65,49,39,60,53,46,53],
      [24,36,54,33,28,65,41,25,65,46,28,63,50,34,57,54,42,50]
    ][row];
    hoodBand(ctx,pal[0],shell);
    for(let y=shell[0]+2;y<shell.at(-3)-2;y++){
      const [l,r]=edges(shell,y);
      ctx.fillStyle=pal[y<45?2:1];ctx.fillRect(l+2,y,r-l-4,1);
      ctx.fillStyle=pal[3];ctx.fillRect(l+2,y,2,1);
    }
    if(row===4){
      hoodBand(ctx,'#241e14',[33,30,37,40,24,41,45,25,42,49,31,40,50,35,38]);
      hoodBand(ctx,'#686022',[35,31,36,41,26,39,46,29,39,48,33,37]);
    }
    if(row>2)return;
    const jaw=[
      [29,40,58,36,35,62,42,36,61,48,41,57,51,46,53],
      [32,32,47,38,26,53,43,26,52,49,30,47,52,34,42],
      [33,59,68,40,53,71,45,54,73,49,56,69,52,60,66]
    ][row];
    hoodBand(ctx,'#211d16',jaw);
    for(let y=jaw[0]+1;y<jaw.at(-3)-2;y++){
      const [l,r]=edges(jaw,y);
      ctx.fillStyle=y>=46?'#57541e':'#757127';
      ctx.fillRect(l+2,y,r-l-4,1);
    }
  }
  function hoodEar(ctx,x,y,side){
    ctx.save();ctx.translate(x,y);ctx.scale(side,1);
    hoodBand(ctx,'#1d1b17',[0,11,14,3,3,14,5,0,12,10,1,8,13,2,5]);
    hoodBand(ctx,'#8e8b36',[2,10,12,5,1,10,10,2,6,11,3,4]);
    hoodBand(ctx,'#494519',[5,7,9,7,2,7,10,3,5]);
    ctx.fillStyle='#bbb255';ctx.fillRect(7,4,3,1);
    ctx.restore();
  }
  function hood(ctx,row,archive){
    // Reforçar a pálpebra e a íris na resolução da folha, antes da redução.
    if(row<3){
      const eyes=[[[42,35,0],[56,35,0]],[[31,39,-1],[43,39,-1]],[[63,39,1]]][row];
      for(const [x,y,gaze] of eyes){
        ctx.fillStyle='#4b451c';ctx.fillRect(x-3,y-2,6,5);
        ctx.fillStyle='#2b2313';ctx.fillRect(x-3,y-2,6,2);
        ctx.fillStyle='#e7cc7b';ctx.fillRect(x-3,y,6,2);
        ctx.fillStyle='#211c17';ctx.fillRect(x-1+gaze,y-1,3,4);
        ctx.fillStyle='#fff1c5';ctx.fillRect(x-1+gaze,y-1,1,1);
        ctx.fillStyle='#81732a';ctx.fillRect(x-2,y+3,4,1);
      }
    }
    const edge=hoods[row],{cloth:pal,trim}=travelling[+archive];
    const path=(a,b)=>{
      ctx.beginPath();ctx.moveTo(edge[a],edge[a+1]);
      for(let i=a+2;i<b;i+=2)ctx.lineTo(edge[i],edge[i+1]);
    };

    ctx.save();path(0,edge.length);ctx.closePath();ctx.clip();
    const cx=[49,44,55,48,45][row],top=[12,16,18,18,17][row];
    for(let y=top;y<50;y++)for(let x=cx-22;x<=cx+22;x++){
      const u=x-cx,v=y-top;
      const band=Math.floor(5.9-Math.abs(u+4)*.19-v*.14+Math.cos(u*.46+v*.29)*.55);
      ctx.fillStyle=pal[Math.min(5,Math.max(1,band))];ctx.fillRect(x,y,1,1);
    }
    path([12,14,10,14,14][row],row===2?18:edge.length);
    ctx.lineWidth=7;ctx.strokeStyle=pal[0];ctx.stroke();
    ctx.lineWidth=4;ctx.strokeStyle=trim;ctx.stroke();
    ctx.restore();path(0,edge.length);ctx.closePath();ctx.lineWidth=1.45;ctx.strokeStyle=pal[0];ctx.stroke();
    if(row===0||row===3){
      hoodEar(ctx,35,23,-1);hoodEar(ctx,62,23,1);
    }else if(row===2){
      hoodEar(ctx,52,29,-1);
      hoodBand(ctx,'#272315',[43,51,54,47,53,56,50,56,61,52,60,65,53,63,64]);
    }else if(row===4){
      hoodBand(ctx,pal[0],[39,33,35,44,34,39,48,31,43,50,34,45,51,39,43]);
      hoodEar(ctx,54,29,1);
    }else if(row===1){
      hoodEar(ctx,52,26,1);
    }
  }
  const gold='#d99a36',ink='#201718',shine='#ffe5a1';
  // Peças rígidas conservam a pixel art da folha de identidade.
  // A máscara é local à peça e a origem corresponde ao ponto de encaixe.
  const pieces={
    dagger:[0,20,66,[14,62,21,61,25,66,28,65,27,69,43,86,44,90,39,89,22,73,19,75,20,70,15,69]],
    plait:[2,63,43,[58,22,65,25,68,36,72,54,68,57,63,53,60,41,56,36]],
    curls:[2,69,47,[56,26,68,29,74,36,81,47,78,58,69,63,66,50,62,38]],
    zrixTail:[4,51,67,[49,60,61,64,74,71,82,80,81,88,72,85,58,80,48,75]],
    hessTail:[2,57,70,[56,62,62,63,70,67,76,76,81,85,73,87,63,82,55,75]],
    savraTail:[2,58,73,[57,66,67,68,73,65,82,65,76,72,67,79,57,80]],
    bouquet:[0,67,64,[60,55,65,49,74,51,79,60,75,68,68,74,60,69]],
    staff:[0,69,52,[62,19,66,11,72,10,77,17,73,26,77,36,72,42,71,45,67,45,68,36,64,33,66,25]],
    harp:[0,44,59,[36,49,49,47,55,50,53,61,45,74,38,82,28,81,26,72,30,68,39,69]],
    loaf:[0,48,61,[35,56,40,51,55,50,60,54,62,61,58,65,37,65]],
    mug:[0,74,57,[67,47,80,47,81,51,81,62,79,64,68,64,67,61]],
    bottle:[0,26,61,[21,56,25,44,28,44,28,52,32,57,30,66,23,67]],
    net:[0,34,63,[32,57,37,63,40,83,23,86,26,71,30,62]],
    sprig:[0,23,61,[15,40,20,37,30,48,29,55,26,62,21,60]],
    bedroll:[2,61,60,[51,48,58,42,66,43,71,49,70,57,74,61,73,71,67,77,59,77,58,63,56,57,51,54]],
    pack:[4,41,61,[24,50,28,44,39,45,49,49,56,48,58,56,56,63,60,70,50,77,39,80,25,73,23,67]],
    hammer:[0,26,65,[14,51,19,49,24,44,29,44,32,49,29,55,29,71,30,75,25,75,23,59,17,58]],
    coin:[0,21,59,[13,49,16,45,22,45,26,49,25,55,19,58,14,55]],
    pouch:[2,34,68,[25,65,34,66,41,63,46,71,42,78,30,78,22,72]],
    candle:[0,22,66,[17,47,26,47,26,57,29,58,28,62,25,63,27,75,18,75,18,62,15,61,16,58,18,57]],
    brooch:[0,46,69,[39,65,45,66,53,64,51,75,40,75]],
    book:[0,22,66,[15,59,18,45,26,47,30,53,26,68,22,71,18,69]],
    satchel:[2,61,64,[49,68,66,66,68,58,74,58,76,79,62,85,51,84]],
  };
  function piece(ctx,sheet,name,point,flip=false,scale=.86){
    const [row,u,v,outline]=pieces[name];
    ctx.save();ctx.translate(point[0],point[1]);ctx.scale(flip?-scale:scale,scale);
    ctx.translate(-u,-v);ctx.beginPath();ctx.moveTo(outline[0],outline[1]);
    for(let i=2;i<outline.length;i+=2)ctx.lineTo(outline[i],outline[i+1]);
    ctx.closePath();ctx.clip();
    const x=outline.filter((_,i)=>i%2===0),y=outline.filter((_,i)=>i%2);
    const l=Math.min(...x),top=Math.min(...y),w=Math.max(...x)-l,h=Math.max(...y)-top;
    ctx.drawImage(sheet,l,row*96+top,w,h,l,top,w,h);ctx.restore();
  }
  function travelCloak(p,{rect,line,dot,gem},archivist,scale){
    const {chest,dx,phase,walk,back}=p;
    const {trim,cloth:folds}=travelling[+archivist];
    const drift=Math.sin(phase-.8)*(walk?3:1);
    for(let j=0;j<34;j++){
      const u=j/34,w=Math.round((9+u*(Math.abs(dx)>.9?4:11))*(1+u*(scale-1)));
      const x=chest[0]+Math.round(drift*u-dx*(6+8*u)),y=chest[1]-4+j;
      for(let i=-w;i<=w;i++){
        const q=i/w,fold=Math.cos(q*12+u*.6);
        const hem=33-j-Math.round(q*q*4+fold+u*Math.sin(phase+q*3));
        if(hem<0)continue;
        const level=Math.max(1,Math.min(4,Math.round(2.5+fold-q*.55-u*.5)));
        const edge=w-Math.abs(i);
        rect(!edge||!hem?folds[0]:hem===2||edge===2?trim:hem===4&&i%5===0?'#fcdf9a':folds[level],x+i,y);
      }
    }
    if(back){
      const pin=dot(chest,-dx*7,10);
      for(const s of [-1,1])line(trim,dot(chest,-dx*6+s*10,3),pin);
      gem(pin,trim);
    }
  }
  const gurdGrips={1:[15,19,32],2:[14,19,32],4:[13,19,38],8:[13,18,35],9:[12,22,48]};
  function adorn(slot,p,d,id,a,work,load,sheet){
    const {ctx,rect,line,oval,gem,part,dot,between}=d;
    const {chest,hip,dx,dy,back,limbs}=p;
    const [left,right]=limbs,h=right.hand;
    const side=Math.abs(dx)>.95;
    const sway=Math.round(Math.sin(p.phase-.7)*(p.walk?3:1));
    const far=slot==='costas',near=slot==='maos';
    identity(slot,p,d,id,sheet,a.previewRig?.study);
    if(a.activity==='sleep'||a.activity==='greet'&&work)return;
    if(slot===(back?'roupa':'costas')){
      const root=dot(chest,-dx*10+(id==='pip'?dy*5:0),3);
      if(id==='pip'&&!back){
        const roll=dot(root,Math.round(sway*.5)+(side?-dx*2:dx>.1?-11:dy*7),4);
        piece(ctx,sheet,'bedroll',roll,side?dx>0:dx<0,side?.95:1);
      }
      if(['hund','eiran'].includes(id)){
        const tip=dot(root,14,-19),end=dot(root,-7,14);
        line(ink,end,tip,5);line(colors.oak[2],end,tip,3);
        if(id==='hund'){
          const blade=dot(tip,-4,4);
          part(blade,dot(blade,-6,-4),3,5,colors.iron);
          line('#efdfc8',dot(blade,-10,-4),dot(blade,-7,-8),1);
        }
        for(let i=0;i<3;i++)rect(gold,tip[0]-i*2,tip[1]+i*3,3,2);
      }
    }
    if(id==='orlan'&&!back&&slot==='roupa'){
      const key=dot(hip,dx*3+dy*8,4);
      oval(ink,...key,3,3);oval('#dfab62',...key,2,2);oval(ink,...key,1,1);
      for(const s of [-1,1])line('#d59547',dot(key,s,1),dot(key,s*2,5),1);
    }
    if(id==='hess'&&!back&&!side&&slot==='roupa'){
      for(const s of [-1,1]){
        const buckle=dot(chest,dx*4+s*7,4);
        line('#40251a',dot(buckle,0,-7),dot(buckle,0,4),4);
        oval('#ebbb72',...buckle,2,2);
        oval(ink,...buckle,1,1);
      }
    }
    if(id==='pip'&&back&&slot==='roupa'){
      piece(ctx,sheet,'pack',dot(chest,-dx*8+sway*.5,6),dx<0,.94);
    }
    if(id==='renko'&&slot==='roupa'){
      const bag=dot(hip,dy*8-dx*4+sway*.4,3);
      line('#694221',dot(chest,-dy*6,1),bag,2);
      piece(ctx,sheet,'pouch',bag,dx<0,.85);
    }
    // Acessórios junto ao pulso conservam a mão anatômica ao virar.
    const held=(limb,paint)=>{
      // A pega de perfil precisa ficar visível além da manga.
      const outer=side&&['nimble','ozzra','renko','tibbet','savra','dagna'].includes(id);
      const behind=!outer&&(back||(side&&!limb.near));
      if(behind?far:near)paint(limb.hand);
    };
    if((id==='corvus'||id==='velorin')&&(!work||a.activity==='listen'))held(left,pt=>{
      const [x,y,z]=pt;
      const base=Math.round(Math.min(1,z*.55)),start=[x,y-10];
      if(id==='velorin'){
        // A curva da bengala acompanha a mão, com a ponta no chão.
        const s=dx<0?-1:1;
        const grip=[[x,base],[x,y-6],[x+2*s,y-8],[x+5*s,y-8],[x+7*s,y-6],[x+7*s,y-4]];
        for(const [color,width] of [[ink,4],['#965129',2]]){
          for(let i=1;i<grip.length;i++)line(color,grip[i-1],grip[i],width);
        }
        rect(ink,x-2,y-5,5,base-y+5);
        rect('#9b572c',x-1,y-5,3,base-y+4);
        line('#efb575',grip[2],grip[3],1);
        part(pt,pt,3,3,colors.pale);
        return;
      }
      line('#482b19',start,[x,base],3);
      line('#ce9136',start,[x,base-1],1);
      rect('#ffdb77',x-1,base-3,2,2);
      piece(ctx,sheet,'staff',pt,back,.81);
      part(pt,pt,3,3,colors.pale);
    });
    if(id==='vaalara_wanderer_01'){
      if(slot===(back?'roupa':'costas'))travelCloak(p,d,false,globalThis.Manequim?.proportions(a.key,a.previewRig?.proportions).hem??1);
      if(slot==='maos'){
        const {cloth,trim}=travelling[0];
        const brooch=dot(chest,dx*7,4);
        const neck=dot(p.head,dx*2,11);
        part(neck,dot(chest,0,-2),9,11,cloth);
        for(const s of [-1,1]){
          const rim=dot(chest,s*(side?9:12),-3+Math.round(dx*s*2));
          part(neck,rim,6,4,cloth);
          line(cloth[0],rim,brooch,3);line(trim,rim,brooch);
        }
        if(!back)gem(brooch,trim);
      }
      if(slot==='roupa'&&!back){
        line(ink,dot(hip,-9,0),dot(hip,9,0),4);
        line(colors.oak[2],dot(hip,-9,0),dot(hip,9,0),2);
        gem(dot(hip,dx*8,0),travelling[0].trim);
      }
    }
    if(work&&!['tovin','liora','mella','tibbet','gurd','brumdar','sael'].includes(id)&&globalThis.FerramentasOficio?.draw(slot,p,d,id,a,work,colors[cast[id][7]]))return;
    if(id==='pip'&&a.activity==='deliver'){
      if(slot===(back||side&&!left.near?'costas':'frente')){
        const [x,y]=work?between(left.hand,h,.5):left.hand;
        const art=load('arte/habitantes/oficios.png');
        if(art)ctx.drawImage(art,0,32*21,32,32,x-12,y-12,24,24);
      }
      return;
    }
    if(usesProp(id,a,work)){
      const pair=pairedProp(work,id);
      const arm=dx<-.1?left:right;
      const pt=pair?between(left.hand,h,back&&Math.abs(dx)>.1?(dx>0?.15:.85):.5):arm.hand;
      const [x,y]=pt;
      if(slot===(back?'costas':'maos')){
        const art=load('arte/habitantes/oficios.png');
        if(art){
          const ore=work.row===16;
          // Coordenadas da empunhadura na célula de 32 px. O punho é o pivô.
          const grip=id==='gurd'?gurdGrips[work.row]:null;
          const size=grip?.[2]??(ore?26:27);
          ctx.save();ctx.translate(x+(back&&ore?dx*7:0),y-(ore?4:pair?2:0));
          if(dx<-.1)ctx.scale(-1,1);
          if(grip)ctx.translate((16-grip[0])*size/32,(16-grip[1])*size/32);
          ctx.drawImage(art,work.frame*32,work.row*32,32,32,-size/2,-size/2,size,size);
          ctx.restore();
          if(!pair&&!back&&(id==='renko'||id==='yael')){
            part(between(arm.elbow,arm.hand,.72),arm.hand,2.6,3,colors[cast[id][7]]);
          }
          if(pair&&!back){
            const glove=id==='dagna'?colors.oak:colors[cast[id][7]];
            for(const limb of limbs)if(!side||limb.near){
              const [px,py]=limb.hand;
              part([px,py],[px,py+1],3,2,glove);
              if(id==='gruta')patch(ctx,sheet,[px,py],26,68,5,5,3.4,3.4,limb.s>0);
              if(id==='orlan')patch(ctx,sheet,[px,py],69,63,5,5,3.4,3.4,limb.s>0);
              if(ore)patch(ctx,sheet,[px,py],id==='dagna'?70:69,65,5,5,3.2,3.2,limb.s>0);
              rect(glove[3],px-1,py-1,2,1);
            }
          }
        }
      }
      return;
    }
    if(id==='mirela')held(left,pt=>piece(ctx,sheet,'bouquet',pt,back,.84));
    if(id==='tibbet')held(right,([x,y])=>{
      if(side){
        const palm=[x,y];
        x+=Math.round(dx*9);
        line(ink,palm,[x,y],6);line('#996337',palm,[x,y],4);
        part([x-dx*3,y],[x,y],3,3,colors.skin);
      }else x-=Math.round(dy*2);
      piece(ctx,sheet,'candle',[x,y],false,.79);
      oval('#9a5032',x+1,y,3,2);
      oval('#ff891e',x,y-15,2,3);rect('#fffbb6',x,y-16,1,3+Math.round(Math.sin(a.clock*12)));
    });
    if(id==='mella'&&slot===(back?'costas':'maos')){
      const [x,y]=between(h,left.hand,.5);
      const w=side?6:10;
      part([x-w,y],[x+w,y],2,2,colors.oak);
      piece(ctx,sheet,'loaf',[x,y-2],false,side?.55:.7);
      for(const l of limbs)if(!side||l.near){
        part(between(l.elbow,l.hand,.76),l.hand,3,3,colors.skin);
        rect(colors.skin[3],l.hand[0]-1,l.hand[1]-2,3,1);
      }
    }
    if(id==='zrix'&&!work)held(right,pt=>{
      const tip=dot(pt,Math.round(dx*3)+2,-10),base=dot(pt,-1,5);
      line(ink,tip,base,6);
      line('#bc8757',tip,base,4);
      line('#ffe3ae',dot(tip,-1,0),dot(base,-1,0),2);
      oval(ink,...tip,3,2);
      oval('#ffe7b4',...tip,2,1);
      rect('#9d5e38',tip[0]-1,tip[1],2);
      part(pt,dot(pt,1,1),3,3,colors.oak);
    });
    if(id==='tovin')held(right,([x,y])=>{
      piece(ctx,sheet,'book',[x,y],dx<0,.8);
      part([x,y], [x+(dx<0?-1:1),y+1],3,2,colors.skin);
    });
    if(id==='tovin')held(left,([x,y])=>{
      piece(ctx,sheet,'satchel',[x,y],dy<0,.74);
      part([x,y], [x+(dx<0?-1:1),y+1],3,2,colors.skin);

    });
    if(id==='gruta'&&(!work||a.activity==='listen'))held(left,([x,y])=>{
      const s=side?Math.sign(dx):back?-1:1;
      const cx=x+s*7;
      line(colors.oak[0],[x,y-4],[cx,y-4],3);
      line(colors.oak[0],[x,y+2],[cx,y+2],3);
      piece(ctx,sheet,'mug',[cx,y],s<0,.91);
      part([x,y],[x,y+1],3,2,colors.orc);
    });
    if(['ozzra','renko','savra','nimble','dagna','sylveth','sael'].includes(id))held(right,pt=>{
      const [x,y]=pt;
      if(id==='dagna'){
        piece(ctx,sheet,'dagger',pt,dx<-.1,.51);return;
      }
      if(id==='nimble'){piece(ctx,sheet,'hammer',pt,dx<0,.9);oval('#df8f40',x,y,3,2);return;}
      if(id==='ozzra'){
        piece(ctx,sheet,'bottle',pt,back,1.07);
        rect('#ac7a39',x-2,y-10,5,5);
        oval('#79401b',x,y,6,6);
        oval('#e58b16',x,y,5,4);
        oval('#ffca39',x,y-1,4,2);
        rect('#fff2ae',x-3,y-3,2,3);
      }else if(id==='renko'){piece(ctx,sheet,'coin',pt,false,1.1);}
      else if(id==='savra'){
        piece(ctx,sheet,'sprig',pt,back,.9);

      }else if(id==='sael'){
        if(a.previewRig?.study)a.previewRig.study.net(ctx,sheet,dot(pt,0,-2),back,p);
        else piece(ctx,sheet,'net',pt,back,.84);
      }else{
        const tip=dot(pt,8*dx+6*dy,10);
        line(ink,pt,tip,4);line('#bfc8ce',pt,tip,2);
        line(gold,dot(pt,-4,1),dot(pt,4,1),2);
      }
    });
    if((id==='tibbet'&&['pray','tend'].includes(a.activity))||id==='mella')return;
    if(slot!==(back?'costas':'maos'))return;
    if(id==='liora'){
      const [x,y]=between(h,left.hand,.5);
      piece(ctx,sheet,'harp',[x,y],dx<0,.83);
      if(a.activity==='play'&&work){
        const u=a.clock*2%1;
        const mx=x+11+Math.round(Math.sin(u*4)*3),my=y-8-Math.round(u*14);
        if(u<.8){oval(shine,mx,my,2,1);rect(shine,mx+1,my-5,1,5);rect(gold,mx+2,my-5,2,1);}
      }
      oval('#ffcc88',...h.slice(0,2),2,2);return;
    }
  }
  // Encaixes locais para a roupa civil. O esqueleto continua sendo Piloto.pose.
  // O tecido acompanha as juntas, e nunca determina a posição delas.
  function fitCivilian(opt,a,sheet,id,work){
    const row=Math.floor(a.frame/5),side=row===2,back=row>=3;
    const c=opt.costume,mirror=a.flip;
    const gurd=id==='gurd',baker=id==='mella';
    // A manga é presa à costura e ao cotovelo. A luva tem seu próprio eixo.
    function sleeve(ctx,from,to,uv,width,reverse){
      const [sx,sy,w,h]=uv,dx=to[0]-from[0],dy=to[1]-from[1];
      const length=Math.max(2,Math.hypot(dx,dy));
      ctx.save();ctx.translate(from[0],from[1]);
      ctx.rotate(Math.atan2(-dx,dy));if(reverse)ctx.scale(-1,1);
      const cap=width*.4;
      ctx.beginPath();ctx.roundRect(-width/2,-cap,width,length+cap+2,cap);ctx.clip();
      ctx.drawImage(sheet,sx,sy,w,h,-width/2,-cap,width,length+cap+2);
      ctx.restore();
    }
    if(gurd){
      // Deltoide da vista neutra, sem a alça do peitoral. A luz da
      // clavícula fica presa ao peito mesmo quando o cotovelo recua.
      const [capX,capY,capW,capH]=[
        [68,42,6,8],[65,43,8,8],[35,44,9,9],[64,44,7,8],[38,46,9,9]
      ][row];
      c.armArt=(ctx,{shoulder,elbow,hand,s},p,{part,between})=>{
        const r=c.arm*.91,reverse=side?p.dx<0:back?s<0:s>0;
        part(shoulder,elbow,r,r-2,c.skin);
        part(elbow,hand,r-1,r-3,c.skin);
        sleeve(ctx,shoulder,elbow,[64,40,10,13],2*r-2,reverse);
        patch(ctx,sheet,shoulder,capX,capY,capW,capH,r,r+.5,side||row===4?mirror:reverse,row);
        patch(ctx,sheet,elbow,70,49,5,5,r-1,r-1,reverse);
        // A braçadeira termina sob a mão. Limitar seu comprimento
        // deixa o cotovelo visível no alcance máximo do ofício.
        const length=Math.hypot(hand[0]-elbow[0],hand[1]-elbow[1]);
        const guard=between(elbow,hand,1-Math.min(.74,8/Math.max(1,length)));
        part(guard,hand,r-.5,r-2,colors.umber);
        sleeve(ctx,guard,hand,[66,54,11,10],2*r-2,reverse);
        part(hand,hand,r-1.6,r-1.6,c.skin);
        patch(ctx,sheet,hand,70,67,5,4,r-2,r-2,reverse);
      };
      c.leg=(ctx,{thigh,knee,foot,roll},p,{part,dot,between})=>{
        const r=c.thigh,ankle=dot(foot,0,-4),reverse=p.dx<0;
        const toe=dot(foot,p.dx*4,roll-1);
        part(thigh,knee,r,r-1,colors.umber);
        part(knee,ankle,r-1,4,colors.umber);
        sleeve(ctx,thigh,knee,[51,74,11,7],r*1.8,reverse);
        sleeve(ctx,knee,ankle,[35,76,10,10],r*1.5,reverse);
        patch(ctx,sheet,knee,55,80,6,4,r-.8,4,reverse);
        // O calcanhar sustenta a sola enquanto a ponta sobe na aterrissagem.
        const heel=dot(foot,-p.dx*2,-1-Math.max(0,roll));
        part(ankle,heel,4,4,colors.umber);
        part(heel,toe,4,4,colors.coal);
        if(side)patch(ctx,sheet,toe,59,86,7,5,7,4,reverse,2);
        else if(back)patch(ctx,sheet,toe,56,87,6,5,5.5,4,reverse,3);
        else patch(ctx,sheet,toe,56,87,6,5,5.5,4,reverse);
      };
      return;
    }
    if(baker||id==='orlan'){
      // Manga arregaçada da folha neutra. O punho da camisa termina no
      // cotovelo e o antebraço exposto acompanha a mão, inclusive com arma.
      c.armArt=(ctx,{shoulder,elbow,hand},p,{part,between})=>{
        const reverse=shoulder[0]<p.chest[0],r=c.arm*(baker?.83:.96);
        const cloth=baker?colors.oak:colors.cream;
        // Na flexão o tecido acumula no lado externo. A dobra acompanha
        // o eixo do braço e deixa o antebraço sair por cima do punho.
        const ux=elbow[0]-shoulder[0],uy=elbow[1]-shoulder[1];
        const vx=hand[0]-elbow[0],vy=hand[1]-elbow[1];
        const length=Math.hypot(ux,uy),area=length*Math.hypot(vx,vy);
        const bend=baker&&area?Math.min(1,Math.max(0,(1-(ux*vx+uy*vy)/area)*.72)):0;
        const seam=between(shoulder,elbow,.88-.21*bend);
        part(shoulder,elbow,r+.45,r-.45,cloth);
        sleeve(ctx,shoulder,seam,baker?[38,2*96+45,10,11]:[62,42,8,11],r*1.8,reverse);
        part(elbow,hand,r-.95,2.8,c.skin);
        if(baker){
          const side=Math.sign(ux*vy-uy*vx);
          const roll=between(shoulder,elbow,.98-.13*bend);
          const angle=length?Math.atan2(-ux,uy):0;
          const width=r+.7*bend;
          part(seam,roll,width,width-.25,colors.hide);
          ctx.save();ctx.translate(...roll);ctx.rotate(angle);
          // Só o tecido da vista lateral. Uma prega escura marca a
          // compressão por dentro e a luz acompanha a borda enrolada.
          patch(ctx,sheet,[0,0],42,53,4,4,width-.6,2.2+bend,reverse,2);
          ctx.fillStyle=colors.oak[1];
          ctx.fillRect(-3,-2,6,1);
          ctx.fillRect(side<0?1:-3,-1,2,Math.round(bend*2));
          ctx.fillStyle=colors.hide[4];
          ctx.fillRect(Math.round(-1.5+side*bend*1.5),0,3,1);
          ctx.restore();
        }else{
          part(seam,elbow,r,r-.3,colors.cream);
          patch(ctx,sheet,elbow,68,55,4,3,r-.65,2.6,reverse);
        }
        part(hand,hand,3,3,c.skin);
      };
      if(!baker||work)return;
    }else{
      c.armArt=(ctx,{shoulder,elbow,hand},p,{part,between})=>{
        const reverse=shoulder[0]<p.chest[0],r=c.arm;
        part(shoulder,elbow,r,r-1,colors.olive);
        part(elbow,hand,r-1,3,colors.olive);
        sleeve(ctx,shoulder,elbow,[59,45,9,13],r*2,reverse);
        const cuff=between(elbow,hand,.57);
        patch(ctx,sheet,elbow,63,55,4,4,r-.5,r-.5,reverse);
        part(cuff,cuff,4,4,colors.oak);
        part(hand,hand,3.5,3,c.skin);
      };
      return;
    }
    c.panel=(ctx,p,{part,dot})=>{
      const [x,y]=p.hip,[u,v]=p.chest;
      const w=side?8:9,hem=y+16,trail=Math.round(-p.dx*3+Math.sin(p.phase));
      part(p.chest,p.hip,w,w,colors.oak);
      // A faixa limpa abaixo da tábua fornece apenas o tecido. O laço fica nas costas.
      ctx.save();ctx.beginPath();ctx.moveTo(u-w,v-5);ctx.lineTo(u+w,v-5);
      ctx.lineTo(x+w,y);ctx.lineTo(x+trail+w+3,hem-2);
      ctx.quadraticCurveTo(x+trail,hem+2,x+trail-w-3,hem-2);
      ctx.lineTo(x-w,y);ctx.closePath();ctx.clip();
      ctx.fillStyle='#713512';ctx.fillRect(x-22,v-6,44,44);
      ctx.drawImage(sheet,39,3*96+48,16,15,u-w,v-5,w*2,y-v+6);
      ctx.drawImage(sheet,32,3*96+63,30,19,x+trail-16,y-1,32,16);
      if(!back){
        const front=side?Math.sign(p.dx)*7:Math.round(p.dx*5);
        const apron=side?5:8;
        ctx.drawImage(sheet,41,38,11,10,u+front-apron,v-5,apron*2,y-v+6);
        ctx.drawImage(sheet,36,68,22,13,x+front-apron-1,y-1,apron*2+2,15);
      }
      ctx.restore();
    };
  }
  function options(a,work,sheet,load){
    const id=a.key.slice(4),fit=cast[id];
    const [height,width,span,period,suit,cloth,sleeve,skin,pants,shoe,cape]=fit;
    const action=a.moving?'walk':'idle',frame=a.moving?a.stepFrame:Math.floor((a.clock/period%1)*12);
    const build=shape[id].slice();
    const tuning=globalThis.Manequim?.proportions(a.key,a.previewRig?.proportions);
    if(tuning&&id!=='brumdar'){
      for(const [i,k] of ['','chest','waist','chest','arms','legs'].entries()){
        if(k)build[i]=Math.round(build[i]*tuning[k]*10)/10;
      }
    }
    const [hip,chest,waist,depth,arm,thigh,,scaleX]=build;
    const wanderer=id==='vaalara_wanderer_01';
    // O painel civil já inclui a barra. Uma segunda túnica sob ele cria um degrau sobre as botas.
    const costume={fullApron:suit==='robe'&&!wanderer,...(wanderer?{}:clothes(id,a,sheet,build,id==='brumdar'?1:tuning?.hem??1)),id,chest,waist,depth,arm,thigh,forearm:Math.max(4,arm-1),hem:hip-4,sleeve:colors[sleeve],skin:colors[skin],pants:colors[pants],shoes:colors[shoe],
      draw:(slot,p,d)=>adorn(slot,p,d,id,a,work,load,sheet)};

    if(rearLocks[id])costume.hairBehind=(ctx,p)=>portrait(ctx,p,a,sheet,fit,work,true);
    const opt={dir:Piloto.dirs[a.sector],id:'weapon_sword_iron',carry:'back',empty:true,action,
      suit,livery:colors[cloth],metalPalette:colors.iron,cloak:cape?{color:colors[cape][2]}:null,
      cloakLength:34,stance:stance(id,span,a,work),costume,portrait:(ctx,p)=>portrait(ctx,p,a,sheet,fit,work)};
    opt.pauldrons=false;
    // O encaixe depende da largura e profundidade deste corpo, em unidades do rig.
    const gurdGesture=id==='gurd'&&a.activity!=='sleep';
    if((!work||gurdGesture)&&!a.previewRig?.armor&&id!=='sael')
      opt.posture={advance:shape[id][3]>=11?1:2,depth:shape[id][3],reach:id==='gurd'?6:0};
    if(!a.previewRig?.armor&&(a.moving||work)&&(id==='orlan'||id==='mella')){
      // A manga distante precisa contornar o avental na diagonal civil.
      if(a.sector%2===1)opt.stance.span+=2;
      if(id==='orlan'&&opt.posture){
        if(a.sector%4===0)opt.posture.reach=1;
        if(a.sector===1||a.sector===3)opt.posture.depth=0;
      }
    }
    if(wanderer){
      const outfit=travelling[0];
      costume.legScale=tuning?.legs??1;
      costume.hemScale=tuning?.hem??1;
      opt.cloak=null;
      opt.livery=costume.sleeve=outfit.cloth;
      costume.trim=outfit.trim;
      costume.armArt=(ctx,{shoulder,elbow,hand},p,{part,between})=>{
        const sleeveWidth=6*(tuning?.arms??1);
        part(shoulder,elbow,sleeveWidth,sleeveWidth-1,outfit.cloth);
        part(elbow,hand,sleeveWidth-1,sleeveWidth-2,outfit.cloth);
        const cuff=between(elbow,hand,.62);
        part(cuff,cuff,4,4,colors.oak);
        part(hand,hand,3,3,costume.skin);
      };
    }
    if(mantles[id])opt.cloak={color:colors[mantles[id][0]][2],civil:true};
    opt.cloakLength=hip+11;
    if(!a.previewRig?.armor&&(gurdGesture||id==='orlan'||id==='mella'||!work&&id==='savra'))
      fitCivilian(opt,a,sheet,id,work);
    if(work&&!a.moving&&!a.previewRig?.armor&&!['sleep','greet'].includes(a.activity)&&!['gurd','sael','brumdar'].includes(id)){
      globalThis.refinarGestoOficio?.(opt,a,work);
      globalThis.refinarCamadasOficio?.(opt,a,work,sheet);
      opt.oficioRevisto=!!(globalThis.refinarGestoOficio&&globalThis.refinarCamadasOficio);
    }
    const coat=a.previewRig?.study&&!a.previewRig.armor;
    if(coat)a.previewRig.study.fit(opt,a,sheet,work);
    if(work&&!coat&&!a.previewRig?.armor&&a.activity!=='sleep'&&globalThis.atlasElenco){
      opt.rigKey=a.key;
      globalThis.atlasElenco(opt,sheet);
    }
    return {opt,frame,lift:coat?1.5:groundFit[id]||0,height:height*(coat ? .93 : 1)*(sizeFit[id]||1)*72/(hip+46+opt.stance.torso),width:.35*width+.65*scaleX};
  }
  // Uma superfície por identidade. A pose só é redesenhada quando o
  // quadro muda. A posição no mundo não entra na chave da animação.
  const byContext=new WeakMap();
  function draw(ctx,a,work,sheet,load){
    const special=!a.previewRig&&globalThis.visualCivilEspecial?.(a.key);
    if(!special&&a.key==='npc_sael'&&!a.previewRig?.armor&&a.previewRig?.study!==false&&
       (!work||a.activity==='fish')&&a.activity!=='sleep')
      a={...a,previewRig:{...a.previewRig,study:SaelCamadas}};
    if(!special&&a.key==='npc_brumdar'&&globalThis.Manequim&&
       (!work||!a.previewRig?.armor&&(a.activity==='craft'||a.activity==='examine'))){
      const {opt,frame}=options(a,work,sheet,load);
      const size=a.height/96;
      ctx.save();ctx.scale(size,size);ctx.translate(-48,-93);
      Manequim.paint(ctx,a,sheet,Piloto.pose(opt,frame),a.previewRig,work,work&&load('arte/habitantes/oficios.png'));
      ctx.restore();return;
    }
    const armor=a.previewRig?.armor;
    const {opt,frame,height,width,lift}=options(a,work,sheet,load);
    let last=byContext.get(ctx);
    if(!last){last=new Map();byContext.set(ctx,last);}
    if(!last.has(a.key))last.set(a.key,{buffer:Object.assign(document.createElement('canvas'),{width:320,height:288}).getContext('2d')});
    const entry=last.get(a.key),buffer=entry.buffer;
    const tick=work||a.key==='npc_tibbet'?Math.floor(a.clock*24):0;
    const stamp=[a.previewRig?.study?.id,a.sector,opt.action,frame,a.activity,tick,work?.frame,Math.round((work?.contact||0)*32),JSON.stringify(a.previewRig?.proportions),armor?.suit,armor?.armorVariant].join('/');
    if(entry.stamp!==stamp||entry.sheet!==sheet||entry.special!==!!special){
      buffer.setTransform(2,0,0,2,0,0);
      buffer.clearRect(0,0,160,144);
      let complete=true;
      const resolve=url=>{const image=load(url);if(!image)complete=false;return image;};
      if(!work&&!armor&&!a.previewRig?.study&&globalThis.atlasElenco){
        opt.rigKey=a.key;
        globalThis.atlasElenco(opt,sheet);
      }
      opt.costume.draw=(slot,p,d)=>adorn(slot,p,d,a.key.slice(4),a,work,resolve,sheet);
      if(armor){
        const {chest,depth,waist,arm,forearm,thigh,hem,skin}=opt.costume;
        const dims=Manequim.proportions(a.key,a.previewRig.proportions);
        Object.assign(opt,armor,{livery:null,metalPalette:null,cloak:null,costume:{
          hairBehind:opt.costume.hairBehind,equipped:true,chest,depth,waist,arm,forearm,thigh,hem,skin,hemScale:dims.hem,legScale:dims.legs,
          palm:Math.max(3,Math.round(arm*.65)),draw:(slot,p,d)=>identity(slot,p,d,a.key.slice(4),sheet)
        }});
      }
      if(special)special(opt,work,a);
      const study=!armor&&a.previewRig?.study;
      const pose=study?.attach?.(Piloto.pose(opt,frame),a,work);
      Oficina.paint(buffer,null,opt,frame,'all',pose);
      entry.sheet=sheet;entry.stamp=complete?stamp:null;entry.special=!!special;
    }
    const z=height*a.height/72,k=z*width;
    ctx.save();
    const detailed=a.key==='npc_sael'||a.key==='npc_gurd';
    if(!a.world||detailed&&Math.abs(ctx.getTransform?.()?.a)*Math.min(k,z)>=2)
      ctx.imageSmoothingEnabled=false;
    // Alinhe o apoio pelo porte sem cancelar a oscilação da passada.
    ctx.drawImage(buffer.canvas,Math.round(-80*k),Math.round(-(105+lift)*z),Math.round(160*k),Math.round(144*z));
    ctx.restore();
  }
  function companion(key,dir,sheet){
    const sector=Piloto.dirs.indexOf(dir);
    const a={...HabitantesAnimados.gait(key,sector,0),key,sector,clock:0,moving:false};
    // O traje de origem e o corpo armado partem das mesmas vistas civis.
    // Só a pose de passeio transporta a rede. A empunhadura fica com Piloto.
    if(key==='npc_sael')a.previewRig={study:SaelCamadas};
    const {opt,height,width}=options(a,null,sheet,()=>null);
    const stance={...opt.stance,equipped:true,hands:[null,null]};
    if(key==='npc_gurd'){
      stance.depth=opt.posture.depth;
      stance.load=3.5;
    }
    if(key==='npc_sael')stance.drawWeight=2.5;
    const costume={...opt.costume,equipped:true,fullApron:false,cape:null,panel:null,armArt:null,leg:null,sleeve:null,pants:null,shoes:null,
      draw:(slot,p,d)=>identity(slot,p,d,opt.costume.id,sheet,a.previewRig?.study)};
    // Tábua, pão e mãos estão impressos no avental da folha de Mella.
    // Em combate o avental limpo usa o tecido, sem reutilizar esse painel.
    const native={...costume,panel:opt.costume.panel,armArt:opt.costume.armArt,leg:opt.costume.leg};
    if(key==='npc_mella'||key==='npc_gruta'){
      native.armArt=null;
      native.sleeve=opt.costume.sleeve;
      native.panel=null;
      if(key==='npc_gruta'){
        native.draw=(slot,p,{dot,line,gem})=>{
          if(slot!=='roupa')return;
          const belt=dot(p.hip,0,-1);
          line(colors.oak[0],dot(belt,-12,0),dot(belt,12,0),4);
          line(colors.oak[2],dot(belt,-11,-1),dot(belt,11,-1),2);
          if(!p.back)gem(dot(belt,p.dx*7,0),'#bb9155');
        };
      }else{
        native.draw=(slot,p,{part,dot,line})=>{
          if(slot!=='roupa'||p.back)return;
          const start=dot(p.chest,p.dx*6,1),end=dot(p.hip,p.dx*7,8);
          part(start,end,6,8,colors.cream);
          line(colors.oak[1],dot(p.hip,-10,-1),dot(p.hip,10,-1),2);
        };
      }
    }
    // Recortes da coluna neutra. Separar objetos civis e mãos da roupa em combate.
    const back=dir.startsWith('up'),id=key.slice(4);
    if(id==='mella'){
      if(back)native.panel=opt.costume.panel;
      native.armArt=opt.costume.armArt;
    }
    if(id==='mara'&&!back){
      const coat=native.panel;
      native.panel=(ctx,p,art)=>{
        coat(ctx,p,art);
        // A faixa lateral da folha tem um livro preso à mão civil.
        // Repor só o tecido abaixo da gola, com a abertura seguindo a vista.
        const [x,y]=p.hip,w=Math.abs(p.dx)>.95?8:9;
        const top=p.chest[1]-3;
        ctx.drawImage(sheet,39,3*96+49,18,14,x-w,top,w*2,y-top+2);
        const seam=x+Math.round(p.dx*(w-2));
        ctx.drawImage(sheet,46,46,5,12,seam-2,top,4,y-top);
      };
    }
    if(id==='renko'){
      native.panel=(ctx,p,{dot,part})=>{
        const [x,y]=p.hip,top=p.chest[1]-5;
        part(p.chest,p.hip,10,9,colors.rose);
        ctx.save();ctx.translate(x,y);if(a.flip)ctx.scale(-1,1);
        ctx.drawImage(sheet,38,(back?288:0)+47,20,25,-10,top-y,21,y-top+7);
        ctx.restore();
        if(back){
          const bag=dot(p.hip,-8,3);
          part(dot(p.chest,6,-2),bag,1,1,colors.umber);
          // Vista de costas sem o punho verde impresso na bolsa de perfil.
          ctx.drawImage(sheet,26,3*96+63,15,15,bag[0]-6,bag[1]-5,13,13);
        }
      };
      native.armArt=(ctx,{shoulder,elbow,hand},p,{part})=>{
        part(shoulder,elbow,5,4,colors.rose);
        part(elbow,hand,4,3,colors.umber);
        part(hand,hand,3,3,colors.orc);
      };
    }
    if(id==='corvus'||id==='vaalara_wanderer_01'){
      const hood=id!=='corvus',leg=shape[id][0];
      native.draw=(slot,p,{ctx})=>{
        if(slot!==(p.back?'roupa':'costas'))return;
        const top=p.chest[1]-6,bottom=p.hip[1]+leg-5;
        const drift=Math.round(-p.dx*7+Math.sin(p.phase)*2);
        // Faixas da capa original seguem a inclinação do peito até a barra.
        for(let y=top;y<bottom;y++){
          const t=(y-top)/(bottom-top),r=Math.round(10+t*(hood?11:14));
          const x=Math.round(p.chest[0]*(1-t)+(p.hip[0]+drift)*t);
          ctx.drawImage(sheet,hood?23:30,288+Math.floor((hood?35:49)+t*(hood?45:33)),hood?49:38,1,x-r,y,2*r,1);
        }
      };
      if(hood)native.leg=(ctx,{thigh,knee,foot},p,{part})=>{
        part(thigh,knee,5,4,colors.ash);
        part(knee,foot,4,3,colors.olive);
        patch(ctx,sheet,foot,41,89,7,4,6,3,a.flip,0);
      };
    }
    let insignia=null;
    if(id==='alaric')insignia=(ctx,p)=>{
      if(p.back||Math.abs(p.dx)>.95)return;
      // O brasão original termina acima do cinto, mesmo com o peito inclinado.
      const x=Math.round(p.chest[0]+p.dx*6),y=Math.min(p.chest[1],p.hip[1]-12);
      ctx.drawImage(sheet,43,54,11,11,x-5,y,10,9);
    };
    if(id==='ozzra')insignia=(ctx,p)=>{
      if(p.back)return;
      const [x,y]=p.hip;
      for(const s of [-1,1]){
        if(s*p.dx>.9)continue;
        const cx=Math.round(x+s*7+p.dx*5);
        ctx.drawImage(sheet,s<0?34:54,66,6,10,cx-3,y,7,10);
      }
    };
    if(globalThis.atlasElenco){
      const {sleeve,pants,shoes}=opt.costume;
      // Os três pilotos equipam a base de armadura mesmo com o traje inicial.
      const base=['alaric','sylveth','liora'].includes(id)?costume:native;
      const visual={rigKey:key,dir,costume:{...base,sleeve,pants,shoes}};
      globalThis.atlasElenco(visual,sheet);
      if(visual.atlasIndividual)Object.assign(native,visual.costume,{atlasIndividual:id});
    }
    return {height:height*49*66/72,width,native,insignia,opt:{livery:opt.livery,portrait:opt.portrait,stance,costume}};
  }
  function identity(slot,p,d,id,sheet,study){
    const {ctx,dot,part,gem}=d,{dx,dy,hip,back,head}=p;
    if(slot==='costas'&&id==='hund'&&back)part(dot(head,0,7),p.chest,6,8,colors.coal);
    if(slot==='costas'&&(id==='brumdar'||id==='dagna'))part(dot(head,0,6),p.chest,6,8,colors.oak);
    if(slot==='costas'&&id==='brumdar'&&back&&Math.abs(dx)>.1){
      // Na diagonal a ponta da barba passa por trás da ombreira.
      const chin=dot(head,Math.sign(dx)*11,6);
      patch(ctx,sheet,chin,36,44,5,6,5,8,dx>0,2);
      patch(ctx,sheet,dot(chin,0,6),36,49,4,5,4,5,dx>0,2);
    }
    if(slot!==(back?'roupa':'costas'))return;
    const sway=Math.round(Math.sin(p.phase-.7)*(p.walk?3:1));
    if(id==='dagna'||id==='sylveth'||id==='brumdar'){
      if(id!=='sylveth'&&back)return;
      const braid=id==='sylveth',dwarf=id==='brumdar';
      if(dwarf){
        if(Math.abs(dx)>.1)piece(ctx,sheet,'plait',dot(head,-dx*10,8),dx>0,.72);
        return;
      }
      if(id==='dagna'&&Math.abs(dx)>.9){
        piece(ctx,sheet,'curls',dot(head,-dx*12,12),dx>0,.81);return;
      }
      const x=braid?35:71;
      const dir=Math.abs(dx)<.1?1:Math.sign(dx);
      for(let i=0;i<5;i++){
        const reach=braid?(back?9:Math.abs(dx)>.9?12:10)+i*(back?.6:1.8):11;
        const pt=dot(head,-dir*reach+sway*i/5,6+i*4);
        patch(ctx,sheet,pt,x-(braid?i*1.6:0),(braid?41:34)+i*5,5,6,4,5,braid?dir<0:dir>0,2);
      }
    }
    const side=Math.abs(dx)<.1?1:-Math.sign(dx);
    if(id==='hess'||id==='savra'||id==='zrix'){
      const axial=id==='zrix'&&Math.abs(dx)<.1;
      const root=axial?dot(hip,0,back?4:9):dot(hip,side*(back?2:7),id==='savra'?9:5);
      ctx.save();ctx.translate(...root);ctx.rotate(side*sway*.05);
      if(axial)ctx.rotate(back?.54:.18);
      if(id==='savra'&&back)ctx.rotate(side*.82);
      piece(ctx,sheet,id+'Tail',[0,0],side<0,id==='zrix'?.72:.86);ctx.restore();
    }
    if(id==='sael'&&study)return study.tail(ctx,p,sheet);
    if(id==='sael'||id==='ozzra'){
      const pal=id==='sael'?colors.azure:colors.umber;
      const curve=Array.from({length:10},(_,i)=>dot(hip,side*(6+i*2)+sway*i/7,3+7*Math.sin(i*.51)));
      for(const [color,width] of [[pal[0],3],[pal[2],1.6]]){
        ctx.beginPath();for(const pt of curve)ctx.lineTo(...pt);
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      if(id==='sael')gem(curve.at(-1),'#478add');
    }
  }
  // Mesma ordem dos trabalhos de Aldeia. A prévia não executa o trabalho
  // nem consulta o inventário do herói.
  const jobs=['sow','water','harvest','axe','fish','feed','hammer','gather','pick'];
  function jobPortrait(key,job,sheet){
    const dir='downright',body=companion(key,dir,sheet),kind=jobs[job];
    const repair='skill_crafting_quick_repair';
    const duration=kind==='hammer'?OficioVisual.actions[repair].end:kind==='fish'?1600:1050;
    const fit=cast[key.slice(4)];
    const opt={...body.opt,costume:body.native,action:'idle',dir,suit:fit[4],
      carry:'back',empty:true,id:'weapon_sword_iron'};
    return (ctx,ms)=>{
      const age=ms%(duration+650),t=age/duration;
      const pose=kind==='hammer'?OficioVisual.pose(repair,dir,age):{action:kind,age,t,dir};
      opt.gesture=kind&&age<duration?GestosEquipados.gesture(pose,kind):null;
      ctx.clearRect(0,0,192,192);
      ctx.save();ctx.imageSmoothingEnabled=false;
      const scale=body.height/28;
      ctx.translate(82,137);ctx.scale(scale*body.width,scale);ctx.translate(-80,-107);
      Oficina.paint(ctx,null,opt,Math.floor(ms/170)%12);
      ctx.restore();
    };
  }
  return {cast,options,draw,companion,jobPortrait};
})();
