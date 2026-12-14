/* Roupa e anatomia locais. O corpo inteiro é desenhado por Oficina.paint.
   Cabeças e adornos vêm da coluna neutra das folhas 5 × 5. */
globalThis.ElencoArticulado=(()=>{
  'use strict';
  const colors={
    iron:'0d1927 1d2e41 344963 637c90 a6b6be',coal:'101015 1e1d23 323039 454650 787883',
    oak:'281a13 412a1a 644024 955e2f c38c56',hide:'321b10 633215 995322 bf7933 edb764',
    flax:'604026 996d41 c99e65 e7c690 ffe9bc',cream:'645043 9d815e c9ae86 f2d6ae fff5d5',
    plum:'241533 412457 58357d 8a5aa9 be8cdb',sky:'0d1b34 162f58 23467e 4064a0 7197d2',
    pine:'132313 263e17 445c1b 709124 b6c858',jade:'062322 0a3933 13564e 227c6a 54b598',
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
    corvus:[.83,.99,7,3.4,'robe','flax','flax','pale','flax','oak','flax',13,55,14,[46,43,51,49,48]],
    dagna:[.83,1.12,9,2.5,'leather','umber','oak','skin','coal','oak',null,10,51,18,[46,44,44,48,48]],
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
    renko:[.77,1.06,8,2.2,'leather','rose','rose','orc','umber','oak',null,5,51,25,[46,44,49,48,47]],
    sael:[.85,.91,7,3.2,'leather','sea','sea','azure','coal','coal',null,4,45,20,[50,46,48,48,47]],
    savra:[.8,1,8,2.7,'leather','pine','pine','olive','pine','olive',null,5,49,22,[47,44,44,48,48]],
    sylveth:[.81,.94,7,2.5,'leather','pine','pine','pale','flax','oak',null,8,49,20,[46,46,46,48,47]],
    thalindra:[.84,.92,7,3,'robe','sky','sky','pale','sky','oak','sky',9,47,18,[48,45,48,48,48]],
    tibbet:[.80,1.08,8,2.8,'robe','cream','cream','skin','cream','oak',null,10,55,21,[46,44,48,48,47]],
    tovin:[.81,1.12,9,2.4,'leather','sky','cream','skin','coal','oak',null,10,53,18,[45,44,46,48,47]],
    vaalara_wanderer_01:[.84,1.08,8,2.9,'robe','ash','ash','olive','ash','oak','ash',8,48,22,[48,45,47,48,47]],
    velorin:[.85,1,8,3.2,'robe','iron','iron','pale','iron','coal','ash',8,55,16,[46,43,49,48,47]],
    yael:[.84,.92,7,2.3,'leather','sky','sky','azure','iron','oak',null,5,46,19,[45,44,48,48,48]],
    zrix:[.8,1.04,8,2.1,'leather','umber','umber','olive','umber','oak','oak',5,47,22,[48,45,46,48,48]],
    alaric:[.81,1.06,9,2.7,'steel','iron','iron','iron','iron','iron',null,12,51,17,[48,45,49,48,48]],
    brumdar:[.79,1.17,10,2.9,'leather','oak','skin','oak','oak','oak',null,10,57,19,[49,45,46,48,48]],
    liora:[.85,1.05,8,2.8,'robe','cream','cream','pale','cream','hide','plum',8,48,21,[48,47,48,49,48]],
  };
  cast.nymiriano=cast.vaalara_wanderer_01.slice();
  cast.nymiriano[3]=3.5;
  // Grade local do esqueleto. Altura de quadril, caixa torácica, cintura,
  // profundidade de perfil, braço, coxa, abertura dos pés e largura final.
  // As medidas de roupa e pele são independentes das colisões do mapa.
  const shape={
    alaric:[25,13,10,10,6,6,1,1.25],brumdar:[21,13,11,10,6,7,2,1.25],
    corvus:[27,10,9,9,4,5,0,1.17],dagna:[23,13,11,11,6,7,1,1.36],
    eiran:[24,10,8,8,4,5,0,1.13],gruta:[23,13,13,12,6,7,2,1.27],
    gurd:[25,15,11,11,7,7,2,1.29],hess:[23,14,12,11,6,7,1,1.32],
    hund:[26,15,10,11,7,7,1,1.36],liora:[24,10,9,9,4,5,0,1.15],
    maelor:[28,9,7,7,4,5,0,1.08],mara:[27,9,8,8,4,5,0,1.08],
    mella:[22,12,12,11,5,6,1,1.24],mirela:[23,11,9,9,5,6,0,1.15],
    nimble:[22,11,9,9,5,6,1,1.19],orlan:[22,13,13,12,6,7,1,1.29],
    ozzra:[21,10,8,8,4,5,0,1.12],pip:[21,10,9,8,4,5,1,1.16],
    renko:[22,11,10,9,5,6,1,1.20],sael:[29,10,8,8,4,5,0,1.1],
    savra:[21,11,10,9,5,6,1,1.18],sylveth:[24,10,8,8,4,5,0,1.11],
    thalindra:[28,10,8,8,4,5,0,1.13],tibbet:[22,11,11,10,5,6,1,1.18],
    tovin:[22,12,11,10,5,6,1,1.21],vaalara_wanderer_01:[23,12,10,10,5,6,1,1.22],
    velorin:[27,12,10,10,5,6,1,1.21],yael:[29,9,7,7,4,5,0,1.04],
    zrix:[22,12,10,10,5,6,1,1.22]
  };
  shape.nymiriano=shape.vaalara_wanderer_01;
  const locks={brumdar:['#9b380e','#ed7020',16],dagna:['#291817','#58311e',19],
    gruta:['#942f12','#e7612a',20],sylveth:['#813413','#d77124',17],
    mirela:['#562419','#b06731',19],thalindra:['#9999b1','#e6e3ec',19],
    corvus:['#aaa5a1','#f6e9d9',15],velorin:['#a5a3a6','#ebe7dc',16]};
  function stance(id,span,a,work){
    const u=work?.contact||0,bend=work?.bend||0,hands=[null,null];
    if(id==='liora'){
      hands[0]=[10,-6,31];
      hands[1]=[11,5,28+(work?4*Math.sin(a.clock*14):0)];
    }else if(id==='mella'){
      hands[0]=[10+3*u,-7,27+u*3];hands[1]=[10+3*u,7,27+u*3];
    }else if(work&&a.activity!=='sleep'){
      const high=a.activity==='craft'?35-14*u:26-work.reach;
      hands[1]=[6+10*u,9-4*u,high];
      if(['read','trade','cook','craft'].includes(a.activity))hands[0]=[10,-6,26+2*u];
    }
    if(['corvus','velorin'].includes(id))hands[0]=[9,-14,28];
    if(['ozzra','savra','tibbet','renko','nimble'].includes(id))hands[1]=[7+5*u,14,29+3*u];
    if(['gruta','tovin'].includes(id))hands[0]=[8+5*u,-14,id==='gruta'?29+3*u:24];
    if(id==='pip'){
      hands[0]=[8+7*u,-11,28+4*u];hands[1]=[7,11,28];
    }
    if(id==='tovin')hands[1]=[7,13,26];
    if(id==='nimble')hands[1]=[10+4*u,13,24+6*u];
    if(id==='dagna'||id==='sylveth')hands[1]=[8,11,21];
    const [hip,chest,,,,,spread]=shape[id];
    return {span:Math.max(span,chest-2),hip,spread,hands,forward:bend*.68,bend:bend*.76,turn:work?.32*u:0};
  }
  // O retrato acompanha a cabeça projetada. A mandíbula afunila antes
  // da gola para excluir o ombro e os objetos ao lado do rosto.
  // Contorno inferior por vista. Cada trio é y, margem esquerda e direita.
  // Inclui as orelhas, tranças e abas. Exclui ombreiras e itens da folha.
  const masks={
    pip:[[37,19,72,45,25,63,54,35,54],[38,19,68,49,26,55,55,35,52],[38,17,66,48,22,52,56,28,43],[35,20,75,47,25,66,51,37,56],[38,18,70,48,25,62,51,32,55]],
    nimble:[[38,17,78,44,31,65,49,40,56],[38,14,73,44,28,59,49,33,49],[39,22,78,47,40,66,52,52,61],[39,22,70,47,33,60],[38,20,66,47,33,59]],
    brumdar:[[31,24,74,37,34,65,48,35,62,57,41,56],[32,23,73,39,30,56,55,32,49],[32,24,75,39,27,48,53,29,43],[31,23,73,37,31,65,58,35,62],[32,22,72,44,30,53,59,30,47]],
    renko:[[38,12,81,44,27,67,54,36,56],[38,13,80,47,26,60,55,32,47],[40,22,81,48,43,73,57,56,72],[38,16,78,49,33,61],[39,23,78,47,28,58,52,32,46]],
    tibbet:[[32,26,78,42,28,71,48,33,61,63,44,50],[33,27,76,44,28,60,60,33,44],[34,30,77,47,40,74,57,56,68],[31,17,68,42,23,68,52,33,58],[35,30,76,46,30,67,53,33,56]],
    tovin:[[33,16,75,42,29,61,53,30,55,60,39,48],[33,17,75,42,24,57,56,29,47],[35,18,73,43,24,56,55,26,42],[34,19,80,46,32,69,52,41,61],[34,25,80,45,34,69,52,41,65]],
    corvus:[[15,20,59,40,26,60,56,39,52],[16,18,55,40,24,54,55,29,44],[20,14,61,42,16,62,55,23,57],[24,30,73,54,30,64],[22,30,73,55,31,64]],
    velorin:[[15,20,59,40,26,60,55,39,52],[16,18,55,40,24,54,55,29,44],[20,14,61,42,16,62,55,23,57],[24,30,73,54,30,64],[22,30,73,55,31,64]]
  };
  function edges(points,y){
    let i=0;
    while(i+3<points.length&&points[i+3]<y)i+=3;
    if(y<=points[0]||i+3===points.length)return [points[i+1],points[i+2]];
    const t=(y-points[i])/(points[i+3]-points[i]);
    return [1,2].map(k=>Math.round(points[i+k]*(1-t)+points[i+k+3]*t));
  }
  function portrait(ctx,p,a,sheet,fit){
    const [,end,radius,centers]=fit.slice(11),row=Math.floor(a.frame/5);
    const id=a.key.slice(4),build=shape[id],mask=masks[id]?.[row];
    const sign=a.flip?-1:1,center=centers[row],cy=row*96;
    const zoom=(build[0]+46)/(96*fit[0]);
    const zoomX=zoom/(fit[1]*.35+build[7]*.65);
    const bottom=mask?mask.at(-3):end;
    const anchor=fit[11]+(end-fit[11])*.55;
    // Formar a máscara na resolução original, sem descartar linhas de olhos
    // e contornos antes da redução final para a câmera.
    ctx.save();ctx.translate(...p.head.slice(0,2));ctx.scale(sign*zoomX,zoom);

    for(let y=0;y<bottom;y++){
      const t=Math.max(0,(y-end+12)/12),dx=Math.round(row===2?sign*Math.sign(p.dx)*t*5:0);
      const r=Math.round((radius+5)*(1-t)+(p.back?radius*.8:8)*t);
      let [l,u]=mask?edges(mask,y):[center+dx-r,center+dx+r];
      if(!mask&&y<end-10){l=Math.min(l,center-26);u=Math.max(u,center+26);}
      if(id==='ozzra'&&y>41)l=Math.max(l,33);
      if(id==='savra'&&y>36)l=Math.max(l,30);


      ctx.drawImage(sheet,l,cy+y,u-l,1,l-center,y-Math.round(anchor),u-l,1);
    }
    ctx.restore();
  }
  const gold='#d99a36',ink='#201718',shine='#ffe5a1';
  // Peças rígidas conservam a pixel art da folha de identidade.
  // A máscara é local à peça e a origem corresponde ao ponto de encaixe.
  const pieces={
    alaric:[0,48,67,[37,51,47,53,59,51,60,66,55,69,54,81,42,81,41,69,36,67]],
    dagna:[0,46,59,[31,40,45,44,60,40,61,61,57,77,38,77,33,63]],
    hess:[0,40,61,[27,43,49,43,51,59,50,80,28,80]],
    gurd:[0,47,65,[31,41,36,41,43,45,53,45,62,41,62,64,57,74,33,73]],
    hund:[0,46,60,[32,38,42,43,50,43,59,38,62,62,56,70,33,69]],
    sael:[0,54,61,[43,44,53,49,62,42,64,66,60,78,44,78]],
    sylveth:[0,47,61,[39,43,47,45,56,43,58,71,40,76]],
    ozzra:[0,48,66,[39,51,56,51,60,77,38,79]],
    savra:[0,45,62,[35,50,55,50,55,76,33,79]],
    maelor:[0,49,62,[42,44,49,46,56,44,58,65,41,65]],
    yael:[0,47,61,[39,42,49,45,56,43,56,62,40,62]],
    mara:[0,49,62,[44,46,52,46,59,74,42,77,46,65]],
    gruta:[0,47,62,[36,43,47,46,58,43,59,64,51,75,35,78]],
    mirela:[0,46,65,[37,49,54,49,58,63,65,82,51,85,30,83,35,64]],
    liora:[0,50,65,[44,44,53,44,54,62,62,85,47,86,42,81]],
    corvus:[0,47,60,[38,49,45,56,54,49,55,79,47,84,38,78]],
    velorin:[0,47,60,[38,49,45,56,54,49,55,79,47,84,38,78]],
    staff:[0,69,52,[62,19,66,11,72,10,77,17,73,26,77,36,72,42,71,90,67,90,68,36,64,33,66,25]],
    harp:[0,44,59,[36,49,49,47,55,50,53,61,45,74,38,82,28,81,26,72,30,68,39,69]],
    loaf:[0,48,61,[35,56,40,51,55,50,60,54,62,61,58,65,37,65]],
    mug:[0,74,60,[69,45,81,46,85,56,81,63,69,63]],
    bottle:[0,26,61,[21,56,25,44,28,44,28,52,32,57,30,66,23,67]],
    net:[0,34,63,[32,57,37,63,40,83,23,86,26,71,30,62]],
    sprig:[0,23,61,[15,40,20,37,30,48,29,55,26,62,21,60]],
    bedroll:[2,61,60,[51,48,58,42,66,43,71,49,70,57,74,61,73,71,67,77,59,77,58,63,56,57,51,54]],
    pack:[4,41,61,[24,50,28,44,39,45,49,49,56,48,58,56,56,63,60,70,50,77,39,80,25,73,23,67]],
    hammer:[0,26,65,[14,51,19,49,24,44,29,44,32,49,29,55,29,71,30,75,25,75,23,59,17,58]],
    buckle:[0,49,60,[38,54,48,55,58,54,58,64,39,64]],
    apron:[0,49,60,[39,57,57,57,59,75,57,80,40,80,38,75]],
    pad:[2,53,48,[44,46,47,41,55,40,61,45,61,52,57,58,49,57,45,54]],
    coin:[0,21,59,[13,49,16,45,22,45,26,49,25,55,19,58,14,55]],
    pouch:[2,34,68,[25,65,34,66,41,63,46,71,42,78,30,78,22,72]],
    candle:[0,22,66,[17,47,26,47,26,57,29,58,28,62,25,63,27,75,18,75,18,62,15,61,16,58,18,57]],
    brooch:[0,46,69,[39,65,45,66,53,64,51,75,40,75]],
    book:[0,22,66,[15,59,18,45,26,47,30,53,26,68,22,71,18,69]],
    satchel:[2,61,64,[49,68,66,66,68,58,74,58,76,79,62,85,51,84]],
    vest:[0,47,63,[39,52,47,57,53,53,54,71,37,71]],
    lapel:[0,47,63,[35,53,43,53,47,61,52,54,59,53,60,71,36,71]]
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
  function adorn(slot,p,d,id,a,work,load,sheet){
    const {ctx,rect,line,oval,gem,part,dot,between}=d;
    const {chest,hip,dx,dy,back,limbs}=p;
    const [left,right]=limbs,h=right.hand;
    const side=Math.abs(dx)>.95;
    if(slot==='roupa'){
      if(id==='alaric'&&!back&&!side){
        const [x,y]=dot(chest,dx*6,3);
        oval(ink,x,y,5,5);oval(gold,x,y,4,4);oval('#422414',x,y,3,3);
        rect(shine,x-2,y-2,5,1);rect(gold,x,y-1,1,4);
      }
      if(id==='brumdar'&&!back){
        const mid=dot(hip,dx*4,1);
        rect(ink,mid[0]-8,mid[1]-8,17,14);
        rect('#59321b',mid[0]-7,mid[1]-8,15,13);
        rect('#96522a',mid[0]-6,mid[1]-6,2,10);
        line('#bb8148',dot(hip,-6,4),dot(hip,6,4));
      }
    }
    const sway=Math.round(Math.sin(p.phase-.7)*(p.walk?3:1));
    const far=slot==='costas',near=slot==='maos',front=!back&&!side;
    const belt=dot(hip,dx*6,0);
    if(slot==='roupa'){
      const [leg,torso,waist]=shape[id],fabric=colors[cast[id][5]];
      const robe=cast[id][4]==='robe';
      const trim=robe?colors.flax[3]:fabric[3];
      const r=side?waist-2:waist;
      // Gola, costuras e fechos próprios sobre o volume do peito.
      for(const s of [-1,1]){
        const collar=dot(chest,s*(side?4:torso-3),-3);
        const base=dot(chest,dx*6,4);
        line(ink,collar,base,3);line(trim,collar,base);
        if(robe||['mara','sael','maelor','yael','sylveth','renko'].includes(id)){
          const bottom=dot(belt,s*(robe?9:6)+sway,Math.min(leg-6,robe?14:9));
          line(ink,dot(chest,s*5,2),bottom,6);
          line(fabric[s<0?3:2],dot(chest,s*5,2),bottom,4);
          line(trim,dot(chest,s*5,2),bottom);
        }
      }
      if(!robe){
        const strapY=hip[1]-2;
        rect(ink,hip[0]-r,strapY-2,r*2+1,6);
        rect(colors.oak[1],hip[0]-r+1,strapY-1,r*2-1,4);
        rect(colors.oak[3],hip[0]-r+1,strapY-1,r*2-2,1);
        if(!back){
          rect(id==='hund'||id==='dagna'?'#999995':gold,belt[0]-2,strapY-2,5,5);
          rect(ink,belt[0]-1,strapY-1,3,3);
        }
      }
      if(id==='gurd'||id==='hund'){
        for(const s of [-1,1]){
          const top=dot(chest,s*9,-4),end=dot(hip,s*6,-3);
          line(ink,top,end,5);line(colors.oak[2],top,end,3);
          gem(between(top,end,.65),'#a49a79');
        }
      }
      if(id==='brumdar'&&!back){
        rect('#271a16',belt[0]-4,belt[1]-4,9,6);
        rect('#989392',belt[0]-3,belt[1]-3,7,4);
        rect('#463022',belt[0]-2,belt[1]-2,5,2);
      }
      if(id==='nimble'||id==='pip'){
        for(const s of [-1,1]){
          const from=dot(chest,6*s,-4),to=dot(hip,6*s,0);
          line(ink,from,to,5);line('#925423',from,to,3);gem(to);
        }
      }
      if(id==='pip'||id==='renko'||id==='tovin'||id==='ozzra'){
        const bag=dot(hip,-7,3);
        part(bag,dot(bag,0,3),4,4,colors.oak);rect(gold,bag[0]-1,bag[1],3,2);
      }
      if(id==='thalindra'||id==='corvus'||id==='velorin')gem(dot(chest,dx*5,7),id==='thalindra'?'#428bc3':gold);
    }
    if(slot===(back?'roupa':'costas')&&locks[id]&&!(id==='brumdar'&&back)){
      const [shadow,light,length]=locks[id];
      const n=id==='sylveth'?1:side?2:5;
      for(let i=0;i<n;i++){
        const root=dot(p.head,(i-(n-1)/2)*4-6*dx,5);
        for(let j=0;j<length;j+=3){
          const x=root[0]+Math.round((sway-dx*2)*j/length)+(j%2),y=root[1]+j;
          const r=j>=length-4?2:4;
          oval(ink,x,y,r+1,4);oval(shadow,x,y,r,3);rect(light,x-1,y-1,1,3);
          if((n===1||id==='brumdar')&&j===length-5)rect(gold,x-2,y,5,1);
        }
      }
    }
    if(slot==='roupa'&&id==='liora'&&!back){
      for(let i=0;i<16;i++){
        const x=belt[0]+Math.round(sway*i/15);
        rect(gold,x-4,belt[1]+i,9,1);rect('#295187',x-3,belt[1]+i,7,1);
      }
    }
    if(slot==='roupa'){
      if(front&&['yael','mara','tovin','thalindra','maelor'].includes(id)){
        for(let j=0;j<3;j++)rect(gold,chest[0]+dx*5,chest[1]+j*3,2,1);
        if(id==='maelor')gem(dot(chest,0,3),'#679aff');
      }
      if(['mella','orlan','gruta'].includes(id)&&!back){
        const apron=id==='gruta'?colors.rose:id==='mella'?colors.cream:colors.hide;
        part(dot(chest,dx*6,5),dot(belt,sway,4),5,5,apron);
        line(apron[4],dot(belt,-5,2),dot(belt,5,2));
      }
      if(id==='mirela'||id==='sylveth'){
        const fabric=id==='mirela'?colors.jade:colors.pine;
        part(dot(chest,0,2),dot(hip,0,-2),7,6,fabric);
        for(const s of [-1,1])line(gold,dot(chest,s*5,0),dot(hip,s*3,1),2);
        gem(belt,id==='mirela'?'#ed5387':'#9bdb57');
      }
      if(['hund','eiran','zrix','renko'].includes(id)){
        const start=dot(chest,back?8:-8,-3),end=dot(hip,back?-7:7,2);
        line(ink,start,end,5);line(colors.oak[2],start,end,3);gem(between(start,end,.68));
      }
    }
    if(slot===(back?'roupa':'costas')){
      const root=dot(chest,-dx*10+(id==='pip'?dy*5:0),3);
      if(id==='pip'){
        const roll=dot(root,Math.round(sway*.5)+(side?-dx*2:dy*3),4);
        piece(ctx,sheet,side||!back?'bedroll':'pack',roll,side?dx>0:dx<0,side?.95:1);
      }
      if(['hund','eiran','sylveth'].includes(id)){
        const tip=dot(root,14,-19),end=dot(root,-7,14);
        line(ink,end,tip,5);line(colors.oak[2],end,tip,3);
        for(let i=0;i<3;i++)rect(gold,tip[0]-i*2,tip[1]+i*3,3,2);
      }
      if(['hess','sael','savra','ozzra'].includes(id)){
        const pal=id==='sael'?colors.azure:id==='savra'?colors.pine:colors.umber;
        let prev=dot(hip,-7*dx,4);
        for(let i=1;i<=7;i++){
          const next=dot(hip,-dx*(7+i*2)+(dx===0?1:0)*i*2+sway*i/5,4+9*Math.sin(i*.55));
          part(prev,next,Math.max(1,5-i*.6),Math.max(1,4-i*.5),pal);prev=next;
        }
        if(id==='sael')gem(prev,'#478add');
      }
    }
    if(slot==='roupa'&&!back&&!side){
      if(pieces[id])piece(ctx,sheet,id,dot(hip,dx*5,0),dx>0,.81);
      if(id==='brumdar'){
        piece(ctx,sheet,'apron',belt,false,.81);
        piece(ctx,sheet,'buckle',belt,false,.88);
      }
      if(id==='tovin')piece(ctx,sheet,'vest',dot(belt,0,-4));
      if(id==='renko')piece(ctx,sheet,'lapel',dot(belt,0,-5));
      if(id==='tibbet')piece(ctx,sheet,'brooch',dot(belt,0,-1));
    }
    if(id==='brumdar'){
      for(const arm of limbs){
        if(slot===((arm.near||front&&Math.abs(dx)<.1)?'maos':'costas')){
          piece(ctx,sheet,'pad',between(arm.shoulder,arm.elbow,.18),arm.s<0,.77);
        }
      }
    }
    if(id==='renko'&&slot===(back?'roupa':'maos')){
      const bag=dot(hip,dy*8-dx*4+sway*.4,3);
      line('#694221',dot(chest,-dy*6,1),bag,2);
      piece(ctx,sheet,'pouch',bag,dx<0,.85);
    }
    // Acessórios junto ao pulso conservam a mão anatômica ao virar.
    const held=(limb,paint)=>{
      const behind=back||(side&&!limb.near);
      if(behind?far:near)paint(limb.hand);
    };
    if(id==='corvus'||id==='velorin')held(left,pt=>{
      piece(ctx,sheet,'staff',pt,back,.76);
      oval('#c68856',...pt.slice(0,2),3,2);
    });
    if(id==='tibbet')held(right,([x,y])=>{
      x-=Math.round(dy*2);
      piece(ctx,sheet,'candle',[x,y],false,.79);
      oval('#9a5032',x+1,y,3,2);
      oval('#ff891e',x,y-15,2,3);rect('#fffbb6',x,y-16,1,3+Math.round(Math.sin(a.clock*12)));
    });
    if(id==='mella'&&slot===(back?'costas':'maos')){
      const [x,y]=between(h,left.hand,.5);
      part([x-8,y],[x+8,y],5,5,colors.hide);
      piece(ctx,sheet,'loaf',[x,y],false,.95);
    }
    if(id==='tovin')held(right,([x,y])=>{
      piece(ctx,sheet,'book',[x,y],dx<0,.8);
      oval('#cd8845',x,y,3,2);
    });
    if(id==='tovin')held(left,([x,y])=>{
      piece(ctx,sheet,'satchel',[x,y],dy<0,.74);
      oval('#d59651',x,y,3,2);

    });
    if(id==='gruta')held(left,([x,y])=>{
      piece(ctx,sheet,'mug',[x,y],back,.85);
    });
    if(['ozzra','renko','savra','nimble','dagna','sylveth','sael'].includes(id))held(right,pt=>{
      const [x,y]=pt;
      if(id==='nimble'){piece(ctx,sheet,'hammer',pt,dx<0,.9);oval('#df8f40',x,y,3,2);return;}
      if(id==='ozzra'){
        piece(ctx,sheet,'bottle',pt,back,.85);
      }else if(id==='renko'){piece(ctx,sheet,'coin',pt,false,.98);}
      else if(id==='savra'){
        piece(ctx,sheet,'sprig',pt,back,.9);

      }else if(id==='sael'){
        piece(ctx,sheet,'net',pt,back,.84);
      }else{
        const tip=dot(pt,8*dx+6*dy,10);
        line(ink,pt,tip,4);line('#bfc8ce',pt,tip,2);
        line(gold,dot(pt,-4,1),dot(pt,4,1),2);
      }
    });
    if(id==='pip'&&a.activity==='deliver'){
      if(slot===(back||side&&!left.near?'costas':'frente')){
        const [x,y]=left.hand;
        const art=load('arte/habitantes/oficios.png');
        if(art)ctx.drawImage(art,0,32*21,32,32,x-12,y-12,24,24);
      }
      return;
    }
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
    if(work&&a.activity!=='sleep'){
      const art=load('arte/habitantes/oficios.png');
      const free=['ozzra','renko','savra','nimble','dagna','sylveth','sael'].includes(id)?left.hand:h;
      if(art)ctx.drawImage(art,work.frame*32,work.row*32,32,32,free[0]-14,free[1]-15,28,28);
    }
  }
  function options(a,work,sheet,load){
    const id=a.key.slice(4),fit=cast[id];
    const [height,width,span,period,suit,cloth,sleeve,skin,pants,shoe,cape]=fit;
    const action=a.moving?'walk':'idle',frame=a.moving?a.stepFrame:Math.floor((a.clock/period%1)*12);
    const [hip,chest,waist,depth,arm,thigh,,scaleX]=shape[id];
    const costume={id,chest,waist,depth,arm,thigh,forearm:Math.max(4,arm-1),hem:hip-4,sleeve:colors[sleeve],skin:colors[skin],pants:colors[pants],shoes:colors[shoe],
      draw:(slot,p,d)=>adorn(slot,p,d,id,a,work,load,sheet)};
    const opt={dir:Piloto.dirs[a.sector],id:'weapon_sword_iron',carry:'back',empty:true,action,
      suit,livery:colors[cloth],metalPalette:colors.iron,cloak:cape?{color:colors[cape][2]}:null,
      cloakLength:34,stance:stance(id,span,a,work),costume,portrait:(ctx,p)=>portrait(ctx,p,a,sheet,fit)};
    opt.pauldrons=['brumdar','dagna'].includes(id);
    opt.cloakLength=hip+11;
    return {opt,frame,height:height*72/(hip+46),width:.35*width+.65*scaleX};
  }
  // Uma superfície por identidade. A pose só é redesenhada quando o
  // quadro muda. A posição no mundo não entra na chave da animação.
  const last=new Map();
  function draw(ctx,a,work,sheet,load){
    const {opt,frame,height,width}=options(a,work,sheet,load);
    if(!last.has(a.key))last.set(a.key,{buffer:Object.assign(document.createElement('canvas'),{width:320,height:288}).getContext('2d')});
    const entry=last.get(a.key),buffer=entry.buffer;
    const tick=work||a.key==='npc_tibbet'?Math.floor(a.clock*24):0;
    const stamp=[a.sector,opt.action,frame,a.activity,tick,work?.frame,Math.round((work?.contact||0)*32)].join('/');
    if(entry.stamp!==stamp||entry.sheet!==sheet){
      buffer.setTransform(2,0,0,2,0,0);
      buffer.clearRect(0,0,160,144);
      let complete=true;
      const resolve=url=>{const image=load(url);if(!image)complete=false;return image;};
      opt.costume.draw=(slot,p,d)=>adorn(slot,p,d,a.key.slice(4),a,work,resolve,sheet);
      Oficina.paint(buffer,null,opt,frame);
      entry.sheet=sheet;entry.stamp=complete?stamp:null;
    }
    const z=height*a.height/72,k=z*width;
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(a.activity==='sleep'&&work){ctx.rotate(-.88);ctx.scale(.78,.78);}
    ctx.drawImage(buffer.canvas,Math.round(-80*k),Math.round(-107*z),Math.round(160*k),Math.round(144*z));
    ctx.restore();
  }
  return {cast,options,draw};
})();
