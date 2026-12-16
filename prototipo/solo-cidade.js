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
    ['142819','21351b','34461c','435320','566322','6b7526','818832','9c9f3e','b0b94a'],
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
      const bosque=Math.min(1,Math.max(0,(y-676)/47,(94-y)/58,(x-1178)/44));
      const grass=idx(.45+v*3.5+u*2+f+r-2.55*bosque+Math.min(0,Math.abs(d)-4)*.42);
      const camino=idx(2.8+u+v*1.4+f+r*.6+Math.min(0,d-9)*.41);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const X=x*2+i,Y=y*2+j;
        let c=folha[grass];
        if(k>0){
          // Juntas alternadas e blocos levemente irregulares, com luz à esquerda.
          const row=Math.floor((Y+Math.round(2*v+u))/9),a=X+Math.floor(hash(row,5)*17);
          const col=Math.floor(a/12),edge=col*12+Math.floor(hash(row,col)*5);
          const left=a<edge?col-1:col;
          const l=left*12+Math.floor(hash(row,left)*5),h=(left+1)*12+Math.floor(hash(row,left+1)*5);
          const dx=Math.min(a-l,h-a-1),dy=(Y+Math.round(2*v+u))%9;
          const tone=idx(2.6+hash(row,left)*1.8+v*1.6+u+Math.min(0,k-6)*.49+(anel?-1.2:0));
          const gap=dx===0&&a===l||dy===8||dx<=1&&(dy===0||dy===7);
          const relief=dy<2||a===l+1?1:dy>=6||a===h-1?-1:0;
          c=laje[idx(tone+(gap?-2:relief)+(p<.06?-1:0))];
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
      }else if(d>0&&r<.042&&x>2&&y>1){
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
    // Pequenas bordaduras em volta dos quintais. Mantêm livres as entradas
    // e acompanham a cor da vegetação nas quatro estações.
    const bordas=[
      [408,288,43,20],[464,304,29,16],[399,377,30,9],[478,379,21,9],
      [793,310,27,21],[785,384,12,45],[890,420,34,10],[909,332,16,40],
      [293,200,15,26],[365,223,18,10],[458,222,28,9],[495,191,12,39],
      [775,224,22,9],[960,226,16,12],[535,137,28,24],[704,152,18,21],
      [141,375,25,9],[235,349,12,14],[313,461,54,8],[403,463,32,8],
      [418,539,13,31],[444,568,15,9],[500,568,23,10],[522,516,14,40],
      [552,573,12,9],[605,574,18,10],[617,517,11,38],
      [684,534,10,23],[760,549,16,11],[793,523,12,32],[946,563,14,11],
      [695,664,17,11],[762,659,20,11],[862,643,12,31],[967,666,19,13],
      [697,770,21,14],[552,759,20,14],[419,679,19,9],[477,704,34,10],
      [541,93,42,13],[697,94,35,14],[575,80,15,18],[671,69,14,16],
      [491,135,16,41],[542,111,21,15],[284,143,13,54],[267,108,18,40],
      [731,134,14,46],[998,110,38,18],[1067,165,50,25],[1081,211,19,28],
      [127,255,38,18],[111,355,16,27],[815,492,12,29],[853,548,14,18],
      [810,718,48,11],[909,725,69,14],[1103,678,62,24],[1157,627,32,11],
      [594,787,11,47],[676,800,13,39],[478,815,88,17],[237,805,95,20]
    ];
    for(const [cx,cy,a,b] of bordas){
      for(let i=0;i<a*b*.12;i++){
        const dx=hash(i,cx)*2-1,dy=hash(cy,i)*2-1;
        if(dx*dx+dy*dy>1)continue;
        const x=Math.round(cx+a*dx),y=Math.round(cy+b*dy);
        if(terra[y*W+x]>2||calcada[y*W+x]>4)continue;
        const X=x*2,Y=y*2;
        g.fillStyle='#19170d68';g.fillRect(X-6,Y,15,5);
        for(let j=0;j<8;j++){
          const u=X+Math.floor(hash(x+i,j)*13)-6,v=Y-Math.floor(hash(y,j+i)*8);
          g.fillStyle=['#132712','#293614','#4e2c12','#36404b'][estacao];g.fillRect(u-2,v,6,6);
          g.fillStyle='#'+folha[3+j%4].toString(16);g.fillRect(u-2,v-1,5,4);
          g.fillStyle='#'+folha[7].toString(16);g.fillRect(u-2,v-1,3,2);
        }
        if(estacao!==3&&i%2){
          g.fillStyle='#643921';g.fillRect(X-2,Y-10,6,6);
          g.fillStyle=['#ffd45a','#f4ebe0','#ed7650','#ffad30'][(cx+i)%4];
          g.fillRect(X-2,Y-9,6,2);g.fillRect(X,Y-11,2,6);
          g.fillStyle='#ffe689';g.fillRect(X,Y-9,2,2);
        }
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
  // Relevo na geração dos painéis. O alfa e a posição de cada pixel são
  // preservados. Não há leitura do quadro de jogo nem tratamento da interface.
  function relevo(cv){
    const g=cv.getContext('2d'),w=cv.width,h=cv.height;
    if(!g.getImageData)return cv;
    const im=g.getImageData(0,0,w,h),d=im.data,luz=new Float32Array(w*h);
    // A soma acumulada mede a área iluminada ao redor de cada ponto
    // sem borrar as bordas nem projetar luz para fora da silhueta.
    const stride=w+1,vidro=new Uint32Array(stride*(h+1));
    for(let i=0;i<luz.length;i++){
      const k=i*4;
      luz[i]=d[k+3]?(d[k]+2*d[k+1]+d[k+2])/4:10;
      const pos=i+Math.floor(i/w)+stride+1;
      const aceso=d[k+3]>192&&d[k]>230&&d[k+1]>148&&d[k+2]<d[k+1]*.66;
      vidro[pos]=vidro[pos-1]+vidro[pos-stride]-vidro[pos-stride-1]+Number(aceso);
    }
    const raio=Math.round(Math.min(w,h)*.076);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const n=y*w+x,k=n*4;
      if(!d[k+3])continue;
      const r=d[k],v=d[k+1],b=d[k+2];
      const janela=r>218&&v>133&&b<v*.69;
      const alto=luz[n-w]??0,esq=luz[n-1]??0;
      const baixo=luz[n+w]??0,dir=luz[n+1]??0;
      const luzLocal=Math.max(-24,Math.min(24,(baixo+dir-alto-esq)*.16));
      const beiral=Math.max(0,luz[n]-(luz[n-4*w]??luz[n]));
      let reflexo=0;
      for(const m of [1,2,3]){
        const a=Math.round(raio*m/2),l=Math.max(0,x-a),u=Math.min(w,x+a);
        const t=Math.max(0,y-a)*stride,f=Math.min(h,y+a)*stride;
        reflexo+=(vidro[f+u]-vidro[f+l]-vidro[t+u]+vidro[t+l])/(4*a*a);
      }
      const calor=Math.min(1,reflexo*1.35);
      const grao=(hash(x,y)-.5)*8+(noise(x,y,7)-.5)*17;
      const tom=1.04-.27*y/h-.13*x/w;
      const tinta=grao+luzLocal-.26*beiral;
      d[k]=janela?255:r*tom+tinta+calor*85;
      d[k+1]=janela?v*.97:v*tom+tinta+calor*33;
      d[k+2]=janela?b*.62:b*tom+tinta*.8+2;
    }
    g.putImageData(im,0,0);
    return cv;
  }
  globalThis.SoloCidade={desenhar,canteiro,relevo};
})();
