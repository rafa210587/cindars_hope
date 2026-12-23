// Matrizes em pixels locais. Cada peça tem um eixo vertical próprio.
// A pose de Piloto continua sendo a única fonte das três articulações.
globalThis.atlasBracos=(()=>{
  'use strict';
  const couro=['#281819','#493025','#76482c','#995e34','#c48c56'];
  const vinho=['#301318','#471821','#64242a','#923537','#b55448'];
  const creme=['#645043','#9d815e','#c9ae86','#f2d6ae','#fff5d5'];
  // Corte, acabamento, fio ou rebite, folga radial, tecido alternativo.
  const trajes={
    alaric:['placa','metal','#e4b55f',1],
    corvus:['broche','galão','#e3b352',0],
    dagna:['placa','tira','#bf906a',.6],
    eiran:['folha','tira','#cb9a4f',0],
    gruta:['prega','galão','#ae5332',.6],
    hess:['escama','couro','#c68142',.6],
    hund:['forte','couro','#b1a999',.7],
    liora:['broche','galão','#edbd6c',0],
    maelor:['placa','metal','#8292af',0],
    mara:['prega','tira','#efc685',0],
    mella:['rolo','pele','#eac887',-.7,couro],
    mirela:['prega','galão','#fac257',.2],
    nimble:['folha','tira','#afbc61',.1],
    nymiriano:['escama','galão','#90e3e8',0],
    orlan:['rolo','pele','#fff4d0',0],
    ozzra:['broche','tira','#4da8ac',0],
    pip:['rolo','tira','#f6cb74',0,creme],
    renko:['prega','tira','#cf8f41',0,vinho],
    savra:['folha','couro','#edb240',0],
    sylveth:['folha','galão','#c4dd76',0],
    thalindra:['broche','galão','#deaf65',.3],
    tibbet:['prega','galão','#b38242',.8],
    tovin:['rolo','galão','#dfb456',.6],
    vaalara_wanderer_01:['prega','couro','#b7a88b',1],
    velorin:['placa','galão','#c4d2d4',.2],
    yael:['escama','couro','#9cc4ef',0],
    zrix:['forte','tira','#c19259',0]
  };
  const moldes={
    prega:[
      '...####...','..#3432#..','.#344332#.','#34433321#','#44332221#',
      '#33221121#','#21123321#','.#3433221#','.#332221#.','.#221112#.',
      '.#133321#.','..#2221#..','...####...'
    ],
    placa:[
      '...####...','.##3443##.','#23443332#','#34433321#','#33222211#',
      '#T211112T#','#2TTTTTT1#','.##1111##.','.#344332#.','.#322221#.',
      '..#1111#..','..#3221#..','...####...'
    ],
    forte:[
      '...####...','..#3332#..','.#343322#.','#34432231#','#33222331#',
      '#32213321#','#22133211#','.#122211#.','.#332112#.','#34321321#',
      '#33222211#','.#22111#..','..#####...'
    ],
    escama:[
      '...####...','..#3432#..','.#332233#.','#32143121#','#14332131#',
      '#33211321#','#21432111#','.#332113#.','.#211321#.','.#342211#.',
      '..#21T1#..','..#1211#..','...####...'
    ],
    broche:[
      '...####...','..#3432#..','.#344332#.','#343T3321#','#33T4T221#',
      '#232T2211#','.#211112#.','.#343232#.','.#332132#.','.#232122#.',
      '..#2211#..','..#2111#..','...####...'
    ],
    folha:[
      '....##....','..##43##..','.#344332#.','.#343232#.','#332T3321#',
      '#32T33211#','#2T322131#','.#221332#.','.#113321#.','.#332221#.',
      '..#3211#..','..#2111#..','...####...'
    ],
    rolo:[
      '...####...','..#3432#..','.#344332#.','#34433221#','#43322211#',
      '#22113321#','.#343322#.','.#221111#.','##111111##','#33TT3321#',
      '#44333321#','#32222211#','.########.'
    ],
    pele:['..####..','.#3322#.','#343321#','#433221#','#332221#','#332211#','.#3221#.','.#2211#.','..####..'],
    metal:['.######.','#34TT32#','#211111#','#234321#','#234321#','#234321#','#123211#','#3TTT21#','.######.'],
    couro:['..####..','.#3321#.','#343321#','#332221#','#211111#','#323232#','#T2T2T1#','#211111#','.######.'],
    tira:['..####..','.#3321#.','#343321#','#332221#','#211133#','#33TT11#','#112332#','.#2211#.','..####..'],
    galão:['..####..','.#3321#.','#343321#','#433221#','#332221#','#221111#','#3TTTT2#','#321111#','.######.'],
    mao:['...####..','..#3432#.','.#344332#','#3433321#','#3213212#','#2122121#','.##11#1#.','...##.#..'],
    dorso:['..####...','.#3332##.','#3433322#','#4333221#','#3322211#','#221211#.','.#111##..','..###....']
  };
  const cache=new Map();
  function montar(id,c){
    if(cache.has(id))return cache.get(id);
    const [corte,punho,fio,,tecido=c.sleeve]=trajes[id];
    const atlas=document.createElement('canvas');
    atlas.width=36;
    atlas.height=13;
    const g=atlas.getContext('2d');
    function pintar(x0,nome,cores){
      const linhas=moldes[nome];
      linhas.forEach((linha,y)=>{
        for(let x=0;x<linha.length;x++){
          const k=linha[x];
          if(k==='.')continue;
          g.fillStyle=k==='#'?'#21191b':k==='T'?fio:cores[k];
          g.fillRect(x0+x,y,1,1);
        }
      });
    }
    pintar(0,corte,tecido);
    pintar(10,punho,punho==='pele'?c.skin:punho==='couro'?couro:tecido);
    pintar(18,'mao',c.skin);
    pintar(27,'dorso',c.skin);
    cache.set(id,atlas);
    return atlas;
  }
  return (opt,id,sheet)=>{
    const c=opt.costume;
    if(!trajes[id]||!c||!sheet||typeof document==='undefined')return;
    const atlas=montar(id,c);
    const raio=c.arm+trajes[id][3],palma=Math.max(3,Math.min(4,c.arm*.66));
    c.armArt=(ctx,{shoulder,elbow,hand,s},p)=>{
      const espelho=Math.abs(p.dx)>.95?p.dx<0:p.back?s<0:s>0;
      function segmento(a,b,x,w,h,largura,topo,base){
        const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy);
        const altura=Math.max(largura*.9,dist+topo+base);
        ctx.save();
        ctx.translate(...a);
        if(dist>1)ctx.rotate(Math.atan2(-dx,dy));
        if(espelho)ctx.scale(-1,1);
        const sobra=altura-(dist+topo+base);
        ctx.drawImage(atlas,x,0,w,h,-largura/2,-topo-sobra/2,largura,altura);
        ctx.restore();
      }
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      segmento(shoulder,elbow,0,10,13,raio*2+1,raio,2);
      segmento(elbow,hand,10,8,9,Math.max(6,raio*2-1),2,-palma*.4);
      ctx.translate(...hand);
      if(espelho)ctx.scale(-1,1);
      ctx.drawImage(atlas,p.back?27:18,0,9,8,-palma-.5,-palma,2*palma+1,2*palma);
      ctx.restore();
    };
  };
})();
