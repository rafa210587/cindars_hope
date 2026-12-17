// Folhas da cidade em pixels triplos. A mesma peça é usada no mapa e durante o giro.
(()=>{
  'use strict';
  const cache=new Map(),sx=1536/1250,sy=1024/833;
  const modelos={
    Temple:{tom:0,n:8,dupla:true,argola:'ferro',dobradica:15},
    Chamber:{tom:1,n:6,dupla:true,paineis:true,dobradica:19},
    Archive:{tom:3,n:6,vidro:'fosco',travas:true},
    Registry:{tom:2,n:5,vidro:'aceso',trinco:true},
    Prison:{grade:true},
    Inn:{inclinacao:-.13,tom:4,n:6,visora:true,dobradica:12},
    CarvalhoTorto:{inclinacao:-.13,tom:0,n:5,travas:true,paineis:true},
    Bakery:{tom:2,n:5,dobradica:21,argola:'ouro'},
    AlchemyLab:{tom:5,n:7,aros:true,argola:'ouro'},
    Blacksmith:{tom:1,n:6,dupla:true,inclinacao:-.075,dobradica:21,argola:'ferro',pedra:true},
    Workshop:{tom:3,n:4,inclinacao:-.04,gradezinha:true,pedra:true},
    Tannery:{tom:3,n:5,diagonal:true,travas:true},
    AnimalYard:{tom:1,n:6,meia:true,diagonal:true},
    Pip:{tom:2,n:4,vidro:'mel',dobradica:9},
    Tovin:{tom:1,n:5,dobradica:12,trincos:true},
    Fishery:{tom:3,n:6,diagonal:true,inclinacao:.11,travas:true,rebites:true}
  };
  const tons=[
    ['#432314','#77431f','#b7793b'],['#532914','#935126','#c58b4c'],
    ['#683417','#a55c2c','#d49450'],['#40291c','#745032','#a17a50'],
    ['#57200e','#913415','#bd6031'],['#46231b','#81412c','#b56b48']
  ];
  const sombra='#271914',ferro='#372d29',aco='#756052',mel='#f7bc62';
  function construir(p,m){
    const cv=document.createElement('canvas'),w=cv.width=p.w*3,h=cv.height=p.h*3;
    const g=cv.getContext('2d'),{box,line,grain}=ModulosCenario.brush(g);
    const meio=w/2,r=Math.round(w*.43);
    const [escuro,cor,luz]=tons[m.tom??0];
    g.beginPath();g.roundRect(0,0,w,h,[r,r,0,0]);g.clip();
    box(sombra,0,0,w,h);
    function prego(x,y){
      box('#241919',x-1,y-1,4,4);box('#a78a61',x,y,2,2);box('#e4c084',x,y,1,1);
    }
    function faixa(y,comprimento,metal){
      box(sombra,1,y-1,comprimento,7);
      box(metal?ferro:cor,1,y,comprimento-1,5);
      box(metal?aco:luz,2,y,comprimento-2,1);
      if(!metal)grain(2,y+1,comprimento-3,4,y);
      for(let i=4;i<comprimento-1;i+=10)prego(i,y+2);
    }
    if(m.grade){
      box('#1b1b18',1,0,w-2,h-2);
      for(let x=2;x<w-1;x+=7){
        box('#45433b',x,0,5,h);box('#878473',x,0,3,h);box('#c2af8b',x,0,1,h);
      }
      for(const y of [24,h-19]){
        box('#423f35',0,y,w,7);box('#948873',0,y,w,4);box('#d6bb85',0,y,w,1);
        for(let x=4;x<w;x+=14)prego(x,y+2);
      }
      box('#382a20',w-13,41,11,13);box('#ab8045',w-12,42,9,10);box('#30251c',w-9,45,3,5);
    }else{
      for(let i=0;i<m.n;i++){
        const x=Math.round(w*i/m.n),a=Math.round(w*(i+1)/m.n)-x;
        box(escuro,x,0,a-1,h-1);box(cor,x+1,0,a-3,h-3);
        grain(x+1,1,a-3,h-4,i+w);
        box(luz,x+1,0,1,h-3);
        if(i%3===1)box('#390e0f26',x,0,a-1,h);
      }
      if(m.dupla){
        box('#361c0e',meio-2,0,4,h);box(luz,meio+2,3,1,h-6);
      }
      if(m.paineis){
        for(const x of m.dupla?[5,meio+4]:[5]){
          const a=(m.dupla?meio:w)-9;
          for(const [y,d] of [[r,Math.floor(h*.5)-r-3],[Math.floor(h*.5)+5,Math.floor(h*.5)-13]]){
            box(escuro,x,y,a,d);box(luz,x+1,y+d-2,a-1,1);
            box(cor,x+2,y+3,a-4,d-6);grain(x+2,y+3,a-4,d-6,x);
          }
        }
      }
      if(m.vidro||m.visora){
        const a=Math.floor(w*.32),base=r+11;
        box(sombra,meio-a-2,8,2*a+4,base-6);
        for(let i=-a;i<a;i++){
          const v=9+a-Math.round(Math.sqrt(a*a-i*i));
          box(m.vidro==='fosco'?'#b18150':'#cc691f',meio+i,v,1,base-v);
          if(m.vidro!=='fosco')box(m.visora?'#ff9b25':'#ffcf63',meio+i,v+4,1,base-v-6);
        }
        box(escuro,meio-2,7,4,base-6);box(luz,meio-1,9,1,base-10);
        if(m.vidro==='mel'||m.visora)box(escuro,meio-a,base-9,2*a,3);
        box(luz,meio-a-2,base+2,2*a+4,1);
      }
      if(m.gradezinha||m.meia){
        const fundo=m.meia?h*.45:36;
        box(escuro,4,12,w-8,fundo-9);box('#221912',6,14,w-12,fundo-14);
        if(m.gradezinha)for(let k=9;k<w-7;k+=6)box(aco,k,14,2,22);
        else box('#c18c48',5,fundo-1,w-10,2);
      }
      if(m.diagonal){
        const a=m.meia?Math.round(h*.46):16;
        line(sombra,2,h-17,w-9,a,7);line(cor,3,h-16,w-8,a+1,5);
        line(luz,3,h-16,w-8,a+1,1);
        if(m.rebites)for(let i=1;i<5;i++)prego(4+i*(w-11)/5,h-14-i*(h-17-a)/5);
      }
      if(m.travas||m.meia||m.aros||m.gradezinha){
        for(const y of [m.meia||m.vidro?Math.round(h*.46):m.gradezinha?38:17,h-17])faixa(y,w-1,m.aros||m.gradezinha);
      }
      for(const d of m.dupla?[1,-1]:[1]){
        g.save();if(d<0){g.translate(w,0);g.scale(-1,1);}
        if(m.dobradica)for(const y of [Math.round(h*.32),h-22])faixa(y,m.dobradica,true);
        const x=Math.round(m.dupla?meio-(m.pedra?10:7):m.aros?meio:w-9),y=Math.round(h*.55);
        box(ferro,x-3,y-5,7,12);
        if(m.argola){
          for(let i=0;i<24;i++){
            const a=i*Math.PI/12,u=x+(m.pedra?4:5)*Math.cos(a),v=y+4+(m.pedra?5:7)*Math.sin(a);
            box('#281812',u-2,v-2,6,6);
          }
          for(let i=0;i<24;i++){
            const a=i*Math.PI/12,u=x+(m.pedra?4:5)*Math.cos(a),v=y+4+(m.pedra?5:7)*Math.sin(a);
            box(m.argola==='ouro'?'#be792b':'#847163',u-1,v-1,3,3);
            if(i>12)box(m.argola==='ouro'?'#ffdb79':'#e4c791',u-1,v-1,2,1);
          }
        }else if(m.trincos||m.trinco){
          box('#ae783c',x-7,y,10,3);box(mel,x-6,y,8,1);
          if(m.trincos)box(aco,x-6,y+9,9,2);
        }else{
          box('#b37235',x-2,y-4,5,6);box(mel,x-2,y-4,3,3);
          box('#160f0a',x-1,y+3,2,3);
        }
        g.restore();
      }
    }
    for(let i=0;i<w;i++){
      const dx=Math.max(0,r-Math.min(i,w-i-1)),v=r-Math.sqrt(r*r-dx*dx);
      box('#170f0eb0',i,0,1,v+3);box('#2a151448',i,v+3,1,5);
      if(i<4||i>=w-4)box('#160c0e77',i,0,1,h);
    }
    box('#22140e99',0,h-4,w,4);
    return cv;
  }
  function porta(p){
    const id=p.id.slice(6),m=modelos[id];
    if(id==='GateKeeper'||id==='MarketHall'){
      const draw=ctx=>{
        ctx.save();ctx.scale(sx,sy);
        AmbienteAnimado.passagem(ctx,id,p.x,p.y,p.w,p.h,0);ctx.restore();
      };
      draw.passagem=true;
      return draw;
    }
    if(!m)return null;
    if(!cache.has(id))cache.set(id,construir(p,m));
    const cv=cache.get(id);
    const margem=m.pedra ? .85:m.inclinacao?1.8:1.3;
    const draw=ctx=>{
      ctx.save();ctx.scale(sx,sy);ctx.translate(p.x,p.y);
      if(m.inclinacao)ctx.transform(1,m.inclinacao,0,1,0,-m.inclinacao*p.w/2);
      const {w,h}=p;
      // Batente fixo, independente das folhas que giram sob ele.
      for(let i=0;i<4;i++){
        const d=margem*(1-i/4);
        ctx.fillStyle=['#291b17','#83502e','#c08a4c','#482816'][i];
        ctx.beginPath();ctx.roundRect(-d,-d,w+2*d,h+d,[w*.43+d,w*.43+d,0,0]);ctx.fill();
      }
      if(m.inclinacao){
        if(m.pedra){
          ctx.fillStyle='#39271e';ctx.fillRect(-1,h,w+2,2);
          ctx.fillStyle='#aa7953';ctx.fillRect(-1,h,w+2,1);
          ctx.fillStyle='#e2b677';ctx.fillRect(-1,h,w+2,.4);
        }else{
        ctx.fillStyle='#311c12';ctx.fillRect(-3,h,w+6,2.5);
        ctx.fillStyle='#b78d60';ctx.fillRect(-3,h,w+6,1);
        }
      }
      ctx.drawImage(cv,0,0,p.w,p.h);ctx.restore();
    };
    draw.inclinacao=m.inclinacao||0;
    draw.plana=ctx=>ctx.drawImage(cv,p.x*sx,p.y*sy,p.w*sx,p.h*sy);
    return draw;
  }
  function portao(ctx,abertura,torres){
    if(!cache.has('torres')){
      const cv=document.createElement('canvas');cv.width=332;cv.height=184;
      const g=cv.getContext('2d'),{box,stone,line}=ModulosCenario.brush(g);
      g.translate(-1090,-1310);
      for(const lado of [-1,1]){
        const x=1258+lado*68;
        for(let i=0;i<9;i++){
          const v=1382+10*i;
          stone(x-26,v,24,11,i);stone(x-3,v,29,11,i+1);
          box('#38242444',x+15,v,11,10);
        }
        for(let j=0;j<4;j++)stone(x-30+j*15,1371,16,15,j);
        stone(x-30,1469,61,10,2);
        for(let j=0;j<3;j++){
          const u=x+lado*(34+j*15);
          for(let i=1;i<5;i++)stone(u-8,1394+i*11-j*5,17,12,j+i);
          stone(u-9,1400-j*5,19,10,2);
          ModulosCenario.foliage(ModulosCenario.brush(g),u,1458-j*4,j,'#fff8be');
        }
        const [a,b]=lado===1?[x+27,x+73]:[x-73,x-27];
        globalThis.MuralhasCidade?.paliçada(box,a,1402+7*lado,b,1402-7*lado,3);
        for(const u of [x-18,x+4])stone(u,1355,15,21,1);
        box('#2d2120',x-9,1340,18,27);box('#95662e',x-7,1343,14,21);
        box('#e58928',x-5,1345,10,15);box('#ffe77e',x-3,1347,6,11);
        for(const d of [-1,1])line('#382720',x-2,1332,x+12*d-2,1341,4);
        box('#dea251',x-2,1331,4,5);
      }
      cache.set('torres',cv);
      const folha=document.createElement('canvas');folha.width=42;folha.height=80;
      const b=ModulosCenario.brush(folha.getContext('2d'));
      for(let i=0;i<6;i++){
        const y=3+Math.round((5-i)**2*.38);
        b.wood(i*7,y,8,80-y,i);
      }
      b.line('#2d1811',0,70,37,19,5);b.line('#ac6a2f',1,70,38,19,3);
      for(const v of [20,64]){
        b.box('#241d1c',0,v,42,6);b.box('#68574b',0,v+1,42,2);
        for(let i=3;i<42;i+=9)b.box('#d7af6c',i,v+2,2,2);
      }
      cache.set('batente-sul',folha);
    }
    ctx.save();ctx.scale(sx,sy);
    if(torres)ctx.drawImage(cache.get('torres'),545,655,166,92);
    else for(const d of [1,-1]){
      ctx.save();ctx.translate(d===1?608:650,730);
      ctx.transform(d*(1-abertura*.86),-abertura*.52,0,1,0,0);
      ctx.drawImage(cache.get('batente-sul'),0,-40,21,40);ctx.restore();
    }
    ctx.restore();
  }
  function posicao(p){
    const vao=globalThis.EnderecosCidade?.byId[p.id.slice(6)]?.opening;
    if(!vao)return p;
    const [x,y,w,h]=vao;
    if(x===p.x&&y===p.y&&w===p.w&&h===p.h)return p;
    return {...p,x,y,w,h};
  }
  globalThis.PortasCidade={porta,portao,posicao};
})();
