// Máscaras em pixels nativos do vale (1500 × 1000). As peças guardam a origem da
// pintura mesmo quando a âncora do editor muda de posição.
(()=>{
  'use strict';
  const catalogo=[];
  const sx=1536/1500,sy=1024/1000;
  function piece(id,nome,tipo,outline,attributes={}){
    const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
    const p={id,nome,tipo,x,y,w,h,cx:Math.floor(w/2),pe:y+h-2,rx:0,ry:0,
      contornos:[outline.map(([a,b])=>[a-x,b-y])],camada:true,...attributes};
    catalogo.push(p);return p;
  }
  function fence(id,nome,points,line=points){
    const contornos=points.slice(1).map(([x,y],i)=>{
      const [a,b]=points[i];
      if(Math.abs(x-a)<=10){
        const l=Math.min(a,x)-5,r=Math.max(a,x)+5,t=Math.min(b,y)-23,d=Math.max(b,y)+4;
        return [[l,t],[r,t],[r,d],[l,d]];
      }
      return [[a-5,b-23],[x-5,y-23],[x+5,y-23],[x+5,y+4],[a+5,b+4],[a-5,b+4]];
    });
    const p=piece('cerca-'+id,'Cerca · '+nome,'cerca',contornos.flat());
    p.rails=points.map(([a,b])=>[a-p.x,b-p.y]);
    p.contornos=contornos.map(poly=>poly.map(([a,b])=>[a-p.x,b-p.y]));
    p.line=line.map(([a,b])=>[a-p.x,b-p.y]);
    if(id.startsWith('divisa-')||id==='estufa'||id==='curral-leste'||id==='curral-oeste')p.under=true;
  }
  fence('curral-oeste','curral oeste',[[475,687],[475,708],[475,739],[480,739]],[[475,705],[475,741],[480,741]]);
  fence('curral-leste','curral leste',[[511,744],[537,744],[537,710]],[[511,741],[537,741],[537,710]]);
  fence('pasto-norte','pasto norte',[[91,607],[115,594],[138,583],[162,574],[186,574],[211,574],[226,570],[251,560],[280,560],[309,560],[336,573],[362,582],[386,593],[406,605],[406,630]],[[125,578],[185,560],[225,559],[251,547],[309,548],[351,558],[403,584],[403,635]]);
  fence('pasto-sul','pasto sul',[[159,724],[181,731],[207,727],[232,727],[264,726],[296,726],[323,727],[342,726],[368,722],[390,714],[407,701],[407,680]],[[403,665],[403,688],[370,701],[299,710],[220,707],[167,717],[138,711]]);
  fence('pomar-norte','pomar norte',[[478,361],[502,353],[528,353],[552,363]],[[478,354],[504,345],[530,345],[551,355]]);
  fence('pomar-leste','pomar leste',[[554,403],[554,426],[553,448],[547,470]],[[554,382],[554,426],[547,460],[543,470]]);
  fence('pomar-sul','pomar sul',[[350,469],[359,484],[382,503],[419,521],[443,537],[472,537],[481,537],[508,537]],[[350,468],[359,485],[382,497],[418,506],[443,529],[508,527]]);
  fence('poco','poço',[[658,233],[684,233],[712,234],[720,244],[733,256]]);
  fence('trilha','trilha do poço',[[386,241],[411,246],[442,246]],[]);
  fence('varanda','entrada da casa',[[839,292],[839,267],[840,247],[860,234],[881,230],[900,230],[919,219],[930,207],[942,196]],[]);
  fence('horta','horta',[[1068,186],[1092,194]],[]);
  fence('estufa','estufa',[[1218,223],[1218,244],[1218,266],[1218,288],[1218,310],[1218,331],[1238,339],[1251,335]],[]);
  const fixed={fixed:true};
  // A travessia é desenhada sob os pés e o corrimão na frente do caminhante.
  piece('ponte-leste','Ponte do rio','ponte',[[1245,423],[1333,423],[1333,453],[1245,453]],{...fixed,under:true,water:true});
  piece('ponte-guarda','Corrimão do rio','ponte',[[1245,453],[1333,453],[1333,472],[1245,472]],{...fixed,water:true});
  // Só os postes e a placa ficam à frente de quem passa. A estrada e a mata
  // nos cantos do recorte precisam permanecer no plano do chão.
  piece('marco-estrada','Marco de Dornécia','placa',[
    [1376,465],[1376,431],[1374,428],[1375,423],[1378,420],[1383,422],
    [1384,427],[1381,431],[1384,436],[1392,435],[1395,432],[1400,433],[1402,435],
    [1409,435],[1411,430],[1408,427],[1409,423],[1413,420],[1417,422],[1419,427],
    [1416,431],[1417,464],[1412,467],[1409,465],[1409,461],[1382,461],[1382,465]
  ],{...fixed,road:true});
  piece('entrada-mina','Portal da mina','portal',[[303,62],[380,62],[385,74],[383,141],[365,146],[355,134],[320,135],[303,142]],fixed);
  piece('quadro-mina','Quadro da mina','quadro',[[405,101],[461,100],[462,152],[405,153]]);
  piece('poco-vale','Poço do vale','poco',[[592,226],[599,204],[645,212],[646,233],[641,236],[644,274],[632,282],[605,283],[593,274],[596,232]],fixed);
  piece('fonte-anya','Fonte de Anya','fonte',[[203,400],[230,371],[238,337],[263,337],[269,373],[295,399],[290,426],[267,444],[229,444],[207,428]],fixed);
  for(const [i,[x,y]] of [[199,380],[304,380],[199,440],[302,440]].entries()){
    piece('coluna-'+i,'Pilar de Anya '+(i+1),'pilar',[[x-7,y-29],[x-4,y-32],[x+4,y-32],[x+7,y-29],[x+6,y-9],[x+9,y-6],[x+9,y+2],[x,y+5],[x-9,y+2],[x-9,y-6],[x-6,y-9]],{pillar:true,pe:y});
  }
  piece('bebedouro-pasto','Bebedouro do pasto','tina',[[349,708],[355,703],[382,702],[392,708],[391,728],[383,738],[359,738],[350,730]]);
  piece('barco-cais','Barco a remo','barco',[[1032,647],[1061,640],[1076,628],[1086,630],[1112,678],[1106,685],[1096,675],[1075,691],[1032,691]],{water:true});
  // Nas bordas as massas de mata fechada são planos contínuos. Os exemplares
  // à frente e os agrupamentos de margem têm silhueta e fase de vento próprias.
  const edges=[
    [[0,0],[300,0],[300,149],[275,169],[284,225],[231,257],[180,268],[166,333],[131,370],[104,458],[153,520],[146,568],[86,611],[65,675],[80,722],[0,723]],
    [[300,0],[776,0],[776,185],[693,178],[615,202],[509,184],[460,157],[397,153],[379,120],[300,120]],
    [[776,0],[1226,0],[1226,126],[1205,157],[1112,166],[1061,133],[976,150],[915,177],[868,173],[788,216],[776,203]],
    [[1278,0],[1500,0],[1500,435],[1463,422],[1434,401],[1371,400],[1340,374],[1348,272],[1328,232],[1324,176],[1295,131],[1278,106]],
    [[1500,457],[1500,1000],[1310,1000],[1310,783],[1376,744],[1399,684],[1378,612],[1348,546],[1329,513],[1342,476],[1420,485]],
    [[0,721],[125,719],[175,758],[237,770],[324,740],[399,763],[460,807],[543,831],[543,1000],[0,1000]],
    [[543,831],[615,807],[691,831],[759,809],[853,789],[930,830],[1013,798],[1013,1000],[543,1000]],
    [[1013,798],[1044,815],[1120,813],[1200,796],[1251,798],[1310,783],[1310,1000],[1013,1000]]
  ];
  edges.forEach((path,i)=>piece('orla-'+i,'Mata e encosta '+(i+1),'orla',path,{under:true}));
  const conifers=[[327,284,60,116],[424,296,56,92],[282,342,57,109],[279,238,53,96],[199,766,53,88],[369,289,37,66],[516,161,45,88],[646,148,40,71],[832,194,42,84],[1179,158,55,106],[1369,190,55,106],[69,685,60,106],[418,865,65,102],[664,899,65,116],[840,877,64,104],[1079,882,62,93],[1418,789,68,102],[43,222,68,107],[112,229,65,109],[1459,295,64,103],[901,881,62,106],[1310,134,42,83]];
  for(const [i,[x,y,w,h]] of conifers.entries()){
    const border=[[0,0],[.18,.19],[.11,.2],[.3,.37],[.22,.4],[.4,.56],[.29,.58],[.5,.78],[.44,.87],[.14,.91],[.1,1]];
    const poly=sign=>border.map(([u,v])=>[x+Math.round(sign*u*w),y-h+Math.round(v*h)]);
    piece('abeto-'+i,'Abeto da borda '+(i+1),'conifera',[...poly(1),...poly(-1).reverse()],{wind:'arvore'});
  }
  function clumps(kind,title,rows,attrs){
    rows.forEach(([x,y,w,h],i)=>{
      const path=[[-.5,-.25],[-.44,-.6],[-.25,-.9],[0,-1],[.25,-.93],[.46,-.65],[.5,-.2],[.32,0],[-.3,0]].map(([u,v])=>[x+Math.round(u*w),y+Math.round(v*h)]);
      piece(kind+'-'+i,title+' '+(i+1),kind,path,attrs);
    });
  }
  clumps('arbusto','Moita do vale',[[343,371,84,86],[410,371,62,89],[216,198,77,104],[214,317,61,70],[79,450,96,127],[180,541,41,40],[238,544,49,48],[315,487,45,42],[1375,557,53,65],[818,274,34,32],[912,289,37,57],[330,502,35,34],[297,783,60,57],[1467,343,62,74],[214,834,78,93],[1167,889,65,92]],{wind:'arbusto'});
  clumps('flores','Flores silvestres',[[493,266,39,37],[565,244,32,30],[586,283,20,26],[707,283,32,28],[755,289,21,18],[850,320,31,29],[371,224,27,24],[325,376,31,24],[171,399,28,26],[202,495,34,27],[376,526,31,24],[471,570,45,28],[908,477,26,31],[908,503,21,22],[1220,432,45,38],[1242,398,35,27],[1450,441,30,38],[1353,494,37,33],[1236,518,55,54],[922,586,38,33],[1255,286,32,31],[685,239,24,22],[408,711,27,31],[584,839,50,40],[506,632,25,23],[360,610,28,26]],{wind:'flores'});
  clumps('junco','Juncos',[[1274,289,33,44],[1335,369,30,47],[951,596,29,50],[1170,573,38,46],[1321,613,54,51],[1353,730,43,45],[1280,760,45,41],[1198,790,43,44],[1097,809,38,51],[1107,573,45,36]],{wind:'arbusto'});
  clumps('nenufar','Nenúfares',[[1149,619,46,20],[1160,633,22,18],[1214,643,31,18],[1235,670,22,14],[1306,664,36,29],[1272,733,32,28],[1298,702,40,34],[1118,753,47,32],[1150,780,28,23],[1193,702,29,18],[1094,615,34,21],[1077,647,24,23],[1049,747,35,22],[1077,718,26,20],[1214,661,30,18],[1228,640,31,22],[1047,762,26,20]],{water:true});
  clumps('pedra','Pedras do vale',[[230,234,64,51],[146,317,61,55],[131,572,63,68],[570,180,51,50],[609,184,42,35],[706,177,46,50],[791,196,53,54],[981,150,52,44],[1038,574,31,27],[1140,571,28,25],[1206,572,30,26],[1231,178,25,36],[1261,405,35,32],[1266,524,30,38],[1336,555,31,49],[1383,597,42,44],[1415,739,44,55],[1133,810,44,40],[1157,807,36,37],[993,785,38,40],[1027,789,35,28],[136,656,40,34]]);
  // Continuidade das bordas atrás das copas, do cascalho e da vegetação baixa.
  const banks=[
    [[114,202],[288,159],[371,195],[465,202],[467,319],[478,348],[438,379],[328,388],[280,337],[169,388],[116,450]],
    [[82,441],[169,398],[208,437],[225,467],[292,472],[328,490],[363,505],[323,535],[252,532],[171,567],[95,590]],
    [[45,600],[133,622],[150,666],[231,707],[292,736],[386,769],[454,782],[549,810],[543,844],[0,815]],
    [[534,807],[815,764],[925,785],[983,757],[1022,787],[1065,808],[1025,849],[532,850]],
    [[1219,93],[1261,127],[1306,308],[1293,377],[1264,421],[1192,432],[1234,379],[1247,293],[1200,163]],
    [[1272,74],[1328,105],[1368,268],[1458,432],[1348,431],[1307,412],[1323,321],[1303,197]],
    [[881,585],[923,528],[974,531],[1075,527],[1234,526],[1254,469],[1280,472],[1244,577],[1032,593],[959,611],[950,658],[895,631]],
    [[1312,470],[1361,471],[1415,641],[1388,760],[1316,792],[1134,829],[1002,797],[1012,757],[1138,771],[1322,725],[1368,696],[1341,618],[1281,566]],
    [[286,113],[398,116],[495,144],[630,168],[768,164],[789,172],[901,146],[1119,101],[1225,111],[1219,174],[1052,144],[854,202],[775,224],[677,190],[563,207],[412,162],[327,142],[291,164]]
  ];
  banks.forEach((poly,i)=>piece('margem-'+i,'Sub-bosque '+(i+1),'margem',poly,{under:true}));
  piece('pedras-fonte','Caminho da Fonte','laje',[[176,365],[320,374],[330,460],[230,479],[173,434]],{under:true});
  piece('canal-horta','Passagem do canal','canal',[[698,446],[729,446],[729,573],[698,573]],{under:true,fixed:true});
  piece('queda-nascente','Nascente do rio','cascata',[[1225,0],[1279,0],[1279,41],[1245,49],[1239,106],[1225,101]],{under:true});
  piece('musgo-pomar','Flores baixas do pomar','flores',[[315,367],[430,366],[399,447],[421,497],[473,494],[514,538],[411,543],[332,507]],{under:true});
  piece('musgo-poco','Margaridas do poço','flores',[[565,229],[715,232],[758,265],[748,286],[655,295],[572,285]],{under:true});
  piece('musgo-pasto','Trevos do pasto','flores',[[139,655],[192,671],[289,683],[388,661],[405,708],[300,738],[131,699]],{under:true});
  piece('flor-porta','Canteiro da varanda','flores',[[938,303],[994,303],[1014,337],[941,344]],{wind:'flores'});
  piece('degraus-casa','Lajes da entrada','laje',[[1027,329],[1069,286],[1097,282],[1099,312],[1052,345],[1028,345]],{under:true});
  for(const [i,[x,y]] of [[562,748],[677,745],[784,739],[891,746]].entries())
    fence('divisa-'+i,'divisa '+(i+1),[[x,y-55],[x,y-36],[x,y-18],[x,y]],[]);
  for(const [i,name] of ['Estrutura','Plataforma','Acesso norte','Passarela oeste','Cabeços','Cordas'].entries()){
    piece('cais-'+i,'Cais · '+name,'cais',[[920,530],[1044,530],[1044,707],[920,707]],{under:true,fixed:true,dock:i});
  }
  const fixedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const cache=new WeakMap();
  const surface=(w,h)=>{
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;return g;
  };
  function outline(g,p){
    g.beginPath();
    for(const poly of p.contornos){
      g.moveTo(...poly[0]);for(const xy of poly.slice(1))g.lineTo(...xy);g.closePath();
    }
    g.clip();
  }
  // Ripas entalhadas e ferragens. Os postes e as luzes não oscilam com o laço.
  function rails(g,p,winter){
    const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    for(let i=1;i<p.rails.length;i++){
      const [a,b]=p.rails[i-1],[x,y]=p.rails[i],n=Math.max(Math.abs(x-a),Math.abs(y-b));
      // Pinte cada faixa completa antes do veio, mesmo nas diagonais.
      for(const [k,c,h] of [[0,'#281c1380',3],[-16,'#412218',5],[-15,'#ad6531',3],[-15,winter?'#e4f3ff':'#ecac5a',1],[-8,'#412218',5],[-7,'#ae662e',3],[-7,'#e29448',1]]){
        for(let j=0;j<=n;j++){
          const u=Math.round(a+(x-a)*j/n),v=Math.round(b+(y-b)*j/n);
          const side=Math.abs(y-b)>Math.abs(x-a);
          if(side)px(c,u-2+(k===-15||k===-7?1:0),v+k,h,1);
          else px(c,u,v+k,1,h);
        }
      }
    }
    for(const [x,y] of p.rails){
      px('#342117',x-4,y-20,8,21);px('#613319',x-3,y-19,6,19);
      px('#b56d2a',x-3,y-18,4,17);px('#dd9541',x-3,y-18,1,16);
      px('#754019',x-1,y-10,1,6);px('#321f19',x-4,y-21,8,5);
      px(winter?'#eaf9ed':'#f1be65',x-3,y-21,6,3);px('#a66029',x-1,y-20,3,1);
      for(const k of [14,6]){px('#513023',x-2,y-k,4,3);px('#ffd775',x-1,y-k,2,1);}
      px('#493020',x-3,y-2,6,2);
    }
  }
  // Desenho e solo são construídos uma vez por textura sazonal, nunca a cada quadro.
  // O recorte de uma peça remove sua silhueta antes de extrair o plano de trás.
  function prepare(ctx,get,season,base){
    const land=get('referencias/vale.webp');
    if(!land||typeof document==='undefined')return;
    let batch=cache.get(land);
    if(!batch){
      const corral=get('arte/fazenda/cerca-galinheiro.png');
      if(!corral)return;
      const source=surface(1500,1000),patch=surface(1500,1000);
      let ready=true;
      const read=key=>{const pic=get(key);if(!pic)ready=false;return pic;};
      source.drawImage(land,0,0,1500,1000);
      source.save();source.scale(1/sx,1/sy);
      globalThis.FazendaVisual.overlay(source,read);base(source,read);
      source.restore();
      if(!ready)return;
      patch.drawImage(source.canvas,0,0);
      const docks=globalThis.ModulosCenario?.dock();
      const sprites=new Map();
      for(const p of globalThis.FazendaComponentes.catalogo){
        if(!p.camada&&p.tipo==='arbusto'&&globalThis.ArbustosVale){
          const bush=surface(p.w,p.h);
          ArbustosVale.pintar(bush,p,season);
          sprites.set(p.id,bush.canvas);
        }
      }
      const meadow=surface(384,384);
      // Alterna amostras e espelha as emendas para não repetir uma grade de flores.
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
        meadow.save();meadow.translate((i+i%2)*64,(j+j%2)*64);
        meadow.scale(i%2?-1:1,j%2?-1:1);
        meadow.drawImage(source.canvas,215+(i*17+j*31)%61,586+(i*9+j*17)%24,64,64,0,0,64,64);
        meadow.restore();
      }
      // Quebra o padrão das bordas de cada amostra sem esticar os pixels.
      for(let i=0;i<240;i++){
        const x=(i*157)%382,y=(i*i*51+i*31)%383;
        meadow.save();meadow.beginPath();meadow.arc(x,y,9+(i%21),0,Math.PI*2);meadow.clip();
        meadow.drawImage(source.canvas,199+i%58,594+i%25,62,62,x-31,y-31,62,62);meadow.restore();
      }
      const materials={grass:source.createPattern(meadow.canvas,'repeat')};
      for(const [key,x,y,w,h] of [['water',1120,661,51,40],['road',1340,443,24,16]]){
        const tile=surface(w,h);tile.drawImage(source.canvas,x,y,w,h,0,0,w,h);
        materials[key]=source.createPattern(tile.canvas,'repeat');
      }
      const rank=p=>p.tipo==='orla'?0:p.tipo==='margem'?1:p.fixed?7:p.rails?3:p.tipo==='conifera'?6:p.under?2:5;
      for(const p of [...catalogo].sort((a,b)=>rank(b)-rank(a))){
        const g=surface(p.w,p.h);
        if(p.tipo==='cais'){
          if(docks){g.translate(-p.x,-p.y);docks[p.dock].draw(ModulosCenario.brush(g));}
          sprites.set(p.id,g.canvas);continue;
        }
        if(p.rails)rails(g,p,season===3);
        else if(globalThis.ArbustosVale&&(p.tipo==='arbusto'||p.id==='flor-porta'))ArbustosVale.pintar(g,p,season);
        else{
          outline(g,p);
          g.drawImage(source.canvas,p.x,p.y,p.w,p.h,0,0,p.w,p.h);
          if(p.tipo==='canal')g.clearRect(3,38,26,64);
        }
        sprites.set(p.id,g.canvas);
        for(const dest of [patch,source]){
          dest.save();dest.translate(p.x,p.y);outline(dest,p);
          if(dest===source)dest.globalCompositeOperation='destination-out';
          dest.fillStyle=p.water?materials.water:p.road?materials.road:materials.grass;
          dest.fillRect(0,0,p.w,p.h);dest.restore();
        }
      }
      // Remove a fachada que as obras já desenham à parte e bases das ripas antigas.
      patch.fillStyle=materials.grass;
      for(const r of [[1108,176,99,142],[1064,177,47,117],[1203,208,22,145],[547,382,12,90],
        [397,595,20,45],[391,662,28,45],[466,663,17,49],[476,710,94,39],[940,176,8,18],
        [909,223,30,59],[828,260,22,34],[712,244,27,22],[699,445,29,128],[272,452,24,26],
        [204,683,81,26],[369,664,30,30],[528,450,25,25],[1062,170,8,84],[1002,304,47,29],
        [555,659,18,83],[671,661,21,85],[777,671,22,72],[878,659,23,91],[1202,300,19,48],
        [1212,475,36,49],[378,590,28,25],[316,370,19,68],[426,310,56,48],[206,348,104,25],
        [1210,510,31,21],[923,589,42,58],[960,592,9,105],[410,614,18,74],[547,395,15,83],[1050,162,161,15],[1210,190,20,168],[866,680,39,66],[243,526,74,14],[147,560,64,22],[880,140,55,27]])patch.fillRect(...r);
      // Mantém a correnteza sob a vegetação de margem. As folhas ficam acima dela.
      patch.fillStyle=materials.water;
      patch.beginPath();
      for(const [x,y] of [[1260,128],[1288,180],[1303,249],[1312,300],[1305,370],[1287,421],
        [1310,424],[1320,374],[1326,300],[1315,249],[1300,180]])patch.lineTo(x,y);
      patch.closePath();patch.fill();
      for(const r of [[1030,621,89,90],[972,661,64,55],[1075,591,154,155],[1205,602,99,108],[1112,724,97,39]])patch.fillRect(...r);
      // Reconstitui a linha quebrada da água rasa na borda do tablado.
      for(let y=624;y<726;y++){
        const edge=966+Math.max(0,Math.round((y-685)*.43))+Math.round(2*Math.sin(y*.45));
        patch.fillRect(edge,y,1045-edge,1);
        patch.fillStyle='#143c34a8';patch.fillRect(edge-1,y,2,1);
        patch.fillStyle=materials.water;
      }
      patch.fillStyle=materials.road;
      patch.fillRect(1333,436,90,29);
      patch.fillRect(1245,423,25,49);patch.fillRect(1318,423,15,49);
      batch={sprites,patch:patch.canvas,corral,season};cache.set(land,batch);
    }
    return batch.patch;
  }
  function brisa(p,time){
    if(!p.wind||fixedMotion?.matches)return 0;
    return (p.wind==='arvore'?1.65:1.05)*Math.sin(time*2.15+p.x*.034+p.y*.016)*
      (.76+.24*Math.sin(time*1.8+p.x*.09));
  }
  function actor(p,batch,t,s){
    const tile=batch?.sprites.get(p.id);
    if(!tile)return null;
    const time=fixedMotion?.matches?0:t;
    const a={componentId:p.id,x:(p.x+p.cx)*sx,y:p.pe*sy,height:(p.pe-p.y)*sy,draw(g){
      const x=p.x*sx,y=p.y*sy,w=p.w*sx,h=p.h*sy;
      const gate=s?.village?.paddock&&p.id==='cerca-pasto-norte'&&p.x===86&&p.y===537;
      if(gate){
        g.save();g.beginPath();g.rect(x,y,w,h);
        for(const cx of [256,288])if(globalThis.Pastagem?.opening(s,cx,528))g.rect((cx-16)*sx,y,32*sx,h);
        g.clip('evenodd');
      }
      const oscillation=Math.sin(time*1.8+p.x*.09);
      if(p.wind&&!fixedMotion?.matches){
        // Cisalhamento até a base da planta, sem movimentar o pé.
        const shift=brisa(p,time);
        g.save();g.translate(x+shift,y);g.transform(1,0,-shift/h,1,0,0);g.drawImage(tile,0,0,w,h);g.restore();
      }else if(p.road&&s?.scene==='farm'&&s.y*1000<p.pe&&s.y*1000>=p.y){
        // A placa fica entre a câmera e o viajante na faixa de passagem.
        const gap=Math.max(p.x-s.x*1500,s.x*1500-p.x-p.w,0);
        g.save();g.globalAlpha*=Math.min(1,.35+.065*gap);
        g.drawImage(tile,x,y,w,h);g.restore();
      }else{
        const bob=p.water&&!p.fixed&&!fixedMotion?.matches?oscillation*(p.tipo==='barco'?1.1:.65):0;
        g.drawImage(tile,x,y+bob,w,h);
      }
      if(p.tipo==='fonte'){globalThis.FazendaVisual.spring(g,time);g.save();g.scale(sx,sy);globalThis.AmbienteAnimado?.aguaFonte?.(g,time);g.restore();}
      if(p.id==='cerca-curral-leste'){
        const pic=batch.corral;
        g.drawImage(pic,x+12*sx,y-10*sy,pic.width*sx,pic.height*sy);
      }
      if(p.rails||p.tipo==='tina'||p.tipo==='barco'||p.tipo==='portal'){
        g.save();g.scale(sx,sy);g.translate(p.x,p.y);
        if(p.rails){
          const [u,v]=p.rails[0];
          if(p.id==='cerca-pasto-norte'||p.id==='cerca-pasto-sul'||p.id==='cerca-poco'){
            const [ax,ay]=p.rails.at(-1);
            globalThis.FazendaVisual.sheaf(g,ax,ay-12,batch.season,time,1);
          }
          g.fillStyle='#234141';g.fillRect(u-4,v-16,8,3);
          g.fillStyle='#62c1a4';g.fillRect(u-3,v-16,6,1);
          for(let i=0;i<6;i++){
            const b=Math.round(oscillation*i*.49);
            g.fillStyle=i===5?'#ffdc84':'#378578';g.fillRect(u+2+b,v-14+i,3,1);
          }
        }else if(p.tipo==='portal'){
          g.fillStyle='rgba(255,208,87,'+(.64+.26*oscillation)+')';
          for(const u of [11,69])g.fillRect(u,49,2,4);
        }else{
          g.fillStyle='#b2f6ebba';
          for(let i=0;i<3;i++)g.fillRect((p.water?8:9)+i*8+Math.round(oscillation*2),p.water?48-i:12+i%2*2,3+i,1);
        }
        g.restore();
      }
      if(gate)g.restore();
    }};
    if(p.under)a.depthY=p.tipo==='cais'?-1:-2;
    return a;
  }
  function collision(p,x,y,rx,ry){
    const line=p.line;
    if(!line?.length||x<p.x-rx-6||x>p.x+p.w+rx+6||y<p.y-ry-6||y>p.y+p.h+ry+6)return false;
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],dx=(line[i][0]-a)/(rx+3),dy=(line[i][1]-b)/(ry+3);
      const px=(x-p.x-a)/(rx+3),py=(y-p.y-b)/(ry+3);
      const f=Math.max(0,Math.min(1,(dx*px+dy*py)/(dx*dx+dy*dy)));
      if((px-f*dx)**2+(py-f*dy)**2<1)return true;
    }
    return false;
  }
  const api={catalogo,prepare,actor,collision,brisa,batch:get=>cache.get(get('referencias/vale.webp'))};
  globalThis.CamadasVale=api;
  if(typeof module!=='undefined')module.exports=api;
})();
