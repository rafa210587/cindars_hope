// Coordenadas nativas do mapa. Ruas e passeios são gerados juntos, sem emendas de setor.
(()=>{
  'use strict';
  const W=1250,H=833;
  // Eixos dos caminhos de terra. As ligações às casas terminam no pé da folha.
  const ruas=[
    [18,[[630,842],[629,750],[629,700],[636,622],[646,588],[643,530],[630,470]]],
    [10,[[662,728],[662,741],[647,749],[632,750]]],
    [13,[[631,160],[630,55]]],
    [10,[[75,202],[185,202],[252,221],[307,241],[357,262]]],
    [10,[[202,211],[213,161]]],
    [12,[[91,421],[126,412],[142,390],[202,383],[261,361],[308,347],[371,338]]],
    [15,[[120,398],[214,393],[271,368]]],
    [11,[[149,411],[194,410],[233,387],[309,356],[318,310]]],
    [12,[[178,497],[210,478],[273,458],[333,476],[377,466]]],
    [11,[[364,461],[365,520],[394,593],[390,636],[384,660]]],
    [10,[[393,595],[460,590],[518,595],[581,596],[646,588],[714,570],[778,573],[823,595],[907,590],[962,579],[1013,571],[1092,579],[1160,569]]],
    [10,[[969,572],[979,598],[1012,630],[1056,651]]],
    [10,[[975,573],[964,541],[957,504],[946,473],[914,451]]],
    [13,[[894,452],[971,450],[1032,454],[1071,444],[1117,416],[1175,379],[1173,314],[1145,241]]],
    [10,[[1066,450],[1060,475],[1067,527],[1084,571]]],
    [18,[[946,375],[981,389],[1022,393],[1069,404],[1135,388]]],
    [14,[[950,314],[995,275],[1041,263],[1109,229],[1146,247]]],
    [11,[[1014,289],[999,248],[981,233],[929,232]]],
    [9,[[974,265],[1060,310]]],
    [12,[[935,430],[989,406],[1076,419],[1144,392]]],
    [11,[[1030,456],[1030,405],[1006,382]]],
    [10,[[790,579],[806,608],[827,625]]],
    [9,[[972,579],[998,606],[999,657],[977,680],[930,691]]],
    [9,[[390,637],[397,660],[454,680],[540,686],[583,686],[625,668]]]
  ];
  const pedra=[
    [22,[[631,121],[630,257],[631,441]]],
    [18,[[514,151],[548,185],[578,195],[620,194],[708,194],[753,158]]],
    [19,[[401,258],[458,257],[526,264],[630,260],[725,270],[812,271],[871,264],[951,266]]],
    [18,[[401,208],[402,267],[382,291],[383,349],[397,392],[456,410],[518,408]]],
    [12,[[323,210],[332,237],[374,259]]],
    [13,[[817,217],[817,264]]],[12,[[924,216],[929,260]]],
    [21,[[870,215],[871,283]]],
    [16,[[512,269],[513,324],[507,384],[504,407],[542,449],[625,466],[711,452],[762,414],[763,358],[753,282]]],
    [16,[[901,268],[929,281],[939,327],[932,404],[908,443],[841,447],[772,424]]],
    [13,[[342,322],[341,344],[389,343]]],
    [14,[[488,413],[457,415],[409,395],[379,355],[349,340],[312,342],[273,362],[239,382],[205,406],[221,429],[279,457],[319,464],[365,459],[439,442],[476,416]]],
    [10,[[129,402],[167,402],[213,389],[258,363],[282,346],[310,313]]],
    [11,[[268,370],[283,325],[317,332],[353,340]]],
    [11,[[532,177],[558,213],[544,240],[512,269]]],
    [11,[[701,194],[686,200],[699,238],[724,265]]],
    [14,[[302,354],[345,369],[396,394],[416,429],[450,437]]],
    [13,[[256,379],[291,398],[339,407],[399,388]]],
    [13,[[275,442],[302,419],[353,380]]],
    [11,[[306,469],[314,428],[331,406]]],
    [10,[[228,428],[248,403],[302,375]]],
    [10,[[923,354],[948,352],[969,341]]]
  ];
  // Leitos dos jardins, com folga para os caminhos em cada lado do imóvel.
  const jardins=[
    [8,[[682,616],[673,638],[676,656]]],[8,[[782,636],[793,648],[789,663]]],
    [9,[[427,512],[415,528],[411,555]]],[8,[[878,645],[877,665]]],
    [7,[[95,290],[105,338],[107,366]]],[8,[[308,309],[301,320]]],
    [7,[[570,146],[576,166]]],[7,[[685,142],[675,166]]],
    [9,[[782,232],[793,233]]],[8,[[940,229],[952,229]]],
    [8,[[112,373],[132,379]]],[6,[[207,370],[231,359],[248,321]]],
    [13,[[234,257],[257,274],[266,296],[262,327]]],
    [9,[[302,282],[343,282],[352,296]]],
    [8,[[457,464],[478,454],[503,455]]],[7,[[764,454],[805,456],[869,458]]],
    [8,[[956,391],[967,410],[1031,438]]],
    [15,[[415,280],[462,286],[481,302],[481,378]]],
    [10,[[406,300],[411,363],[415,374],[429,377]]],
    [13,[[790,298],[816,299],[873,300],[901,308],[907,379],[898,413],[873,418]]],
    [11,[[792,310],[788,353],[793,408],[819,415]]],
    [9,[[293,217],[310,218]]],[9,[[344,217],[369,222]]],[10,[[439,219],[466,218],[480,201]]],
    [9,[[779,221],[797,222]]],[9,[[839,221],[841,220]]],[8,[[895,224],[903,224]]],[9,[[944,221],[958,217]]],
    [10,[[568,222],[571,240]]],[10,[[693,217],[691,240]]],
    [9,[[232,420],[271,437]]],[8,[[329,455],[378,443],[429,422]]],
    [10,[[430,532],[440,569],[453,572]]],[10,[[490,570],[520,574],[535,545]]],
    [9,[[552,575],[558,575]]],[10,[[593,577],[612,575],[619,550]]],
    [9,[[678,507],[681,549]]],[10,[[763,553],[806,550]]],
    [9,[[841,519],[838,559]]],[9,[[881,565],[892,570]]],[9,[[935,569],[947,557]]],
    [9,[[682,627],[694,663],[709,664]]],[9,[[748,664],[776,658],[788,638]]],
    [10,[[876,624],[886,673],[909,678]]],[10,[[947,677],[975,669],[978,641]]],
    [8,[[979,524],[981,539]]],[7,[[1016,540],[1043,538]]],
    [8,[[1083,544],[1091,555]]],[8,[[1132,553],[1148,545]]]
  ];
  // O primeiro ponto coincide com a soleira. O último alcança o eixo contínuo.
  const acessos=[
    [10,[[151,373],[151,391]]],[10,[[189,368],[191,392]]],
    [9,[[991,384],[994,394]]],[12,[[1105,380],[1105,400]]],
    [9,[[471,568],[471,593]]],[8,[[576,572],[575,599]]],
    [8,[[740,550],[740,577]]],[7,[[704,550],[703,573]]],
    [8,[[862,569],[860,592]]],[9,[[913,569],[914,594]]],
    [9,[[729,663],[729,679]]],[9,[[928,675],[930,693]]],
    [9,[[1112,554],[1113,581]]],[9,[[998,533],[998,570]]]
  ];
  const passeios=[[10,[[451,375],[451,412]]],[10,[[847,411],[847,451]]],[9,[[341,325],[342,343]]]];
  // No mesmo espaço da fachada. A primeira fiada acompanha o desnível
  // da soleira e a última chega nivelada com a rua.
  const patamares={
    // Destino x/y, desnível da soleira, largura e, nas escadarias, pé do último degrau.
    Workshop:[994,399,0],Blacksmith:[1106,401,-2],
    Temple:[403,254,0,49,242],Chamber:[870,267,0,44,255],
    Archive:[324,243,0,19,221],Registry:[817,240,0,19,227],Prison:[925,240,0,19,227],
    Inn:[193,389,-3],CarvalhoTorto:[151,391,-3],
    AlchemyLab:[847,437,0],MarketHall:[341,340,0],Bakery:[451,399,0],
    Pip:[471,590,0],Tovin:[576,594,0],Manor:[740,573,-1,16],
    Dagna:[914,592,-1],Residential_3:[862,591,-1],Residential_4:[704,570,-1,14],
    Residential_1:[731,682,0],Residential_2:[930,691,-1],
    Tannery:[995,563,0,16],AnimalYard:[1113,577,0],
    Fishery:[232,574,3],GateKeeper:[662,747,0]
  };
  function entradaDaCasa(porta){
    const [left,y,w,h]=porta.opening;
    const [end,bottom,slope,width=w+5,top=y+h-1]=patamares[porta.id];
    return {x:left+w/2,top,width,end,bottom,slope};
  }
  function assentar(g,{x,top,width,end,bottom,slope}){
    const n=Math.round((bottom-top)/3.5);
    for(let i=0;i<n;i++){
      const t=i/n,cx=(x+(end-x)*t)*2;
      const l=Math.round(cx-width),r=Math.round(cx+width);
      const count=Math.max(3,Math.round(width/6))+(i%2),step=(r-l)/(count-i%2);
      for(let j=0;j<count;j++){
        const a=j?l+Math.round((j-(i%2)*.5)*step):l;
        const b=j===count-1?r:l+Math.round((j+1-(i%2)*.5)*step);
        const dy=slope*((a+b)/2-cx)/width;
        const row=k=>Math.round(2*(top+(bottom-top)*k/n)+dy*(1-k/n));
        const y=row(i),h=row(i+1)-y,w=b-a;
        const v=hash(a,y),edge=j===0||j===count-1;
        g.fillStyle='#583a2680';g.fillRect(a-1,y+1,w+1,h);
        g.fillStyle=edge?'#856343':'#9c7a52';g.fillRect(a+1,y,w-2,h-1);g.fillRect(a,y+1,w-1,h-2);
        g.fillStyle=edge?'#b29066':['#cab083','#c2a377','#d2b78c','#bc9d70'][Math.floor(v*4)];
        g.fillRect(a+1,y,w-2,h-2);
        g.fillStyle='#edd3a4';g.fillRect(a+1,y,w-3,1);
        g.fillStyle='#75503066';g.fillRect(a+2,y+2,Math.min(w-4,1+Math.floor(v*4)),1);
      }
    }
  }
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
    ['18301f','274822','396029','4f782e','689338','85ae42','a0c358','b4d971','d1e991'],
    ['30391a','39451e','485320','576225','626d29','717c2d','818931','929b3b','a8ac47'],
    ['382e1c','4a381e','5c4622','6f5328','805e2a','906d30','ad8037','c6913a','dfa344'],
    ['58778f','7693a8','90acbf','adc7da','c6ddec','def0fa','eefaff','f6fcff','fffffa']
  ];
  const cores=a=>a.map(c=>parseInt(c,16));
  function criar(estacao){
    const cv=document.createElement('canvas');cv.width=2*W;cv.height=2*H;
    const g=cv.getContext('2d'),im=g.createImageData(W*2,H*2),px=im.data;
    const terra=routes([...ruas,...AvenidasCidade.southAlleys]),calcada=routes(pedra),jardim=routes(jardins);
    const entrada=routes(acessos),passeio=routes(passeios);
    const folha=cores(tons[estacao]),barro=cores(['796035','97713a','aa8041','bc944c','caa159','d1aa60','dab76e','e2c17d','ebcb87']);
    const laje=cores(estacao===3?['536073','647282','798894','929da9','a9b3bb','bbc4ca','c9d2da','dce5ea','ecf5f9']:['614c35','806342','957651','a68860','b49870','bea47d','c7ad85','d2bb91','e1cca5']);
    const idx=v=>Math.max(0,Math.min(8,Math.floor(v)));
    function dot(x,y,c){
      const n=4*(x+y*W*2);
      px[n]=c>>16;px[n+1]=(c>>8)&255;px[n+2]=c&255;px[n+3]=255;
    }
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const n=x+y*W,r=hash(x,y),p=hash(y+7,x),v=noise(x,y,26),u=noise(x,y,6),f=noise(x,y,3);
      const wave=(u-.5)*5+(f-.5)*2+(r-.5)*2;
      const d=Math.max(entrada[n]+wave*.25,Math.min(terra[n]+wave,-jardim[n]+wave*.5));
      const plaza=1-((x-633)/132)**2-((y-359)/112)**2;
      const k=Math.max(passeio[n]+wave*.14,Math.min(Math.max(calcada[n],plaza*50)+wave*.6,-jardim[n]+wave*.3));
      const bosque=Math.min(1,Math.max(0,(y-676)/47,(94-y)/58,(x-1178)/44));
      const grass=idx(.1+v*3.2+u*2+f*1.4+r-2.55*bosque+Math.min(0,-Math.max(d,k)-4)*.38);
      const camino=idx(2.3+u+v*1.4+f+r*.9+Math.min(0,d-8)*.5);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        const X=x*2+i,Y=y*2+j;
        let c=folha[grass];
        if(k>0){
          // Seixos arredondados. A variação na altura das juntas evita uma grade.
          const b=Y+Math.round(3*v+2*f),row=Math.floor(b/8),a=X+Math.floor(hash(row,5)*13);
          const col=Math.floor(a/10),edge=col*10+Math.floor(hash(row,col)*4);
          const left=a<edge?col-1:col;
          const l=left*10+Math.floor(hash(row,left)*4),h=(left+1)*10+Math.floor(hash(row,left+1)*4);
          const dx=Math.min(a-l,h-a-1),dy=b%8;
          const tone=idx(2.5+hash(row,left)*1.9+v*1.7+u+Math.min(0,k-6)*.38);
          const gap=dy===7||dx===0&&(a===l||dy===0||dy>=5)||dx===1&&(dy===0||dy===6);
          const relief=dy===0||a===l+1&&dy<5?1:dy>=6||a===h-1?-1:0;
          c=laje[idx(tone+(gap?-2:relief)+(p<.09?-1:0))];
          if(k<3&&d>0&&k<r*3)c=barro[camino];
        }else if(d>0)c=barro[camino];
        // O trânsito compacta o centro das vias. A neve avança em línguas pelas bordas.
        if(estacao===3&&(k>0||d>0)){
          const margem=Math.max(d,k)-u*10-v*5-f*5+5+r*1.7;
          if(margem<0)c=folha[idx(3.2+v*2+r+Math.min(2.5,-margem*.4))];
          else if(k<=0)c=laje[idx(camino-1)];
        }else if(estacao===2&&p<.025&&Math.max(d,k)<7&&i+j<2){
          c=r<.42?0xa3421e:0xe7a43b;
        }
        dot(X,Y,c);
      }
      if(k>0)continue;
      const X=2*x,Y=2*y;
      if(estacao===0&&d<-3&&r<.014&&v>.5&&x>2&&y>4){
        const flor=p<.35?0xffacca:p<.7?0xfff4dc:0xd6b0ff;
        dot(X,Y,0x315326);dot(X,Y-1,0x44752c);dot(X+1,Y-1,0x85bf48);
        dot(X-1,Y-3,flor);dot(X+1,Y-3,flor);dot(X,Y-2,flor);dot(X,Y-4,flor);
        dot(X,Y-3,0xffbd42);
      }else if(d<=0&&r<.052&&y>2&&x>2){
        const a=idx(grass+2);
        dot(X,Y,folha[idx(grass-2)]);dot(X,Y-1,folha[a]);dot(X+1,Y-2,folha[a]);
        if(p<.55){dot(X-1,Y-1,folha[a]);dot(X-2,Y-2,folha[idx(a+1)]);}
      }else if(estacao!==3&&d>0&&r<.042&&x>2&&y>1){
        dot(X-1,Y,barro[2]);dot(X,Y,barro[2]);dot(X+1,Y,barro[3]);
        dot(X,Y-1,barro[p<.4?8:4]);if(p<.26)dot(X-2,Y-1,barro[7]);
      }
    }
    g.putImageData(im,0,0);
    // Uma fiada de pedras rente ao piso. Trechos separados nas entradas.
    const guias=[
      [[397,321],[395,293],[410,271],[459,267],[485,278],[496,300],[497,378],[490,396],[466,399]],
      [[435,394],[414,390],[399,370],[397,321]],
      [[831,431],[800,426],[778,418],[775,367],[773,312],[790,288],[843,282],[901,290],[920,321],[921,409],[907,429],[862,434]],
      [[288,185],[287,212],[310,228]],[[336,228],[370,236]],[[438,236],[485,237],[507,226],[520,205]],
      [[755,214],[770,233],[800,235]],[[830,236],[844,236]],[[896,236],[909,236]],[[944,237],[972,228]],
      [[588,205],[596,221],[595,244],[569,248]],[[683,205],[673,222],[674,247],[695,247]],
      [[224,397],[211,419],[217,435],[252,451],[282,455],[293,448]],[[319,441],[313,462],[327,471],[388,453],[441,433],[451,420]],
      [[406,488],[390,513],[399,556],[415,573],[456,580]],[[487,579],[531,585],[561,583]],[[590,585],[621,580],[625,557]],
      [[666,542],[660,505],[675,477],[713,465]],[[774,563],[798,564]],
      [[842,577],[831,561],[827,520]],[[934,582],[954,572],[961,554]],
      [[408,618],[410,653],[451,669],[479,672]],[[669,610],[662,648],[681,669],[709,672]],
      [[750,673],[786,668],[801,643]],[[855,631],[862,669],[900,687]],
      [[953,686],[983,677],[995,653]],[[975,392],[1003,417],[1049,431]],
      [[121,370],[110,352],[103,310]],[[211,378],[239,365],[251,337]]
    ];
    for(const linha of guias)for(let j=1;j<linha.length;j++){
      const [x,y]=linha[j-1],[a,b]=linha[j],u=a-x,v=b-y;
      const n=Math.ceil(Math.hypot(u,v)/6),w=Math.hypot(u,v)/n;
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,X=x+u*t,Y=y+v*t,r=hash(Math.round(X),Math.round(Y));
        g.save();g.translate(Math.round(X*2),Math.round(Y*2));g.rotate(Math.atan2(v,u));
        g.fillStyle='#221a1580';g.fillRect(-w-1,-4,2*w+2,10);
        g.fillStyle='#594833';g.fillRect(-w,-4,2*w,8);
        g.fillStyle=r<.4?'#857457':'#a28e6d';g.fillRect(-w+1,-3,2*w-1,6);
        g.fillStyle=r<.4?'#baab88':'#d0bc91';g.fillRect(-w+2,-3,2*w-3,2);
        g.restore();
      }
    }
    const portas=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
    for(const p of portas.entries)if(p.id!=='Fishery')assentar(g,entradaDaCasa(p));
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
    for(const [r,chain] of jardins)for(let i=1;i<chain.length;i++){
      const [x,y]=chain[i-1],[a,b]=chain[i],n=Math.ceil(Math.hypot(a-x,b-y)/10);
      for(let j=0;j<n;j++)bordas.push([Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n),r+2,r]);
    }
    for(const [cx,cy,a,b] of bordas){
      for(let i=0;i<a*b*.12;i++){
        const dx=hash(i,cx)*2-1,dy=hash(cy,i)*2-1;
        if(dx*dx+dy*dy>1)continue;
        const x=Math.round(cx+a*dx),y=Math.round(cy+b*dy);
        const n=y*W+x;
        if(entrada[n]>-2||passeio[n]>-2||jardim[n]<0&&(terra[n]>2||calcada[n]>4))continue;
        const X=x*2,Y=y*2;
        g.fillStyle='#19170d68';g.fillRect(X-6,Y,15,5);
        for(let j=0;j<8;j++){
          const u=X+Math.floor(hash(x+i,j)*13)-6,v=Y-Math.floor(hash(y,j+i)*8);
          g.fillStyle=['#132712','#293614','#4e2c12','#36404b'][estacao];g.fillRect(u-2,v,6,6);
          g.fillStyle='#'+folha[3+j%4].toString(16);g.fillRect(u-2,v-1,5,4);
          g.fillStyle='#'+folha[7].toString(16);g.fillRect(u-2,v-1,3,2);
        }
        if(estacao<2&&(i%2||estacao===0)){
          g.fillStyle='#643921';g.fillRect(X-2,Y-10,6,6);
          g.fillStyle=(estacao===0?['#ff99bb','#fff4ea','#e585c2','#dbb0ff']:['#ffd45a','#f4ebe0','#ed7650','#ffad30'])[(cx+i)%4];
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
  globalThis.SoloCidade={desenhar,canteiro,relevo,entradaDaCasa,assentar};
})();
