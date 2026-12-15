/* Fazenda desenhada na escala da referência de 1500 × 1000. */
(() => {
  'use strict';
  const W=1536,H=1024,SW=1500,SH=1000;
  const works=globalThis.ObrasRurais||(typeof require==='function'&&require('./obras-rurais.js'));
  function stageOf(s,id){
    if(s.village?.homesBuilt?.includes(id))return 3;
    const job=s.village?.construction;
    if(job?.id!==id)return 0;
    return job.ready-s.day<=1?2:1;
  }
  const species=['wheat','thandra_wheat','carrot','shadowroot','starroot','alihana_tear',
    'brigandini_grape','crystal_berry','moonbean','senya_pepper','sunpepper','vale_pumpkin'];
  const beds=[
    [[625,362],[663,362],[710,362],[746,362],[780,362]],
    [[625,415],[668,415],[713,415],[760,415],[805,415]],
    [[612,493],[649,493],[683,493],[757,493],[810,493]],
    [[612,541],[650,541],[683,541],[757,541],[810,541]]
  ];
  const greenhouseBeds=[[1144,221],[1207,221],[1144,266],[1207,266]];
  // As duas alas novas projetam as mesas em 70% da escala local. A soleira
  // permanece no mesmo lugar ao trocar de sala, preservando mapas antigos.
  const glassBeds=[greenhouseBeds,...[8,12].map(n=>Array.from({length:n},(_,i)=>
    [[1135,1161,1201,1227][i%4],(n===8?222:210)+Math.floor(i/4)*(n===8?40:28)+(i>=8?8:0)]))];
  const glassWing=s=>s.village?.glassRoom||0;
  function location(i,s){
    const p=s?.village?.plots?.[i];
    if((p?.area||'farm')!==(s?.village?.farmArea||'farm'))return null;
    if(p?.zone==='free')return {...farmPoint('plots','Canteiro '+(i+1),p.x,p.y),index:i,...(p.area==='south'?{south:true}:{})};
    const built=s?.village?.homesBuilt?.filter(id=>id==='greenhouse'||id==='expansion')||[];
    const offset=p?.slot??(i-10),which=p?.zone||built[Math.floor(offset/4)];
    if(offset>=0&&which==='greenhouse'){
      const slot=p?.slot??offset%4,wing=slot<4?0:slot<12?1:2;
      if(wing!==glassWing(s))return null;
      const pos=glassBeds[wing][slot-[0,4,12][wing]];if(!pos)return null;
      const [x,y]=pos;
      return {...farmPoint('plots','Canteiro da estufa '+(slot+1),x,y+(wing?12:16)),index:i,soilY:y/SH,glassRoom:wing};
    }
    const pos=which==='expansion'?beds[2][[0,1,3,4][offset%4]]:beds[Math.floor(i/5)]?.[i%5];
    return pos?{area:'plots',label:'Canteiro '+(i+1),x:pos[0]/SW,y:pos[1]/SH,index:i}:null;
  }
  function current(s){return location(Math.min(s.village?.index||0,(s.village?.plots?.length||1)-1),s)||location(0);}
  function nearestPlot(s,pos,rx=19,ry=23){
    let best=null,min=Infinity;
    for(let i=0;i<(s.village?.plots?.length||0);i++){
      const c=location(i,s);if(!c||room(c)!==room(s))continue;
      const dy=Math.min(Math.abs(pos.y-c.y),Math.abs(pos.y-(c.soilY??c.y)));
      const d=(((pos.x-c.x)*SW)/rx)**2+(dy*SH/ry)**2;
      if(d<=1&&d<min){min=d;best=c;}
    }
    return best;
  }
  function stage(p,days){
    if(!p.seed||!days)return null;
    if(!(p.age>0))return 0;
    return p.age>=days?4:Math.min(3,Math.ceil(3*p.age/days));
  }
  const supports=[
    [922,257,1100,301],[1118,269,1197,308], // moradia, estufa
    [455,671,540,705],[563,675,684,732],[708,683,801,731],[824,668,930,730],
    [925,460,985,485],[1033,459,1074,483],[1101,459,1149,482],
    [901,372,938,390],[964,373,1011,391],[1071,370,1119,389],
    [1142,381,1163,393],[1163,380,1200,396]
  ];
  const fences=[
    [[475,705],[475,741],[480,741]],[[511,741],[537,741],[537,710]],
    [[125,578],[185,560],[225,559],[251,547],[309,548],[351,558],[403,584],[403,635]],
    [[403,665],[403,688],[370,701],[299,710],[220,707],[167,717],[138,711]],
  ];
  const escala=2;
  const footX=8*SW/(W*escala),footY=4*SH/(H*escala);
  function hitsSupport(x,y,l,t,r,b){
    const dx=Math.max(l-x,0,x-r),dy=Math.max(t-y,0,y-b);
    return (dx/footX)**2+(dy/footY)**2<1;
  }
  function nearLine(x,y,a,b){
    // Distância ao segmento no espaço da sola, incluindo a espessura das ripas.
    const rx=footX+3,ry=footY+3,dx=(b[0]-a[0])/rx,dy=(b[1]-a[1])/ry;
    const px=(x-a[0])/rx,py=(y-a[1])/ry;
    const t=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));
    return (px-t*dx)**2+(py-t*dy)**2<1;
  }
  function inside(x,y,poly){
    let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const a=poly[i],b=poly[j];
      if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;
    }
    return hit;
  }
  const pasture=[[145,581],[222,571],[250,559],[311,559],[390,589],[399,604],[399,677],
    [369,690],[300,701],[216,697],[188,684],[155,655]];
  // O portão leste do pomar tem um vão entre os dois trechos de ripas.
  const pomar=[[378,384],[400,364],[447,363],[478,366],[539,363],[582,363],
    [587,378],[545,378],[545,423],[538,464],[532,502],[519,515],
    [474,514],[437,506],[402,494],[379,477],[371,461],[378,430]];
  const cercaPomar=[
    [[478,354],[504,345],[530,345],[551,355]],
    [[554,382],[554,426],[547,460],[543,470]],
    [[350,468],[359,485],[382,497],[418,506],[443,529],[508,527]]
  ];
  const cercaPoco=[[658,233],[684,233],[712,234],[720,244],[733,256]];
  const pilaresFonte=[[199,380],[304,380],[199,440],[302,440]];
  const placaEstrada={l:1379,r:1414,pe:465};
  const acessoPlaca=[[1362,450],[1425,447],[1431,462],[1420,472],[1409,476],
    [1390,479],[1371,473],[1363,464]];
  // Áreas abertas medidas sobre vale.webp: quintal das bancadas (abaixo dos barris e vasos
  // da frente da casa), entorno dos canteiros e a faixa entre canteiros e celeiros.
  // Silhuetas inteiras medidas em vale.webp (caixa, banca, quadro, chaleiras; bancada, forja, caldeirão).
  const corposBancadas=[[900,352,942,400],[963,352,1013,400],[1063,352,1120,398],[1142,352,1197,400],
    [927,433,995,487],[1028,423,1073,488],[1097,432,1150,487]];
  const clareira=[
    [[845,340],[1215,340],[1215,505],[1195,538],[935,548],[868,548],[845,470]],
    [[585,325],[858,325],[862,578],[585,582]],
    [[430,575],[915,575],[915,612],[430,612]]
  ];
  const passarela={left:923,top:632,right:979,bottom:658};
  // Acesso pelo caminho da casa, na margem norte, até a plataforma de pesca.
  const rampaNorte={left:971,right:1009,top:543,bottom:636};
  const margemSul=[[923,639],[966,639],[966,700],[983,760],[966,772],[923,772]];
  function naRampaNorte(x,y){
    return x>=rampaNorte.left&&x<=rampaNorte.right&&y>=rampaNorte.top&&y<=rampaNorte.bottom;
  }
  function pisoDoCais(x,y){
    if(inside(x,y,margemSul))return true;
    if(naRampaNorte(x,y))return true;
    if(x<passarela.left)return true;
    if(x>=passarela.left&&x<=passarela.right&&y>=passarela.top&&y<=passarela.bottom)return true;
    return x>=970&&x<=1029&&y>=625&&y<=680;
  }
  function clearance(x,y,opened=false,layout=7,s=null){
    x*=SW;y*=SH;
    if(s?.village&&globalThis.PaisagismoRural?.blocked(s.village,x,y))return false;
    const shell=shellClear(x,y,opened,layout);if(shell!==undefined)return shell;
    if(globalThis.FazendaComponentes?.bloqueia(x,y,footX,footY,s))return false;
    if(s?.village){
      if(globalThis.PomarRural?.blocked(s.village,x,y,'farm')||globalThis.ArvoresRurais?.blocked(s,x,y)||globalThis.Pastagem?.blocked(s,x,y))return false;
      if(globalThis.Pastagem?.opening(s,x,y))return true;
      if(s.village.homesBuilt?.includes('expansion')&&x>=176&&x<=368&&y>=468&&y<=541)return true;
    }
    if(x>173&&x<326&&y>366&&y<454&&pilaresFonte.some(([cx,cy])=>
      ((x-cx)/(8+footX))**2+((y-cy)/(4+footY))**2<1))return false;
    if(x>646&&x<746&&y>222&&y<266&&cercaPoco.some((b,i)=>i>0&&nearLine(x,y,cercaPoco[i-1],b)))return false;
    if(hitsSupport(x,y,placaEstrada.l-2,placaEstrada.pe-5,placaEstrada.r+2,placaEstrada.pe+1))return false;
    if(x>=1362&&x<=1431&&y>=447&&y<=479&&inside(x,y,acessoPlaca))return true;
    if(y<600&&naRampaNorte(x-footX,y)&&naRampaNorte(x+footX,y))return true;
    if(x>=passarela.left&&x<=1048&&y>=600&&y<=700){
      return pisoDoCais(x-footX,y)&&pisoDoCais(x+footX,y)&&
        pisoDoCais(x,y-footY)&&pisoDoCais(x,y+footY);
    }
    if(x>=923&&x<=984&&y>700&&y<773&&inside(x-footX,y,margemSul)&&inside(x+footX,y,margemSul))return true;
    // Na ponte leste a sola fica entre os dois guarda-corpos.
    // O pé alcança o meio do tablado; o corrimão da frente (y 452–469) é recortado por cima
    // de quem está na ponte, então as pernas passam atrás dele.
    if(x>=1247&&x<=1323&&y>=409&&y<=485)return y-footY>=433&&y+footY<=462;
    // Bancadas, forja e caldeirão são pintados no fundo: o corpo inteiro é sólido,
    // senão o personagem aparece em cima deles.
    if(x>890&&x<1210&&y>340&&y<500&&corposBancadas.some(box=>hitsSupport(x,y,...box)))return false;
    if(supports.some((box,i)=>{
      const layout=s?.village?.layout;
      if(i===4&&layout?.cheese||i===5&&layout?.wine)return false;
      const dy=(i===2&&layout?.coop||i===3&&layout?.barn)?24:0;
      return hitsSupport(x,y+dy,...box);
    }))return false;
    if(hitsSupport(x,y,699,473,727,559))return false;
    if(x>90&&x<570&&y>529&&y<754&&fences.some(f=>f.some((b,i)=>i>0&&nearLine(x,y,f[i-1],b))))return false;
    if(x>=336&&x<=589&&y>=333&&y<=540){
      if(cercaPomar.some(f=>f.some((b,i)=>i>0&&nearLine(x,y,f[i-1],b))))return false;
      if(inside(x,y,pomar))return true;
    }
    if((x>=587&&x<=721&&y>=280&&y<=312)||(x>=651&&x<=711&&y>=246&&y<=280)||
      (x>=782&&x<=838&&y>=245&&y<=312)||(x>=470&&x<=907&&y>=771&&y<=803))return true;
    if(inside(x,y,pasture)||(x>=387&&x<=452&&y>=643&&y<=659))return true;
    if(x>=452&&x<=934&&y>=734&&y<=772)return true;
    if(x>=453&&x<=922&&y>=610&&y<734)return true;
    // Terreno aberto da clareira (grama e terra batida entre os caminhos) também é chão.
    // Bancadas, canal, cercas, casas e água já barraram acima; aqui só falta liberar o resto.
    if(clareira.some(poly=>inside(x-footX,y,poly)&&inside(x+footX,y,poly)&&
      inside(x,y-footY,poly)&&inside(x,y+footY,poly)))return true;
    return undefined;
  }
  // Profundidade pelas bases no chão; escadas e caminho em frente ficam livres.
  const fachadasSul=[
    ['coop',447,593,1.26,705],['barn',545,556,1.40,732],
    ['cheese',691,593,1.22,731],['wine',813,584,1.26,730]
  ];
  function imagensDoTerreiro(get){return fachadasSul.map(([id])=>get('arte/fazenda/fachada-'+id+'.png'));}
  const fragments=[
    // Corrimão da frente da ponte leste.
    [469,[[1247,452],[1333,452],[1333,469],[1247,469]]],
    ...pilaresFonte.map(([x,y])=>[y+4,[
      [x-7,y-29],[x-4,y-31],[x+3,y-32],[x+7,y-30],[x+7,y-25],
      [x+5,y-23],[x+5,y-8],[x+8,y-5],[x+8,y],[x+5,y+3],
      [x,y+4],[x-6,y+2],[x-8,y],[x-8,y-5],[x-5,y-8],[x-5,y-23],[x-7,y-25]
    ]]),
    ...cercaPoco.map(([x,y])=>[y,[[x-2,y-18],[x,y-21],[x+2,y-18],[x+2,y],[x-2,y]]]),
    ...cercaPoco.slice(1).flatMap(([x,y],i)=>{
      const [ax,ay]=cercaPoco[i];
      return [7,14].map(altura=>[Math.max(ay,y),[[ax,ay-altura],[x,y-altura],[x,y-altura+3],[ax,ay-altura+3]]]);
    }),
    [placaEstrada.pe,[[1376,465],[1376,431],[1374,428],[1375,423],[1378,420],[1383,422],
      [1384,427],[1381,431],[1384,436],[1392,435],[1395,432],[1400,433],[1402,435],
      [1409,435],[1411,430],[1408,427],[1409,423],[1413,420],[1417,422],[1419,427],
      [1416,431],[1417,464],[1412,467],[1409,465],[1409,461],[1382,461],[1382,465]]],
    [746,[[473,720],[478,720],[478,733],[482,730],[486,729],[486,731],[501,731],[501,726],[506,726],[506,732],[520,732],[524,728],[529,730],[530,732],[538,732],[538,727],[542,727],[543,733],[553,733],[554,723],[560,723],[560,740],[543,744],[529,745],[501,745],[482,745],[473,740]]],
    [485,[[920,449],[926,433],[931,434],[931,445],[979,444],[980,431],[988,430],[989,477],[984,486],[979,487],[979,471],[931,471],[930,485],[924,485]]]
  ];
  function drawSoil(ctx,wet,get,index=0){
    const material=get?.('arte/fazenda/sulcos-do-vale.png');
    if(material){ctx.drawImage(material,(index%4)*38,wet?23:0,38,23,-19,-12,38,23);return;}
    ctx.fillStyle=wet?'#4b3824':'#6e4929';
    ctx.beginPath();ctx.ellipse(0,-1,16,8,0,0,Math.PI*2);ctx.fill();
  }
  function overlay(ctx,get){
    const tex=get('arte/fazenda-solo.png');if(tex)ctx.drawImage(tex,0,0,W,H);
    const vale=get('referencias/vale.webp');if(!vale)return;
    const {left,top,right,bottom}=passarela;
    ctx.save();ctx.scale(W/SW,H/SH);
    const terra=get('arte/fazenda/terra-do-vale.png');
    if(terra)ctx.drawImage(terra,580,325);
    const relvaRemessas=get('arte/fazenda/solo-remessas.png');
    if(relvaRemessas&&get('arte/fazenda/remessas.png'))ctx.drawImage(relvaRemessas,1137,349);
    const terrenoSul=get('arte/fazenda/terreiro-solo.png');
    if(terrenoSul&&imagensDoTerreiro(get).every(Boolean))ctx.drawImage(terrenoSul,475,599);
    const caminho=get('arte/fazenda/caminho-da-horta.png');
    if(caminho)ctx.drawImage(caminho,750,285);
    const terrenoCasa=get('arte/fazenda/moradia-terreno.png');
    const fachadaCasa=get('arte/fazenda/moradia-fachada.png');
    if(terrenoCasa&&fachadaCasa)ctx.drawImage(terrenoCasa,848,99);
    const margem=get('arte/fazenda/margem-do-cais.png');
    if(margem)ctx.drawImage(margem,917,631);
    ctx.fillStyle='rgba(33,27,20,.65)';ctx.fillRect(left+2,bottom,right-left,3);
    // Reaproveita tábuas da ponte do mesmo vale, com seus pregos, veios e luz.
    ctx.drawImage(vale,1261,435,53,25,left,top,right-left,bottom-top);
    ctx.fillStyle='#644421';ctx.fillRect(left,bottom-2,right-left,2);
    const r=rampaNorte;
    // Módulos curtos preservam a escala dos veios e terminam sobre o tablado.
    for(let y=r.top;y<r.bottom;y+=18){
      const h=Math.min(18,r.bottom-y);
      ctx.drawImage(vale,980,641,r.right-r.left,h,r.left,y,r.right-r.left,h);
    }
    ctx.restore();
  }
  // Altura da folhagem ocupada em cada célula de 32 × 36 do atlas.
  const cropTops={grain:[30,23,19,14,10],root:[30,23,22,19,17],vine:[30,23,19,15,12],pumpkin:[30,23,23,19,16]};
  function cropActor(pic,row,stage,x,y,t,sheltered){
    const family=row<2?'grain':row<5?'root':row===11?'pumpkin':'vine';
    // As três raízes no estágio intermediário terminam três pixels acima das demais.
    const registration=family==='root'&&stage===2?3:0,left=x-16,top=y-32+registration;
    const draw=g=>g.drawImage(pic,stage*32,row*36,32,36,left,top,32,36);
    const leafTop=cropTops[family][stage];
    const height=33-leafTop-registration;
    const plant={tipo:family==='grain'?'arvore':'flores',x:left,y:top+leafTop,w:32,h:height,pe:y};
    return {x,y,height,draw(g){
      const wind=globalThis.VentoCidade;
      if(sheltered||stage<2||!wind){draw(g);return;}
      wind.desenhar(g,plant,draw,t,1,1);
    }};
  }
  function render(ctx,s,get,cam,drawSprite,t=0,activePlot=null){
    const actors=roomActors(s,drawSprite,t),pic=get('arte/fazenda-culturas.png'),ref=get('referencias/vale.webp');
    const inCamera=(x,y,pad)=>x+pad>cam.left&&x-pad<cam.right&&y+pad>cam.top&&y-pad<cam.bottom;
    const cerca=get('arte/fazenda/cerca-galinheiro.png');
    if(cerca&&inCamera(535*W/SW,741*H/SH,75)){
      actors.push({x:535*W/SW,y:742*H/SH,height:68,draw(g){
        g.drawImage(cerca,518*W/SW,677*H/SH,cerca.width*W/SW,cerca.height*H/SH);
      }});
    }
    const fachadas=imagensDoTerreiro(get);
    if(fachadas.every(Boolean)&&get('arte/fazenda/terreiro-solo.png')){
      for(const [i,[id,l,baseTop,k,baseFoot]] of fachadasSul.entries()){
        const shifted=s.village?.layout?.[id];
        if(shifted&&i>1)continue;
        const top=baseTop-(shifted?24:0),pe=baseFoot-(shifted?24:0);
        const tex=fachadas[i],w=tex.width*k,h=tex.height*k;
        if(!inCamera((l+w/2)*W/SW,pe*H/SH,Math.max(w,h)))continue;
        actors.push({x:(l+w/2)*W/SW,y:pe*H/SH,height:h,draw(g){
          g.save();g.scale(W/SW,H/SH);
          const stage=stageOf(s,id);
          if(stage===3){
            g.save();globalThis.MudancasRurais?.filter(g,s.village,id);g.drawImage(tex,l,top,w,h);g.restore();
            works.upgrade(g,id,s.village.buildingLevels?.[id]||1,l,top,w,h,t);
            works.badge(g,id,Math.round(portaAnexo(id).x*SW)+(id==='wine'?-31:29),pe-5);
          }else works.site(g,id,supports[2+i],stage);
          g.restore();
        }});
      }
    }
    const fachada=get('arte/fazenda/moradia-fachada.png');
    if(room(s)!=='farmhouse'&&fachada&&inCamera(984*W/SW,300*H/SH,240)){
      actors.push({x:984*W/SW,y:302*H/SH,height:210,draw(g){
        g.save();g.scale(W/SW,H/SH);
        const size=stageOf(s,'pantry')===3?1.32:stageOf(s,'kitchen')===3?1.16:1;
        const l=Math.round(1006-105*size),top=Math.round(300-152*size);
        g.save();globalThis.MudancasRurais?.filter(g,s.village,'farmhouse');
        g.drawImage(fachada,l,top,fachada.width*size,fachada.height*size);g.restore();
        globalThis.CasaAmpliada?.facade(g,s,l,top,size);
        if(stageOf(s,'kitchen')===3)works.badge(g,'kitchen',1054,294);
        if(stageOf(s,'pantry')===3)works.badge(g,'pantry',940,294);
        const job=s.village?.construction?.id;
        if(job==='pantry'||job==='kitchen'){
          const x=job==='pantry'?886:1042;
          works.site(g,job,[x,260,x+57,297],stageOf(s,job));
        }
        const pose=doorPose(s);
        if(pose&&ref){g.translate(l,top);g.scale(size,size);
          g.fillStyle='#2d2018';g.fillRect(93,116,23,36);
          g.drawImage(ref,1023,267,23,36,93,116,Math.max(2,23*(1-pose)),36);
        }
        g.restore();
      }});
    }
    if(ref&&room(s)!=='greenhouse'&&inCamera(1180*W/SW,307*H/SH,155)){
      actors.push({x:1180*W/SW,y:307*H/SH,height:133,draw(g){
        g.save();g.scale(W/SW,H/SH);
        const stage=stageOf(s,'greenhouse');
        if(stage!==3){
          const soil=get('arte/fazenda/terreiro-solo.png');
          g.fillStyle='#687318';g.fillRect(1105,173,123,139);
          if(soil)g.drawImage(soil,55,25,137,96,1101,167,145,146);
          works.site(g,'greenhouse',[1120,194,1243,305],stage);
          g.restore();return;
        }
        globalThis.MudancasRurais?.filter(g,s.village,'greenhouse');
        // A ala de propagação usa as vidraças e tesouras da fachada histórica.
        g.fillStyle='#3b3723';g.fillRect(1195,249,52,58);
        for(let i=0;i<3;i++)g.drawImage(ref,1172,264,18,40,1195+i*17,254,17,49);
        g.fillStyle='#634a2e';g.fillRect(1194,301,54,4);
        g.save();g.translate(1192,190);g.scale(56/91,70/85);
        g.beginPath();g.moveTo(0,27);g.lineTo(45,0);g.lineTo(91,29);g.lineTo(91,85);g.lineTo(0,85);g.closePath();g.clip();
        g.drawImage(ref,1111,180,91,85,0,0,91,85);g.restore();
        g.save();g.beginPath();g.moveTo(1111,206);g.lineTo(1156,179);g.lineTo(1201,208);g.lineTo(1201,304);
        g.lineTo(1115,307);g.closePath();g.clip();g.drawImage(ref,1109,177,96,132,1109,177,96,132);g.restore();
        g.fillStyle='#51462d';g.fillRect(1246,256,3,49);g.fillStyle='#a68354';g.fillRect(1246,257,1,46);
        works.upgrade(g,'greenhouse',s.village.buildingLevels?.greenhouse||1,1112,180,135,125,t);
        g.restore();
      }});
    }
    const shipping=get('arte/fazenda/remessas.png'),sx=1170*W/SW,sy=396*H/SH;
    if(shipping&&inCamera(sx,sy,65))actors.push({x:sx,y:sy,height:45,draw(g){
      g.save();g.scale(W/SW,H/SH);g.fillStyle='#312b185b';
      g.beginPath();g.ellipse(1171,394,30,4,0,0,Math.PI*2);g.fill();
      g.drawImage(shipping,1139,352);g.restore();
    }});
    for(const [foot,outline] of fragments){
      const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      const x=(l+r)/2*W/SW,y=foot*H/SH;
      if(!ref||!inCamera(x,y,120)||!outdoorMask(s,{x,y}))continue;
      actors.push({x,y,height:(foot-top)*H/SH,draw(g){
        g.save();g.scale(W/SW,H/SH);g.beginPath();g.moveTo(...outline[0]);for(const v of outline.slice(1))g.lineTo(...v);
        g.closePath();g.clip();
        if(foot===746){g.beginPath();g.rect(l,top,480-l,bottom-top);g.rect(511,top,28,bottom-top);g.clip();}
        g.drawImage(ref,l,top,r-l,bottom-top,l,top,r-l,bottom-top);
        if(foot===711||foot===746){const clean=get('arte/fazenda-solo.png');if(clean)g.drawImage(clean,l,top,r-l,bottom-top,l,top,r-l,bottom-top);}
        g.restore();
      }});
    }
    if(ref){
      for(const [a,b] of [[[285,712],[338,712]],[[338,712],[372,705]],[[375,704],[400,687]],[[403,627],[403,637]]]){
        const foot=Math.max(a[1],b[1])+5;
        const x=(a[0]+b[0])*.5*W/SW,y=foot*H/SH;
        if(!inCamera(x,y,50))continue;
        actors.push({x,y,height:23,draw(g){
          const left=Math.min(a[0],b[0])-3,top=Math.min(a[1],b[1])-17,width=Math.abs(a[0]-b[0])+7,h=foot-top;
          g.save();g.scale(W/SW,H/SH);g.beginPath();g.moveTo(a[0]-3,a[1]-16);g.lineTo(b[0]+3,b[1]-16);
          g.lineTo(b[0]+3,b[1]+4);g.lineTo(a[0]-3,a[1]+4);g.closePath();g.clip();
          g.drawImage(ref,left,top,width,h,left,top,width,h);g.restore();
        }});
      }
    }
    const expansion=stageOf(s,'expansion');
    if(!room(s)){
      ctx.save();ctx.scale(W/SW,H/SH);
      if(expansion===3&&inCamera(276*W/SW,504*H/SH,120)){
        const soil=get('arte/fazenda/terreiro-solo.png');
        if(soil)ctx.drawImage(soil,30,20,166,70,176,468,192,72);
        else {ctx.fillStyle='#89933a';ctx.fillRect(176,468,192,72);}
      }
      if(inCamera(715*W/SW,450*H/SH,190))globalThis.SoloVivo?.base(ctx,s,t);
      if(s.village)globalThis.GestaoFazenda?.each('drawFarm',ctx,s,t);
      ctx.save();if(s.village?.layout?.barn)ctx.translate(0,-24);
      globalThis.ReservaFeno?.draw(ctx,s,t);ctx.restore();
      if(s.village?.paddock)globalThis.Pastagem?.draw(ctx,s,t);
      ctx.restore();
    }
    if(expansion<3&&inCamera(710*W/SW,493*H/SH,135)){
      ctx.save();ctx.scale(W/SW,H/SH);
      if(!globalThis.SoloVivo)for(const i of [0,1,3,4]){
        const [x,y]=beds[2][i];
        ctx.fillStyle=expansion?'#6a391e99':'#9f803353';ctx.fillRect(x-16,y-8,32,15);
        ctx.fillStyle='#dec07b';ctx.fillRect(x-16,y-9,32,1);
        if(expansion)for(let j=-5;j<7;j+=4){ctx.fillStyle='#452811';ctx.fillRect(x-14,y+j,28,2);}
      }
      works.badge(ctx,'expansion',618,516);ctx.restore();
    }
    const plots=s.village?.plots||[];
    for(let i=0;i<plots.length;i++){
      const c=location(i,s);if(!c||(room(c)&&room(c)!==room(s)))continue;
      const x=Math.round(c.x*W),y=Math.round((c.soilY??c.y)*H),p=plots[i];
      if(!inCamera(x,y,45))continue;
      const wet=p.watered;
      ctx.save();
      if(globalThis.SoloVivo&&c.soilY===undefined){
        ctx.save();ctx.scale(W/SW,H/SH);
        SoloVivo.cell(ctx,s,p,Math.round(c.x*SW),Math.round(c.y*SH),t);
        ctx.restore();ctx.translate(x,y);
      }else{
      ctx.translate(x,y);
      if(c.glassRoom)ctx.scale(.68,.68);
      if(p.tilled){
        if(c.soilY!==undefined){
          ctx.fillStyle=wet?'#292b1c59':'#5a371726';ctx.fillRect(-16,-8,33,15);
          for(let row=-6;row<6;row+=5){ctx.fillStyle=wet?'#392e22':'#5c3a23';ctx.fillRect(-14,row,28,1);}
        }else drawSoil(ctx,wet,get,i);
      }else{
        // A borda de terra firme não usa os sulcos reservados para a enxada.
        ctx.fillStyle='#4c341e50';
        ctx.fillRect(-13,-6,26,13);ctx.fillRect(-16,-3,32,7);
        ctx.fillStyle='#b08a547a';
        ctx.fillRect(-10,-7,18,1);ctx.fillRect(-14,-5,6,1);ctx.fillRect(9,-6,4,1);
        for(let j=0;j<9;j++){
          ctx.fillStyle=j%2?'#b58a54':'#573821';
          ctx.fillRect((j*11+i*7)%25-12,(j*7+i*3)%11-5,j%3+1,1);
        }
        if(i===0){
          ctx.fillStyle='#442a1a';ctx.fillRect(-17,-14,3,15);ctx.fillRect(-20,-15,10,7);
          ctx.fillStyle='#d1a06a';ctx.fillRect(-19,-14,8,5);ctx.fillRect(-16,-9,1,8);
          ctx.fillStyle='#426132';ctx.fillRect(-17,-13,2,2);ctx.fillRect(-15,-12,2,2);
        }
      }
      if(p.fert){ctx.fillStyle='#c39a59';for(const [a,b] of [[-10,-3],[9,1],[6,-5]])ctx.fillRect(a,b,2,1);}
      }
      if(i===activePlot){
        ctx.strokeStyle='#ffdf8c';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(-17,-5);ctx.lineTo(-17,-10);ctx.lineTo(-12,-10);
        ctx.moveTo(17,2);ctx.lineTo(17,7);ctx.lineTo(12,7);
        ctx.moveTo(17,-5);ctx.lineTo(17,-10);ctx.lineTo(12,-10);
        ctx.moveTo(-17,2);ctx.lineTo(-17,7);ctx.lineTo(-12,7);ctx.stroke();
      }
      ctx.restore();
      const row=species.indexOf(p.seed?.replace('item_seed_','')),f=stage(p,globalThis.Aldeia?.cropDays?.(p.seed));
      globalThis.CultivosRurais?.drawCrop(ctx,p,x,y,t);
      if(pic&&row>=0&&f!==null){
        const crop=cropActor(pic,row,f,x,y,t,c.soilY!==undefined);
        if(c.glassRoom){
          const draw=crop.draw;
          crop.draw=g=>{g.save();g.translate(x,y);g.scale(.72,.72);g.translate(-x,-y);draw(g);g.restore();};
        }
        if(c.soilY!==undefined){crop.depthY=y;crop.y=Math.round(c.y*H);}
        actors.push(crop);
      }
    }
    if(room(s)==='greenhouse'&&s.village?.lunar?.lens){
      ctx.save();ctx.scale(W/SW,H/SH);globalThis.ArteLunar?.draw(ctx,s,t);ctx.restore();
    }
    return actors;
  }
  const farmPoint=(area,label,x,y)=>({area,label,x:x/SW,y:y/SH});
  const entries={
    farmhouse:farmPoint('farmhouse','Porta da casa',1006,320),
    greenhouse:farmPoint('greenhouse','Entrada da estufa',1159,318)
  };
  const furniture=[
    farmPoint('bed','Cama',907,227),farmPoint('farmLetter','Carta da fazenda',1047,245),
    farmPoint('chest','Baú da casa',1044,277)
  ];
  const outbuildings=[
    {...farmPoint('animals','Galinheiro',497,717),building:'coop'},
    {...farmPoint('animals','Celeiro',622,744),building:'barn'},
    {...farmPoint('workshop','Queijaria',790,744),building:'cheese'},
    {...farmPoint('workshop','Vinícola',899,741),building:'wine'}
  ];
  function portaAnexo(id,v){
    const p=outbuildings.find(p=>p.building===id);
    if(!v?.layout?.[id])return p;
    if(id==='coop'||id==='barn')return {...p,y:p.y-24/SH};
    return globalThis.ValeSul.world(globalThis.ValeSul.lots(v).find(l=>l.id===id).door);
  }
  const interiorPads={farmhouse:[875,165,1094,302,1006],greenhouse:[1120,186,1243,305,1159]};
  function room(pos){
    if(pos?.village?.farmArea==='south'||pos?.south)return null;
    const x=pos.x*SW,y=pos.y*SH;
    for(const [id,[l,t,r,b]] of Object.entries(interiorPads))
      if(x>l+3&&x<r-3&&y>=t+2&&y<b-1)return id;
    return null;
  }
  // A malha de caminhada varia apenas com os cômodos acessíveis.
  function layoutFor(s){
    const built=s.village?.homesBuilt||[];
    return (built.includes('greenhouse')||room(s)==='greenhouse'?1:0)|
      (built.includes('kitchen')?2:0)|(built.includes('pantry')?4:0)|(glassWing(s)<<3);
  }
  const wings=[
    {bit:2,area:'kitchen',label:'Cozinha da casa',x:1040,y:201,rect:[1012,165,82,41]},
    {bit:4,area:'pantry',label:'Despensa',x:930,y:269,rect:[875,244,75,58]}
  ];
  function shellClear(x,y,opened,layout){
    for(const [id,[l,top,r,b,cx]] of Object.entries(interiorPads)){
      if(x<l-3||x>r+3||y<top-3||y>b+14)continue;
      if(y>=b-3-footY&&(hitsSupport(x,y,l,b-3,cx-13,b+1)||hitsSupport(x,y,cx+13,b-3,r,b+1)))return false;
      if(y>=b-3)return true;
      if(id==='greenhouse'&&!(layout&1))return false;
      if(id==='farmhouse'){
        if(!opened)return false;
        for(const {bit,rect:[l,t,w,h]} of wings)
          if(!(layout&bit)&&hitsSupport(x,y,l,t,l+w,t+h))return false;
      }
      if(x-footX<l||x+footX>r||y-footY<top+4)return false;
      if(id==='greenhouse'){
        const wing=(layout>>3)&3,w=wing?11:18,h=wing?7:11;
        if((glassBeds[wing]||greenhouseBeds).some(([gx,gy])=>hitsSupport(x,y,gx-w,gy-h,gx+w+1,gy+h-1))||
          hitsSupport(x,y,1185,186,1235,197)||!wing&&hitsSupport(x,y,1230,243,1240,248))return false;
      }
      if(id==='farmhouse'&&homeContents.some(([,px,py,,half,depth])=>hitsSupport(x,y,px-half,py-depth,px+half,py)))return false;
      return true;
    }
    return undefined;
  }
  const opening=new WeakMap(),closing=new WeakMap(),entered=new WeakSet();
  function openHouse(s,instant=false){
    if(!s.village)return;closing.delete(s);
    if(!s.village.farmHouseDoor){s.village.farmHouseDoor=true;opening.set(s,instant?-Infinity:performance.now());}
    else if(instant)opening.delete(s);
  }
  function isOpen(s){return !!s.village?.farmHouseDoor&&performance.now()-(opening.get(s)??-Infinity)>=420;}
  function watchDoor(s){
    if(s.village?.glassRoom&&room(s)!=='greenhouse')s.village.glassRoom=0;
    if(!s.village?.farmHouseDoor)return;
    if(room(s)==='farmhouse')entered.add(s);
    if(entered.has(s)&&s.y*SH>311){
      entered.delete(s);s.village.farmHouseDoor=false;closing.set(s,performance.now());opening.delete(s);
    }
  }
  function doorPose(s){
    return s.village?.farmHouseDoor?Math.min(1,(performance.now()-(opening.get(s)??-Infinity))/420):
      Math.max(0,1-(performance.now()-(closing.get(s)??-Infinity))/350);
  }
  function spots(s,base){
    const inside=room(s);
    if(inside==='farmhouse')return [...homeTargets(s),{...entries.farmhouse,label:'Sair da casa',leaving:true}];
    if(inside==='greenhouse'){
      const rows=(s.village?.plots||[]).map((_,i)=>location(i,s)).filter(p=>p&&room(p)==='greenhouse');
      return [...rows,farmPoint('buildings','Bancada de mudas · obras',1210,glassWing(s)?199:203),{...entries.greenhouse,label:'Sair da estufa',leaving:true}];
    }
    const estufa=stageOf(s,'greenhouse')===3?entries.greenhouse:
      {...entries.greenhouse,label:stageOf(s,'greenhouse')?'Estufa · em obras':'Estufa · projeto'};
    const expansion=stageOf(s,'expansion')===3?[]:[farmPoint('buildings','Ampliar o terreno',618,519)];
    return base.filter(p=>!['bed','chest'].includes(p.area)).map(p=>p.area==='plots'?(room(current(s))?location(0):current(s)):p)
      .concat(farmPoint('well','Poço · abastecer',620,282),entries.farmhouse,estufa,expansion,outbuildings.filter(p=>!s.village?.layout?.[p.building]||['coop','barn'].includes(p.building)).map(p=>portaAnexo(p.building,s.village)).map(p=>!s.village?.homesBuilt?.includes(p.building)?{...p,area:'buildings',label:p.label+' · '+(s.village?.construction?.id===p.building?'em obras':'projeto')}:{...p,area:'anexo:'+p.building,label:'Entrar · '+p.label}));
  }
  function homeTargets(s){
    const layout=s?layoutFor(s):0;
    const available=furniture.concat(wings.filter(w=>layout&w.bit).map(w=>farmPoint(w.area,w.label,w.x,w.y)));
    if(layout&2&&s?.village?.home)available.push(farmPoint('domestic','Geladeira · ingredientes',1077,198));
    if(s?.village?.home&&globalThis.CasaAmpliada?.rooms(s).includes('hall'))
      available.push(farmPoint('homeDoor:hall','Hall da casa',957,199));
    return available;
  }
  function innerTarget(area,s){return homeTargets(s).find(p=>p.area===area);}
  // Pés, altura visual e base de contato dos móveis, no mesmo piso da soleira.
  const homeContents=[
    // O lado direito e o pé da cama abrem para o corredor da porta.
    ['bed',907,212,54,24,37],['cupboard',950,184,35,13,10],
    ['fireplace',989,191,42,19,12],['kitchen_counter',1040,187,34,25,12],
    ['cupboard',1078,184,35,13,10],['cupboard',898,277,38,13,12],
    ['table',1041,231,32,24,16],['chair',1079,231,24,8,8],
    ['chest_closed',1072,278,29,15,14]
  ];
  function roomActors(s,drawSprite,t){
    if(room(s)==='greenhouse'){
      if(glassWing(s))return [];
      const x=1235*W/SW,y=248*H/SH;
      return [{x,y,height:21,draw:g=>drawSprite(g,'barrel_keyart_v4',x,y,21)}];
    }
    if(room(s)!=='farmhouse')return [];
    const layout=layoutFor(s);
    return homeContents.filter(([,x,y])=>!wings.some(({bit,rect:[l,t,w,h]})=>
      !(layout&bit)&&x>=l&&x<l+w&&y>=t&&y<t+h)).map(([key,x,y,height])=>{
      const fridge=key==='cupboard'&&x===1078&&globalThis.CasaAmpliada;
      x*=W/SW;y*=H/SH;
      return {x,y,height,draw(g){
        if(fridge){fridge.fridge(g,x,y,s);return;}
        if(globalThis.InterioresJogo)InterioresJogo.houseItem(g,key,x,y,height,t);
        else drawSprite(g,key,x,y,height);
        if(key==='table'){
          g.fillStyle='#70502f';g.fillRect(x+1,y-25,12,7);
          g.fillStyle='#eddbad';g.fillRect(x+1,y-25,12,6);
          g.fillStyle='#ae8e62';g.fillRect(x+3,y-24,2,1);g.fillRect(x+9,y-24,2,1);
          g.fillStyle='#9b4231';g.fillRect(x+6,y-23,3,3);
          globalThis.CasaAmpliada?.dinner(g,x-11,y-23,s);
        }
      }};
    });
  }
  function reveal(ctx,s,get,drawSprite){
    const id=room(s),pic=get('referencias/vale.webp');
    if(!id)return;
    const home=id==='farmhouse',[l,top,r,b,cx]=interiorPads[id];
    ctx.save();ctx.scale(W/SW,H/SH);
    if(home){
      const fachada=get('arte/fazenda/moradia-fachada.png');
      if(fachada)ctx.drawImage(fachada,83,165,41,29,cx-23,b+1,46,33);
    }
    const poly=home?[[908,196],[929,189],[932,172],[958,167],[971,180],[1031,145],[1041,146],[1114,189],[1117,304],[908,305]]:
      [[1107,208],[1157,174],[1205,206],[1211,311],[1106,311]];
    if(pic&&!home){
      ctx.save();ctx.beginPath();ctx.moveTo(...poly[0]);for(const v of poly.slice(1))ctx.lineTo(...v);ctx.closePath();ctx.clip();
      for(let yy=140;yy<=310;yy+=23)for(let xx=l-19;xx<r+19;xx+=31)ctx.drawImage(pic,268,606,31,23,xx,yy,31,23);
      ctx.restore();
    }
    const modular=home&&globalThis.InterioresJogo;
    if(modular)modular.houseFloor(ctx,l,top,s.hour);
    else{
      ctx.fillStyle=home?'#533820':'#4a523e';ctx.fillRect(l-4,top-19,r-l+8,b-top+22);
    }
    ctx.save();ctx.beginPath();ctx.rect(l,top,r-l,b-top);ctx.clip();
    if(home){
      if(!modular){
        for(let y=top;y<=b+32;y+=32){
          const offset=(y-top)%64===0?17:0;
          for(let x=l-offset;x<r;x+=34)drawSprite(ctx,'ground_deck',x+17,y,32,0,34);
        }
        // Passadeira no lado de uso da cama. Não cria um obstáculo físico.
        ctx.fillStyle='#483528';ctx.fillRect(883,208,49,23);
        ctx.fillStyle='#53633b';ctx.fillRect(884,209,47,21);
        ctx.fillStyle='#c9ae70';ctx.fillRect(886,211,43,17);
        ctx.fillStyle='#727844';ctx.fillRect(887,212,41,15);
        for(let x=887;x<930;x+=4){ctx.fillStyle='#cea871';ctx.fillRect(x,231,2,2);}
        drawSprite(ctx,'rug',1048,240,34,0,76);
      }
      const layout=layoutFor(s);
      for(const {bit,rect:[x,y,w,h]} of wings){
        if(layout&bit){
          if(bit===4&&!modular){
            drawSprite(ctx,'rug',921,281,30,0,48);
            drawSprite(ctx,'barrel_keyart_v4',889,298,19);
          }
          continue;
        }
        ctx.fillStyle='#35261f';ctx.fillRect(x,y,w,h);
        ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
        for(let dy=0;dy<h;dy+=21)for(let i=0;i<w;i+=17)
          drawSprite(ctx,'wall_plank',x+i+8.5,y+dy+22,22,0,17);
        ctx.fillStyle='#2b160d55';ctx.fillRect(x,y,w,h);ctx.restore();
        for(const dy of [4,h-9]){
          ctx.fillStyle='#39251b';ctx.fillRect(x,y+dy,w,7);
          ctx.fillStyle='#976539';ctx.fillRect(x,y+dy,w,4);
          ctx.fillStyle='#d69c57';ctx.fillRect(x,y+dy,w,1);
          for(let i=4;i<w;i+=16){ctx.fillStyle='#43332b';ctx.fillRect(x+i,y+dy+1,2,2);}
        }
      }
    }else{
      // Lajes úmidas entre os caixotes. A largura útil do corredor permanece visível.
      ctx.fillStyle='#696955';ctx.fillRect(l,top,r-l,b-top);
      for(let row=0,y=top;y<b;y+=28,row++)for(let x=l;x<r;x+=28){
        drawSprite(ctx,((x-l)/28+row)%3===0?'floor_c':'floor_b',x+14,y+28,28,0,28);
      }
      ctx.fillStyle='#93a87a25';ctx.fillRect(l,top,r-l,b-top);
      const wing=glassWing(s);
      if(wing===2){
        ctx.fillStyle='#274a4a';ctx.fillRect(1125,249,112,4);
        ctx.fillStyle='#68bac4';ctx.fillRect(1126,250,110,2);
        for(const x of [1135,1161,1201,1227]){
          ctx.fillStyle='#4b342a';ctx.fillRect(x-3,247,7,8);
          ctx.fillStyle='#f6be5e';ctx.fillRect(x-2,248,5,6);
          ctx.fillStyle='#357092';ctx.fillRect(x-1,249,3,3);
        }
      }
      for(const [gx,gy] of glassBeds[wing]){
        ctx.save();
        if(wing){ctx.translate(gx,gy);ctx.scale(.68,.68);ctx.translate(-gx,-gy);}
        ctx.fillStyle='#4c493a';ctx.fillRect(gx-17,gy-9,38,21);
        ctx.fillStyle='#795836';ctx.fillRect(gx-18,gy-11,37,21);
        ctx.fillStyle='#523b29';ctx.fillRect(gx-16,gy-9,33,16);
        drawSprite(ctx,'ground_soil',gx,gy+7,16,0,33);
        ctx.fillStyle='#b39360';ctx.fillRect(gx-18,gy-11,37,1);
        ctx.fillRect(gx-18,gy+7,37,1);ctx.fillStyle='#503d2d';
        ctx.fillRect(gx-16,gy+8,1,1);ctx.fillRect(gx+16,gy+8,1,1);
        // Etiquetas pequenas de madeira identificam cada bancada de cultivo.
        ctx.fillStyle='#59432c';ctx.fillRect(gx+13,gy-14,5,5);
        ctx.fillStyle='#d6bd83';ctx.fillRect(gx+14,gy-13,3,2);
        ctx.restore();
      }
      ctx.fillStyle='#c5e5c415';ctx.beginPath();ctx.moveTo(l+7,top+4);ctx.lineTo(l+14,top+4);ctx.lineTo(r-5,b);ctx.lineTo(r-13,b);ctx.fill();
      // Nervuras da estrutura de vidro repetem o desenho do telhado da estufa.
      ctx.fillStyle='#c8ddaf62';
      for(const x of [1134,1160,1186,1212,1237])ctx.fillRect(x,top+3,1,b-top-4);
      ctx.fillStyle='#dce8bf45';ctx.fillRect(l+3,top+38,r-l-6,1);
    }ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(l,top-19,r-l,24);ctx.clip();
    if(!modular)for(let x=l;x<r;x+=17){
      if(home){
        drawSprite(ctx,'wall_plank',x+8.5,top+4,22,0,17);
      }else if(pic){
        ctx.drawImage(pic,1115,265,27,20,x,top-16,17,19);
      }
    }
    ctx.restore();
    if(home&&s.village?.home&&globalThis.CasaAmpliada?.rooms(s).includes('hall')){
      ctx.fillStyle='#34232a';ctx.fillRect(944,182,26,12);
      for(let i=0;i<4;i++){
        ctx.fillStyle='#bf8740';ctx.fillRect(945,183+3*i,24,2);
        ctx.fillStyle='#f5c67e';ctx.fillRect(945,183+3*i,24,1);
      }
    }
    if(!home){
      if(s.village?.buildingLevels?.greenhouse>=2){
        const wing=glassWing(s);
        ctx.fillStyle='#34291f';ctx.fillRect(1189,171,47,14);
        ctx.fillStyle=['#487342','#aa5934','#26757c'][wing];ctx.fillRect(1190,172,45,12);
        ctx.fillStyle='#ffefa9';ctx.font='bold 7px sans-serif';ctx.textAlign='center';
        ctx.fillText(['Entrada','Oeste','Leste'][wing],1213,181);
      }
      // Bancada rasa de repicagem na parede norte, com bandeja e mudas distintas.
      drawSprite(ctx,'table',1210,197,23,0,52);
      for(const [x,h] of [[1192,5],[1199,8],[1206,6]]){
        ctx.fillStyle='#704c34';ctx.fillRect(x-2,183,5,4);
        ctx.fillStyle='#ae754c';ctx.fillRect(x-3,182,7,2);
        ctx.fillStyle='#567143';ctx.fillRect(x,182-h,1,h);
        ctx.fillStyle='#839459';ctx.fillRect(x-2,183-h,3,2);ctx.fillRect(x+1,181-h,2,2);
      }
      ctx.fillStyle='#56462e';ctx.fillRect(1215,183,13,4);ctx.fillStyle='#b19d65';ctx.fillRect(1216,183,11,1);
      for(let x=1218;x<1226;x+=3){ctx.fillStyle='#91a366';ctx.fillRect(x,181,2,2);}
      for(const x of [1128,1155,1182,1210,1236]){
        ctx.fillStyle='#54675b';ctx.fillRect(x,top-18,2,21);
        ctx.fillStyle='#aeae8a';ctx.fillRect(x,top-17,1,18);
      }
    }
    if(home&&!modular){
      drawSprite(ctx,'window_wood',927,top+1,18);drawSprite(ctx,'rug',cx,b-6,28,0,42);
      ctx.fillStyle='#513724';ctx.fillRect(970,188,38,7);
      ctx.fillStyle='#9d7155';ctx.fillRect(971,189,36,4);
      // A prateleira fica na parede, fora da área em que o personagem circula.
      const sx=1027,sy=top-12;
      ctx.fillStyle='#503923';ctx.fillRect(sx,sy,24,3);ctx.fillRect(sx+2,sy+3,2,2);
      ctx.fillRect(sx+20,sy+3,2,2);ctx.fillStyle='#b28758';ctx.fillRect(sx,sy,24,1);
      for(const [dx,color,h] of [[3,'#a46846',5],[10,'#a29c7e',4],[17,'#678276',6]]){
        ctx.fillStyle='#4e4736';ctx.fillRect(sx+dx,sy-h,5,h);
        ctx.fillStyle=color;ctx.fillRect(sx+dx+1,sy-h,3,h-1);ctx.fillRect(sx+dx+1,sy-h-1,3,1);
      }
    }
    if(modular){ctx.restore();return;}
    ctx.fillStyle=home?'#805f3b':'#777c5c';ctx.fillRect(l-4,top,4,b-top);
    ctx.fillRect(r,top,4,b-top);ctx.fillRect(l,b-3,cx-l-13,4);ctx.fillRect(cx+13,b-3,r-cx-13,4);
    ctx.fillStyle=home?'#bd9660':'#a29878';ctx.fillRect(l-1,top,1,b-top-2);ctx.fillRect(r,top,1,b-top-2);
    ctx.fillRect(l,b-3,cx-l-13,1);ctx.fillRect(cx+13,b-3,r-cx-13,1);
    ctx.fillStyle=home?'#96734b':'#837961';ctx.fillRect(cx-13,b-2,26,4);
    ctx.fillStyle=home?'#d2aa72':'#b3a683';ctx.fillRect(cx-13,b,26,1);
    ctx.restore();
  }
  const smallStock=key=>key==='chicken'||key==='duck'||key==='rabbit';
  function animalClear(x,y,actor,s){
    const px=x*SW,py=y*SH;
    if(smallStock(actor.key))return px>=482&&px<=535&&py>=715&&py<=735;
    return (inside(px,py,pasture)||!!(s&&globalThis.Pastagem?.contains(s,px,py)))&&clearance(x,y,false,7,s)!==false;
  }
  function residents(s,actors,anexo=null){
    const herd=s.village?.herd||{},remaining=new Set(Object.keys(herd));
    const night=s.hour>=18||s.hour<6||s.village?.weather==='Tempestade';
    const roster=[];
    for(const a of actors){
      if(a.kind!=='animal'){if(!anexo)roster.push(a);continue;}
      const id=a.bodyId||Array.from(remaining).find(k=>k.split('#')[0]==='animal_'+a.key);
      if(!remaining.delete(id))continue;
      const shelter=smallStock(a.key)?'coop':'barn';
      const indoors=night&&s.village.homesBuilt?.includes(shelter);
      if(indoors?anexo?.id===shelter:!anexo)roster.push(a);
    }
    if(!anexo||!roster.length)return roster;
    const places=Object.values(anexo.repouso),coop=anexo.id==='coop';
    if(roster.length>(coop?4:6)){
      // Os apoios permanecem distintos quando a segunda ala está cheia.
      const stalls=coop?
        [[139,41],[168,40],[197,41],[226,40],[146,65],[175,67],[205,65],[234,67],[91,86],[121,89],[154,90],[186,90]]:
        [[38,33],[85,34],[156,33],[202,34],[260,33],[310,34],[40,60],[87,61],[155,60],[202,61],[264,60],[315,61],[125,104],[172,104],[220,104],[331,103]];
      return roster.map((a,i)=>{
        const [x,y]=stalls[i%stalls.length],pos=globalThis.AnexosFazenda.ponto(anexo,x,y);
        const b=globalThis.Rebanho.shelter(a,s,pos.x*W,pos.y*H,i%2?-1:1,true);
        b.height=Math.min(b.height,coop?24:32);
        return b;
      });
    }
    const used=new Set(),slots=roster.map(a=>{
      let slot=Math.max(0,places.indexOf(anexo.repouso[a.key]));
      const capacity=coop?4:places.length*2;
      while(used.size<capacity&&used.has(slot))slot=(slot+1)%capacity;
      used.add(slot);return slot;
    });
    return roster.map((a,i)=>{
      const slot=slots[i],index=slot%places.length,[x,y,dx]=places[index];
      const pair=coop||used.has(index+places.length);
      const pos=globalThis.AnexosFazenda.ponto(anexo,
        coop?x-32+slot%2*43:x+(pair?(slot===index?-22:27):0),
        coop?y+7+Math.floor(slot/2)*25:y+(pair?(slot===index?-8:0):1));
      return globalThis.Rebanho.shelter(a,s,pos.x*W,pos.y*H,dx,pair);
    });
  }
  function clipExterior(ctx,s){
    const inside=room(s);if(!inside)return;
    const [l,top,r,b]=interiorPads[inside];ctx.beginPath();ctx.rect(0,0,W,H);
    ctx.rect((l-8)*W/SW,(top-61)*H/SH,(r-l+16)*W/SW,(b-top+65)*H/SH);ctx.clip('evenodd');
  }
  function outdoorMask(s,m){
    const id=room(s);
    return !(Math.abs(m.x/(W/SW)-1010)<48&&Math.abs(m.y/(H/SH)-306)<6||
      id==='greenhouse'&&Math.abs(m.x/(W/SW)-1156)<30&&Math.abs(m.y/(H/SH)-307)<5);
  }
  const letter='Bem-vindo a Cindar’s Hope. Se lê isto, a terra agora é sua. Procure Corvus, no templo da cidade. Ele guarda o que eu não pude contar.';
  const api={init(){},presets:[],preset(){},actions(){return [];},info(s,area){return area==='farmLetter'?[letter]:[];},
    act(s,id){if(id!=='farm:letter')return null;s.village.flags.letter_read=true;return 'Carta da fazenda lida.';},residents,animalClear,watchDoor,clipExterior,outdoorMask,room,reveal,spots,innerTarget,entries,isOpen,openHouse,current,location,nearestPlot,stage,clearance,overlay,drawSoil,render,species};
  api.layoutFor=layoutFor;
  api.stageOf=stageOf;
  api.portaAnexo=portaAnexo;
  api.escala=escala;
  globalThis.FazendaVisual=api;
  if(typeof module!=='undefined')module.exports=api;
})();
