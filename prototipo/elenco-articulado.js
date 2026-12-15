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
    brumdar:[.79,1.17,10,2.9,'leather','oak','skin','oak','oak','oak',null,10,57,19,[49,50,46,50,49]],
    liora:[.85,1.05,8,2.8,'robe','cream','cream','pale','cream','hide','plum',8,48,21,[48,47,48,49,48]],
  };
  cast.nymiriano=cast.vaalara_wanderer_01.slice();
  cast.nymiriano[3]=3.5;
  // Grade local do esqueleto. Altura de quadril, caixa torácica, cintura,
  // profundidade de perfil, braço, coxa, abertura dos pés e largura final.
  // As medidas de roupa e pele são independentes das colisões do mapa.
  const shape={
    alaric:[25,13,10,10,6,6,1,1.25],brumdar:[21,13,11,10,6,7,2,1.25],
    corvus:[27,10,9,9,4,5,0,1.17],dagna:[23,14,12,10,5,6,1.6,1.28],
    eiran:[24,10,8,8,4,5,0,1.13],gruta:[23,13,13,12,6,7,2,1.27],
    gurd:[25,15,11,10,6,6,2,1.26],hess:[23,14,12,11,6,7,1,1.32],
    hund:[26,12,10,9,5,6,1,1.2],liora:[24,10,9,9,4,5,0,1.15],
    maelor:[28,9,7,7,4,5,0,1.08],mara:[27,9,8,8,4,5,0,1.08],
    mella:[22,12,12,11,5,6,1,1.24],mirela:[23,11,9,9,5,6,0,1.15],
    nimble:[22,11,9,9,5,6,1,1.19],orlan:[22,13,13,11,5,7,1,1.29],
    ozzra:[21,10,8,8,4,5,0,1.12],pip:[21,10,9,8,4,5,1,1.16],
    renko:[22,11,10,9,5,6,1,1.20],sael:[29,10,8,8,4,5,0,1.1],
    savra:[21,11,10,9,5,6,1,1.18],sylveth:[24,10,8,8,4,5,0,1.11],
    thalindra:[28,10,8,8,4,5,0,1.13],tibbet:[22,11,11,10,5,6,1,1.18],
    tovin:[22,12,11,10,5,6,1,1.21],vaalara_wanderer_01:[23,12,10,10,5,6,1,1.22],
    velorin:[27,12,10,10,5,6,1,1.21],yael:[29,9,7,7,4,5,0,1.04],
    zrix:[22,12,10,10,5,6,1,1.22]
  };
  shape.nymiriano=shape.vaalara_wanderer_01;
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
    zrix:[[48,45,46,48,48],64,77,67,42]
  };
  tailoring.nymiriano=tailoring.vaalara_wanderer_01;
  function patch(ctx,sheet,pt,x,y,w,h,rx,ry,flip=false,row=0){
    ctx.save();ctx.translate(pt[0],pt[1]);if(flip)ctx.scale(-1,1);
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.clip();
    ctx.drawImage(sheet,x-w,y+row*96-h,w*2,h*2,-rx,-ry,rx*2,ry*2);
    ctx.restore();
  }
  function clothes(id,a,sheet){
    const [centers,belt,end,sleeve,boot]=tailoring[id],row=Math.floor(a.frame/5);
    const [leg,chest,waist,depth,arm,thigh]=shape[id],fit=cast[id];
    const cloth=colors[fit[5]],fabric=colors[fit[6]],skin=colors[fit[7]],pants=colors[fit[8]],shoes=colors[fit[9]];
    const small=id==='nimble'||id==='pip',side=row===2;
    return {
      cape(ctx,p){
        const x=centers[row],w=id==='zrix'?34:row===3?30:29;
        const bottom=id==='zrix'?86:87;
        ctx.save();ctx.translate(...p.chest.slice(0,2));if(a.flip)ctx.scale(-1,1);
        const r=id==='liora'?23:id==='zrix'?25:21;
        ctx.drawImage(sheet,x-w,row*96+36,2*w,bottom-36,-r,-6,2*r,leg+14);
        ctx.restore();
      },
      panel(ctx,p,{part,dot}){
        const r=side?depth:chest,b=side?Math.min(waist,depth):waist;
        const skirt=fit[4]==='robe'||['mara','orlan','dagna','brumdar','hess','savra','sylveth'].includes(id);
        const hem=fit[4]==='robe'&&['gruta','mella'].includes(id)?leg-4:id==='dagna'?12:id==='brumdar'?11:skirt?Math.min(leg-5,Math.round((end-belt)*.68)):8;
        const sway=Math.round(Math.sin(p.phase-.6)*(p.walk?2:1));
        const [x,y]=p.hip,top=p.chest[1]-6;
        ctx.save();ctx.beginPath();ctx.rect(-80,-104,160,104+y+hem);ctx.clip();
        part(p.chest,p.hip,r,b,cloth);
        ctx.restore();
        // A barra abre abaixo do cinto sem incluir os braços da folha.
        // Os perfis dos dois anões têm um braço pintado sobre o gibão.
        // Use só o miolo do colete e a barra limpa, mesmo ao mover o cotovelo.
        const dwarf=id==='dagna'||id==='brumdar';
        const apron=['orlan','gruta','mella'].includes(id);
        const source=dwarf||apron?(row>=3?3:0):row;
        const cx=centers[source],srcTop=Math.max(35,belt-25);
        const width=apron?12:dwarf?(id==='dagna'?14:13):side?depth+3:Math.round(chest*1.24);
        const flare=dwarf||id==='orlan'?1:apron?3:skirt?(fit[4]==='robe'?6:3):1;
        const shift=p.chest[0]-x;
        ctx.save();ctx.translate(x,y);if(a.flip)ctx.scale(-1,1);
        ctx.beginPath();
        const delta=shift*(a.flip?-1:1);
        ctx.moveTo(delta-r,top-y);ctx.lineTo(delta+r,top-y);
        ctx.lineTo(b+1,0);ctx.lineTo(b+flare+sway,hem-3);ctx.lineTo(b+flare+sway-2,hem-1);
        ctx.lineTo(sway,hem+1);ctx.lineTo(-b-flare+sway+2,hem-1);ctx.lineTo(-b-flare+sway,hem-3);ctx.lineTo(-b-1,0);ctx.closePath();ctx.clip();
        const edge=apron?12:dwarf?(id==='dagna'?11:12):width+(skirt?flare:0),drawWidth=r+flare+1;
        // Painéis superior e inferior têm escalas próprias para manter a fivela no quadril.
        if(dwarf&&row===1)ctx.translate(-1,0);
        const baker=id==='mella'&&source===0;
        // A tábua e os dedos da padeira pertencem à camada das mãos.
        const seam=baker?49:belt;
        ctx.drawImage(sheet,cx-width,source*96+srcTop,width*2,seam-srcTop,-r-1,top-y,2*r+2,y-top);
        const start=baker?68:belt;
        ctx.drawImage(sheet,cx-edge,source*96+start,edge*2,end-start,-drawWidth,0,drawWidth*2,hem+1);
        ctx.restore();
      },
      armArt(ctx,{shoulder,elbow,hand,s},p,{part,between}){
        const flip=sleeve<48?s<0:s>0;
        const r=arm-.25;
        const cuff=between(elbow,hand,.68);
        part(shoulder,elbow,r,r-.5,fabric);
        part(elbow,cuff,r-.5,3,fabric);
        const armor=['brumdar','dagna','alaric','hund','hess'].includes(id);
        const y=armor?44:49;
        patch(ctx,sheet,shoulder,sleeve,y,6,7,armor?r+1.4:r,armor?r+1.4:r+1,flip);
        patch(ctx,sheet,elbow,sleeve+(sleeve<48?-2:2),55,5,6,r,r,flip);
        patch(ctx,sheet,cuff,sleeve+(sleeve<48?-2:2),id==='orlan'?53:60,5,5,4,4,flip);
        part(hand,hand,3,3,skin);
        if(['gurd','hund','dagna','brumdar','alaric','orlan','nimble'].includes(id))
          patch(ctx,sheet,hand,sleeve+2,66,5,5,3.6,3.6,flip);
      },
      leg(ctx,{thigh:root,knee,foot,roll},p,{part,dot,between}){
        const toe=dot(foot,p.dx*(small?3:4),p.dy-1+roll);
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
  const pairedProp=work=>[3,5,16,17,21,23].includes(work.row);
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
    if(['corvus','velorin'].includes(id))hands[0]=[9,-16,34];
    if(['ozzra','savra','tibbet','renko','nimble'].includes(id))hands[1]=[7+5*u,14,29+3*u];
    if(['gruta','tovin'].includes(id))hands[0]=[8+5*u,-14,id==='gruta'?29+3*u:31];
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
      const pair=pairedProp(work);
      const side=a.sector===4||a.sector===3||a.sector===5?0:1;
      const reach=work.row===16?15+3*u:pair?12+4*u:9+6*u;
      const lift=work.row===16?26+7*u:a.activity==='craft'?36-14*u:26-work.reach;
      for(let i=0;i<2;i++){
        if(pair||i===side)hands[i]=[reach,(i?1:-1)*(pair?5:11),lift];
        else if(!(['corvus','velorin'].includes(id)&&i===0))hands[i]=null;
      }
    }
    const [hip,chest,,,,,spread]=shape[id];
    return {compact:id==='dagna'||id==='brumdar',span:Math.max(span,chest-2),hip,spread,hands,forward:bend*.68,bend:bend*.76,turn:work?.32*u:0};
  }
  // O retrato acompanha a cabeça projetada. A mandíbula afunila antes
  // da gola para excluir o ombro e os objetos ao lado do rosto.
  // Contorno inferior por vista. Cada trio é y, margem esquerda e direita.
  // Inclui as orelhas, tranças e abas. Exclui ombreiras e itens da folha.
  const masks={
    dagna:[[32,20,72,40,24,69,47,33,59,51,36,56],[31,28,78,39,32,71,44,35,60,51,39,57],[31,29,78,40,32,82,46,42,68,50,45,51],[31,17,79,44,19,75,56,24,70,62,36,58],[34,16,67,42,17,52,54,17,48,60,25,41]],
    pip:[[37,19,72,45,25,63,54,35,54],[38,19,68,49,26,55,55,35,52],[38,17,66,48,22,52,56,28,43],[35,20,75,47,25,66,51,37,56],[38,18,70,48,25,62,51,32,55]],
    nimble:[[38,17,78,44,31,65,49,40,56],[38,14,73,44,28,59,49,33,49],[39,22,78,47,40,66,52,52,61],[39,22,70,47,33,60],[38,20,66,47,33,59]],
    brumdar:[[31,24,74,37,34,65,48,35,62,57,41,56],[32,23,73,39,30,56,55,32,49],[32,24,75,39,27,48,53,29,43],[31,23,73,37,31,65,58,35,62],[32,22,72,43,29,52,55,33,45]],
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
  const heads=new WeakMap();
  function portrait(ctx,p,a,sheet,fit,work){
    const [,end,radius,centers]=fit.slice(11),row=Math.floor(a.frame/5);
    const id=a.key.slice(4),build=shape[id],mask=masks[id]?.[row];
    const sign=a.flip?-1:1,center=centers[row],cy=row*96;
    const zoom=(build[0]+46)/(96*fit[0]);
    const zoomX=zoom/(fit[1]*.35+build[7]*.65);
    const bottom=mask?mask.at(-3):end;
    const anchor=fit[11]+(end-fit[11])*.55;
    // Formar a máscara na resolução original, sem descartar linhas de olhos
    // e contornos antes da redução final para a câmera.
    const inspect=work?.row===16?work.contact:0;
    ctx.save();ctx.translate(p.head[0],p.head[1]+Math.round(2*inspect));
    if(inspect&&typeof sheet==='object'){
      // Inclinar a máscara inteira. Girar as linhas individualmente abre
      // frestas entre as fileiras de pixels no rosto.
      if(!heads.has(sheet))heads.set(sheet,[]);
      const views=heads.get(sheet);
      if(!views[row]){
        const surface=Object.assign(document.createElement('canvas'),{width:96,height:96});
        const out=surface.getContext('2d');
        for(let y=0;y<bottom;y++){
          const [l,u]=edges(mask,y);
          out.drawImage(sheet,l,cy+y,u-l,1,l,y,u-l,1);
        }
        views[row]=surface;
      }
      ctx.rotate(p.dx*.22*inspect);ctx.scale(sign*zoomX,zoom);
      ctx.drawImage(views[row],-center,-Math.round(anchor));
      ctx.restore();return;
    }
    ctx.scale(sign*zoomX,zoom);

    for(let y=0;y<bottom;y++){
      const t=Math.max(0,(y-end+12)/12),dx=Math.round(row===2?sign*Math.sign(p.dx)*t*5:0);
      const r=Math.round((radius+5)*(1-t)+(p.back?radius*.8:8)*t);
      let [l,u]=mask?edges(mask,y):[center+dx-r,center+dx+r];
      if(!mask&&y<end-10){l=Math.min(l,center-26);u=Math.max(u,center+26);}
      if(id==='ozzra'&&y>41)l=Math.max(l,33);
      if(id==='savra'&&y>31)l=Math.max(l,row===2?29:32);


      ctx.drawImage(sheet,l,cy+y,u-l,1,l-center,y-Math.round(anchor),u-l,1);
    }
    if(id==='vaalara_wanderer_01'||id==='nymiriano'){
      const top=fit[11]-Math.round(anchor);
      const rim=(points,color)=>{
        ctx.beginPath();
        for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],top+points[i+1]);
        ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
      };
      const peak=[8,11,18,12,13][row]-fit[11];
      rim([-8,peak+14,-4,peak+10,1,peak+8,5,peak+10],'#59687c');
      if(row===0)rim([-13,21,-7,17,-1,14,5,15,12,21],'#1f2533');
      if(row>=3)rim([-12,29,-7,33,1,36,10,31],'#212938');
    }
    ctx.restore();
  }
  const gold='#d99a36',ink='#201718',shine='#ffe5a1';
  // Peças rígidas conservam a pixel art da folha de identidade.
  // A máscara é local à peça e a origem corresponde ao ponto de encaixe.
  const pieces={
    dagger:[0,20,66,[14,62,21,61,25,66,28,65,27,69,43,86,44,90,39,89,22,73,19,75,20,70,15,69]],
    plait:[2,63,43,[58,22,65,25,68,36,72,54,68,57,63,53,60,41,56,36]],
    curls:[2,69,47,[56,26,68,29,74,36,81,47,78,58,69,63,66,50,62,38]],
    hessTail:[2,57,70,[56,62,62,63,70,67,76,76,81,85,73,87,63,82,55,75]],
    savraTail:[2,58,73,[57,66,67,68,73,65,82,65,76,72,67,79,57,80]],
    bouquet:[0,67,64,[60,55,65,49,74,51,79,60,75,68,68,74,60,69]],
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
  function adorn(slot,p,d,id,a,work,load,sheet){
    const {ctx,rect,line,oval,gem,part,dot,between}=d;
    const {chest,hip,dx,dy,back,limbs}=p;
    const [left,right]=limbs,h=right.hand;
    const side=Math.abs(dx)>.95;
    const sway=Math.round(Math.sin(p.phase-.7)*(p.walk?3:1));
    const far=slot==='costas',near=slot==='maos';
    identity(slot,p,d,id,sheet);
    if(slot===(back?'roupa':'costas')){
      const root=dot(chest,-dx*10+(id==='pip'?dy*5:0),3);
      if(id==='pip'&&!back){
        const roll=dot(root,Math.round(sway*.5)+(side?-dx*2:dy*3),4);
        piece(ctx,sheet,'bedroll',roll,side?dx>0:dx<0,side?.95:1);
      }
      if(['hund','eiran'].includes(id)){
        const tip=dot(root,14,-19),end=dot(root,-7,14);
        line(ink,end,tip,5);line(colors.oak[2],end,tip,3);
        for(let i=0;i<3;i++)rect(gold,tip[0]-i*2,tip[1]+i*3,3,2);
      }
    }
    if(id==='pip'&&back&&slot==='maos'){
      piece(ctx,sheet,'pack',dot(chest,-dx*8+sway*.5,6),dx<0,.94);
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
    if((id==='corvus'||id==='velorin')&&(!work||a.activity==='listen'))held(left,pt=>{
      piece(ctx,sheet,'staff',pt,back,.87);
      oval('#c68856',...pt.slice(0,2),3,2);
    });
    if(id==='vaalara_wanderer_01'||id==='nymiriano'){
      if(slot==='roupa'&&!back){
        const brooch=dot(chest,dx*6,5);
        for(const s of [-1,1]){
          const rim=dot(chest,s*9,-2);
          line(colors.ash[0],rim,brooch,4);line(colors.ash[3],rim,brooch,2);
        }
        gem(brooch,'#a89b6c');
        line(ink,dot(hip,-9,0),dot(hip,9,0),3);
        rect('#a89b6c',hip[0]+dx*5-2,hip[1]-2,4,4);
      }
    }
    if(id==='pip'&&a.activity==='deliver'){
      if(slot===(back||side&&!left.near?'costas':'frente')){
        const [x,y]=work?between(left.hand,h,.5):left.hand;
        const art=load('arte/habitantes/oficios.png');
        if(art)ctx.drawImage(art,0,32*21,32,32,x-12,y-12,24,24);
      }
      return;
    }
    if(usesProp(id,a,work)){
      const pair=pairedProp(work);
      const arm=dx<-.1?left:right;
      const pt=pair?between(left.hand,h,back&&Math.abs(dx)>.1?(dx>0?.15:.85):.5):arm.hand;
      const [x,y]=pt;
      if(slot===(back?'costas':'maos')){
        const art=load('arte/habitantes/oficios.png');
        if(art){
          const ore=work.row===16;
          const size=ore?26:27;
          ctx.save();ctx.translate(x+(back&&ore?dx*7:0),y-(ore?4:pair?2:0));
          if(dx<-.1)ctx.scale(-1,1);
          ctx.drawImage(art,work.frame*32,work.row*32,32,32,-size/2,-size/2,size,size);
          ctx.restore();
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
      x-=Math.round(dy*2);
      piece(ctx,sheet,'candle',[x,y],false,.79);
      oval('#9a5032',x+1,y,3,2);
      oval('#ff891e',x,y-15,2,3);rect('#fffbb6',x,y-16,1,3+Math.round(Math.sin(a.clock*12)));
    });
    if(id==='mella'&&slot===(back?'costas':'maos')){
      const [x,y]=between(h,left.hand,.5);
      part([x-10,y],[x+10,y],3,3,colors.oak);
      piece(ctx,sheet,'loaf',[x,y-2],false,.79);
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
      if(id==='dagna'){
        piece(ctx,sheet,'dagger',pt,dx<-.1,.63);return;
      }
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
  function options(a,work,sheet,load){
    const id=a.key.slice(4),fit=cast[id];
    const [height,width,span,period,suit,cloth,sleeve,skin,pants,shoe,cape]=fit;
    const action=a.moving?'walk':'idle',frame=a.moving?a.stepFrame:Math.floor((a.clock/period%1)*12);
    const [hip,chest,waist,depth,arm,thigh,,scaleX]=shape[id];
    const wanderer=id==='vaalara_wanderer_01'||id==='nymiriano';
    const costume={fullApron:id==='gruta'||id==='mella',...(wanderer?{}:clothes(id,a,sheet)),id,chest,waist,depth,arm,thigh,forearm:Math.max(4,arm-1),hem:hip-4,sleeve:colors[sleeve],skin:colors[skin],pants:colors[pants],shoes:colors[shoe],
      draw:(slot,p,d)=>adorn(slot,p,d,id,a,work,load,sheet)};
    const opt={dir:Piloto.dirs[a.sector],id:'weapon_sword_iron',carry:'back',empty:true,action,
      suit,livery:colors[cloth],metalPalette:colors.iron,cloak:cape?{color:colors[cape][2]}:null,
      cloakLength:34,stance:stance(id,span,a,work),costume,portrait:(ctx,p)=>portrait(ctx,p,a,sheet,fit,work)};
    opt.pauldrons=false;
    opt.cloakLength=hip+11;
    return {opt,frame,height:height*72/(hip+46),width:.35*width+.65*scaleX};
  }
  // Uma superfície por identidade. A pose só é redesenhada quando o
  // quadro muda. A posição no mundo não entra na chave da animação.
  const byContext=new WeakMap();
  function draw(ctx,a,work,sheet,load){
    const {opt,frame,height,width}=options(a,work,sheet,load);
    let last=byContext.get(ctx);
    if(!last){last=new Map();byContext.set(ctx,last);}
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
    ctx.save();if(!a.world)ctx.imageSmoothingEnabled=false;
    if(a.activity==='sleep'&&work){const amount=a.restAmount??1;ctx.rotate(-.88*amount);ctx.scale(1-.22*amount,1-.22*amount);}
    ctx.drawImage(buffer.canvas,Math.round(-80*k),Math.round(-107*z),Math.round(160*k),Math.round(144*z));
    ctx.restore();
  }
  function companion(key,dir,sheet){
    const sector=Piloto.dirs.indexOf(dir);
    const a={...HabitantesAnimados.gait(key,sector,0),key,sector,clock:0,moving:false};
    const {opt,height,width}=options(a,null,sheet,()=>null);
    const stance={...opt.stance,equipped:true,hands:[null,null]};
    const costume={...opt.costume,equipped:true,fullApron:false,cape:null,panel:null,armArt:null,leg:null,sleeve:null,pants:null,shoes:null,
      draw:(slot,p,d)=>identity(slot,p,d,opt.costume.id,sheet)};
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
    return {height:height*49*66/72,width,native,opt:{livery:opt.livery,portrait:opt.portrait,stance,costume}};
  }
  function identity(slot,p,d,id,sheet){
    const {ctx,dot,part,gem}=d,{dx,dy,hip,back,head}=p;
    if(slot==='costas'&&(id==='brumdar'||id==='dagna'))part(dot(head,0,6),p.chest,6,8,colors.oak);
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
        const pt=dot(head,-dir*(braid?10:11)+sway*i/5,6+i*4);
        patch(ctx,sheet,pt,x-(braid?i*1.6:0),(braid?41:34)+i*5,5,6,braid?3:4,5,braid?dir<0:dir>0,2);
      }
    }
    const side=Math.abs(dx)<.1?1:-Math.sign(dx);
    if(id==='hess'||id==='savra'){
      const root=dot(hip,side*(back?2:7),5);
      ctx.save();ctx.translate(...root);ctx.rotate(side*sway*.05);
      piece(ctx,sheet,id+'Tail',[0,0],side<0,.86);ctx.restore();
    }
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
  const jobs=['sow','water','harvest','axe','fish','sow','hammer','gather','pick'];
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
