// Coordenadas nativas do mapa. Ruas e passeios são gerados juntos, sem emendas de setor.
(()=>{
  'use strict';
  const W=1250,H=833;
  const ruas=[
    [20,[[630,842],[629,750],[629,700],[636,622],[646,588],[643,530],[630,470],[632,410]]],
    [13,[[631,160],[630,55]]],
    [12,[[115,198],[215,210],[266,246],[353,278],[414,281]]],
    [12,[[215,212],[213,161]]],
    [13,[[159,375],[241,360],[286,352],[361,340],[392,338]]],
    [14,[[90,423],[171,412],[241,391],[318,370]]],
    [14,[[179,495],[217,463],[282,440],[343,450],[416,423]]],
    [13,[[365,453],[366,520],[395,588],[391,643],[385,650]]],
    [12,[[394,588],[466,584],[514,585],[580,590],[646,578],[730,572],[782,574],[827,593],[910,590],[962,578],[1010,575],[1092,578],[1156,573]]],
    [10,[[470,585],[471,562]]],[10,[[575,590],[575,565]]],
    [10,[[747,569],[743,550]]],[10,[[695,572],[700,550]]],
    [10,[[853,590],[862,567]]],[10,[[917,592],[913,568]]],
    [9,[[730,692],[730,660]]],[11,[[916,693],[933,681],[936,663]]],
    [12,[[958,573],[977,603],[1018,624],[1056,643]]],
    [10,[[1116,577],[1115,549]]],[10,[[1006,574],[999,536]]],
    [13,[[969,572],[950,529],[945,484],[918,445]]],
    [14,[[909,444],[967,450],[1036,453],[1071,444],[1117,416],[1167,377],[1152,313],[1145,241]]],
    [12,[[1066,450],[1060,475],[1067,527],[1084,571]]],
    [18,[[949,382],[992,391],[1041,417],[1069,423],[1125,390]]],
    [16,[[952,314],[1001,275],[1041,260],[1109,229],[1146,247]]],
    [9,[[1014,289],[999,248],[981,233],[929,232]]],
    [9,[[974,265],[1060,310]]]
  ];
  const pedra=[
    [36,[[631,121],[630,266],[631,442]]],
    [31,[[399,251],[470,280],[549,273],[626,260],[726,275],[810,267],[872,245]]],
    [24,[[402,210],[402,264]]],[16,[[322,215],[334,249],[387,266]]],
    [17,[[818,219],[818,267]]],[17,[[933,219],[930,261],[878,269]]],
    [20,[[872,210],[869,274]]],
    [24,[[497,280],[523,310],[492,365],[507,409],[568,451],[628,467],[719,446],[764,403],[775,363],[764,301],[748,275]]],
    [19,[[382,271],[383,343],[405,397],[491,408],[517,411]]],
    [22,[[769,293],[828,297],[918,284],[944,327],[937,407],[903,437],[842,438],[773,410]]],
    [11,[[709,242],[718,258]]],
    [16,[[345,324],[381,334]]],[16,[[448,369],[451,406]]],[16,[[842,409],[845,442]]],
    [13,[[932,362],[966,351]]],[17,[[485,423],[438,447],[395,455]]]
  ];
  // Jardins no lado de dentro das calçadas. Os vãos deixam a pedra
  // continuar sob os degraus até cada soleira.
  const jardins=[
    [11,[[419,286],[456,291],[477,300]]],
    [8,[[393,344],[407,375],[421,381]]],
    [12,[[774,302],[808,297],[844,306],[872,310],[891,321],[902,330]]],
    [8,[[771,316],[790,342],[789,391],[793,414],[812,420]]],
    [9,[[876,425],[896,422],[909,415]]],
    [7,[[900,292],[910,292]]]
  ];
  // Distância aos eixos das vias, calculada apenas na troca de estação.
  function routes(lines){
    const a=new Float32Array(W*H).fill(-100);
    for(const [r,ps] of lines)for(let k=1;k<ps.length;k++){
      const [x,y]=ps[k-1],[u,v]=ps[k],dx=u-x,dy=v-y,d=dx*dx+dy*dy||1;
      for(let j=Math.max(0,Math.min(y,v)-r-12);j<=Math.min(H-1,Math.max(y,v)+r+12);j++)
        for(let i=Math.max(0,Math.min(x,u)-r-12);i<=Math.min(W-1,Math.max(x,u)+r+12);i++){
          const t=Math.max(0,Math.min(1,((i-x)*dx+(j-y)*dy)/d)),n=i+j*W;
          a[n]=Math.max(a[n],r-Math.sqrt((x+t*dx-i)**2+(y+t*dy-j)**2));
        }
    }
    return a;
  }
  function hash(x,y){
    let a=Math.imul(x,1597334677)^Math.imul(y,3812015801);
    a=Math.imul(a^(a>>>16),0x45d9f3b);
    return ((a^(a>>>16))>>>0)/4294967296;
  }
  function noise(x,y,l){
    const i=Math.floor(x/l),j=Math.floor(y/l),u=x/l-i,v=y/l-j;
    return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
  }
  const tons=[
    ['28371d','32451f','405022','4c5b26','556729','61732e','748335','84913b','94a348'],
    ['30391a','39451e','485320','576225','626d29','717c2d','818931','929b3b','a8ac47'],
    ['382e1c','4a381e','5c4622','6f5328','805e2a','906d30','ad8037','c6913a','dfa344'],
    ['637278','728387','849492','9eacaa','b0bfb9','c1cfc6','d4dfd4','e1eadf','edf3e7']
  ];
  const cores=a=>a.map(c=>parseInt(c,16));
  function criar(estacao){
    const cv=document.createElement('canvas');cv.width=2*W;cv.height=2*H;
    const g=cv.getContext('2d'),im=g.createImageData(W*2,H*2),px=im.data;
    const terra=routes([...ruas,...AvenidasCidade.southAlleys]),calcada=routes(pedra),jardim=routes(jardins);
    const folha=cores(tons[estacao]),barro=cores(['796035','97713a','aa8041','bc944c','caa159','d1aa60','dab76e','e2c17d','ebcb87']);
    const laje=cores(['806848','927755','a2875f','af9167','ba9e72','c4aa7e','cab185','d2ba8f','e0cc9f']);
    const idx=v=>Math.max(0,Math.min(8,Math.floor(v)));
    function dot(x,y,c){
      const n=4*(x+y*W*2);
      px[n]=c>>16;px[n+1]=(c>>8)&255;px[n+2]=c&255;px[n+3]=255;
    }
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const n=x+y*W,r=hash(x,y),p=hash(y+7,x),v=noise(x,y,26),u=noise(x,y,6),f=noise(x,y,3);
      const wave=(u-.5)*5+(f-.5)*2+(r-.5)*2;
      const d=Math.min(terra[n]+wave,-jardim[n]);
      const plaza=1-((x-633)/134)**2-((y-359)/116)**2;
      const k=Math.min(Math.max(calcada[n],plaza*50)+wave,-jardim[n]);
      const anel=plaza>.08&&plaza<.17||plaza>.654&&plaza<.71;
      const bosque=Math.min(1,Math.max(0,(y-680)/57,(80-y)/62,(x-1178)/44));
      const grass=idx(1+v*3+u*2+f+r-2*bosque+Math.min(0,Math.abs(d)-4)*.42);
      const camino=idx(3.6+u+v+f+r*.6+Math.min(0,d-7)*.41);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const X=x*2+i,Y=y*2+j;
        let c=folha[grass];
        if(k>0){
          // Juntas alternadas e blocos levemente irregulares, com luz à esquerda.
          const row=Math.floor(Y/10),a=X+Math.floor(hash(row,5)*17);
          const col=Math.floor(a/16),edge=col*16+Math.floor(hash(row,col)*5);
          const left=a<edge?col-1:col;
          const l=left*16+Math.floor(hash(row,left)*5),h=(left+1)*16+Math.floor(hash(row,left+1)*5);
          const dx=Math.min(a-l,h-a-1),dy=Y%10;
          const tone=idx(3.4+hash(row,left)*2.1+v+Math.min(0,k-4)*.64+(anel?-1.65:0));
          const gap=dx===0&&a===l||dy===9||dx<1&&(dy===0||dy===8);
          c=laje[gap?Math.max(0,tone-3):idx(tone+(dy===0||a===l+1?1:dy===8?-1:0)+(p<.05?-1:0))];
          if(k<2&&jardim[n]>-2)c=laje[k<1?2:7];
        }else if(d>0)c=barro[camino];
        dot(X,Y,c);
      }
      if(k>0)continue;
      const X=2*x,Y=2*y;
      if(d<=0&&r<.052&&y>2&&x>2){
        const a=idx(grass+2);
        dot(X,Y,folha[idx(grass-2)]);dot(X,Y-1,folha[a]);dot(X+1,Y-2,folha[a]);
        if(p<.55){dot(X-1,Y-1,folha[a]);dot(X-2,Y-2,folha[idx(a+1)]);}
      }else if(d>0&&r<.024&&x>2&&y>1){
        dot(X-1,Y,barro[2]);dot(X,Y,barro[2]);dot(X+1,Y,barro[3]);
        dot(X,Y-1,barro[p<.4?8:4]);if(p<.26)dot(X-2,Y-1,barro[7]);
      }
    }
    g.putImageData(im,0,0);
    // Duas fiadas de pedra no contorno do largo.
    for(const raio of [1.02,.965]){
      for(let i=0;i<104;i++){
        const a=2*Math.PI*i/104;
        g.save();g.translate(1266+268*raio*Math.cos(a),718+232*raio*Math.sin(a));
        g.rotate(Math.atan2(232*Math.cos(a),-268*Math.sin(a)));
        g.fillStyle='#8d7455';g.fillRect(-8,-3,17,7);
        g.fillStyle=i%4?'#b79a70':'#b2936f';g.fillRect(-7,-2,15,5);
        g.fillStyle='#dec596';g.fillRect(-7,-2,14,1);g.restore();
      }
    }
    return cv;
  }
  let ultimo,solo;
  function desenhar(ctx,cam,s){
    const estacao=globalThis.AtmosferaRural?.season(s?.day||1)||0;
    if(!solo||ultimo!==estacao){solo=criar(estacao);ultimo=estacao;}
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(solo,0,0,1536,1024);ctx.restore();
  }
  // A máscara lógica conserva a curva original e a seleção no editor.
  const jardim=new WeakMap();
  function canteiro(ctx,p,opaco){
    let cv=jardim.get(p);
    if(!cv){
      cv=document.createElement('canvas');cv.width=p.w*2;cv.height=p.h*2;
      const g=cv.getContext('2d'),terra=p.tipo==='solo-canteiro',topo=p.id.endsWith('coroamento');
      for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
        const u=x+p.x,v=y+p.y;
        if(!opaco(p,u,v))continue;
        const alto=!opaco(p,u,v-1),baixo=!opaco(p,u,v+1),r=hash(x,y);
        g.fillStyle=terra?['#453421','#544022','#49391f','#5c4526'][Math.floor(4*r)]:
          baixo?'#473727':alto?'#e8cc96':(x+Math.floor(y/4)*4)%9===0?'#695443':
          topo?(r<.5?'#c8ae84':'#bea177'):(r<.5?'#897159':'#94795c');
        g.fillRect(2*x,2*y,2,2);
      }
      jardim.set(p,cv);
    }
    ctx.drawImage(cv,p.x*1536/W,p.y*1024/H,p.w*1536/W,p.h*1024/H);
  }
  globalThis.SoloCidade={desenhar,canteiro};
})();
