/* Fazenda desenhada na escala da referência de 1500 × 1000. */
(() => {
  'use strict';
  const W=1536,H=1024,SW=1500,SH=1000;
  const cabana=globalThis.PlantaCabana||(typeof require==='function'&&require('./planta-cabana.js'));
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
  const glass=globalThis.EstufaVisual||(typeof require==='function'&&require('./estufa-visual.js'));
  const glassBeds=glass.beds;
  const glassWing=s=>s.village?.glassRoom||0;
  function location(i,s){
    const p=s?.village?.plots?.[i];
    if((p?.area||'farm')!==(s?.village?.farmArea||'farm'))return null;
    if(p?.zone==='free')return {...farmPoint('plots','Canteiro '+(i+1),p.x,p.y),index:i,...(p.area==='south'?{south:true}:{})};
    const built=s?.village?.homesBuilt?.filter(id=>id==='greenhouse'||id==='expansion')||[];
    const offset=p?.slot??(i-10),which=p?.zone||built[Math.floor(offset/4)];
    if(offset>=0&&which==='greenhouse'){
      const slot=p?.slot??offset%4,wing=glass.wingFor(slot);
      if(wing!==glassWing(s))return null;
      const pos=glassBeds[wing][slot-glass.start[wing]];if(!pos)return null;
      const [x,y]=pos;
      return {...farmPoint('plots','Canteiro da estufa '+(slot+1),x,y+20),index:i,soilY:y/SH,glassRoom:wing};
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
    const age=p.age+(p.progress||0)/100;
    if(!(age>0))return 0;
    return p.age>=days?4:Math.min(3,Math.ceil(3*age/days));
  }
  const supports=[
    [922,257,1100,301],[1118,269,1197,308], // moradia, estufa
    [455,671,540,705],[563,675,684,732],[708,683,801,731],[824,668,930,730],
    [925,460,985,485],[1033,459,1074,483],[1101,459,1149,482],
    [901,372,938,390],[964,373,1011,391],[1071,370,1119,389],
    [1142,381,1163,393],[1163,380,1200,396]
  ];
  const escala=2;
  const footX=8*SW/(W*escala),footY=4*SH/(H*escala);
  function hitsSupport(x,y,l,t,r,b){
    const dx=Math.max(l-x,0,x-r),dy=Math.max(t-y,0,y-b);
    return (dx/footX)**2+(dy/footY)**2<1;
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
  const placaEstrada={l:1379,r:1414,pe:465};
  const acessoPlaca=[[1362,450],[1425,447],[1431,462],[1420,472],[1409,476],
    [1390,479],[1371,473],[1363,464]];
  // Áreas abertas medidas sobre vale.webp: quintal das bancadas (abaixo dos barris e vasos
  // da frente da casa), entorno dos canteiros e a faixa entre canteiros e celeiros.
  // Silhuetas inteiras medidas em vale.webp (caixa, banca, quadro, chaleiras; bancada, forja, caldeirão).
  const posto={x:560,y:572};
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
    if(layout&32)return glass.clear(x,y,(layout>>3)&3,hitsSupport);
    const nova=cabana?.ativa(s);
    if(nova&&x>=885&&x<=1116&&y>=120&&y<=316){
      const dentro=cabana.livre(s,x,y,opened);
      if(dentro!==undefined)return dentro;
    }
    if(s?.village&&globalThis.PaisagismoRural?.blocked(s.village,x,y))return false;
    if(globalThis.FazendaComponentes?.bloqueia(x,y,footX,footY,s))return false;
    const shell=shellClear(x,y,opened,layout,nova);if(shell!==undefined)return shell;
    if(s?.village){
      if(globalThis.PomarRural?.blocked(s.village,x,y,'farm')||globalThis.ArvoresRurais?.blocked(s,x,y)||globalThis.Pastagem?.blocked(s,x,y))return false;
      if(globalThis.Pastagem?.opening(s,x,y))return true;
      if(s.village.homesBuilt?.includes('expansion')&&x>=176&&x<=368&&y>=468&&y<=541)return true;
    }
    // A máscara estática do casarão antigo cobria a relva dos dois lados
    // da cabana. Respeitar primeiro a planta atual e os objetos do jardim.
    if(nova&&x>=900&&x<=1113&&y>=220&&y<=316)return true;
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
    const quintal=s?.village?.cabana&&(globalThis.OficinaQuintal||require('./oficina-quintal.js')).blocked;
    if(quintal&&quintal(s,x,y))return false;
    if(!quintal&&x>890&&x<1210&&y>340&&y<500&&corposBancadas.some(box=>hitsSupport(x,y,...box)))return false;
    const moved=s?.village?.layout;
    for(let i=0;i<supports.length;i++){
      if(quintal&&i>=6)break;
      if(nova&&i===0)continue;
      const box=supports[i];
      if(x<box[0]-footX||x>box[2]+footX||i===4&&moved?.cheese||i===5&&moved?.wine)continue;
      const dy=(i===2&&moved?.coop||i===3&&moved?.barn)?24:0;
      if(hitsSupport(x,y+dy,box[0],box[1],box[2],box[3]))return false;
    }
    if(hitsSupport(x,y,699,473,727,559))return false;
    if(hitsSupport(x,y,posto.x-20,posto.y-15,posto.x+20,posto.y-3))return false;
    if(x>=336&&x<=589&&y>=333&&y<=540){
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
  function drawSoil(ctx,wet,get,index=0){
    const material=get?.('arte/fazenda/sulcos-do-vale.png');
    if(material){ctx.drawImage(material,(index%4)*38,wet?23:0,38,23,-19,-12,38,23);return;}
    ctx.fillStyle=wet?'#4b3824':'#6e4929';
    ctx.beginPath();ctx.ellipse(0,-1,16,8,0,0,Math.PI*2);ctx.fill();
  }
  // O recorte do casarão antigo terminava em degraus sobre o primeiro vaso.
  // Recompõe o jardim uma vez por textura sazonal, sem ler pixels de file://.
  const gardens=new WeakMap();
  function sideGarden(ctx,vale){
    if(typeof document==='undefined')return;
    let garden=gardens.get(vale);
    if(!garden){
      garden=document.createElement('canvas');garden.width=100;garden.height=189;
      const g=garden.getContext('2d');
      g.translate(-1014,-159);g.imageSmoothingEnabled=false;
      // Torrões da mesma campina em sentidos alternados, preservando a escala.
      for(let j=0;j<4;j++){
        g.save();g.translate(1014,159+j*55);
        if(j%2){g.translate(100,0);g.scale(-1,1);}
        g.drawImage(vale,474,327,100,55,0,0,100,55);g.restore();
      }
      const hash=(x,y)=>((Math.imul(x,19349663)^Math.imul(y,73856093))>>>0)%101/101;
      const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      // Os caixilhos e a varanda projetam uma sombra curta sobre a relva.
      const shade=g.createLinearGradient(1073,0,1114,0);
      shade.addColorStop(0,'#2220049c');shade.addColorStop(.42,'#2627000a');
      shade.addColorStop(.69,'#26270000');shade.addColorStop(1,'#132309b5');
      px(shade,1064,183,50,106);
      // A terra batida se mistura com o caminho ao pé da escada.
      for(let y=293;y<348;y++){
        const x=Math.round(1040+Math.max(0,336-y)*.7);
        for(let u=-12;u<=12;u++){
          const n=hash(u,y),edge=Math.abs(u)+n*6;
          g.globalAlpha=Math.max(0,1-edge/14)*Math.min(1,(y-293)/12);
          px(n<.2?'#93621e':n<.7?'#ce9131':'#d5ab50',x+u,y,1,1);
        }
      }
      g.globalAlpha=1;
      for(const [x,y] of [[1032,319],[1039,323],[1071,299],[1080,294],[1092,288],[1105,274],[1086,250],[1104,224]]){
        for(let i=-6;i<=6;i+=2){
          const b=y+Math.round(hash(i,x)*5);
          px('#334618',x+i,b,3,3);px('#70872a',x+i,b-2,2,4);px('#b1bb4e',x+i+1,b-2,1,2);
          if(i%6===0){px('#f4d388',x+i,b-4,3,2);px('#fff0cd',x+i+1,b-5,1,2);}
        }
      }
      // Máscara irregular. Deixa os três vasos originais inteiros e dissipa
      // a borda até o caminho, inclusive onde a fachada antiga cortava o chão.
      g.globalCompositeOperation='destination-out';g.fillStyle='#000';
      for(let y=159;y<348;y++)for(let x=1014;x<1114;x++){
        const pot=Math.min(Math.hypot(x-1076,y-322),Math.hypot(x-1098,y-322))-16;
        const left=y<287?1057:Math.max(1014,1057-(y-287)*2);
        const d=Math.min(x-left,1114-x,348-y,y-159,pot*2);
        if(d>10)continue;
        g.globalAlpha=Math.min(1,Math.max(0,1-d/9+(hash(x,y)-.5)*.24));
        g.fillRect(x,y,1,1);
      }
      gardens.set(vale,garden);
    }
    ctx.drawImage(garden,1014,159);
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
    if(terrenoCasa&&fachadaCasa){
      ctx.drawImage(terrenoCasa,848,99);
      ctx.drawImage(vale,1066,307,42,29,1066,307,42,29);
      sideGarden(ctx,vale);
    }
    const margem=get('arte/fazenda/margem-do-cais.png');
    if(margem)ctx.drawImage(margem,917,631);
    if(globalThis.OficinaQuintal?.jogo){OficinaQuintal.jogo.solo(ctx);ctx.restore();return;}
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
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  // O nó é fixo. Só as duas pontas de tecido se movem com a brisa.
  const harvestBands=['#648749','#d75d32','#993e52','#7891a5'];
  const trimPosition={coop:[14,58],barn:[17,89],wine:[17,68],cheese:[21,78]};
  const archOffsets=Array.from({length:12},(_,i)=>Math.round(Math.sin((i+1)*Math.PI/13)*15)+3);
  function sheaf(g,x,y,season,t,ears=3){
    const tie=harvestBands[season],sway=Math.round(Math.sin(t*2.4+x*.15));
    const px=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h);};
    const dark='#462718',straw=season===3?'#c59258':'#eca83b',sun=season===3?'#efd59c':'#ffe697';
    for(let j=0;j<ears;j++){
      const root=j===0?0:j===1?-4:4;
      const top=j===0?-9:-6;
      for(let i=0;i<3;i++){
        const u=Math.round(root*(1-i*.26)),v=top+i*3;
        px(dark,u-2,v,5,5);px(straw,u-1,v,3,3);
        px(sun,u-1,v,2,1);px('#9a5424',u+1,v+2,1,1);
      }
    }
    for(const dir of [-1,1]){
      for(let i=0;i<4;i++){
        const u=dir*i+(i>1?sway:0),v=i*2+2;
        px(dark,u-1,v,4,3);px(tie,u,v,2,2);
      }
    }
    px(dark,-4,0,9,4);px(tie,-3,1,7,2);px(sun,-1,1,2,1);
    if(season===3)px('#edf5e5',-2,-10,4,2);
  }
  // A escultura conserva o vão entre os dois arcos. A água o atravessa.
  function spring(g,t){
    g.save();g.scale(W/SW,H/SH);g.translate(249,340);
    const pulse=.5+.5*Math.sin(t*2.2);
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      for(let i=0;i<12;i++){
        const x=archOffsets[i],y=-18+i*3;
        g.fillStyle='#243235';g.fillRect(x-3,y-2,8,6);
        g.fillStyle='#787966';g.fillRect(x-2,y-1,6,4);
        g.fillStyle='#d2c58a';g.fillRect(x-2,y-1,4,1);
        g.fillStyle='#25555b';g.fillRect(x-2,y,2,2);
        if((i+Math.floor(t*4))%6<2){g.fillStyle='#92f7e5';g.fillRect(x-2,y,2,2);}
      }
      g.restore();
    }
    const y=Math.round(-6+pulse*3);
    g.fillStyle='#05394f';g.fillRect(-4,y+2,9,8);g.fillRect(-2,y-1,5,13);
    g.fillStyle='#39c4c9';g.fillRect(-1,y,3,11);g.fillRect(-3,y+3,7,6);
    g.fillStyle='#dbfff0';g.fillRect(-2,y+4,2,3);g.fillRect(0,y-3,1,4);
    for(let i=0;i<5;i++){
      const phase=(t*.35+i*.2)%1;
      g.globalAlpha=Math.sin(phase*Math.PI);
      g.fillStyle='#befff0';g.fillRect(Math.round((i-2)*13+Math.sin(phase*6)*3),Math.round(65-phase*33),2,2);
    }
    g.restore();
  }
  function render(ctx,s,get,cam,drawSprite,t=0,activePlot=null,field=s){
    const actors=roomActors(s,drawSprite,t),pic=get('arte/fazenda-culturas.png'),ref=get('referencias/vale.webp');
    if(cabana?.ativa(s)&&room(s)==='farmhouse')return actors;
    const inCamera=(x,y,pad)=>x+pad>cam.left&&x-pad<cam.right&&y+pad>cam.top&&y-pad<cam.bottom;
    if(!s.village?.inGreenhouse){
    const season=globalThis.AtmosferaRural?.season?.(s.day||1)??0,wind=reducedMotion?.matches?0:t;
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
            const trim=trimPosition[id];
            sheaf(g,Math.round(l+k*trim[0]),Math.round(top+k*trim[1]),season,wind);
            works.badge(g,id,Math.round(portaAnexo(id).x*SW)+(id==='wine'?-31:29),pe-5);
          }else works.site(g,id,supports[2+i],stage);
          g.restore();
        }});
      }
    }
    const fachada=get('arte/fazenda/moradia-fachada.png');
    if(cabana?.ativa(s)){
      if(room(s)!=='farmhouse'&&inCamera(1006*W/SW,302*H/SH,240)){
        actors.push({x:1006*W/SW,y:302*H/SH,height:186,draw(g){
          g.save();g.scale(W/SW,H/SH);cabana.fachada(g,s,doorPose(s));g.restore();
        }});
      }
    }else if(room(s)!=='farmhouse'&&fachada&&inCamera(984*W/SW,300*H/SH,240)){
      actors.push({x:984*W/SW,y:302*H/SH,height:210,draw(g){
        g.save();g.scale(W/SW,H/SH);
        // Os degraus antigos pertencem só à fachada dos saves anteriores.
        const px=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      for(const [x,y,w] of [[1042,337,10],[1052,329,9],[1051,317,8],[1061,310,7],[1064,301,5]]){
        px('#51371999',x-w,y-1,w*2,5);px('#685635',x-w+2,y-3,w*2-4,8);
        px('#a08b5a',x-w+1,y-2,w*2-2,5);px('#b69d69',x-w+3,y-3,w*2-6,4);
        px('#e1ca89',x-w+3,y-3,w,1);px('#816537',x+w-5,y+1,3,1);
      }
        const size=stageOf(s,'pantry')===3?1.32:stageOf(s,'kitchen')===3?1.16:1;
        const l=Math.round(1006-105*size),top=Math.round(300-152*size);
        g.save();globalThis.MudancasRurais?.filter(g,s.village,'farmhouse');
        g.drawImage(fachada,l,top,fachada.width*size,fachada.height*size);g.restore();
        globalThis.CasaAmpliada?.facade(g,s,l,top,size);
        sheaf(g,Math.round(l+74*size),Math.round(top+124*size),season,wind);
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
        g.drawImage(ref,1136,294,42,24,1136,294,42,24);
        g.fillStyle='#51462d';g.fillRect(1246,256,3,49);g.fillStyle='#a68354';g.fillRect(1246,257,1,46);
        works.upgrade(g,'greenhouse',s.village.buildingLevels?.greenhouse||1,1112,180,135,125,t);
        sheaf(g,1118,259,season,wind);
        g.restore();
      }});
    }
    const shipping=get('arte/fazenda/remessas.png'),sx=1170*W/SW,sy=396*H/SH;
    const yard=globalThis.OficinaQuintal?.jogo;
    if(yard)yard.atores(actors,inCamera,t,s);
    else if(shipping&&inCamera(sx,sy,65))actors.push({x:sx,y:sy,height:45,draw(g){
      g.save();g.scale(W/SW,H/SH);g.fillStyle='#312b185b';
      g.beginPath();g.ellipse(1171,394,30,4,0,0,Math.PI*2);g.fill();
      g.drawImage(shipping,1139,352);g.restore();
    }});
    if(!yard&&shipping&&inCamera(sx,sy,65))actors.push({x:sx,y:sy+1,height:37,draw(g){
      g.save();g.scale(W/SW,H/SH);g.translate(1180,380);
      // Merithus. Uma fita encerra a caixa maior e a cera recebe a impressão quadrada.
      g.fillStyle='#49231b';g.fillRect(-2,-12,6,24);g.fillRect(-6,-6,13,13);
      g.fillStyle='#ce9a54';g.fillRect(-1,-12,4,23);
      g.fillStyle='#ffde8b';g.fillRect(-1,-12,1,23);
      g.fillStyle='#8c2930';g.fillRect(-5,-5,11,11);
      g.fillStyle='#ec7043';g.fillRect(-5,-5,11,2);g.fillRect(-5,-4,2,9);
      g.fillStyle='#ffc676';g.fillRect(-2,-2,6,6);
      g.fillStyle='#8c2930';g.fillRect(-1,-1,4,4);
      g.restore();
    }});
    const expansion=stageOf(s,'expansion');
    if(!room(s)){
      ctx.save();ctx.scale(W/SW,H/SH);
      if(expansion===3&&inCamera(276*W/SW,504*H/SH,120)){
        const soil=get('arte/fazenda/terreiro-solo.png');
        if(soil)ctx.drawImage(soil,30,20,166,70,176,468,192,72);
        else {ctx.fillStyle='#89933a';ctx.fillRect(176,468,192,72);}
      }
      if(inCamera(715*W/SW,450*H/SH,190))globalThis.SoloVivo?.base(ctx,s,t);
      if(s.village)globalThis.GestaoFazenda?.each('drawFarm',ctx,field,t);
      if(s.village&&globalThis.PostoAnimais)actors.push({x:posto.x*W/SW,y:(posto.y-3)*H/SH,height:48,draw(g){
        g.save();g.scale(W/SW,H/SH);globalThis.PostoAnimais.draw(g,s,t,posto);g.restore();
      }});
      ctx.save();if(s.village?.layout?.barn)ctx.translate(0,-24);
      globalThis.ReservaFeno?.draw(ctx,s,t);ctx.restore();
      if(field.village?.paddock)globalThis.Pastagem?.draw(ctx,field,t);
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
    }
    const plots=field.village?.plots||[];
    for(let i=0;i<plots.length;i++){
      const c=location(i,field);if(!c||room(c)!==room(s))continue;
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
        if(c.soilY!==undefined){crop.depthY=y;crop.y=Math.round(c.y*H);}
        actors.push(crop);
      }
      if(p.seed&&p.mutation)actors.push({x,y:y+.5,height:32,draw:g=>globalThis.AtmosferaRural?.fruit(g,p,x,y,t)});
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
    if(pos?.village?.inGreenhouse||Number.isInteger(pos?.glassRoom))return 'greenhouse';
    const x=pos.x*SW,y=pos.y*SH;
    if(pos.cabana===true)return 'farmhouse';
    const q=cabana?.grade(pos);
    if(q&&x>q.x+3&&x<q.x+q.w*16-3&&y>=q.y+2&&y<301)return 'farmhouse';
    for(const [id,[l,t,r,b]] of Object.entries(interiorPads))
      if((!q||id!=='farmhouse')&&x>l+3&&x<r-3&&y>=t+2&&y<b-1)return id;
    return null;
  }
  // A malha de caminhada varia apenas com os cômodos acessíveis.
  function layoutFor(s){
    const built=s.village?.homesBuilt||[];
    return (built.includes('greenhouse')||room(s)==='greenhouse'?1:0)|
      (built.includes('kitchen')?2:0)|(built.includes('pantry')?4:0)|(glassWing(s)<<3)|(s.village?.inGreenhouse?32:0);
  }
  const wings=[
    {bit:2,area:'kitchen',label:'Cozinha da casa',x:1040,y:201,rect:[1012,165,82,41]},
    {bit:4,area:'pantry',label:'Despensa',x:930,y:269,rect:[875,244,75,58]}
  ];
  const shellPads=Object.entries(interiorPads);
  function shellClear(x,y,opened,layout,nova){
    for(const [id,[l,top,r,b,cx]] of shellPads){
      if(nova&&id==='farmhouse')continue;
      if(x<l-3||x>r+3||y<top-3||y>b+14)continue;
      if(y>=b-3-footY&&(hitsSupport(x,y,l,b-3,cx-13,b+1)||hitsSupport(x,y,cx+13,b-3,r,b+1)))return false;
      if(y>=b-3)return true;
      if(id==='greenhouse')return false;
      if(id==='farmhouse'){
        if(!opened)return false;
        for(const {bit,rect:[l,t,w,h]} of wings)
          if(!(layout&bit)&&hitsSupport(x,y,l,t,l+w,t+h))return false;
      }
      if(x-footX<l||x+footX>r||y-footY<top+4)return false;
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
      return [...rows,...glass.spots(s.village)];
    }
    const estufa=stageOf(s,'greenhouse')===3?entries.greenhouse:
      {...entries.greenhouse,label:stageOf(s,'greenhouse')?'Estufa · em obras':'Estufa · projeto'};
    const expansion=stageOf(s,'expansion')===3?[]:[farmPoint('buildings','Ampliar o terreno',618,519)];
    return base.filter(p=>!['bed','chest'].includes(p.area)).map(p=>p.area==='plots'?(room(current(s))?location(0):current(s)):p)
      .concat(farmPoint('well','Poço · abastecer',620,282),entries.farmhouse,estufa,expansion,outbuildings.filter(p=>!s.village?.layout?.[p.building]||['coop','barn'].includes(p.building)).map(p=>portaAnexo(p.building,s.village)).map(p=>!s.village?.homesBuilt?.includes(p.building)?{...p,area:'buildings',label:p.label+' · '+(s.village?.construction?.id===p.building?'em obras':'projeto')}:{...p,area:'anexo:'+p.building,label:'Entrar · '+p.label}));
  }
  function homeTargets(s){
    if(cabana?.ativa(s))return cabana.alvos(s);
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
    if(room(s)==='greenhouse')return [];
    if(room(s)!=='farmhouse')return [];
    if(cabana?.ativa(s))return cabana.atores(s,t);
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
    const id=room(s);
    if(!id)return;
    if(id==='greenhouse'){glass.draw(ctx,s,performance.now()/1000);return;}
    const home=id==='farmhouse',[l,top,r,b,cx]=interiorPads[id];
    ctx.save();ctx.scale(W/SW,H/SH);
    if(home&&cabana?.ativa(s)){cabana.piso(ctx,s);ctx.restore();return;}
    if(home){
      const fachada=get('arte/fazenda/moradia-fachada.png');
      if(fachada)ctx.drawImage(fachada,83,165,41,29,cx-23,b+1,46,33);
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
    }ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(l,top-19,r-l,24);ctx.clip();
    if(!modular)for(let x=l;x<r;x+=17){
      if(home){
        drawSprite(ctx,'wall_plank',x+8.5,top+4,22,0,17);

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
    if(inside==='farmhouse'&&cabana?.ativa(s)){ctx.beginPath();ctx.rect(0,0,0,0);ctx.clip();return;}
    const [l,top,r,b]=interiorPads[inside];ctx.beginPath();ctx.rect(0,0,W,H);
    ctx.rect((l-8)*W/SW,(top-61)*H/SH,(r-l+16)*W/SW,(b-top+65)*H/SH);ctx.clip('evenodd');
  }
  // O recorte da casa vale também para os sprites externos ordenados por profundidade.
  function exteriores(s,actors){
    if(!room(s))return actors;
    if(cabana?.ativa(s)&&room(s)==='farmhouse')return [];
    return actors.map(a=>a.draw?{...a,draw(g){
      g.save();clipExterior(g,s);a.draw(g);g.restore();
    }}:a);
  }
  function outdoorMask(s,m){
    const id=room(s);
    if(id==='farmhouse'&&cabana?.ativa(s))return false;
    return !(Math.abs(m.x/(W/SW)-1010)<48&&Math.abs(m.y/(H/SH)-306)<6||
      id==='greenhouse'&&Math.abs(m.x/(W/SW)-1156)<30&&Math.abs(m.y/(H/SH)-307)<5);
  }
  const letter='Bem-vindo a Cindar’s Hope. Se lê isto, a terra agora é sua. Procure Corvus, no templo da cidade. Ele guarda o que eu não pude contar.';
  const api={init(){},presets:[],preset(){},actions(){return [];},info(s,area){return area==='farmLetter'?[letter]:[];},
    spring,sheaf,act(s,id){if(id!=='farm:letter')return null;s.village.flags.letter_read=true;return 'Carta da fazenda lida.';},residents,animalClear,watchDoor,clipExterior,outdoorMask,room,reveal,spots,innerTarget,entries,isOpen,openHouse,current,location,nearestPlot,stage,clearance,overlay,drawSoil,render,species};
  api.layoutFor=layoutFor;
  Object.assign(api,{glassWingFor:glass.wingFor,enterGlass:glass.enter,leaveGlass:glass.leave});
  api.stageOf=stageOf;
  api.portaAnexo=portaAnexo;
  api.escala=escala;
  api.exteriores=exteriores;
  api.posto=posto;
  globalThis.FazendaVisual=api;
  if(typeof module!=='undefined')module.exports=api;
})();
