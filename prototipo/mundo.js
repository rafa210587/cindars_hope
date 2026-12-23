/* Coordenadas normalizadas sobre a keyart. Colisão e caminhos usam os mesmos corredores. */
(() => {
  'use strict';
  const W = 1536, H = 1024;
  // A caixa e a silhueta usam o mesmo espaço local da placa, inclusive com zoom.
  function placaLivre(camera,x,y,k,width,top,heroi,pessoas=[],escala=1){
    const left=(camera.left-x)/k+5,right=(camera.right-x)/k-5;
    if(width>right-left)return null;
    const cx=Math.max(left+width/2,Math.min(right-width/2,0));
    const px=(heroi.x-x)/k,py=(heroi.y-y)/k,head=py-heroi.height/k;
    for(const dy of [top,head-26,py+9]){
      if(y+dy*k<camera.top+3||y+(dy+19)*k>camera.bottom-3)continue;
      if(Math.abs(px-cx)<width/2+18&&dy+19>head-5&&dy<py+5)continue;
      // Atrás do balcão, o atendente também precisa ficar visível.
      if(pessoas.some(p=>p.kind==='npc'&&Math.abs(p.x-x-cx*k)<width*k/2+16*escala&&
        y+dy*k<p.y+3*escala&&y+(dy+19)*k>p.y-(p.height+4)*escala))continue;
      return {cx,dy};
    }
    return null;
  }
  // Apenas os obstáculos de combate cedem visibilidade na caverna.
  function opacidadeFrente(dx,dy,raio,altura){
    if(dy<0)return 1;
    const margem=Math.min(raio+10-Math.abs(dx),altura+4-dy);
    return 1-.84*Math.max(0,Math.min(1,margem/12));
  }
  const salao=globalThis.SalaoEstalagem||require('./salao-estalagem.js');
  if(typeof module!=='undefined'){
    require('./organizar-moradias.js');require('./organizar-servicos.js');require('./organizar-oficios.js');require('./acervo-cidade.js');
  }
  const urban=globalThis.InterioresUrbanos||require('./interiores-urbanos.js');
  const bodies=globalThis.CorposMundo||require('./corpos-mundo.js');
  const pixels=p=>({x:p.x*W,y:p.y*H});
  const avenues=globalThis.AvenidasCidade||require('./avenidas-cidade.js');
  // Escala visual dos atores (personagem, moradores, animais) em relação à arte de cada área.
  // Portas medidas: cidade ~1,4× e fazenda ~2× a altura do personagem; o ajuste aproxima as duas
  // de 1,4–1,5×. Só o desenho muda; pés, colisão e rotas continuam iguais.
  const actorScale=s=>s.scene==='farm'&&(s.village?.inGreenhouse||globalThis.PlantaCabana?.ativa(s)||!farmVisual.room(s))?1.35:s.scene==='town'?1.12:1;
  // Interpolar uma única vez, na escala final. Preserva pivôs e a grade do cenário.
  function composeSprite(ctx,draw){
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='low';
    draw();
    ctx.restore();
  }
  const mapScale=s=>s.scene==='town'?avenues.scale:s.scene==='farm'?farmVisual.escala:s.scene==='cave'?caveFloor.escala:1;
  const festivalBooth=globalThis.BarracaFestival||require('./barraca-festival.js');
  const outcrops=globalThis.Afloramentos||require('./afloramentos.js');
  function rockActors(s,t){
    if(!s.village||!globalThis.ArteAfloramentos)return [];
    return outcrops.list(s).map(p=>({x:p.x*W/1500,y:p.y*H/1000,draw(ctx){
      ctx.save();ctx.scale(W/1500,H/1000);ctx.globalAlpha*=.98;composeSprite(ctx,()=>ArteAfloramentos.draw(ctx,p,t));ctx.restore();
    }}));
  }
  const farmVisual=globalThis.FazendaVisual||require('./fazenda-visual.js');
  const anexos=globalThis.AnexosFazenda||require('./interiores-fazenda.js');
  const farmPieces=globalThis.FazendaComponentes||require('./fazenda-componentes.js');
  const caveFloor=globalThis.PisoCaverna||require('./piso-caverna.js');
  if(typeof module!=='undefined'&&!globalThis.QuadrosPersonagem)require('./personagem-quadros.js');
  const player=globalThis.PersonagemAnimado||require('./personagem-animado.js');
  const point = (area,label,x,y) => ({area,label,x,y});
  const points = rows => rows.map(r=>point(...r));
  const townDoors=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
  const places = {
    farm: points([
      ['plots','Canteiros',625/1500,.362], ['animals','Posto dos animais',farmVisual.posto.x/1500,(farmVisual.posto.y+4)/1000],
      ['water','Píer de pesca',.663,.646], ['chest','Baú da fazenda',.612,.391],
      ['workshop','Bancada e forja',.705,.493], ['bed','Casa da fazenda',.685,.332],
      ['shipping','Caixa de remessas',.779,.403], ['forest','Bosque de coleta',.275,.539], ['visitors','Visitantes',.62,.339],
      ['buildings','Estufa e construções',.779,.333], ['shrine','Fonte de Anya',.170,.460],
      ['>town','Estrada de Cindar’s Hope',1396/1500,.474], ['>cave','Entrada da mina',.232,.152]
    ]),
    town: points([
      ['market','Feira de Cindar',townDoors.feira.x,townDoors.feira.y],['tavern','Balcão da taverna',.166,.480],
      ['residents','Moradores da praça',.453,.437],['services','Oficinas da cidade',.756,.522],
      ['quests','Quadro de pedidos',720/1250,230/833],['companions','Encontro de companheiros',.307,.708],
      ['shrine','Santuário',.356,.301],['doors','Distritos e endereços',.512,.648],['>farm','Estrada da fazenda',.505,.914]
    ]),
    cave: points([['battle','Preparar combate',.50,.60],['mine','Veios de minério',.66,.62],
      ['corpse','Recuperar pertences',.36,.7],['>farm','Voltar à superfície',.12,.86]]),
    interior: points([['services','Atendimento',.58,.53],['residents','Conversar',.47,.46],['interior','Cômodos e moradores',.49,.70],
      ['workshop','Estação de trabalho',.68,.38],['leave','Voltar à rua',.50,.86]])
  };
  for(const stair of caveFloor.escadas){
    places.cave.push({...caveFloor.patamar(stair.area),area:stair.area,label:stair.label,stair});
  }
  places.town.push(...townDoors.entries.map(({id,label,x,y})=>
    point('door:House_'+id,globalThis.Aldeia?.homeName('House_'+id)||label,x,y)));
  const routes = {
    farm:[
      [[.23,.145],[.26,.176],[.34,.225],[.385,.32],[.392,.435],[.378,.56],[.36,.592],[.302,.595],[.292,.69],[.305,.773],[.566,.773]],
      [[.39,.318],[.508,.309],[.548,.351],[.573,.433],[.582,.513],[.584,.572],[.562,.586],[.39,.588],[.303,.595],[.172,.498],[.166,.43]],
      [[.39,.449],[.565,.449]],[[.48,.321],[.484,.578]],[[.251,.551],[.297,.592]],
      [[.515,.313],[.499,.243],[.463,.20],[.393,.192]],[[.54,.343],[.587,.337],[.607,.228],[.615,.206],[.765,.205]],
      [[.562,.403],[.605,.399],[.788,.399],[.794,.446],[.97,.446]],
      [[.585,.511],[.774,.511],[.795,.491],[.795,.445]],[[.586,.571],[.638,.538],[.744,.529],[.785,.51]],
      [[.608,.395],[.606,.333],[.789,.334]], [[.667,.338],[.687,.313]],
      [[.574,.571],[.599,.574],[.605,.603],[.610,.632],[.620,.646]], [[.297,.644],[.252,.653]],[[.308,.721],[.559,.739]]
    ],
    town:[
      ...townDoors.marketLanes,
      [[.506,.96],[.509,.849],[.508,.739],[.512,.562],[.507,.5]],
      [[.505,.552],[.464,.546],[.424,.511],[.412,.448],[.425,.385],[.454,.354],[.508,.337],[.557,.356],[.59,.392],[.603,.448],[.59,.51],[.553,.549],[.506,.552]],
      [[.414,.44],[.45,.44],[.55,.447],[.597,.448]],
      [[.504,.341],[.505,.299],[.504,.207],[.504,.071]],
      [[.13,.24],[.224,.285],[.308,.307],[.411,.322],[.505,.297],[.62,.315],[.699,.31],[.793,.309],[.842,.292]],
      [[.414,.389],[.388,.397],[.365,.484],[.304,.517],[.257,.545],[.184,.525],[.146,.507],[.118,.493]],
      [[.415,.513],[.372,.521],[.304,.558],[.302,.714],[.308,.8]],
      [[.304,.71],[.395,.716],[.508,.731],[.6,.704],[.696,.706],[.798,.699],[.906,.703]],
      [[.564,.55],[.672,.54],[.767,.542],[.832,.523],[.934,.484]],
      [[.796,.549],[.792,.644],[.804,.723],[.812,.806],[.715,.839],[.505,.842]],
      [[.499,.821],[.597,.813],[.626,.75],[.625,.705]],[[.772,.547],[.86,.56],[.931,.59]],
      [[.246,.531],[.255,.459],[.251,.397],[.276,.348],[.31,.318]],
      [[.179,.507],[.217,.465]],[[.407,.401],[.413,.322]],
      // Calçadas aos pés das fachadas e ligações com as vias do distrito.
      [[.251,.271],[.321,.278],[.325,.303]],[[.647,.270],[.742,.274],[.758,.310]],
      [[.115,.456],[.154,.459],[.177,.503]],[[.268,.405],[.25,.441]],
      [[.361,.457],[.364,.486]],[[.785,.470],[.886,.469],[.887,.508]],
      [[.196,.692],[.249,.697],[.305,.712]],[[.555,.674],[.596,.677],[.599,.701]],
      [[.784,.656],[.813,.657],[.815,.694]],[[.887,.679],[.891,.701]],
      [[.676,.506],[.684,.538]]
    ]
  };
  const atlas = globalThis.QuadrosMundo;
  if(!globalThis.ProgramaInteriores&&typeof require==='function')require('./interiores-programa.js');
  const rooms = globalThis.InterioresMundo;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dist=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
  const cache=new Map();
  // Arte HD (arte-hd/manifesto.js): a imagem ampliada finge o tamanho original em .width/.height
  // e o drawImage converte recortes de origem, então coordenadas, recortes e colisão não mudam.
  // ?semhd desliga a arte HD; ?semhd=trecho desliga só as fontes com esse trecho (diagnóstico de desempenho).
  const semHd=typeof location!=='undefined'?new URLSearchParams(location.search).get('semhd'):null;
  const hd=semHd===''?null:semHd&&globalThis.ArteHD?{...globalThis.ArteHD,fontes:globalThis.ArteHD.fontes.filter(f=>!f.includes(semHd))}:globalThis.ArteHD,hdFator=new WeakMap();
  if(hd&&typeof CanvasRenderingContext2D!=='undefined'&&!CanvasRenderingContext2D.prototype.desenhoHD){
    const original=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.desenhoHD=true;
    CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
      const k=hdFator.get(im);
      if(!k)return original.call(this,im,...a);
      // A arte HD é ilustrada, não pixel duro: suavizar evita blocos quando a escala não é inteira.
      // Fator 1 = pixels originais regradados: continuam nítidos, sem suavização.
      const suave=this.imageSmoothingEnabled;if(k>1)this.imageSmoothingEnabled=true;
      try{
        if(a.length===2)return original.call(this,im,a[0],a[1],im.width,im.height);
        if(a.length===8)return original.call(this,im,a[0]*k,a[1]*k,a[2]*k,a[3]*k,a[4],a[5],a[6],a[7]);
        return original.call(this,im,...a);
      }finally{this.imageSmoothingEnabled=suave;}
    };
  }
  function img(src) {
    if(!cache.has(src)){
      const el=new Image(),k=hd?.fontes.includes(src)?hd.fatores?.[src]??hd.fator:0;
      if(k){
        el.onload=()=>{if(el.src.includes('arte-hd/')){el.width=el.naturalWidth/k;el.height=el.naturalHeight/k;hdFator.set(el,k);}el.pronta=true;};
        el.onerror=()=>{if(el.src.includes('arte-hd/'))el.src=src;};
        el.src='arte-hd/'+src.replace(/\.[^.\/]+$/,'.webp')+(hd.versao?'?v='+hd.versao:'');
      }else{el.pronta=true;el.src=src;}
      cache.set(src,el);
    }
    const el=cache.get(src);
    if(!el.complete||!el.naturalWidth||!el.pronta)return null;
    return el;
  }
  const hash=caveFloor.layoutNoise;
  function segment(px,py,a,b){
    const dx=(b[0]-a[0])*W,dy=(b[1]-a[1])*H,rx=(px-a[0])*W,ry=(py-a[1])*H;
    const t=clamp((rx*dx+ry*dy)/(dx*dx+dy*dy||1),0,1);
    return Math.hypot(rx-t*dx,ry-t*dy);
  }
  // Bases traçadas nas duas pinturas. Telhado e copa ficam no passe visual.
  const foundations={
    farm:[[920,242,1098,302],[1117,253,1196,307]],
    town:townDoors.bases
  };
  // A malha urbana consulta os trechos que passam pelo quarteirão da amostra.
  const townRoads=Array.from({length:16*12},()=>[]);
  for(const chain of routes.town)for(let i=1;i<chain.length;i++){
    const a=chain[i-1],b=chain[i];
    const xmin=clamp(Math.floor((Math.min(a[0],b[0])-25/W)*16),0,15),xmax=clamp(Math.floor((Math.max(a[0],b[0])+25/W)*16),0,15);
    const ymin=clamp(Math.floor((Math.min(a[1],b[1])-25/H)*12),0,11),ymax=clamp(Math.floor((Math.max(a[1],b[1])+25/H)*12),0,11);
    for(let row=ymin;row<=ymax;row++)for(let col=xmin;col<=xmax;col++)townRoads[row*16+col].push([a,b]);
  }
  const footpaths={
    farm:[[.4,.321,.568,.584],[.612,.404,.784,.451],[.616,.523,.765,.555]],
    town:[[.469,.373,.547,.495]]
  };
  // Elipse de apoio das botas (16 × 8 no mundo), projetada sobre a pintura.
  const townSoleX=8*1250/(W*avenues.scale),townSoleY=4*833/(H*avenues.scale);
  const townSolids=[...townDoors.bases,
    [608,37,617,59],[645,37,654,59], // ombreiras da mina norte
    [948,397,980,408], // caixa da carroça, acima dos eixos e das hastes
    [1035,217,1066,232], // caixote junto à câmara
    [1049,415,1065,420],[994,416,1006,423] // bigorna e cepo
  ];
  const vigias=globalThis.VigiasCidade||require('./vigias-cidade.js');
  const piecesDB=globalThis.CidadeComponentes||require('./cidade-componentes.js');
  const townAnimals=globalThis.AnimaisCidade||(typeof require==='function'?require('./animais-cidade.js'):null);
  const extraPoses=piecesDB.catalogo.filter(p=>p.tipo==='figurante').map(p=>({
    key:p.id,kind:'figurante',
    // No posto sul, o guarda fica junto à torre oeste e libera a porta de serviço.
    x:(p.id==='figura-6'?619:p.id==='figura-11'?1099:p.x+p.w/2)*W/1250,
    y:(p.id==='figura-11'?637:p.pe)*H/833
  }));
  // A guarda do portão tem plantão. Os demais figurantes seguem a noite dos moradores.
  const plantao=extraPoses.filter(p=>p.key==='figura-6');
  const figurantes=s=>s.hour>=22||s.hour<6?plantao:extraPoses;
  function figuranteNoPiso(x,y,actor){
    // Os figurantes nas bordas do passeio podem ocupar a âncora desenhada,
    // sem liberar o jardim ou a parede para quem circula pela rua.
    const base=extraPoses.find(p=>p.key===actor.key);
    return !!base&&Math.abs(base.x-x)<.001&&Math.abs(base.y-y)<.001;
  }
  // O apoio fica sob a peça. Copas, letreiros e focos de luz continuam acima do caminhante.
  // Árvores cujo pé fica sobre um telhado: só a copa aparecia, como se estivesse jogada na casa.
  // Saem do desenho e da colisão do jogo; o catálogo do editor continua com elas.
  // A casa da praça e o curtume foram repintados sem os restos dessas árvores (arte/gpt-bruto/casa-*-sem-arvore.png).
  const copasSobreTelhado=new Set(['bosque-8-1-arvore-2','arvore-urbana-20','arvore-urbana-5','arvore-da-praca','arvore-urbana-13','arvore-urbana-14','arvore-bosque-22',
    'cerca-curtume-folhagem-baixa-2']); // a última é a ponta do pinheiro recortada como folhagem
  const propCells=new Map();
  let revisaoDosApoios=-1;
  function atualizarApoios(){
    if(revisaoDosApoios===piecesDB.revisao)return;
    revisaoDosApoios=piecesDB.revisao;
    propCells.clear();
    function support(x,y,radius){
      const rx=radius+townSoleX,ry=radius*.55+townSoleY;
      for(let j=Math.floor((y-ry)/32);j<=Math.floor((y+ry)/32);j++)
        for(let i=Math.floor((x-rx)/32);i<=Math.floor((x+rx)/32);i++){
          const key=i+j*40;if(!propCells.has(key))propCells.set(key,[]);
          propCells.get(key).push({x,y,rx,ry});
        }
    }
    for(const p of piecesDB.catalogo){
      if(piecesDB.removida(p.id)||copasSobreTelhado.has(p.id))continue;
      if(p.tipo==='animal'){
        const foot=townAnimals?.apoio(p);
        if(foot)support(foot.x,foot.y,foot.radius);
      }
      if(p.id==='varal-do-solar'){
        support(p.x+8,p.pe,2);support(p.x+58,p.pe,2);
      }
      if(p.id.startsWith('varal-viela-poste-'))support(p.x+Math.floor(p.w/2),p.pe,2);
      if(p.tipo==='banco'){
        const {x,span,a,b}=avenues.benchFeet(p);
        const n=Math.ceil(Math.hypot(span,b-a)/3);
        for(let i=0;i<=n;i++)support(x+span*i/n,a+(b-a)*i/n,2.5);
      }
      if(p.id==='quadro-da-camara'){
        support(p.x+7,p.y+43,2.5);support(p.x+34,p.y+43,2.5);
      }
      if(p.id==='carroca-da-forja'){
        support(956,410,3.5);support(972,418,5);
        support(939,414,1.5);support(952,421,1.5);
      }
      if(p.id==='lenha-da-forja'){
        for(let x=945;x<=976;x+=5)support(x,308,3);
      }
      const radius=p.tipo==='arbusto'&&p.h>12?2:
        {arvore:2.5,rocha:4,toco:2,tronco:3,poste:1.6,poco:8,estoque:5}[p.tipo];
      if(radius)support(p.x+p.w/2,p.pe-1,radius);
    }
  }
  function propAt(x,y){
    atualizarApoios();
    return propCells.get(Math.floor(x/32)+40*Math.floor(y/32))?.some(p=>
      ((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<1);
  }
  function soleHitsBox(px,py,[left,top,right,bottom],rx=townSoleX,ry=townSoleY){
    const dx=Math.max(left-px,0,px-right),dy=Math.max(top-py,0,py-bottom);
    return dx*dx/(rx*rx)+dy*dy/(ry*ry)<1;
  }
  // Gramado aberto entre as ruas também é chão. Árvores, arbustos, prédios, muros,
  // cercas, água e mata continuam bloqueando, porque a peça desenhada sob o pé decide.
  const lawnKinds=new Set(['terreno','flores','folhagem-baixa','piso-pintado','piso-canteiro']);
  // Em três quartos, só a base de objetos verticais ocupa o chão: copa de árvore,
  // topo de arbusto, poste ou estandarte encobrem o caminhante sem barrar o passo.
  const coverKinds=new Set(['predio','muro','tenda','banca','ruina','portal']),lowCover=new Set(['tenda','banca']);
  const tallKinds=new Set(['arvore','arbusto','poste','bandeira','placa','varal','suporte-varal','tronco']);
  function lawnUnder(x,y,hidden=null,depth=0){
    const p=piecesDB.at(x,y,hidden);
    if(!p)return false;
    if(lawnKinds.has(p.tipo))return true;
    if(p.tipo==='arbusto'&&p.h<=12)return true; // tufos rasteiros
    if(depth>=2||!tallKinds.has(p.tipo)||p.pe==null||y>=p.pe-Math.min(6,p.h*.3))return false;
    // Acima da base: decide o que está pintado por baixo da copa.
    const below=new Set(hidden||[]);below.add(p.id);
    return lawnUnder(x,y,below,depth+1);
  }
  function openLawn(px,py){
    if(px<60||px>1190||py<70||py>790)return false;
    for(const [ox,oy] of [[0,0],[-townSoleX,0],[townSoleX,0],[0,-townSoleY],[0,townSoleY]]){
      if(!lawnUnder(px+ox,py+oy))return false;
    }
    // Prédios fazem parte do terreno pintado e não encobrem o caminhante: logo atrás deles
    // o corpo apareceria sobre o telhado, então essa faixa do gramado continua fechada.
    // Bancas e tendas são baixas: só a faixa colada nelas esconderia o corpo. Muretas não escondem.
    for(const d of [5,10,15,20]){const p=piecesDB.at(px,py+d);if(p&&coverKinds.has(p.tipo)&&(d<=10||!lowCover.has(p.tipo)))return false;}
    return true;
  }
  const liveFarms=new Map();
  const south=globalThis.ValeSul||require('./vale-sul.js');
  let southLayout='',southMask=null;
  function farmNav(s){
    if(south.active(s)){
      const revision=south.revision(s.village);
      if(southLayout!==revision){southLayout=revision;southMask=south.snapshot(s.village);delete navCaches.south;}
      return 'south';
    }
    const key=(farmVisual.isOpen(s)?'farm-open':'farm')+':live:'+(s.village?.layout?.wine?'w':'')+(s.village?.layout?.cheese?'c':'')+(s.village?.layout?.coop?'p':'')+(s.village?.layout?.barn?'b':'')+':'+farmVisual.layoutFor(s);
    liveFarms.set(key,s);
    return key;
  }
  const farmScene=scene=>typeof scene==='string'&&(scene==='farm'||scene==='farm-open'||scene.startsWith('farm:')||scene.startsWith('farm-open:'));
  // O jogador nunca fornece uma porta. A autorização de travessia vale só
  // para a folha original do quarto e mantém a largura da sola nas laterais.
  function interiorClear(geom,px,py,privateRoom,door){
    const x=px/W,y=py/H,room=geom.roomAt(x,y);
    if((geom.locked(room)&&room!==privateRoom)||(!room&&!(Math.abs(px-W/2)<geom.threshold/2-4&&y>=.862&&y<=.888)))return false;
    const crossing=door&&door.id===privateRoom&&geom.doors.includes(door)&&Math.abs(px-door.x)<=11;
    return !geom.furniture.some(p=>p.support&&py<=p.y+4&&py>=p.y-p.support.depth-4&&soleHitsBox(px,py,
      [p.x-p.support.width/2,p.y-p.support.depth,p.x+p.support.width/2,p.y],8,4))&&
      !geom.walls.some(w=>{
        if(py>w.y+7||py<(w.top??w.y)-7)return false;
        if(crossing&&w.privateWall&&Math.abs(w.y-door.y)<.01&&door.x>=w.x1&&door.x<=w.x2)return false;
        return soleHitsBox(px,py,[w.x1,(w.top??w.y)-3,w.x2,w.y+3],8,4);
      });
  }
  function collision(scene,x,y,privateRoom){
    if(scene==='south')return south.free(southMask,x,y);
    if(typeof scene==='string'&&scene.startsWith('anexo:'))return anexos.livre(anexos.planos[scene.slice(6)],x,y);
    if(farmScene(scene)){
      const layout=scene.includes(':')?Number(scene.split(':').at(-1)):7;
      const free=farmVisual.clearance(x,y,scene.startsWith('farm-open'),layout,liveFarms.get(scene));
      if(free!==undefined)return free;scene='farm';
    }
    if(typeof scene==='object')return caveFloor.clear(x,y,scene.nodes);
    if(scene.startsWith('interior:')){
      const geom=interiorGeo({house:scene.slice(9)});
      return interiorClear(geom,x*W,y*H,privateRoom);
    }
    if(scene==='interior') return x>=.159 && x<=.843 && y>=.19 && y<=.888;
    if(scene==='cave')return caveFloor.clear(x,y);
    // A borda inferior dos chafarizes e a calçada
    // usam a elipse da base de pedra, sem bloquear a silhueta alta da estátua.
    const plaza=scene==='town',fx=plaza?634/1250:251/1500,fy=plaza?359/833:410/1000;
    const px=x*(plaza?1250:1500),py=y*(plaza?833:1000);
    if(plaza&&vigias.bloqueio(px,py))return false;
    const apoioMovido=plaza?piecesDB.apoioEditado(px,py):undefined;
    if(apoioMovido===true)return false;
    if(plaza&&townDoors.fishBridge.naMargem(px,py)){
      const cais=townDoors.fishBridge;
      return !propAt(px,py)&&!cais.obstaculo(px,py,townSoleX,townSoleY)&&
        (cais.onDock(px,py,townSoleX,townSoleY)||cais.supports(px,py,townSoleX,townSoleY));
    }
    if(plaza?(avenues.streetBarrier(px,py)||propAt(px,py)||townSolids.some(box=>soleHitsBox(px,py,box))||townDoors.soleHitsStall(px,py,townSoleX,townSoleY)):foundations[scene].some(([l,t,r,b])=>px>l-3/farmVisual.escala&&px<r+3/farmVisual.escala&&py>t-2/farmVisual.escala&&py<b+2/farmVisual.escala))return false;
    // Corredor entre a ferraria e os arbustos até a caravana.
    if(plaza&&px>=1165&&px<=1171&&py>=302&&py<=326)return true;
    if(plaza&&townDoors.fishBridge.supports(px,py,townSoleX,townSoleY))return true;
    if(plaza&&(townDoors.insideShopFence(px,py)||townDoors.insideShopFence(px-townSoleX,py)||
      townDoors.insideShopFence(px+townSoleX,py)||townDoors.insideShopFence(px,py-townSoleY)||
      townDoors.insideShopFence(px,py+townSoleY)))return false;
    if(plaza&&px>=915&&px<=1025&&py>=575&&py<=705){
      const alley=townDoors.pathBehindRenko;
      if(alley.some((end,i)=>i>0&&segment(x,y,alley[i-1],end)<=10))return true;
    }
    const southern=plaza?avenues.southStreet(px,py):null;
    if(southern!=null)return southern;
    if(plaza&&px>=154&&px<=375&&py>=545&&py<=644){
      if(px<368)return false;
    }
    // As quatro ilhas de flores da praça deixam passagens entre os quadrantes.
    if(plaza&&avenues.onPromenade(px,py))return true;
    if(plaza&&px>=516&&px<=752&&py>=290&&py<=458){
      const onBed=(x,y)=>piecesDB.apoioEditado(x,y)??(piecesDB.original(x,y)?.tipo==='canteiro');
      if(onBed(px,py)||onBed(px,py+townSoleY)||onBed(px-townSoleX,py)||onBed(px+townSoleX,py))return false;
    }
    const basin=((x-fx)*W/(plaza?60:54))**2+((y-fy)*H/39)**2;
    if(basin<1||plaza&&apoioMovido!==false&&avenues.blocked(px,py))return false;
    if(plaza&&townDoors.workshopCurb(px,py,townSoleY))return false;
    // O recorte antigo cobria a passagem entre o eixo da carroça e a cerca.
    // As rodas, hastes, caixa e cerca já foram verificadas acima.
    if(plaza&&px>=938&&px<=986&&py>=408&&py<=429)return true;
    if(plaza&&(townDoors.onWorkshopStreet(px,py,townSoleY)))return true;
    if(basin<(plaza?3:1.75))return true;
    if(footpaths[scene].some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b))return true;
    const radius=scene==='town'?25:21;
    const road=plaza?townRoads[clamp(Math.floor(y*12),0,11)*16+clamp(Math.floor(x*16),0,15)]
      .some(([a,b])=>segment(x,y,a,b)<radius):
      routes[scene].some(chain=>chain.some((p,i)=>i>0&&segment(x,y,chain[i-1],p)<radius));
    if(road||places[scene].some(p=>dist({x,y},p)<radius+4))return true;
    return plaza&&openLawn(px,py);
  }
  // Malha compacta para o toque e mouse; o teclado consulta os mesmos limites.
  const compactGrid={NX:109,NY:73},townGrid={NX:217,NY:145},farmGrid={NX:301,NY:201},navCaches={};
  // A porteira e o barril deixam quatro pixels livres na curva ao sul. A
  // malha em pixels nativos do vale inclui o piso que contorna esse apoio.
  const mesh=scene=>farmScene(scene)||scene==='south'?farmGrid:scene==='town'?townGrid:compactGrid;
  function cacheFor(scene){
    if(typeof scene==='object')return scene;
    if(scene.startsWith('anexo:')&&anexos.planos[scene.slice(6)]?.home)return anexos.planos[scene.slice(6)];
    if(scene==='town'&&navCaches.town?.revisao!==piecesDB.revisao)navCaches.town={revisao:piecesDB.revisao};
    if(farmScene(scene)){
      const live=liveFarms.get(scene);
      const revisao=live?[live.village?.decorRevision,farmPieces.revisao,farmPieces.revision(live),globalThis.ArvoresRurais?.revision(live),globalThis.Pastagem?.revision(live),
        live.village?.homesBuilt?.includes('expansion'),live.village?.home?.revision,
        live.village?.cabana?.legacy,live.village?.cabana?.bancada,live.village?.cabana?.forno].join('/'):farmPieces.revisao;
      if(navCaches[scene]?.revisao!==revisao)navCaches[scene]={revisao};
    }
    return navCaches[scene]??={};
  }
  const grade=globalThis.VaalaraGrade||require('./engine/grade.js');
  const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
  function clearPassage(scene,a,b,folga=0){
    const dx=(b.x-a.x)*W,dy=(b.y-a.y)*H,len=Math.hypot(dx,dy);
    const farm=farmScene(scene);
    // Uma diagonal urbana pode cortar a quina de um sólido entre dois pixels.
    // Preserve as amostras inteiras e confira também o meio de cada intervalo.
    const parts=Math.max(1,farm||scene==='town'?2*Math.ceil(len):Math.ceil(len/3));
    // Margem lateral nos atalhos longos para não raspar os pés num vértice entre amostras.
    const ox=len?folga*dy/len/W:0,oy=len?-folga*dx/len/H:0;
    for(let k=1;k<=parts;k++){
      const f=k/parts,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
      if(!collision(scene,x,y))return false;
      if(folga&&k<parts&&(!collision(scene,x+ox,y+oy)||!collision(scene,x-ox,y-oy)))return false;
    }
    return true;
  }
  function linked(scene,u,v,dir,cache=cacheFor(scene)){
    const {NX,NY}=mesh(scene);
    const memo=cache.edges??=new Uint8Array(NX*NY*8),idx=u*8+dir;
    if(!memo[idx]){
      const value=clearPassage(scene,coords(scene,u),coords(scene,v))?1:2;
      memo[idx]=memo[v*8+(dir^1)]=value;
    }
    return memo[idx]===1;
  }
  // Preenche a mesma malha em lotes quando há tempo livre antes do turno.
  // Nunca expõe uma malha parcial ao pathfinding síncrono.
  function* prepareRoomGrid(house){
    const scene='interior:'+house,cache=cacheFor(scene);
    if(cache.grid)return;
    const {NX,NY}=mesh(scene),cells=new Uint8Array(NX*NY);
    for(let i=0;i<cells.length;i++){
      if(i%256===0){yield;if(cache.grid)return;}
      cells[i]=collision(scene,(i%NX)/(NX-1),Math.floor(i/NX)/(NY-1));
    }
    cache.grid=cells;
  }
  function grid(scene){
    const cache=cacheFor(scene);
    if(!cache.grid){
      const {NX,NY}=mesh(scene);
      const cells=new Uint8Array(NX*NY);
      for(let i=0;i<cells.length;i++)cells[i]=collision(scene,(i%NX)/(NX-1),Math.floor(i/NX)/(NY-1));
      cache.grid=cells;
    }
    return cache.grid;
  }
  function coords(scene,i){
    const {NX,NY}=mesh(scene);return {x:(i%NX)/(NX-1),y:Math.floor(i/NX)/(NY-1)};
  }
  // Busca local para a sede e o Vale Sul. A mesma revisão invalida células e
  // arestas ao mover uma cerca, derrubar uma árvore ou quebrar um vaso.
  function farmSearch(scene){
    const {NX,NY}=farmGrid,cache=cacheFor(scene);
    if(cache.search)return cache.search;
    const step=Math.min(W/(NX-1),H/(NY-1));
    const cells=new Uint8Array(NX*NY);
    function open(i){
      if(!cells[i])cells[i]=collision(scene,(i%NX)/(NX-1),Math.floor(i/NX)/(NY-1))?1:2;
      return cells[i]===1;
    }
    function nearest(pos,visible,free){
      const cx=Math.round(clamp(pos.x,0,1)*(NX-1)),cy=Math.round(clamp(pos.y,0,1)*(NY-1));
      let best=-1,distance=Infinity;
      for(let r=0;r<Math.max(NX,NY)&&(r-.5)*step<distance;r++){
        for(let y=Math.max(0,cy-r);y<=Math.min(NY-1,cy+r);y++){
          for(let x=Math.max(0,cx-r);x<=Math.min(NX-1,cx+r);x++){
            if(r&&Math.abs(x-cx)!==r&&Math.abs(y-cy)!==r)continue;
            const i=x+y*NX;if(!open(i))continue;
            const p=coords(scene,i),d=dist(pos,p);
            if(d<distance&&(!free||free(pos,p))&&(!visible||clearPassage(scene,pos,p))){
              best=i;distance=d;
            }
          }
        }
      }
      return best;
    }
    // A* com distância octil. Verifica a sola ao longo de cada segmento
    // escolhido e refaz a busca se uma quina passar entre dois pontos livres.
    function find(a,b,free){
      const edges=cache.edges??=new Uint8Array(NX*NY*8);
      const tx=b%NX,ty=Math.floor(b/NX);
      const prev=new Int32Array(cells.length),cost=new Int32Array(cells.length);
      const heap=[];
      function push(i,g){
        const x=Math.abs(i%NX-tx),y=Math.abs(Math.floor(i/NX)-ty);
        const score=g+1.1*(10*Math.max(x,y)+4*Math.min(x,y));
        let k=heap.length;
        while(k>0){
          const parent=(k-1)>>1;if(heap[parent].score<=score)break;
          heap[k]=heap[parent];k=parent;
        }
        heap[k]={i,g,score};
      }
      function pop(){
        const top=heap[0],tail=heap.pop();
        if(heap.length){
          let k=0;
          while(2*k+1<heap.length){
            let child=2*k+1;
            if(child+1<heap.length&&heap[child+1].score<heap[child].score)child++;
            if(heap[child].score>=tail.score)break;
            heap[k]=heap[child];k=child;
          }
          heap[k]=tail;
        }
        return top;
      }
      for(;;){
        heap.length=0;prev.fill(-1);cost.fill(2147483647);
        prev[a]=a;cost[a]=0;push(a,0);
        while(heap.length){
          const {i:u,g}=pop();if(u===b)break;
          if(cost[u]!==g)continue;
          const x=u%NX,y=Math.floor(u/NX);
          for(let dir=0;dir<8;dir++){
            const [dx,dy]=directions[dir],v=u+dx+dy*NX;
            const next=g+(dx&&dy?14:10);
            if(x+dx<0||x+dx>=NX||y+dy<0||y+dy>=NY||cost[v]<=next||edges[u*8+dir]===2||!open(v))continue;
            if(dx&&dy&&(!open(u+dx)||!open(u+dy*NX)))continue;
            if(free&&!free(coords(scene,u),coords(scene,v)))continue;
            prev[v]=u;cost[v]=next;push(v,next);
          }
        }
        if(prev[b]<0)return null;
        let valid=true;
        for(let v=b;v!==a;v=prev[v]){
          const u=prev[v],dir=directions.findIndex(([dx,dy])=>u+dx+dy*NX===v);
          if(!linked(scene,u,v,dir,cache))valid=false;
        }
        if(valid)return prev;
      }
    }
    return cache.search={nearest,find};
  }
  function closest(scene,pos,visible=false,free=null){
    if(farmScene(scene)||scene==='south')return farmSearch(scene).nearest(pos,visible,free);
    const {NX,NY}=mesh(scene),cells=grid(scene);
    const rounded=Math.round(clamp(pos.x,0,1)*(NX-1))+Math.round(clamp(pos.y,0,1)*(NY-1))*NX;
    if(cells[rounded]){
      const p=coords(scene,rounded);
      if((!free||free(pos,p))&&(!visible||clearPassage(scene,pos,p)))return rounded;
    }
    let best=-1,distance=Infinity;
    for(let i=0;i<cells.length;i++){if(!cells[i])continue;const cell=coords(scene,i),d=dist(pos,cell);if(d<distance&&(!free||free(pos,cell))&&(!visible||clearPassage(scene,pos,cell))){distance=d;best=i;}}
    return best;
  }
  // Uma quina de calçada pode virar entre dois vértices da malha urbana.
  // Reconecte os pés à grade por passos finos, testando a mesma sola do teclado.
  function townConnector(pos,free){
    const scene='town',cells=grid(scene),{NX,NY}=mesh(scene);
    const radius=12,stride=radius*2+1,center=radius*stride+radius,step=2;
    const prev=new Int16Array(stride*stride).fill(-1),queue=[center];
    prev[center]=center;
    const position=i=>({x:pos.x+((i%stride)-radius)*step/W,y:pos.y+(Math.floor(i/stride)-radius)*step/H});
    const pass=(a,b)=>clearPassage(scene,a,b)&&(!free||free(a,b));
    for(let k=0;k<queue.length;k++){
      const id=queue[k],p=position(id);
      const cell=Math.round(p.x*(NX-1))+Math.round(p.y*(NY-1))*NX;
      if(cells[cell]&&pass(p,coords(scene,cell))){
        const steps=[];for(let j=id;j!==center;j=prev[j])steps.push(position(j));
        return {cell,steps:steps.reverse()};
      }
      const col=id%stride,row=Math.floor(id/stride);
      for(const [dx,dy] of directions){
        if(col+dx<0||col+dx>=stride||row+dy<0||row+dy>=stride)continue;
        const n=id+dx+dy*stride;
        if(prev[n]<0&&pass(p,position(n))){prev[n]=id;queue.push(n);}
      }
    }
    return {cell:-1,steps:[]};
  }
  function path(scene,start,end,free=null,nearestReachable=false){
    const startInside=collision(scene,start.x,start.y);
    const local=(farmScene(scene)||scene==='south')&&!nearestReachable;
    if(local&&startInside&&collision(scene,end.x,end.y)&&clearPassage(scene,start,end)&&(!free||free(start,end)))
      return [{x:end.x,y:end.y}];
    const nearest=closest(scene,start,false,free);
    if(nearest<0)return [];
    const exactEnd=(scene==='south'||end.stair||scene==='town'||farmScene(scene)||
      typeof scene==='string'&&scene.startsWith('anexo:')&&anexos.planos[scene.slice(6)]?.home)&&collision(scene,end.x,end.y);
    let a=nearest;
    const nearestEnd=closest(scene,end);
    let b=nearestEnd;
    let before=[],after=[];
    if(startInside&&!clearPassage(scene,start,coords(scene,nearest))){
      if(scene==='town'){
        const connector=townConnector(start,free);a=connector.cell;before=connector.steps;
      }else a=-1;
      if(a<0)a=closest(scene,start,true,free);
      // Sem célula visível por perto (cantinho atrás de móvel): parte da mais próxima se estiver colada.
      if(a<0&&dist(start,coords(scene,nearest))<14)a=nearest;
    }
    if(exactEnd&&!clearPassage(scene,end,coords(scene,nearestEnd))){
      if(scene==='town'){
        const connector=townConnector(end,free);b=connector.cell;after=connector.steps;
      }else b=-1;
      if(b<0)b=closest(scene,end,true);
    }
    if(a<0||b<0)return [];
    let prev;
    if(local){
      prev=farmSearch(scene).find(a,b,free);
      if(!prev)return [];
    }else{
      const {NX,NY}=mesh(scene),cells=grid(scene);
      // Na cidade, linked varre a elipse inclusive nas diagonais da rampa do cais.
      const busca=grade.buscar(NX,NY,cells,a,b,directions,scene==='town',
        (u,v,dir)=>linked(scene,u,v,dir)&&(!free||free(coords(scene,u),coords(scene,v))));
      prev=busca.prev;
      const list=busca.list;
      if(prev[b]<0){
        if(!nearestReachable)return [];
        b=list.reduce((best,i)=>dist(end,coords(scene,i))<dist(end,coords(scene,best))?i:best,a);
      }
    }
    if(nearestReachable&&a===b)return [coords(scene,b)];
    const result=[];for(let i=b;i!==a;i=prev[i])result.push(coords(scene,i));
    const first=result.at(-1);
    const viaGrid=before.length||(!first&&after.length);
    if(viaGrid||startInside&&first&&(!clearPassage(scene,start,first)||free&&!free(start,first)))result.push(coords(scene,a));
    result.reverse();
    if(before.length)result.unshift(...before);
    if(after.length)result.push(...after.reverse());
    if(exactEnd&&clearPassage(scene,result.at(-1)??start,end)&&(!free||free(result.at(-1)??start,end)))result.push({x:end.x,y:end.y});
    if((scene==='town'||farmScene(scene))&&startInside&&result.length>1){
      // A grade encontra a passagem. O personagem só muda de rumo quando precisa contornar algo.
      const corners=[];let from=start;
      for(let i=0;i<result.length;i++){
        const livre=j=>clearPassage(scene,from,result[j],1)&&(!free||free(from,result[j]));
        if(scene==='town'){
          while(i+1<result.length&&livre(i+1))i++;
        }else{
          // Na malha fina, encurte o atalho até caber no corredor com margem.
          let fim=result.length-1;
          while(fim>i&&!livre(fim))fim=i+Math.floor((fim-i)/2);
          i=fim;
        }
        from=result[i];corners.push(from);
      }
      return corners;
    }
    return result;
  }
  function placeCorpse(s,navigation){
    const body=s.adv.corpse;
    const original=Number.isFinite(body.x)&&Number.isFinite(body.y)?body:caveFloor.patamar('ascent');
    const cell=path(navigation,s,original,null,true).at(-1);
    if(!cell)return false;
    if(original===body&&collision(navigation,body.x,body.y)&&clearPassage(navigation,cell,body)&&dist(cell,body)*caveFloor.escala<60)return false;
    body.x=cell.x;body.y=cell.y;return true;
  }
  function drawSprite(ctx,key,x,y,height,frame=0,width){
    const frames=atlas[key];if(!frames?.length)return;
    const [page,sx,sy,sw,sh]=frames[Math.abs(Math.floor(frame))%frames.length];
    const texture=img('arte/sprites-'+page+'.png');if(!texture)return;
    const w=width||height*sw/sh;
    ctx.drawImage(texture,sx,sy,sw,sh,Math.round(x-w/2),Math.round(y-height),Math.ceil(w),Math.ceil(height));
  }
  function ambient(ctx,key,x,y,width,t) {
    const seq=globalThis.AmbienteMundo[key],tex=img('arte/'+key+'.png');
    if(!tex||!seq)return;
    const period=seq.reduce((sum,f)=>sum+f[4],0);
    let phase=t*1000%period,frame=seq[0];
    for(const f of seq){frame=f;if(phase<f[4])break;phase-=f[4];}
    const [sx,sy,sw,sh]=frame,height=width*sh/sw;
    ctx.drawImage(tex,sx,sy,sw,sh,x-width/2,y-height,width,height);
  }
  function timber(key){
    key=key.toLowerCase();
    if(/guestbed|bedroom|bed_|bunk/.test(key))return 'bed';
    if(/sofa|armchair/.test(key))return 'armchair';
    if(/chair|seat|stool/.test(key))return 'chair';
    if(/table|desk|altar/.test(key))return 'table';
    if(/hearth|oven|stove|cookingstation/.test(key))return 'fireplace';
    if(/forge|furnace/.test(key))return 'forge';
    if(/shelf|book|cupboard|wardrobe|pantry|storage|cabinet/.test(key))return 'cupboard';
    if(/display/.test(key))return 'bench';
    if(/^counter_/.test(key))return 'table';
    if(/washstand|daily_dish/.test(key))return 'kitchen_counter';
    if(/thermal_bath/.test(key))return 'barrel_keyart_v4';
    if(/registry|license|identification|analysis/.test(key))return 'table';
    if(/repair_discount/.test(key))return 'workbench';
    if(/^(bench|bench_\d+|visitor_bench|cell_bench_\d+)$/.test(key))return 'bench';
    if(/bench|anvil|station|lathe/.test(key))return 'workbench';
    if(/barrel|bath|vat/.test(key))return 'barrel_keyart_v4';
    if(/counter|bar_|kitchen/.test(key))return 'kitchen_counter';
    if(/chest/.test(key))return 'chest_closed';
    if(/rack|tool|weapon/.test(key))return 'tool_rack_keyart_v4';
    if(/lamp|light/.test(key))return 'room_lamp';
    if(/rug|carpet|mat/.test(key))return 'rug';
    return 'crate';
  }
  // Em pixels do piso. A sola da peça fica em (x,y) e seu pivô no centro
  // do apoio. O giro não desloca esse centro nem altera o desenho de origem.
  const interiorDaPeca=new WeakMap();
  const eixosFrente=[[0,1],[-1,0],[0,-1],[1,0]];
  function frentePeca(p,distancia,lateral=0,costas=false){
    const [nx,ny]=eixosFrente[p.facing??0],{width,depth}=p.support;
    const d=((nx?width:depth)/2+distancia)*(costas?-1:1);
    return {x:p.x+nx*d+ny*lateral,y:p.y-depth/2+ny*d-nx*lateral};
  }
  function orientarPeca(p,facing){
    if(!Number.isInteger(facing)||facing<0||facing>3)throw new RangeError('Orientação inválida');
    const apoio=p.support,lateral=!!(facing%2);
    if(apoio&&!!apoio.lateral!==lateral){
      p.y+=(apoio.width-apoio.depth)/2;
      p.support={...apoio,width:apoio.depth,depth:apoio.width,lateral};
    }
    p.facing=facing;
    const geo=interiorDaPeca.get(p);
    if(geo){
      delete navCaches['interior:'+geo.house];
      delete geo.spots;
      geo.servicePosts=staffStations(geo.house,geo);
      interiorSpots(geo);
    }
    return p;
  }
  function interiorGeo(s){
    if(interiorCache.has(s.house))return interiorCache.get(s.house);
    const layout=urban.floorPlan(s.house,rooms[s.house]||rooms.House_Inn),[width,height]=layout.size;
    const {unit,depth}=urban.measure(s.house),X=x=>W*.5+x*unit,Y=y=>H*.87-(y+height/2)*depth;
    const program=globalThis.ProgramaInteriores[s.house]||{},theme=urban.palette(program.template,s.house);
    const locked=id=>program.privateRooms?.includes(id)||/^cell_/.test(id);
    const rectangles=layout.rooms.map(([id,x,y,w,h])=>({id,l:X(x),r:X(x+w),t:Y(y+h),b:Y(y)}));
    const frame={l:X(-width/2),r:X(width/2),t:Y(height/2),b:Y(-height/2)};
    const furniture=[];
    for(const [i,[room,x,y,w,h]] of layout.rooms.entries()){
      const bounds=rectangles[i];
      const props=layout.props.filter(([,px,py])=>px>=x&&px<x+w&&py>=y&&py<y+h);
      const names=props.map(p=>p[0]);
      if(s.house==='House_Bakery'&&room==='bakery')names.push('oven_02');
      if(s.house==='House_Temple'&&room==='nave')names.push('bench_05','bench_06','bench_07','bench_08');
      for(const [j,name] of names.entries()){
        const sprite=timber(name),sizes={bed:76,cupboard:65,forge:64,table:38,chair:32,rug:40,kitchen_counter:50,room_lamp:29,workbench:54};
        const fixture=urban.fixture(name,s.house);
        const heightPx=fixture?.height||(sprite==='bed'&&/hund|gurd|gruta/.test(name)?89:sizes[sprite]||42);
        const fr=atlas[sprite]?.[0]||[0,0,0,16,26],visualWidth=fixture?.width||heightPx*fr[3]/fr[4];
        const narrow=sprite==='room_lamp'||sprite==='tool_rack_keyart_v4';
        const support=sprite==='rug'?null:sprite==='bed'?{width:62,depth:56}:
          {width:visualWidth*(['counter','fishBench'].includes(fixture?.type)?.97:fixture?.type==='pew'?1:narrow?.36:.78),depth:fixture?.depth||heightPx*(sprite==='table'||sprite==='workbench'?.34:.21)};
        // O fundo do armário coincide com o rodapé. A face e o alvo de caminhada
        // acompanham a profundidade do apoio, independentemente do tamanho da sala.
        const againstWall=['washstand','stove','Station_CookingStation'].includes(name)||sprite==='cupboard'||name==='personal_archive'||name==='decor_specimens';
        if(againstWall)support.depth=20;
        const [u,v]=urban.place(s.house,room,names,j);
        const px=clamp(bounds.l+(bounds.r-bounds.l)*u,bounds.l+visualWidth/2+5,bounds.r-visualWidth/2-5);
        const py=againstWall?bounds.t+support.depth:
          clamp(bounds.t+(sprite==='bed'?65:(bounds.b-bounds.t)*v),bounds.t+(support?.depth||0)+9,bounds.b-10);
        const piece={name,sprite,x:px,y:py,height:heightPx,support,room,fixture};
        if(j>=props.length)piece.supplemental=true;
        furniture.push(piece);
      }
    }
    if(s.house==='House_Inn')salao.mobiliar(rectangles.find(r=>r.id==='salon'),furniture);
    for(const room of rectangles){
      const contents=furniture.filter(p=>p.room===room.id);

      const bed=contents.find(p=>p.sprite==='bed');
      if(bed&&!contents.some(p=>p.sprite==='room_lamp')){
        const x=bed.x+bed.support.width/2+17,y=bed.y-35;
        if(x<room.r-14&&!contents.some(p=>p.support&&Math.abs(p.x-x)<p.support.width/2+11&&y<p.y+5&&y>p.y-p.support.depth-5)){
          furniture.push({room:room.id,name:'luz_de_cabeceira',sprite:'room_lamp',x,y,height:29,support:{width:9,depth:6},supplemental:true});
        }
      }
    }
    const windows=[];
    const roomAt=(x,y)=>rectangles.find(r=>x*W>=r.l&&x*W<=r.r&&y*H>=r.t&&y*H<=r.b)?.id;
    const walls=[],doors=[],gaps=[];
    function partition(vertical,line,lo,hi,restricted,bathEntry){
      if(hi-lo<3)return;
      const half=Math.min(bathEntry?32:51,(hi-lo)/2-3);
      const mid=bathEntry?hi-53:(lo+hi)/2,segments=restricted?[[lo,hi]]:[[lo,mid-half],[mid+half,hi]];
      if(!restricted)gaps.push({vertical,line,a:mid-half,b:mid+half});
      for(const [a,b] of segments){
        if(vertical){for(let y=a;y<b;y+=22)walls.push({x1:line-4,x2:line+4,top:y,y:Math.min(b,y+22)});}
        else walls.push({x1:a,x2:b,y:line,privateWall:restricted});
      }
    }
    for(let i=0;i<rectangles.length;i++)for(const b of rectangles.slice(i+1)){
      const a=rectangles[i],restricted=locked(a.id)||locked(b.id);
      if(s.house==='House_Fishery'&&[a.id,b.id].every(id=>['workfront','millwork'].includes(id)))continue;
      // O banho tem um único acesso lateral pelo corredor. Os hóspedes
      // chegam aos quartos pelo outro lado, sem atravessar a área de banho.
      const bath=s.house==='House_Inn'&&(a.id==='bath'||b.id==='bath');
      const bathEntry=bath&&(a.id==='corridor'||b.id==='corridor');
      if(!bath&&Boolean(locked(a.id))!==Boolean(locked(b.id))&&(Math.abs(a.b-b.t)<.1||Math.abs(b.b-a.t)<.1)){
        const lo=Math.max(a.l,b.l),hi=Math.min(a.r,b.r);
        if(hi-lo>45)doors.push({x:(lo+hi)/2,y:Math.abs(a.b-b.t)<.1?a.b:b.b,id:locked(a.id)?a.id:b.id,from:locked(a.id)?b.id:a.id,side:locked(a.id)?(a.t<b.t?1:-1):(b.t<a.t?1:-1)});
      }
      if(Math.abs(a.r-b.l)<.1||Math.abs(b.r-a.l)<.1)
        partition(true,Math.abs(a.r-b.l)<.1?a.r:b.r,Math.max(a.t,b.t),Math.min(a.b,b.b),restricted||bath&&!bathEntry,bathEntry);
      if(Math.abs(a.b-b.t)<.1||Math.abs(b.b-a.t)<.1)
        partition(false,Math.abs(a.b-b.t)<.1?a.b:b.b,Math.max(a.l,b.l),Math.min(a.r,b.r),restricted||bath);
    }
    // O fundo da loja de Renko liga a bancada ao estoque. A meia-parede fecha
    // a ponta oeste; a abertura à direita fica livre para o giro do atendente.
    if(s.house==='House_Residential_2'){
      const desk=furniture.find(f=>f.name==='counter_npc_renko'),room=rectangles.find(r=>r.id===desk.room);
      const line=desk.x-desk.fixture.width/2+3;
      for(let y=room.t;y<desk.y-5;y+=22)walls.push({x1:line-4,x2:line+4,top:y,y:Math.min(desk.y-5,y+22)});
    }
    const privacyDoors=[];
    const preferred=['corridor','domestic','visiting','reception','salon','shop','equipment'];
    for(const d of doors.sort((a,b)=>(preferred.includes(a.from)?preferred.indexOf(a.from):10)-(preferred.includes(b.from)?preferred.indexOf(b.from):10))){
      if(!privacyDoors.some(door=>door.id===d.id))privacyDoors.push(d);
    }
    for(const w of walls){w.theme=theme;w.stone=program.template==='detention';}
    for(const room of rectangles){
      const contents=furniture.filter(p=>p.room===room.id),sala={...room,house:s.house};
      if(s.house==='House_Manor'&&room.id==='domestic'){
        for(const p of contents){
          if(p.name==='stove')p.x=room.r-81;
          if(p.name==='washstand')p.x=room.r-32;
        }
      }
      for(const organize of [globalThis.organizarOficios,globalThis.organizarServicos,globalThis.organizarMoradias])
        organize(sala,contents,privacyDoors,gaps);
      urban.agruparMesa(room,contents,furniture);
    }
    const address=townDoors.byId[s.house.replace(/^House_/,'')];
    const threshold=Math.round((address?.leaf[2]||22)*W/1250*52/42);
    const geom={house:s.house,layout,X,Y,frame,threshold,windows,theme,furniture,walls,gaps,doors:privacyDoors,rectangles,roomAt,locked,program};interiorCache.set(s.house,geom);
    (globalThis.RotinasCidade||require('./rotinas-cidade.js')).addLodgings(s.house,geom);
    AcervoCidade.arrange(s.house,rectangles,furniture);
    for(const p of furniture){
      const facing=program.facing?.[p.name]??p.facing;
      if(facing!=null)orientarPeca(p,facing);
      interiorDaPeca.set(p,geom);
    }
    // Verificar a composição final, incluindo as camas de hóspedes e os armários deslocados.
    for(const r of rectangles.filter(r=>Math.abs(r.t-frame.t)<1)){
      if(program.template==='detention'&&/^cell/.test(r.id))continue;
      const tall=furniture.filter(p=>p.room===r.id&&
        (p.sprite==='cupboard'||p.sprite==='bed'||p.y-r.t<45&&p.height>=42));
      for(const u of r.r-r.l>460?[.27,.73]:[.52]){
        const center=r.l+(r.r-r.l)*u;
        for(let i=0;i<r.r-r.l;i+=4){
          const x=[center-i,center+i].find(px=>px>r.l+38&&px<r.r-38&&
            tall.every(p=>Math.abs(px-p.x)>=65)&&windows.every(w=>Math.abs(px-w.x)>=80));
          if(x!=null){windows.push({x,y:frame.t-30});break;}
        }
      }
    }
    geom.servicePosts=staffStations(s.house,geom);
    return geom;
  }
  function staffStations(house,g){
    const scene='interior:'+house,posts={},routines=globalThis.RotinasCidade||require('./rotinas-cidade.js');
    function clearPoint(item,x,y){
      const p={x:x/W,y:y/H};
      return g.roomAt(p.x,p.y)===item.room&&!g.locked(item.room)&&collision(scene,p.x,p.y)?p:null;
    }
    for(const counter of g.furniture.filter(f=>f.name.startsWith('counter_'))){
      const id=counter.name.slice(8),targetName=routines.profiles[id]?.after[2];
      const workItem=g.furniture.find(f=>f.name===targetName&&!g.locked(f.room));
      if(!workItem)continue;
      function atFace(item,behind){
        for(const dy of [14,21,29])for(const dx of [0,-12,12,-25,25]){
          const {x,y}=frentePeca(item,dy,dx,behind);
          const p=clearPoint(item,x,y);if(p)return p;
        }
      }
      const front=atFace(counter,false),back=atFace(counter,true),work=atFace(workItem,false);
      // A lateral voltada ao destino tem prioridade, desde que permaneça transitável.
      const [nx,ny]=eixosFrente[counter.facing??0];
      const first=id==='npc_renko'?1:Math.sign(ny*(workItem.x-counter.x)-nx*(workItem.y-counter.y))||1;
      let gate;
      for(const sign of [first,-first]){
        const lateral=sign*(counter.fixture.width/2+24);
        const {x,y}=frentePeca(counter,-(nx?counter.support.width:counter.support.depth)/2,lateral);
        gate=clearPoint(counter,x,y);
        if(gate)break;
      }
      if(front&&back&&gate&&work)posts[id]={front,gate,back,work};
    }
    return posts;
  }
  const interiorCache=new Map();
  function interiorSpots(s){
    const geo=interiorGeo(s),scene='interior:'+s.house;
    if(geo.spots)return geo.spots;
    const spots=[point('leave','Voltar à rua',.50,.873),point('interior','Planta da construção',.55,.839)];
    function anchor(x,y,room){
      for(const radius of [0,12,24,36,48,64])for(const angle of [0,1,-1,2,-2,3,-3,Math.PI]){
        const px=(x+Math.sin(angle)*radius)/W,py=(y+Math.cos(angle)*radius)/H;
        if(geo.roomAt(px,py)===room&&collision(scene,px,py))return {x:px,y:py};
      }
    }
    for(const r of geo.rectangles){
      const a=!geo.locked(r.id)&&anchor((r.l+r.r)/2,(r.t+r.b)/2,r.id);
      if(a)spots.push({...a,area:'room:'+r.id,label:'',waypoint:true});
    }
    for(const d of geo.doors){
      const a=anchor(d.x,d.y+17*d.side,geo.roomAt(d.x/W,(d.y+17*d.side)/H));
      if(a)spots.push({...a,area:'locked',leaf:d.id,label:/^cell/.test(d.id)?'Cela fechada':'Quarto particular'});
    }
    for(const p of geo.furniture){
      if(geo.locked(p.room)||!p.support)continue;
      const action=geo.program.actions?.[p.name];
      // Aproximar pela frente no mesmo cômodo, inclusive ao tocar na decoração.
      delete p.approach;
      // As cadeiras das mesas dão para o tampo. Chega-se pelo corredor,
      // deixando a orientação do assento para a pose de quem senta.
      const chair=p.sprite==='chair'||p.seat;
      const dx=Math.min(24,(p.facing%2&&!chair?p.support.depth:p.support.width)*.42);
      let a;
      for(const [u,v] of [[0,14],[-dx,14],[dx,14],[0,23],[-dx,23],[dx,23]]){
        const target=chair?{x:p.x+u,y:p.y+v}:frentePeca(p,v,u);
        const x=target.x/W,y=target.y/H;
        if(geo.roomAt(x,y)===p.room&&collision(scene,x,y)){a={x,y};break;}
      }
      if(!a)continue;
      p.approach=a;
      if(!action)continue;
      const counter=p.name.startsWith('counter_')?p.name.slice(8):null;
      const area=counter?'services':/^Station_/.test(p.name)?'workshop':/^GuestBed/.test(p.name)?'tavern':'services';
      const label=action[1]==='shop_sael'?'Balcão de pesca':counter?'Balcão · '+(globalThis.AldeiaDados?.people?.[counter]?.name||counter.slice(4)):
        p.name==='farm_registry'?'Registro de fazenda':p.name==='market_license'?'Licença de barraca':
        area==='workshop'?'Estação de trabalho':/GuestBed/.test(p.name)?'Cama de hóspedes':/bath/.test(p.name)?'Banho termal':/dish/.test(p.name)?'Prato do dia':'Atendimento';
      spots.push({...a,area,label,counter,action:action[1],furniture:p.name});
    }
    return geo.spots=spots;
  }
  // Quem para entre a soleira e a folha desenhada da porta, alinhado com ela, também está na porta.
  function atDoorLeaf(s,a,b){
    const k=mapScale(s),ahead=(b.y-a.y)*H*k;
    return ahead>=0&&ahead<=46&&Math.abs(a.x-b.x)*W*k<=18;
  }
  function reachableInteraction(s,a,b){
    const anexo=anexos.dentro(s);
    if(s.scene==='farm'&&(b.area?.startsWith('anexo:')||b.area==='sair-anexo')&&dist(a,b)*mapScale(s)>22)return false;
    if(anexo)return clearPassage('anexo:'+anexo.id,a,b);
    if(s.scene==='cave'){
      if(b.stair&&(a.y<b.stair.y||Math.abs(a.x-b.x)*W*caveFloor.escala>37))return false;
      return globalThis.Aventura?.sight(s,a,b)??true;
    }
    if(s.scene==='farm'){
      if(b.outcrop&&!outcrops.near(s,b.outcrop))return false;
      if(b.area==='well'&&!globalThis.Aldeia?.atWell(s))return false;
      if(b.area==='plots'&&(!south.active(s)&&farmVisual.room(a)!==farmVisual.room(b)||
        Math.hypot((a.x-b.x)*1500/25,(a.y-b.y)*1000/30)>1))return false;
      // A estrada fica além do portão: quem está no vão já alcança a saída.
      if(b.area==='>town'){const px=a.x*1500,py=a.y*1000;if(px>=1360&&px<=1435&&py>=432&&py<=462)return true;}
      return clearPassage(farmNav(s),a,b);
    }
    if(s.scene==='town'){
      // A folha pode ser tocada de longe. Abrir ou atravessar exige chegar à soleira.
      if(b.area?.startsWith('door:'))return dist(a,b)*mapScale(s)<=22&&clearPassage('town',a,b)||atDoorLeaf(s,a,b);
      return clearPassage('town',a,b);
    }
    if(s.scene!=='interior')return true;
    if(b.area==='leave'){
      const g=interiorGeo(s);
      return Math.abs(a.x*W-W/2)<=g.threshold/2&&Math.abs(a.y*H-g.frame.b)<=28;
    }
    const length=dist(a,b);
    for(let i=1;i<length;i+=4){
      const f=i/length,x=(a.x+(b.x-a.x)*f)*W,y=(a.y+(b.y-a.y)*f)*H;
      if(interiorGeo(s).walls.some(w=>x>w.x1-2&&x<w.x2+2&&y>(w.top??w.y)-3&&y<w.y+3))return false;
    }
    return true;
  }
  function ground(ctx,scene,s,cv){
    const {left,top,right,bottom}=cv;
    const tile=64;
    const floor=scene==='cave'?Number(s.adventure?.floor||cv.floor||1):1;
    ctx.fillStyle=scene==='cave'?'#19191e':'#191a16';ctx.fillRect(0,0,W,H);
    if(scene==='cave'&&s.adv?.festivalMatch){
      const escort=s.adv.festivalMatch.escort;
      ctx.fillStyle=escort?'#485036':'#4c4a39';ctx.fillRect(0,0,W,H);
      const town=img('arte/cidade/solo-rua-2-3.webp');
      if(town){
        for(let y=448;y<816;y+=24)for(let x=480;x<1056;x+=24){
          const inside=x>=576&&x<960&&y>=520&&y<752,seed=hash(x,y,3);
          ctx.drawImage(town,(inside?61:3)+Math.floor(seed*9),(inside?34:4)+Math.floor(hash(y,x,5)*7),24,24,x,y,24,24);
        }
        ctx.fillStyle=escort?'#a4834d66':'#aa865b70';ctx.fillRect(576,520,384,232);
      }
      if(!escort){
        ctx.save();ctx.strokeStyle='#e7cf96a0';ctx.lineWidth=2;ctx.setLineDash([6,3,10,2]);
        ctx.strokeRect(599,531,338,200);ctx.beginPath();ctx.ellipse(768,628,58,39,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      }
      for(const y of [508,752]){
        ctx.fillStyle='#865d39';ctx.fillRect(572,y,392,5);
        for(let x=572;x<=964;x+=32){
          ctx.fillStyle='#59442f';ctx.fillRect(x,y-9,4,15);ctx.fillStyle='#b49660';ctx.fillRect(x,y-10,3,3);
          if(!escort){ctx.fillStyle=x%64===60?'#7d3036':'#405b77';ctx.beginPath();ctx.moveTo(x+5,y+1);ctx.lineTo(x+18,y+1);ctx.lineTo(x+12,y+11);ctx.fill();}
        }
      }
      const watchers=escort?['renko','zrix']:['alaric','liora','gurd','hund','mara','pip','corvus'];
      for(const [i,id] of watchers.entries()){
        const pose={x:(escort?597:637)+i*42,y:511,dx:0,dy:1,moving:false};
        const spectator=HabitantesAnimados.body('npc_'+id,'npc',pose,22,performance.now()/1000);
        HabitantesAnimados.draw(ctx,spectator,img);
      }
      if(escort)drawSprite(ctx,'prop_mine_cart',587,608,40);
      return;
    }
    if(scene==='town'){
      globalThis.CidadeComponentes.terreno(ctx,cv,img,{estado:s});
      return;
    }
    if(scene==='farm'){
      const seasonal=globalThis.AtmosferaRural?.images(s,img,hdFator)||img;
      const soil=farmPieces.solo(ctx,seasonal,globalThis.AtmosferaRural?.season(s.day));
      ctx.drawImage(soil,0,0,W,H);
      globalThis.AmbienteAnimado?.background(ctx,s,cv,soil,performance.now()/1000,true);
      farmVisual.reveal(ctx,s,img,drawSprite);
      return;
    }
    if(scene==='interior'){
      const g=interiorGeo(s);
      if(globalThis.InterioresJogo)InterioresJogo.ground(ctx,s.house,g,s.hour);
      else urban.architecture(ctx,g,drawSprite,cv);
      for(const p of g.furniture)if(p.sprite==='rug')drawSprite(ctx,'rug',p.x,p.y,p.height);
      globalThis.AmbienteAnimado?.interior?.(ctx,s,cv,performance.now()/1000,g.windows);
      return;
    }
    if(globalThis.BiomasCaverna)BiomasCaverna.ground(ctx,s,cv,W,H,drawSprite,hash);
    else for(let j=Math.max(0,Math.floor(top/tile)-1);j<Math.min(17,Math.ceil(bottom/tile)+1);j++){
      for(let i=Math.max(0,Math.floor(left/tile)-1);i<Math.min(25,Math.ceil(right/tile)+1);i++){
        const n=hash(i,j,floor),border=i===0||j<2||i>22||j>14;
        drawSprite(ctx,border?'wall_top':n<.46?'floor_a':n<.78?'floor_b':'floor_c',i*tile+tile/2,(j+1)*tile,tile+1,0,tile+1);
        if(j===1)drawSprite(ctx,'wall_face',i*tile+32,(j+2)*tile,66,0,65);
        if(!border&&n>.72){
          const litter=['litter_crack_a','litter_gravel','litter_moss','litter_pebbles','litter_bone','litter_mushrooms_small'];
          drawSprite(ctx,litter[Math.floor(hash(j,i,17)*litter.length)],i*tile+32,(j+.85)*tile,38,0,43);
        }
      }
    }
    if((cv.band??0)<2&&!cv.terrain?.mine)globalThis.AmbienteAnimado?.cave?.(ctx,cv,performance.now()/1000,floor,hash);
  }
  function interiorDetail(ctx,name,x,y,height){
    ctx.save();ctx.translate(Math.round(x),Math.round(y-height*.5));const z=height/56;ctx.scale(z,z);
    const box=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    if(name.startsWith('counter_')){
      box('#493324',-23,-5,46,15);box('#ad8051',-22,-6,44,6);box('#735136',-21,2,42,7);box('#d5b578',-21,1,42,2);
    }
    if(/display_|counter_npc_renko/.test(name)){
      for(let i=0;i<4;i++){const x=-18+i*9;box('#482f20',x,-7,7,8);box(['#c7823e','#9cac67','#c46048','#a295bf'][i],x+1,-8,5,6);box('#ead39a',x+2,-10,3,2);}
    }else if(/gate_map|register_table|research|lectern/.test(name)){
      box('#472e20',-13,-11,26,18);box('#dfc48d',-11,-10,22,14);box('#809592',-8,-7,6,3);box('#809592',-3,-5,4,5);box('#b06242',3,-2,4,2);
    }else if(/family_table|meal_table|^table_\d+/.test(name)){
      for(const x of [-13,6]){box('#674a31',x,0,8,4);box('#e0c797',x,-1,7,3);}
      box('#957346',-3,-6,5,7);box('#b97949',-3,-8,4,4);
    }else if(/bath_tub|thermal_bath/.test(name)){
      box('#826743',-13,-4,26,7);box('#7fb6af',-11,-5,22,6);box('#cde0c6',-7,-4,10,2);
    }else if(/cell_|barred_gate/.test(name)){
      for(let x=-12;x<=12;x+=6){box('#3d4241',x,-18,3,23);box('#a3a9a2',x,-18,1,22);}box('#626864',-13,-13,28,3);
    }else if(/guard_rack|equipment_rack/.test(name)){
      for(const x of [-8,2,9]){box('#49483f',x-1,-15,4,20);box('#abb5a3',x,-16,2,14);box('#bc9456',x-3,0,8,2);}
    }
    ctx.restore();
  }
  // Cabeços na borda da plataforma, ancorados à altura do piso (não ao fim
  // da estaca submersa). Só a parte que se eleva acima do piso encobre os pés.
  const fishDockFixtures=townDoors.fishBridge.postes.map(([x,y])=>({foot:y,outline:[
    [x-2,y],[x-2,y-7],[x-1,y-8],[x+1,y-8],[x+2,y-7],[x+2,y]]})).concat(
      {foot:616,outline:[[212,616],[212,611],[214,608],[214,601],[209,598],[209,593],[211,592],[211,589],[212,589],[212,594],[215,596],[218,593],[218,588],[220,589],[220,595],[217,601],[217,611],[219,614],[218,616]]},
      {foot:611,outline:[[237,610],[237,600],[239,596],[242,594],[246,595],[249,598],[250,607],[248,611],[242,613]]}
  ).map(({foot,outline})=>{
    const vertices=outline.map(([x,y])=>[x*W/1250,y*H/833]);
    return {foot:foot*H/833,x:vertices[0][0],top:Math.min(...vertices.map(p=>p[1])),vertices};
  });
  // Partes erguidas sobre pisos transitáveis, em coordenadas da pintura.
  const frentesDePassagem={
    'ponte-do-rio':[[448,[[23,438],[30,437],[42,434],[55,431],[68,429],[82,427],[101,427],[124,429],[124,425],[130,425],[131,440],[126,443],[122,440],[119,436],[99,434],[78,434],[57,437],[39,442],[27,448],[23,451]]]],
    'ponte-das-ruinas':[[210,[[44,202],[52,201],[65,200],[75,200],[85,201],[93,203],[94,198],[98,197],[99,211],[94,213],[89,209],[77,207],[62,207],[50,209],[44,212]]]],
    'ruina-do-santuario':[
      // Somente alvenaria elevada. O piso entre as colunas e o pedestal fica atrás do herói.
      [152,[[189,152],[189,146],[191,146],[191,141],[192,141],[192,137],[191,137],[191,133],[193,133],[193,83],[219,83],[219,133],[221,133],[221,137],[220,137],[220,141],[221,141],[221,146],[223,146],[223,152]]],
      [123,[[171,124],[171,119],[173,119],[173,33],[219,33],[219,116],[202,116],[202,61],[190,61],[190,124]]],
      [133,[[230,133],[230,128],[232,128],[232,80],[247,80],[247,128],[249,128],[249,133]]],
      [146,[[135,146],[135,141],[137,141],[137,93],[152,93],[152,141],[154,141],[154,146]]],
      [146,[[251,146],[251,141],[253,141],[253,109],[268,109],[268,141],[270,141],[270,146]]],
      [174,[[105,174],[105,169],[107,169],[107,125],[122,125],[122,169],[124,169],[124,174]]],
      [181,[[137,141],[149,142],[199,163],[201,191],[195,189],[190,177],[155,160],[137,153]]],
      [187,[[227,165],[262,140],[266,144],[265,156],[238,180],[236,191],[228,193]]]]
  };
  function frenteDaPassagem(actor,ctx,outline){
    ctx.save();ctx.beginPath();
    for(let i=0;i<outline.length;i++){
      const x=outline[i][0]*W/1250,y=outline[i][1]*H/833;
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.closePath();ctx.clip();actor(ctx);ctx.restore();
  }
  // A estrada atravessa duas folhas de madeira entre as ombreiras da guarda.
  // As folhas abrem para dentro; as torres continuam à frente de quem as contorna.
  const [guardX,guardY,guardW,guardH]=townDoors.byId.GateKeeper.source;
  const guardDoor={x:guardX,y:guardY+1,w:guardW,h:guardH};
  function aberturaPortao(s){
    const x=s.x*1250,y=s.y*833;
    const perto=Math.max(0,Math.min(1,(64-Math.hypot((x-629)*1.25,y-710))/29));
    return perto*perto*(3-2*perto);
  }
  function cityPieces(s,cam,t,options){
    const inverno=globalThis.AtmosferaRural?.season?.(s.day)===3;
    const actors=CidadeComponentes.atores(cam,img,{...options,inverno,modular:!!globalThis.SoloCidade});
    globalThis.MobiliarioVaalara?.compose?.(actors,t,cam,options?.ocultos,s);
    globalThis.DetalhesUrbanos?.adicionar(actors,cam);
    const uprights=[];
    if(globalThis.BairroCurral?.piso)uprights.push({y:-10*H/833,draw:BairroCurral.piso});
    if(globalThis.BairroOeste?.piso)uprights.push({y:-9*H/833,draw:BairroOeste.piso});
    if(globalThis.BairroNorte?.piso)uprights.push({y:-9*H/833,draw:BairroNorte.piso});
    if(globalThis.DetalhesUrbanos)uprights.push({y:-9*H/833,draw:DetalhesUrbanos.piso});
    for(const actor of actors){
      const aguas=globalThis.AguasCidade?.aplicar(actor,t,s);
      const draw=actor.draw,record=actor.componente;

      if(globalThis.BairroCurral&&(record.id.startsWith('jardim-do-solar-')||record.id.startsWith('jardim-de-girassois-'))){
        actor.draw=ctx=>BairroCurral.jardim(ctx,record,s);
        continue;
      }
      const mata=globalThis.MataCidade?.aplicar(actor,t,s,cam);
      if(!mata&&globalThis.DetalhesUrbanos?.aplicar(actor,t,s))continue;
      if(actor.modularUrbano||record.tipo==='cerca'||(record.tipo==='muro'&&record.id!=='muralha-porto'))continue;
      if(record.id==='fonte-central'&&globalThis.FonteKanthor){actor.draw=ctx=>FonteKanthor.draw(ctx,record,t,s,s.day);continue;}
      if(record.tipo==='animal'&&globalThis.AnimaisCidade){actor.depthY=AnimaisCidade.depth(record);actor.draw=ctx=>AnimaisCidade.draw(ctx,record,t);continue;}
      if(globalThis.PocoLampioes?.handles(record)){actor.draw=ctx=>PocoLampioes.draw(ctx,record,s.hour,t);continue;}
      if(record.tipo==='predio'&&record.id!=='predio-peixaria'&&record.id!=='portao-sul'){
        uprights.push({y:-5*H/833,componentId:record.id,draw(ctx){
          if(actor.baseFachada){
            ctx.save();ctx.scale(W/1250,H/833);ctx.lineJoin='round';ctx.lineCap='round';
            ctx.beginPath();
            for(const [x,y] of actor.baseFachada)ctx.lineTo(x,y-2);
            for(const [width,color] of [[20,'#23161420'],[13,'#1e100f37'],[8,'#130e0a73']]){
              ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
            }
            ctx.restore();return;
          }
          const x=(record.x+record.w*.535)*W/1250,y=(record.pe-7)*H/833;
          ctx.save();ctx.translate(x,y);ctx.scale(record.w*.64*W/1250,Math.min(27,record.h*.23)*H/833);
          const cor=ctx.createRadialGradient(0,0,0,0,0,1);
          cor.addColorStop(0,'#190e11ad');cor.addColorStop(.67,'#1f12147b');cor.addColorStop(1,'#20122000');
          ctx.fillStyle=cor;ctx.fillRect(-1,-1,2,2);ctx.restore();
        }});
      }
      if(record.tipo==='arvore'||record.tipo==='rocha'||record.tipo==='arbusto'&&record.h>18){
        // Um único gradiente por apoio. A transição contínua evita o disco
        // escuro sobre o gramado e não escurece os pés dos personagens.
        const cx=(record.x+record.w/2)*W/1250,cy=(record.pe-1)*H/833;
        const rx=Math.max(6,record.w*.61)*W/1250;
        uprights.push({y:(record.pe-.6)*H/833,componentId:record.id,draw(ctx){
          ctx.save();
          ctx.translate(cx+rx*.16,cy);ctx.scale(1,.43);
          const g=ctx.createRadialGradient(0,0,0,0,0,rx);
          g.addColorStop(0,'rgba(10,16,6,.53)');g.addColorStop(.45,'rgba(12,18,8,.22)');g.addColorStop(1,'rgba(18,24,12,0)');
          ctx.fillStyle=g;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();
        }});
      }
      if(mata)continue;
      if(record.tipo==='varal'){
        uprights.push({y:-11*H/833,componentId:record.id,draw(ctx){
          AmbienteAnimado.laundryGround(ctx,record,draw);
        }});
      }
      if((options?.pessoas||record.id==='ponte-das-ruinas')&&frentesDePassagem[record.id]){
        actor.depthY=-11*H/833;
        for(const [foot,outline] of frentesDePassagem[record.id]){
          uprights.push({y:foot*H/833,componente:record,draw:ctx=>frenteDaPassagem(draw,ctx,outline)});
        }
      }else if(options?.pessoas&&(record.id==='predio-templo'||record.pai==='predio-templo')){
        // A face sul termina no patamar de cima. O recorte inclui alvenaria e
        // degraus mais abaixo, à frente da linha que os pés já podem alcançar.
        const patamar=CidadeComponentes.porId.get('escada-do-templo').y-1;
        const camada=record.tipo==='escada'?.3:record.tipo==='porta'?.1:0;
        actor.depthY=(patamar+camada)*H/833;
      }else if(options?.pessoas&&record.tipo==='canteiro'){
        actor.depthY=-11*H/833;
      }else if(record.id==='portao-sul'&&globalThis.PortasCidade){
        const f=options?.pessoas?aberturaPortao(s):0;
        actor.depthY=727*H/833;
        actor.draw=ctx=>PortasCidade.portao(ctx,f,true);
        uprights.push({componentId:record.id,y:(f>0?-10:730)*H/833,draw:ctx=>PortasCidade.portao(ctx,f,false)});
        continue;
      }else if(record.id==='porta-GateKeeper'){
          const abertura=Math.max(aberturaPortao(s),globalThis.PercursoNoturno?.opening(s,'House_GateKeeper')||0);
          const wicket={...record,...guardDoor};
          actor.depthY=(options?.pessoas&&abertura>0?731:741.1)*H/833;
          const portinhola=globalThis.PortasCidade?.porta(wicket);
          actor.draw=ctx=>{
            portinhola?.(ctx);
            AmbienteAnimado.townPiece(ctx,s,wicket,null,t,portinhola||draw);
          };continue;
      }else if(record.id==='cais-do-moinho'){
        // O tabuleiro recebe pessoas em toda a sua extensão, inclusive junto à porta.
        actor.depthY=-17*H/833;
        if(options?.pessoas){
          const people=[pixels(s),...options.pessoas];
          for(const {x,foot,top,vertices} of fishDockFixtures){
            // O próprio piso já contém o objeto estático. Só repita os pixels ao
            // cruzar alguém que esteja atrás e perto o bastante para sobrepô-los.
            if(!people.some(p=>p.y<=foot&&p.y>=top-5&&Math.abs(p.x-x)<27))continue;
            uprights.push({y:foot,draw(ctx){
              ctx.save();ctx.beginPath();ctx.moveTo(...vertices[0]);
              for(let i=1;i<vertices.length;i++)ctx.lineTo(...vertices[i]);
              ctx.closePath();ctx.clip();draw(ctx);ctx.restore();
            }});
          }
        }
      }else if(record.id==='predio-peixaria'||record.id==='porta-Fishery'){
        // Neste edifício diagonal a roda ocupa um plano à frente, com seu próprio pé.
        actor.depthY=(record.id==='porta-Fishery'?536.1:536)*H/833;
      }else if(record.id==='muralha-porto'){
        // A face reta junto à roda termina dez pixels acima da ponta da muralha.
        // As duas bases precisam ordenar separadamente ao longo da rampa.
        const corner=357*W/1250;
        const strip=(ctx,x,width)=>{
          ctx.save();ctx.beginPath();ctx.rect(x,record.y*H/833,width,record.h*H/833);ctx.clip();
          if(globalThis.BairroOeste?.porto)BairroOeste.porto(ctx,draw);else draw(ctx);
          ctx.restore();
        };
        actor.depthY=590*H/833;
        actor.draw=ctx=>strip(ctx,record.x*W/1250,corner-record.x*W/1250);
        uprights.push({y:record.pe*H/833,draw:ctx=>strip(ctx,corner,(record.x+record.w)*W/1250-corner)});
        continue;
      }
      if(aguas)continue;
      if(record.tipo==='figurante'&&globalThis.ModulosCenario&&globalThis.HabitantesAnimados?.figurante){
        const person=(options?.pessoas||figurantes(s)).find(p=>p.key===record.id);
        if(!person){actor.draw=()=>{};continue;}
        actor.x=person.x;actor.y=actor.depthY=person.y;
        actor.draw=ctx=>HabitantesAnimados.figurante(ctx,record,actor.x,actor.y,t,1/avenues.scale);
        continue;
      }
      if(VentoCidade.perfis[record.tipo]){
        actor.draw=ctx=>VentoCidade.desenhar(ctx,record,draw,t,W/1250,H/833,actor.faixa,cam.origin||cam,actor.texture);
        continue;
      }
      if(record.grupo)continue;  // Solo, rocha e mobiliário desenham uma única vez por quadro.
      actor.draw=ctx=>{
        const piece=actor.componente;
        if(piece.tipo==='porta')globalThis.BairroNorte?.patamar?.(ctx,piece);
        const render=globalThis.BairroResidencial?.pintor(piece.id);
        if(actor.bancaModular||actor.fachadaPropria)draw(ctx);
        else if(render)render(ctx,piece,draw,t,s);
        else AmbienteAnimado.townBody(ctx,piece,draw,t);
        AmbienteAnimado.townPiece(ctx,s,piece,null,t,draw,actor.bancaModular);
        if(actor.componente.id==='banca-azul'){
          const festa=globalThis.Aldeia?.eventoNaPraca?.(s);
          if(festa){
            festivalBooth.draw(ctx,festa.id,t);
            globalThis.FeiraRural?.drawBooth(ctx,s,t);
          }
        }
      };
    }
    if(!options?.ocultos?.has('passarela-da-peixaria')&&cam.left<277*W/1250&&cam.right>124*W/1250&&cam.top<560*H/833&&cam.bottom>424*H/833){
      actors.push({x:191*W/1250,y:-16.5*H/833,componentId:'passarela-da-peixaria',
        draw(ctx){globalThis.BairroOeste?.passarela?.(ctx);}});
    }
    return actors.concat(uprights,vigias.atores(cam,t));
  }
  function mount(canvas,api){
    let tranca=null;
    const ctx=canvas.getContext('2d');
    let camadaHeroi,falhaPoseAvisada=false;
    // Guarda apenas a pose atual, na resolução da tela. Reaplicar a mesma pose
    // deixa visível a parte coberta sem apagar telhados, copas ou o chão.
    function guardarPose(x,y,h,pintar,reserva){
      const m=ctx.getTransform?.();
      if(!m){pintar(ctx);return;}
      const lado=Math.ceil(Math.max(m.a,m.d)*h*3/32)*32;
      if(!camadaHeroi)camadaHeroi=document.createElement('canvas');
      if(camadaHeroi.width!==lado||camadaHeroi.height!==lado)camadaHeroi.width=camadaHeroi.height=lado;
      const g=camadaHeroi.getContext('2d'),l=Math.floor(m.a*x+m.e-lado/2),top=Math.floor(m.d*y+m.f-lado*.67);
      g.clearRect(0,0,lado,lado);g.save();
      g.setTransform(m.a,m.b,m.c,m.d,m.e-l,m.f-top);
      try{
        pintar(g);
      }catch(error){
        if(!reserva)throw error;
        if(!falhaPoseAvisada){
          console.warn('Falha na pose equipada da mina. Usando a pose base neste quadro.',error);
          falhaPoseAvisada=true;
        }
        // Descarte também transformações e recortes deixados pelo desenho interrompido.
        camadaHeroi.width=lado;
        g.save();
        g.setTransform(m.a,m.b,m.c,m.d,m.e-l,m.f-top);
        reserva(g);
      }finally{g.restore();}
      const exibir=alpha=>{
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha*=alpha;
        ctx.drawImage(camadaHeroi,l,top);ctx.restore();
      };
      exibir(1);
      return exibir;
    }
    let active=true,raf=0,last=0,sceneKey='',dir='down',nearText='',zoom=1;
    let camera=null,route=[],arrival=null,hover=null,fx=null,portal=null,walk=false,wasBlocked=false,stateRef=null;
    const keys=new Set(),events=[];
    let touchX=0,touchY=0;
    function movementInput(){
      const dx=touchX||Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
      const dy=touchY||Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
      return {dx,dy};
    }
    function steer(x,y){
      touchX=x;touchY=y;
      if(x||y){farmPass=null;route=[];arrival=null;}
    }
    let caveFade=null,stride=0,idleTime=0,fallenAt=null,slideX=0,slideY=0,dash=null,dashReadyAt=0,lastAim={x:0,y:1};
    // O pulo altera só a pose. Posição, sombra e colisões ficam no piso.
    let jumpStart=null;
    const jumpDuration=.56;
    const on=(el,type,fn,options)=>{el.addEventListener(type,fn,options);events.push(()=>el.removeEventListener(type,fn,options));};
    function state(){return api.state();}
    let filling=null,impacto=null,naCasa=false;
    const tools=globalThis.BarraRural?.create(canvas,api,()=>{
      route=[];arrival=null;farmPass=null;hover=null;
    },(x,y)=>{dir=player.heading(x,y,dir);});
    let caveNav,lastNodes,solidMask,farmPass;
    let cadeira=null,visita=null,apoioVisual=null;
    const semTransicao=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    // O corpo percorre a distância entre o ponto de uso e a cadeira.
    // A colisão permanece no piso e o primeiro comando de saída já pode mover.
    function sentarVisual(s,t){
      if(!cadeira&&!apoioVisual)return;
      if(cadeira&&cadeira!==apoioVisual?.lugar)apoioVisual={lugar:cadeira,inicio:t};
      const a=apoioVisual;
      if(!cadeira&&a.saida==null){
        a.saida=t;
        a.parcial=Math.min(1,(t-a.inicio)/.24);
      }
      const f=semTransicao?.matches?Number(!!cadeira):cadeira?Math.min(1,(t-a.inicio)/.24):Math.max(0,a.parcial-(t-a.saida)/.18);
      if(!cadeira&&f===0){apoioVisual=null;return;}
      const k=f*f*(3-2*f),lugar=a.lugar;
      const campo=s.scene==='farm',unidade=(campo?42:52)*actorScale(s)/mapScale(s)/66;
      // Quadril em 25 px na pose ereta e 18 sentado. A altura do assento
      // acompanha a escala nativa de cada ambiente, sem alterar o z dos pés.
      const sentado=f>=.62,assento=campo?12*1.024:18;
      const ajuste=(25*unidade-assento)*k-(sentado?7*unidade:0);
      return {k,lugar,sentado,ajuste};
    }
    // Os mesmos lugares ficam ocupados durante toda a visita.
    function frequentadores(s){
      return visita??=salao.turma(s.day,s.hour,interiorGeo(s));
    }
    let crowd=bodies.criar(),occupants=[],obstacles=[],retryAfter=0;
    const passage=(from,to)=>!obstacles.length||crowd.passagem(pixels(from),pixels(to),obstacles);
    function refreshBodies(s,t,dt){
      if(south.active(s)||s.scene==='farm'&&s.village?.inGreenhouse){occupants=[];obstacles=[];return;}
      const abrigo=anexos.dentro(s);
      if(s.scene==='cave'){
        occupants=[];
        const f=s.adv?.visited?.[s.adv.run+'-'+s.adv.floor];
        obstacles=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed).map(e=>{
          const [rx,ry]=caveFloor.baseDoCorpo(e);
          return {...pixels(e),key:e.id,enemy:e,rx:rx/caveFloor.escala,ry:ry/caveFloor.escala};
        });
        return;
      }
      const terrain=nav(s);
      let proposed=[];
      if(s.scene==='town'){
        proposed=HabitantesAnimados.town(s,t);
        globalThis.PracaBrasa?.guide(proposed,occupants);
        proposed=proposed.concat(figurantes(s));
      }
      if(s.scene==='interior')proposed=HabitantesAnimados.interior(s,t,interiorGeo(s),(x,y)=>collision(terrain,x,y));
      if(s.scene==='farm'){
        proposed=farmVisual.residents(s,HabitantesAnimados.farm(s,t),abrigo);
        if(!abrigo&&globalThis.PresencaFamilia){
          const inside=farmVisual.room(s)==='farmhouse';
          proposed.push(...PresencaFamilia.actors(s,t,inside,(x,y)=>collision(terrain,x/1500,y/1000)));
        }
        if(s.village&&!abrigo&&!farmVisual.room(s)&&s.hour>=6&&s.hour<18){
          const crew=(globalThis.Aldeia?.farmWorkers?.(s.village)||[]).filter(id=>
            !globalThis.FamiliaVaalara?.married(s.village,id));
          proposed=proposed.filter(p=>!crew.includes(p.key));
          const areas=['plots','plots','plots','forest','water','animals','workshop','chest','forest'];
          crew.forEach((key,i)=>{
            const job=s.village.companions[key];
            const site=job<3?farmVisual.location(i,s):job===6&&s.village.cabana?.bancada?
              {x:961/1500,y:.501}:places.farm.find(p=>p.area===([6,7].includes(job)?'shipping':areas[job]));
            proposed.push({key,kind:'worker',worker:true,job,height:49,x:site.x*W+(job<3?0:i*19),y:site.y*H+(job<3?20:10)});
          });
        }
      }
      const journeys=globalThis.PercursoNoturno?.session(s,globalThis.Mundo);
      if(journeys)proposed=journeys.update(s,t,dt,proposed);
      if(s.scene==='farm'&&s.village?.fountainHelpers&&!abrigo&&!farmVisual.room(s)){
        const helpers=s.village.fountainHelpers.filter(id=>RetornoFonte.available(s.village,id));
        proposed=proposed.filter(a=>!helpers.includes(a.key));
        const places=[[s.village.fountainVisit?-13:-21,-2],[20,-2],[-16,22]];
        helpers.forEach((key,i)=>{
          const [dx,dy]=places[i];
          const pose={x:.17*W+dx,y:.46*H+dy,dx:-dx,dy:-dy,moving:false};
          const actor=HabitantesAnimados.body(key,'npc',pose,HabitantesAnimados.porte(key,'farm'),t);
          proposed.push({...actor,helper:true,activity:'listen',intent:RotinasCidade.plan(s,key).intent});
        });
      }
      if(salao.ativa(s))proposed.push(...frequentadores(s).emPe.map(p=>({...p})));
      const listening=api.conversation?.();
      if(listening){
        const here=occupants.find(a=>a.key===listening);
        if(here)proposed=proposed.map(a=>a.key===listening?{...a,x:here.x,y:here.y,moving:false}:a);
      }
      const size=mapScale(s);
      const target=route[0],pilot={...pixels(s),rx:8/size,ry:4/size,
        rumoX:Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))||0,
        rumoY:Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))||0};
      if(target&&!pilot.rumoX&&!pilot.rumoY){pilot.rumoX=(target.x-s.x)*W;pilot.rumoY=(target.y-s.y)*H;}

      occupants=crowd.resolver(proposed,pilot,(x,y,actor)=>{
        if(s.scene==='town'&&actor?.kind==='figurante'&&figuranteNoPiso(x,y,actor))return true;
        if(s.scene==='farm'&&!abrigo&&actor?.kind==='animal')return farmVisual.animalClear(x/W,y/H,actor,s);
        if(actor?.journey&&s.scene==='interior'){
          if(actor.restAmount!=null)return true; // Interpolação local entre pé da cama e travesseiro.
          return CaminhoQuartos.clear(interiorGeo(s),actor.key,x,y);
        }
        return collision(terrain,x/W,y/H,actor?.privateRoom);
      },dt);
      journeys?.commit(s,occupants);
      obstacles=occupants;
    }
    function nav(s){
      if(anexos.dentro(s))return 'anexo:'+s.village.anexo;
      if(s.scene==='farm')return farmNav(s);
      if(s.scene==='interior')return 'interior:'+(s.house||'House_Inn');
      if(s.scene!=='cave')return s.scene;
      const a=s.adv,f=a?.festivalMatch?.arena||a?.visited?.[a.run+'-'+a.floor],nodes=f?.nodes;
      if(!nodes)return 'cave';
      const sites=f.sites||[];
      const solids=sites.reduce((bits,p,i)=>p.hp>0?bits|(1<<i):bits,0);
      const bases=(f.discoveries||[]).reduce((bits,p,i)=>caveFloor.footprint(p)?bits|(1<<i):bits,0);
      const mask=(solids*1048576+nodes.reduce((bits,n,i)=>n.remaining>0&&!f.pedrasRetiradas?.includes(n.id)?bits|(1<<i):bits,0))*128+bases;
      if(lastNodes!==nodes||mask!==solidMask){lastNodes=nodes;solidMask=mask;caveNav={nodes};}
      return caveNav;
    }
    function farmVisitor(p,s,residents){
      if(p?.area!=='visitors')return p;
      const visitor=residents.find(a=>a.kind==='npc'&&a.key===s.village?.visitor);
      return visitor?{...p,npc:visitor.key,label:globalThis.AldeiaDados?.people?.[visitor.key]?.name||p.label,x:visitor.x/W,y:visitor.y/H}:p;
    }
    function destinosFazenda(s){
      const base=farmVisual.spots(s,places.farm),c=s.village?.cabana;
      if(!c||farmVisual.room(s))return base;
      const spots=base.filter(p=>p.area!=='workshop'&&p.area!=='shipping'&&
        (p.area!=='visitors'||globalThis.Aldeia?.visitante(s)));
      spots.push(point('shipping','Remessas e correio',1170/1500,.406));
      if(c.bancada)spots.push({...point('workshop','Bancada de trabalho',961/1500,.501),cabStation:1});
      if(c.forno)spots.push({...point('cabForno','Forno da fazenda',1051/1500,.501),cabStation:2});
      return spots;
    }
    function hotspots(s,v,residents=occupants){
      if(south.active(s))return south.spots(s);
      if(anexos.dentro(s))return anexos.pontos(anexos.dentro(s));
      let found=places[s.scene]||[];
      if(s.scene==='farm'){
        found=destinosFazenda(s).map(p=>farmVisitor(p,s,residents));
        for(const a of residents)if(a.family||a.helper&&!found.some(p=>p.npc===a.key)){
          if(a.activity==='sleep'){
            found.push({...point('familyRest',AldeiaDados.people[a.key].name,a.x/W,a.y/H),aviso:a.bedside||a.intent,cabana:true});
          }else if(a.child){
            const label=a.asleep?'Ajeitar a coberta':a.baby?'Cuidar do bebê':'Brincar em família';
            found.push({...point('family'+a.child,label,a.x/W,a.y/H),child:a.child,cabana:true});
          }else found.push({...point('residents',AldeiaDados.people[a.key].name,a.x/W,a.y/H),npc:a.key});
        }
        if(!farmVisual.room(s))found.push(south.gate(s),...outcrops.spots(s));
        if(!farmVisual.room(s))found=found.concat(residents.filter(p=>p.worker).map(p=>
          ({...point('companions',AldeiaDados.people[p.key]?.name+' · '+Aldeia.companionRole(p.job),p.x/W,p.y/H),worker:p.key})));
      }
      if(s.scene==='town'){
        found=found.concat(vigias.pontos);
        const festa=globalThis.Aldeia?.eventoNaPraca?.(s);
        if(festa)found=found.concat({...festivalBooth.spot,label:festa.name,festival:true});
        const checkpoint=globalThis.Aldeia?.festivalCheckpoint?.(s);if(checkpoint)found=found.concat({...checkpoint,area:'festival-post'});
        const people=residents.filter(p=>p.kind==='npc');
        found=found.concat(people.map(p=>({...point('residents',globalThis.AldeiaDados?.people?.[p.key]?.name||'Conversar',p.x/W,p.y/H),npc:p.key})));
      }
      if(s.scene==='cave'&&v){
        if(s.adv.festivalMatch)return v.enemies.map(e=>({...point('battle',e.name,e.x,e.y),enemy:e.id,neutral:e.neutral}));
        found=found.filter(p=>p.area!=='mine'&&p.area!=='corpse');
        if(v.trap?.armed)found.push(point('trap','Investigar armadilha',v.trap.x,v.trap.y));
        const fishing=globalThis.Aldeia?.fishingSpot?.(s);
        if(fishing)found.push(point('water','Pescar · '+fishing.name,fishing.x,fishing.y));
        const merchant=globalThis.MercadorCaverna.current(s);
        if(merchant&&!merchant.legacy)found.push(point('wandering-merchant','Mercador errante',merchant.x,merchant.y));
        if(s.adv?.corpse?.floor===v.floor)found=found.concat(point('corpse','Recuperar pertences',s.adv.corpse.x,s.adv.corpse.y));
        found=found.concat(v.nodes.filter(n=>n.remaining>0&&(!n.pedraRetirada||globalThis.AventuraDados.ores[n.type].tier<=s.adv.pick)).map(n=>({...point('mine',n.name,n.x,n.y),node:n.id,pedraRetirada:!!n.pedraRetirada,tier:globalThis.AventuraDados.ores[n.type].tier})),
          v.enemies.map(e=>e.type==='enemy_silence_warden'&&e.neutral&&!s.village?.flags?.warden_peaceful_forever
            ?point('warden-offering','Oferecer Água Viva',e.x,e.y)
            :{...point('battle',e.name,e.x,e.y),enemy:e.id,neutral:e.neutral}));
        for(const site of v.sites||[]){
          if(site.kind==='discovery'){
            if(!site.used||site.revisit)found.push({...point('site:'+site.id,site.label,site.x,site.y),site});
            continue;
          }
          const def=globalThis.BiomasCaverna?.catalog?.[site.band];if(!def||site.broken||site.opened)continue;
          if(site.kind==='breakable'&&!site.ashwingNest)continue;
          const label=site.ashwingNest?'Ninho da Matriarca Ashwing':site.kind==='trace'?'Investigar · '+def.traces[site.variant][0]:site.kind==='vista'?'Examinar · '+def.vista:'Abrir baú do andar';
          found.push({...point('site:'+site.id,label,site.x,site.y+18/(H*caveFloor.escala)),site});
        }
        const altar=globalThis.Marcas?.currentCaveMark(s);
        if(altar)found.push({...point('marks',altar.name,.23+.54*hash(18,7,v.layout),.24+.48*hash(22,31,v.layout)),altar:true});
      }
      if(s.scene==='interior'){
        // A planta guarda só os pontos fixos; moradores pertencem a este quadro.
        found=interiorSpots(s).slice();
        if(salao.ativa(s)){
          const {sentados}=frequentadores(s);
          for(const p of interiorGeo(s).furniture){
            if(!p.seat||!p.approach)continue;
            const ocupada=sentados.some(a=>a.cadeira===p);
            found.push({...p.approach,seat:p,area:'seat',furniture:p.name,ocupada,
              label:p===cadeira?'Levantar':ocupada?'Lugar ocupado':'Sentar'});
          }
        }
        for(const actor of residents){
          if(actor.kind==='npc'&&!actor.journey&&actor.activity!=='sleep')found.push({...point('residents',globalThis.AldeiaDados?.people?.[actor.key]?.name||'Conversar',actor.x/W,actor.y/H),npc:actor.key});
        }
      }
      return found;
    }
    const tracks=new Map();
    let trackRun;
    function displayEnemy(s,e,now){
      let tr=tracks.get(e.id);
      if(!tr||now-tr.seen>.32||dist(tr,e)*caveFloor.escala>80){
        tr={x:e.x,y:e.y,fromX:e.x,fromY:e.y,start:now,span:.15};
        tracks.set(e.id,tr);
      }
      const u=clamp((now-tr.start)/tr.span,0,1);
      const x=tr.fromX+(tr.x-tr.fromX)*u,y=tr.fromY+(tr.y-tr.fromY)*u;
      tr.seen=now;
      if(tr.x!==e.x||tr.y!==e.y){
        // A IA já resolveu colisões. Interpolamos a vista entre amostras;
        // reposicionamentos e passagens descontínuas começam no destino real.
        const clear=Aventura.sight(s,{x,y},e);
        tr.fromX=clear?x:e.x;tr.fromY=clear?y:e.y;
        tr.x=e.x;tr.y=e.y;tr.start=now;tr.span=clamp(s.adv.step||.15,.035,.25);
        return {...e,x:tr.fromX,y:tr.fromY};
      }
      return {...e,x,y};
    }
    const cave=s=>{
      if(s.scene!=='cave'||!globalThis.Aventura)return null;
      const view=Aventura.view(s);
      if(view.terrain?.mine){
        view.covered=[];
        view.enemies=view.enemies.filter(e=>{
          if(Aventura.sight(s,s,e))return true;
          // A quina pode encobrir o pivô sem esconder os ombros. Só o desenho
          // recebe esta silhueta, sem alvo, interação ou dano pela parede.
          if(e.boss&&Math.hypot((e.x-s.x)*W,(e.y-s.y)*H)<90){
            const edge=Math.min(14,EscalaCriaturas.altura(e.type)*.14);
            if([[edge,0],[-edge,0],[0,edge],[0,-edge]].some(([dx,dy])=>{
              const p={x:e.x+dx/W,y:e.y+dy/H};
              return Aventura.sight(s,e,p)&&Aventura.sight(s,s,p);
            }))view.covered.push(e);
          }
          return false;
        });
      }
      if(trackRun!==s.adv.run){tracks.clear();trackRun=s.adv.run;}
      const now=performance.now()/1000;
      view.enemies=view.enemies.map(e=>displayEnemy(s,e,now));
      return view;
    };
    function nearest(s,v,all=hotspots(s,v)){
      if(cadeira){
        const lugar=all.find(p=>p.seat&&p.seat.x===cadeira.x&&p.seat.y===cadeira.y);
        if(lugar)return {...lugar,seat:cadeira,label:'Levantar'};
        cadeira=null;
      }
      if(s.scene==='farm'&&!anexos.dentro(s)){const cell=farmVisual.nearestPlot(s,s,25,30);if(cell&&reachableInteraction(s,s,cell))return cell;}
      let best=null,bd=Infinity;
      for(const p of all){
        if(p.waypoint||p.ocupada)continue;
        const distance=dist(p,s)*mapScale(s),onThreshold=p.area.startsWith('door:')&&(distance<13||s.scene==='town'&&atDoorLeaf(s,s,p)||s.village?.door===p.area.slice(5)&&distance<38),
          priority=distance-(onThreshold?100:p.area==='trap'&&distance<40?84:p.festival&&distance<17?55:p.site&&distance<25?72:p.enemy&&distance<65?66:p.npc&&distance<27?32:0);
        // A estrada fica além da placa do portão; o vão dela já está a ~68 px de tela.
        if(priority>=bd||distance>=(p.site?.kind==='discovery'?75:p.enemy||p.area==='>town'?82:58))continue;
        if(p.enemy&&!globalThis.Aventura.weaponTargetInReach(s,p.enemy))continue;
        if(reachableInteraction(s,s,p)){best=p;bd=priority;}
      }
      return best;
    }
    function activate(p){
      if(!p||api.blocked())return;
      const s=state(),area=p.area;
      if(p.aviso){api.notice(p.aviso);return;}
      if(p.child){
        const words=globalThis.FamiliaVaalara.care(s,p.child);
        if(words)api.notice(words,5000);
        return;
      }
      if(area==='nyx'){
        if(Aldeia.bancaNyx(s)==='fechada'){api.notice('Tendas de Nyx · Yael atende das 20h às 2h.');return;}
        Object.assign(s.village,{chosen:'npc_yael',node:null,shop:'shop_yael',marketTab:'buy',activeCounter:'npc_yael'});
        api.open('market');return;
      }
      if(p.seat){
        if(!salao.ativa(s)&&!(s.scene==='farm'&&farmVisual.room(s)==='farmhouse'))return;
        if(cadeira&&cadeira.x===p.seat.x&&cadeira.y===p.seat.y){cadeira=null;return;}
        if(p.ocupada){api.notice('Lugar ocupado');return;}
        if(dist(s,p)>12){
          const steps=path(nav(s),s,p);
          if(steps.length&&dist(steps.at(-1),p)<=12){route=steps;arrival=p;}
          return;
        }
        cadeira=p.seat;dir=['down','left','up','right'][cadeira.facing]??(cadeira.lado<0?'right':'left');
        route=[];arrival=null;walk=false;jumpStart=null;
        return;
      }
      cadeira=null;
      if(s.scene==='farm'&&p.cabana&&p.itemIndex==null)globalThis.MoveisVale?.useKitchen(s,area);
      if(s.scene==='farm'&&p.cabana&&area==='domestic'){
        api.atStation(area,null,p.itemIndex==null?'fridge':'table');return;
      }
      if(s.scene==='farm'&&p.cabStation){
        if(!s.village.cabana?.[p.cabStation===1?'bancada':'forno'])return;
        s.village.station=p.cabStation;
        api.atStation('workshop',null,p.cabStation===1?'bancada':'forno');return;
      }
      if(s.scene==='farm'&&area==='cabLamp'){
        api.notice(MobiliaCabana.toggle(s,p.itemIndex));api.save?.();return;
      }
      if(p.recipiente){quebrar(s,p);return;}
      if(s.scene==='farm'&&(area==='southGate'||area==='farmGate')){
        if(!south.cross(s))return;
        farmPass=null;syncScene(s);api.save?.();api.notice(south.active(s)?'Vale Sul · pomar e oficinas':'Fazenda · sede');
        if(p.rota)walkTo(p.rota,p.indice);
        return;
      }
      if(s.scene==='farm'&&area!=='south')south.dismount(s);
      if(area==='warden-offering'){api.open('caveChest');return;}
      if(s.scene==='farm'&&area.startsWith('homeDoor:')){
        if(globalThis.CasaAmpliada?.enter(s,area.slice(9))){
          farmPass=null;syncScene(s);api.save?.();
          if(p.rota)walkTo(p.rota,p.indice);
        }
        return;
      }
      if(s.scene==='farm'&&anexos.dentro(s)?.home&&p.estacao){api.open(area);return;}
      if(s.scene==='farm'&&area.startsWith('anexo:')){
        const planta=anexos.planos[area.slice(6)];
        if(!planta||planta.home)return;
        if(!s.village.homesBuilt.includes(planta.id)){api.open('buildings');return;}
        s.village.anexo=planta.id;
        Object.assign(s,anexos.ponto(planta,planta.largura/2,planta.profundidade-16));
        farmPass=null;syncScene(s);api.save?.();return;
      }
      if(s.scene==='farm'&&area==='sair-anexo'){
        const porta=farmVisual.portaAnexo(s.village.anexo,s.village);
        delete s.village.anexo;s.x=porta.x;s.y=porta.y;syncScene(s);api.save?.();
        if(p.rota)walkTo(p.rota,p.indice);
        return;
      }
      if(p.estacao){api.atStation(area,'anexo:'+p.estacao,p.posto);return;}
      if(p.festival&&!globalThis.Aldeia?.eventoNaPraca?.(s))return;
      if(area==='festival-post'){api.open('festival');return;}
      if(s.scene==='farm'&&area==='oldStove'&&farmVisual.innerTarget(area,s)){
        s.village.station=3;api.atStation('workshop',null,'oldStove');return;
      }
      if(s.scene==='farm'&&(area==='kitchen'||area==='pantry')){
        if(!s.village.homesBuilt.includes(area)){api.open('buildings');return;}
        if(area==='pantry'){api.open('chest');return;}
        s.village.station=3;api.atStation('workshop',null);return;
      }
      if(s.scene==='farm'&&(area==='greenhouse'||area.startsWith('glass:'))){
        if(!s.village.homesBuilt.includes('greenhouse')){api.open('buildings');return;}
        const departing=p.leaving||area==='greenhouse'&&s.village.inGreenhouse;
        if(departing)farmVisual.leaveGlass(s);
        else if(!farmVisual.enterGlass(s,area==='greenhouse'?0:Number(area.slice(6))))return;
        farmPass=null;syncScene(s);api.save?.();
        if(p.rota)walkTo(p.rota,p.indice);
        else if(p.beyond)walkTo(p.beyond.area,p.beyond.index);
        return;
      }
      if(s.scene==='farm'&&area==='farmhouse'){
        const inside=p.leaving||farmVisual.room(s)===area;
        if(area==='farmhouse'&&!inside)farmVisual.openHouse(s);
        farmPass={state:s,door:area,leaving:inside,goal:p.beyond||{x:p.x,y:inside?.327:.286},action:p.beyond||null};
        return;
      }
      if(s.scene==='farm'&&area==='farmLetter')api.action('farm:letter');
      if(s.scene==='farm'&&area==='plots'&&p.index!==undefined&&s.village){
        if(s.village.index!==p.index){
          s.village.index=p.index;
          api.save?.();
        }
        if(api.atStation)api.atStation('plots',null,p.directPlot?'clique':null);else api.open('plots');
        return;
      }
      if(area.startsWith('>')){api.travel(area.slice(1));return;}
      if(area.startsWith('door:')){
        const id=area.slice(5),cross=s.village?.door===id;
        if(cross){
          const now=performance.now();
          if(portal?.state!==s||portal.p.area!==area)portal={state:s,p,at:now-480};
          portal.cross??=Math.max(now,portal.at+480);
          route=[];arrival=null;return;
        }
        api.action('v:door:'+id);
        if(s.village?.door===id)portal={at:performance.now(),p,state:s,cross:null};
        return;
      }
      if(p.worker&&s.village&&Object.hasOwn(s.village.companions,p.worker))s.village.focus=p.worker;
      if(p.waypoint)return;
      if(area==='wandering-merchant'){api.open('wanderingMerchant');return;}
      if(area==='trap'){api.action('av:trap');return;}
      if(area==='locked'){
        if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
          tranca={house:s.house,leaf:p.leaf,at:performance.now()};
        api.notice?.(p.label+' · acesso reservado.');return;
      }
      if(p.npc&&s.village){
        s.village.chosen=p.npc;s.village.directoryContact=p.npc;s.village.node=null;
        keys.clear();route=[];arrival=null;dash=null;farmPass=null;portal=null;
        api.atStation(area==='visitors'?'visitors':'residents','npc:'+p.npc);return;
      }
      if(area==='residents'){api.atStation('residents','agenda');return;}
      if(p.site){
        if(p.site.kind==='discovery'){
          const page='discovery:'+p.site.id,choices=Aventura.actions(s,page);
          const only=choices.length===1&&choices[0];
          // Manter a decisão antes de gastar recursos, trocar uma bênção ou provocar perigo.
          if(only&&/:(pick|mine|loot|drink|rest|pray|cross)$/.test(only.id)){
            if(only.disabled)api.notice(only.disabled);
            else api.action(only.id);
          }else api.open(page);
          return;
        }
        if(p.site.ashwingNest){api.open('caveChest');return;}
        if(p.site.kind==='treasure'&&globalThis.Aldeia?.actions(s,'caveChest').some(a=>a.id.includes(':explore:')||a.id.endsWith(':verse'))){
          api.open('caveChest');return;
        }
        const cmd=p.site.kind==='treasure'?'caveChest':'inspect';
        api.action(cmd==='caveChest'?'av:caveChest':'av:'+cmd+':'+p.site.id);return;
      }
      if(p.outcrop){
        if(fx?.id?.startsWith('v:outcrop:')&&performance.now()-fx.at<630)return;
        api.action('v:'+area);return;
      }
      if(p.node){
        if(fx?.id?.startsWith('av:mine:')&&performance.now()-fx.at<630)return;
        const id='av:mine:'+p.node;
        // Só o atalho de mineração do mapa oferece as pistas de missão.
        if(p.fromMineMap&&[globalThis.Aldeia,globalThis.Marcas].some(g=>g?.actions(s,'mine')
          .some(a=>!a.disabled&&(a.id.startsWith('v:mine:explore:')||a.id.startsWith('mark:observe:'))))){
          api.atStation('mine',id);return;
        }
        if(!(s.adv?.pick>0)){api.notice('Você precisa de uma picareta.');return;}
        api.action(id);return;
      }
      if(area==='well'){
        const choices=globalThis.Aldeia.actions(s,area).filter(a=>!a.disabled);
        if(choices.length===1&&['v:well:fill','v:well:bottle'].includes(choices[0].id)){
          api.action(choices[0].id);return;
        }
      }
      if(p.action&&!p.counter&&s.village){
        const activatePiece=()=>globalThis.PecasInteriores?.use(interiorGeo(s).furniture.find(o=>o.name===p.furniture));
        if(p.action==='shop_sael'){
          if(globalThis.RotinasCidade.plan(s,'npc_sael').place!==s.house){api.notice('Sael está fora da peixaria. Consulte a agenda de moradores.');return;}
          if(!globalThis.RotinasCidade.open(s,'npc_sael')){api.notice('Peixaria fechada · 09h–22h');return;}
          activatePiece();s.village.chosen='npc_sael';s.village.activeCounter=null;s.village.node=null;
          api.action('v:residents:selectshop');return;
        }
        const station={Station_Workbench:1,Station_Carpentry:1,Station_Forge:2,Station_CookingStation:3,Station_Alchemy:4,Station_Sewing:6}[p.furniture];
        activatePiece();if(station)s.village.station=station;
        const documentAction={service_mara_farm_registry:'v:services:registry',service_tovin_market_stall:'v:services:license'}[p.action];
        const id=documentAction||(p.action.startsWith('service_')?'v:services:profession:'+p.action:null);
        if(area==='services')s.village.activeCounter=null;
        api.atStation?.(area,id,p.furniture==='Station_Carpentry'?'carpintaria':undefined);return;
      }
      if(p.counter){
        s.village.activeCounter=null;api.action('v:services:counter:'+p.counter);
        if(s.village.activeCounter===p.counter){
          globalThis.PecasInteriores?.use(interiorGeo(s).furniture.find(o=>o.name===p.furniture));
          api.open('market');
        }
        return;
      }
      if(area==='leave'){api.action('v:leave');return;}
      if(p.enemy){
        const foe=cave(s)?.enemies.find(e=>e.id===p.enemy);
        if(!foe||foe.neutral||!globalThis.Aventura.weaponTargetInReach(s,p.enemy))return;
        if(s.adv?.target!==p.enemy)api.action('av:target:'+p.enemy);
        api.action('av:light');return;
      }
      api.open(area);
    }
    function effect(id,origin){
      const s=state();if(!s)return;
      if(id.startsWith('v:well:')){
        filling={state:s,start:performance.now(),can:id==='v:well:fill',level:origin.level};
        dir=player.heading((south.active(s)?336:620)-s.x*1500,(south.active(s)?320:254)-s.y*1000,dir);route=[];arrival=null;return;
      }
      const before=origin?.olhar||dir;
      const action=player.activity(id==='av:dash'?'av:dodge':id,s);
      if(!action&&id!=='travel')return;
      if(id.startsWith('v:outcrop:')){
        const p=outcrops.read(s,id.split(':')[2]);
        dir=player.heading(p.x-s.x*1500,p.y-10-s.y*1000,dir);
        globalThis.ArteAfloramentos?.hit(p.id);
      }
      const aim=s.adv?.effect;
      if(action&&id.startsWith('av:')&&aim && Date.now()-aim.at<180){
        dir=player.heading((aim.tx-aim.x)*W,(aim.ty-aim.y)*H,dir);
      }
      if(action?.startsWith('arcana/')||action?.startsWith('sobrevivencia/')||action?.startsWith('oficio/')){
        const cast=globalThis.Aventura?.effects(s).findLast(ev=>ev.kind==='magic'&&ev.art===action.split('/')[1]);
        if(cast)cast.casterDir=dir;
      }
      const swing=/^av:(light|heavy|release)$/.test(id)?globalThis.Aventura?.effects(s).findLast(ev=>ev.kind==='light'||ev.kind==='heavy'):null;
      const slot=id.startsWith('av:slot:')?globalThis.Aventura.prepared(s.adv)[Number(id.slice(8))]:null;
      const rural=/^v:(?:land|stroke):([^:]+)/.exec(id);
      fx={id,action,before,tool:rural?.[1]??(id==='v:plots:harvest'?'harvest':undefined),shot:swing?.projectile?swing:null,recovery:swing?.recovery,skill:slot,aimDir:dir,weapon:swing?.art||(slot==='skill_melee_offhand_cut'?s.adv.left:null),at:performance.now(),x:origin?.x??s.x,y:origin?.y??s.y,replay:api.blocked()&&id.startsWith('v:')};
      if(swing)fx.swing=swing;
      if(action==='arcana/spell_minor_heal')fx.heal=globalThis.Aventura.effects(s).findLast(ev=>ev.art==='spell_minor_heal'&&ev.kind==='magic');
      const spell=slot||(/^av:(magic|cast)$/.test(id)?s.adv?.spell:null);
      const cast=spell&&globalThis.Aventura.effects(s).findLast(ev=>ev.actor==='player'&&
        (ev.kind==='grim'||ev.kind==='magic')&&ev.art===spell&&ev.started===s.adv.clock);
      const technique=cast?.kind==='grim'&&globalThis.Grimorio?.actions[cast.art];
      if(technique&&technique.k<2){
        fx.technique=technique;fx.cast=cast;
      }
      if(cast&&(cast.tx!==cast.x||cast.ty!==cast.y)){
        const entry=globalThis.Grimorio?.actions[spell];
        fx.aimDir=dir=cast.casterDir=player.heading((cast.tx-cast.x)*W,(cast.ty-cast.y)*H,dir);
        fx.castDuration=entry?Grimorio.windMs(entry)/1000:Math.max(.32,cast.delaySeconds||0);
      }
      const offensive=spell&&(globalThis.AventuraDados?.skills?.[spell]||globalThis.AventuraDados?.spells?.[spell])?.damage>0;
      if(swing?.art&&swing.art!=='unarmed'||offensive||slot&&/^skill_(melee|ranged)_/.test(slot))globalThis.GestosEquipados?.attack(s.adv);
      if(swing){
        swing.shield=!!s.adv.worn?.shield;
        fx.swingRate=globalThis.ArsenalVisual.swingRate(swing);
      }
      if(id==='av:dodge'||id==='av:dash'){
        fx.freeDash=id==='av:dash';
        if(!fx.freeDash){
          fx.aimDir=aim?player.heading((aim.tx-aim.x)*W,(aim.ty-aim.y)*H,s.adv.heading):s.adv.heading;
          dir=before;
        }
        route=[];arrival=null;slideX=slideY=0;
      }
      if(id==='travel'){
        route=[];arrival=null;hover=null;camera=null;dash=null;farmPass=null;portal=null;
        keys.clear();touchX=touchY=slideX=slideY=0;walk=false;
        if(origin?.facing){
          dir=origin.facing;
          lastAim=dir==='left'?{x:-1,y:0}:{x:0,y:dir==='down'?1:-1};
        }
      }
    }
    function defend(s,target){
      if(!s||filling||api.blocked()||tools?.busy()||tools?.charging())return false;
      const nyx=globalThis.NoitesNyx,threat=nyx?.threat(s);
      if(!threat)return false;
      if(target&&(!threat.near||dist(target,threat.pos)>58))return false;
      const message=nyx.repel(s);
      if(!message)return false;
      if(threat.near&&!threat.remaining){route=[];arrival=null;api.save?.();}
      api.notice(message);return true;
    }
    function interact(){const s=state();if(s&&!impacto&&!filling&&!api.blocked()&&!tools?.use(s,dir))activate(nearest(s,cave(s)));}
    function focus(area){
      const s=state();if(!s)return;
      if(s.village?.inGreenhouse)farmVisual.leaveGlass(s);
      if(anexos.dentro(s)?.home)globalThis.CasaAmpliada.enter(s,'ground');
      if(anexos.dentro(s)){
        const porta=farmVisual.portaAnexo(s.village.anexo,s.village);
        delete s.village.anexo;s.x=porta.x;s.y=porta.y;
      }
      syncScene(s);
      let p=hotspots(s,cave(s)).find(p=>p.area===area)||places[s.scene]?.find(p=>p.area===area);
      if(s.scene==='farm'&&farmVisual.innerTarget(area,s)){farmVisual.openHouse(s,true);p=farmVisual.innerTarget(area,s);}
      if(p){const cell=coords(nav(s),closest(nav(s),p));s.x=cell.x;s.y=cell.y;camera=null;route=[];arrival=null;}
    }
    function walkTo(area,plotIndex){
      farmPass=null;const s=state();if(!s)return false;
      syncScene(s);
      // A rota do mapa pode contornar paredes até uma criatura fora de vista.
      // O desenho e a interação direta continuam usando a visibilidade local.
      const searching=area==='battle'&&s.scene==='cave';
      const mailbox=s.scene==='farm'&&s.village?.cabana&&!s.village.cabana.legacy;
      const letter=mailbox&&area==='farmLetter';
      if(mailbox&&area==='chest'&&!globalThis.MobiliaCabana?.hasChest(s))area='shipping';
      const spots=hotspots(s,searching?globalThis.Aventura?.view(s):cave(s));
      let p=spots.find(p=>area.startsWith('npc:')?p.npc===area.slice(4):area.startsWith('furniture:')?p.furniture===area.slice(10):p.area===(letter?'shipping':area)),chase=null;
      if(anexos.dentro(s)&&area.startsWith('posto:'))p=spots.find(v=>v.posto&&v.label===area.slice(6));
      if(anexos.dentro(s)&&area==='workshop'){
        const job=s.village.process[s.village.anexo];
        p=spots.find(v=>v.posto===(job?'finish':'process'))||p;
      }
      if(searching){
        chase=combatRoute(s,spots,nav(s));
        if(chase)p=chase.target;
      }
      if(area==='mine'&&s.scene==='cave'){
        chase=oreRoute(s,spots,nav(s));
        if(!chase)return false;
        p={...chase.target,fromMineMap:true};
      }
      if(s.scene==='farm'&&s.village?.inGreenhouse){
        if(area==='plots'){
          const slot=plotIndex??s.village.index,plot=s.village.plots[slot];
          p=spots.find(q=>q.index===slot);
          if(!p&&plot?.zone==='greenhouse'){
            const wing=farmVisual.glassWingFor(plot.slot);
            const door=spots.find(q=>q.area==='glass:'+wing);
            if(door)p={...door,rota:area,indice:slot};
          }
        }
        if(!p)p={...spots.find(q=>q.leaving),rota:area,indice:plotIndex};
      }else if(anexos.dentro(s)){
        if(!p)p={...anexos.pontos(anexos.dentro(s)).at(-1),rota:area,indice:plotIndex};
      }else if(south.active(s)){
        const slot=plotIndex??s.village.index;
        if(area==='plots'&&s.village.plots[slot]?.area==='south')p=farmVisual.location(slot,s);
        if(!p)p={...south.gate(s),rota:area,indice:plotIndex};
      }else if(s.scene==='farm'&&(area==='southGate'||area==='plots'&&s.village?.plots?.[plotIndex??s.village?.index]?.area==='south'||['anexo:wine','anexo:cheese'].includes(area)&&s.village.layout?.[area.slice(6)])){
        const inside=farmVisual.room(s),goal=area==='southGate'?south.gate(s):{...south.gate(s),rota:area,indice:plotIndex};
        p=inside?{...farmVisual.entries[inside],leaving:true,beyond:goal}:goal;
      }else if(s.scene==='farm'){
        const inside=farmVisual.room(s),target=farmVisual.innerTarget(area,s);
        if(letter&&p)p={...p,area:'farmLetter'};
        if(target||area==='plots'||!p){
          let goal=target||(area==='plots'?(plotIndex===undefined?farmVisual.current(s):farmVisual.location(plotIndex,s)):null)||farmVisual.entries[area]||destinosFazenda({...s,x:.5,y:.6}).find(v=>v.area===(letter?'shipping':area));
          if(goal){
            goal=farmVisitor(goal,s,occupants);
            if(letter)goal={...goal,area:'farmLetter'};
            const destinationRoom=farmVisual.room(goal);
            if(destinationRoom&&destinationRoom!==inside)goal={...farmVisual.entries[destinationRoom],beyond:goal};
            p=inside&&destinationRoom!==inside?{...farmVisual.entries[inside],leaving:true,beyond:goal}:goal;
          }
        }
      }
      if(!p)return false;
      route=chase?.steps||path(nav(s),s,p);arrival=p;hover=null;
      if(route.length===0){
        if(dist(s,p)*mapScale(s)>62){arrival=null;return false;}
        route=[{x:s.x,y:s.y}];
      }
      // O menu fecha depois da seleção; iniciar o percurso na primeira atualização livre.
      wasBlocked=true;return true;
    }
    function pointer(event){
      const r=canvas.getBoundingClientRect();if(!camera||!r.width||!r.height)return null;
      const x=(event.clientX-r.left)*canvas.width/r.width/camera.scale+camera.left;
      const y=(event.clientY-r.top)*canvas.height/r.height/camera.scale+camera.top;
      const q=camera.projecao?.inversa(x,y);
      return q?{x:q.x/W,y:q.y/H}:{x:x/W,y:y/H};
    }
    // O alvo fica em terreno livre, junto à base. A rota nunca termina dentro do vaso.
    function recipiente(s,pos){
      if(s.scene!=='farm'||south.active(s)||anexos.dentro(s)||farmVisual.room(s))return;
      const obj=farmPieces.pecaNoMapa(pos.x*1500,pos.y*1000,null,performance.now()/1000);
      if(!farmPieces.intacto(s,obj))return;
      const x=obj.x+obj.cx,y=obj.pe-2;
      const angle=Math.atan2(s.y*1000-y,s.x*1500-x);
      const scene=nav(s);
      for(const i of [0,1,-1,2,-2,3,-3,4]){
        const a=angle+i*Math.PI/4;
        const spot={x:(x+20*Math.cos(a))/1500,y:(y+16*Math.sin(a))/1000};
        if(collision(scene,spot.x,spot.y)&&!farmVisual.room(spot)){
          return {...spot,area:'recipiente',label:obj.nome,recipiente:obj};
        }
      }
    }
    function quebrar(s,target){
      const p=target.recipiente;
      if(impacto||!farmPieces.intacto(s,p))return;
      const dx=p.x+p.cx-s.x*1500,dy=p.pe-2-s.y*1000;
      if(Math.hypot(dx,dy)>30){
        route=path(nav(s),s,target);
        if(route.length)arrival=target;
        else api.notice('Aproxime-se do recipiente.');
        return;
      }
      dir=player.heading(dx,dy,dir);
      effect('v:land:axe');
      impacto={p,at:performance.now()+320};
      hover=null;
    }
    function hit(s,pos){
      const jar=recipiente(s,pos);if(jar)return jar;
      if(s.scene==='farm'&&s.village?.inGreenhouse&&Math.abs(pos.x*1500-612)<34&&Math.abs(pos.y*1000-595)<22)
        return hotspots(s,cave(s)).find(p=>p.area==='well');
      if(s.scene==='farm'&&!anexos.dentro(s)){const cell=farmVisual.nearestPlot(s,pos);if(cell)return cell;}
      const spots=hotspots(s,cave(s));
      if(s.scene==='farm'&&farmVisual.room(s)==='farmhouse'&&!anexos.dentro(s)&&globalThis.PlantaCabana?.ativa(s)){
        const movel=globalThis.MobiliaCabana?.alvo?.(s,pos.x*1500,pos.y*1000);
        if(movel)return movel;
      }
      if(s.scene==='farm'&&!south.active(s)&&!farmVisual.room(s)){
        const yard=spots.find(p=>(p.cabStation||p.area==='shipping')&&
          Math.abs((pos.x-p.x)*1500)<(p.cabStation===2?23:32)&&
          (p.y-pos.y)*1000>=0&&(p.y-pos.y)*1000<(p.area==='shipping'?50:65));
        if(yard)return yard;
      }
      if(south.active(s)){const spot=south.target(s,pos.x*1500,pos.y*1000);if(spot)return spot;}
      if(s.scene==='farm'&&!south.active(s)&&globalThis.GestosRurais?.overWell(pos.x*1500,pos.y*1000))return spots.find(p=>p.area==='well');
      // A folha da fachada e a soleira na calçada pertencem ao mesmo endereço.
      if(s.scene==='town'){
        const x=pos.x*1250,y=pos.y*833;
        const posto=vigias.alvo(x,y);if(posto)return posto;
        if(x>=699&&x<=741&&y>=171&&y<=222)return spots.find(p=>p.area==='quests');
        if(x>=guardDoor.x&&x<guardDoor.x+guardDoor.w&&y>=guardDoor.y&&y<guardDoor.y+guardDoor.h)
          return spots.find(p=>p.area==='door:House_GateKeeper');
        const leaf=piecesDB.at(x,y);
        if(leaf?.tipo==='porta')return spots.find(p=>p.area==='door:House_'+leaf.enderecos[0]);
      }
      if(s.scene==='interior'&&camera?.projecao){
        const pecas=globalThis.MoveisCidade?.pecas(s.house);
        const alvo=camera.projecao.alvo(pos.x*W,pos.y*H,spots,pecas);
        if(alvo)return alvo;
      }
      let best=null,d=Infinity;
      for(const p of spots){
        if(p.waypoint)continue;
        if(p.stair){
          const pic=img('arte/'+p.stair.arte+'.png');
          const dx=(pos.x-p.x)*W*caveFloor.escala,dy=(pos.y-p.stair.y)*H*caveFloor.escala;
          if(globalThis.BiomasCaverna?.passage){
            const up=p.area==='ascent';
            if(Math.abs(dx)<=39&&dy>=-(up?74:42)&&dy<=6)return p;
          }else if(pic&&Math.abs(dx)<pic.width/2&&dy>=-pic.height&&dy<=0)return p;
        }
        if(p.outcrop&&Math.abs(pos.x*1500-p.outcrop.x)<=19&&Math.abs(pos.y*1000-p.outcrop.y+12)<=16)return p;
        const anchor={x:p.x,y:p.y-(p.enemy?17:20)/(H*mapScale(s))};
        // O alvo de caminhada fica aos pés. O toque também alcança a silhueta acima dele.
        const height=p.site?(p.site.kind==='vista'?90:p.site.type==='altar'?65:36):0;
        if(height)anchor.y=clamp(pos.y,p.site.y-height/(H*mapScale(s)),p.site.y);
        const dd=Math.min(dist(anchor,pos),dist(p,pos))*mapScale(s);if(dd<d&&dd<34){best=p;d=dd;}
      }
      // Atendente atrás do balcão: o toque leva ao lado do cliente, não à área de trabalho.
      if(best?.npc&&s.scene==='interior'){const desk=spots.find(q=>q.counter===best.npc);if(desk)return {...best,x:desk.x,y:desk.y,atDesk:true};}
      return best;
    }
    function zoomBy(steps){
      if(!api.blocked()&&Number.isFinite(steps))zoom=clamp(zoom+steps*.12,.72,1.8);
    }
    // Só os dedos iniciados no chão participam da pinça. Adiar o toque simples
    // até soltar evita andar, interagir ou atacar antes de reconhecer o gesto.
    const fingers=new Map();
    let pinch=null;
    function gap(){
      const [a,b]=fingers.values();
      return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    }
    function clearTouches(){fingers.clear();pinch=null;}
    let cursorMira=null;
    function limparCursor(){
      if(globalThis.RodasCombate?.ativa())return;
      cursorMira=null;globalThis.MiraControle?.mouse?.(state(),null);
    }
    on(canvas,'pointermove',ev=>{
      if(ev.pointerType==='touch'){
        if(!fingers.has(ev.pointerId))return;
        fingers.set(ev.pointerId,ev);
        if(pinch&&fingers.size===2&&!api.blocked())zoom=clamp(pinch.zoom*gap()/pinch.gap,.72,1.8);
        return;
      }
      const s=state(),p=pointer(ev);
      if(s?.scene==='cave'&&!api.blocked()&&ev.pointerType==='mouse'&&!globalThis.RodasCombate?.ativa()){
        cursorMira={clientX:ev.clientX,clientY:ev.clientY};
        globalThis.MiraControle?.mouse?.(s,p);
      }
      if(!api.blocked()&&tools?.point(s,p))return;hover=s&&p&&!api.blocked()?hit(s,p):null;canvas.style.cursor=hover?'pointer':'crosshair';
    });
    on(canvas,'pointerleave',()=>{hover=null;limparCursor();});
    on(window,'blur',limparCursor);
    function walkDuringTalk(ev){
      const s=state(),p=pointer(ev),r=canvas.getBoundingClientRect();
      if(!p||!api.conversation?.()||ev.clientY<r.top||ev.clientY>r.bottom||ev.clientX<r.left||ev.clientX>r.right)return;
      ev.preventDefault();
      const aim=camera.projecao?.aproximar(p.x*W,p.y*H,globalThis.MoveisCidade?.pecas(s.house))||p;
      route=path(nav(s),s,aim);arrival=null;
    }
    function selectGround(ev){
      if(ev.button!==0||api.blocked())return;
      const s=state(),p=pointer(ev);if(!s||!p)return;
      if(filling){
        // Guardar só a intenção de caminhar. A rega continua sendo uma ação manual.
        if(s.village?.inGreenhouse)filling.nextPlot=farmVisual.nearestPlot(s,p)?.index;
        return;
      }
      syncScene(s);
      canvas.focus({preventScroll:true});ev.preventDefault();
      if(impacto||defend(s,p))return;
      if(tools?.point(s,p)){if(ev.pointerType!=='touch')tools.begin(s,dir,'mouse');return;}
      const selected=hit(s,p);
      if(cadeira&&selected?.seat!==cadeira)cadeira=null;
      if(selected?.ocupada){api.notice('Lugar ocupado');return;}
      const dst=selected?.area==='plots'?{...selected,directPlot:true}:selected;
      if(dst?.enemy){
        if(dst.neutral)return;
        if(s.adv.target!==dst.enemy)api.action('av:target:'+dst.enemy);
        if(globalThis.Aventura.weaponTargetInReach(s,dst.enemy)){
          route=[];arrival=null;api.action('av:light');return;
        }
      }
      if(dst&&!dst.enemy&&dist(s,dst)*mapScale(s)<60&&reachableInteraction(s,s,dst)){route=[];arrival=null;activate(dst);return;}
      const aim=dst||camera?.projecao?.aproximar(p.x*W,p.y*H,globalThis.MoveisCidade?.pecas(s.house))||p;
      route=path(nav(s),s,aim);arrival=dst;
      if(!route.length){if(dst&&dist(s,dst)*mapScale(s)<60&&reachableInteraction(s,s,dst))activate(dst);arrival=null;}
    }
    on(canvas,'pointerdown',ev=>{
      limparCursor();
      if(ev.pointerType!=='touch')return selectGround(ev);
      if(api.blocked())return;
      canvas.setPointerCapture(ev.pointerId);
      fingers.set(ev.pointerId,ev);
      if(fingers.size===2)pinch={zoom,gap:Math.max(1,gap())};
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])on(canvas,type,ev=>{
      if(!fingers.delete(ev.pointerId))return;
      if(!pinch&&type==='pointerup')selectGround(ev);
      if(!fingers.size)pinch=null;
      else if(fingers.size===2)pinch={zoom,gap:Math.max(1,gap())};
    });
    on(window,'blur',clearTouches);
    on(window,'resize',clearTouches);
    on(canvas,'wheel',ev=>{if(api.blocked())return;ev.preventDefault();zoomBy(-Math.sign(ev.deltaY));},{passive:false});
    const movement=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']);
    on(window,'keydown',ev=>{
      if(ev.metaKey||ev.ctrlKey||ev.altKey||ev.target.matches?.('input,textarea,select'))return;
      const k=ev.key.toLowerCase();
      if(api.blocked()){
        if(api.conversation?.()&&/^[wasd]$/.test(k)){keys.add(k);route=[];arrival=null;ev.preventDefault();}
        return;
      }
      if(k==='f'&&!ev.repeat&&defend(state())){ev.preventDefault();ev.stopImmediatePropagation();return;}
      if(tools?.key(ev))return;
      if(movement.has(k)){farmPass=null;keys.add(k);route=[];arrival=null;ev.preventDefault();}
      else if(k==='e'){ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat&&!filling&&!tools?.begin(state(),dir,'key'))interact();}
      else if(k===' '&&!ev.repeat&&['farm','town'].includes(state()?.scene)){ev.preventDefault();startDash();}
      else if(k==='b'&&!cadeira&&!ev.repeat&&!ev.defaultPrevented&&!ev.target.isContentEditable&&jumpStart===null&&state()){
        ev.preventDefault();jumpStart=performance.now()/1000;
      }
    });
    on(window,'keyup',ev=>{
      const k=ev.key.toLowerCase();keys.delete(k);
      if(k==='e'){if(api.blocked())tools?.cancel();else tools?.release(state(),'key');}
    });
    on(window,'pointerup',ev=>{if(api.blocked())tools?.cancel();else if(ev.pointerType!=='touch')tools?.release(state(),'mouse');});
    on(window,'pointercancel',ev=>{if(ev.pointerType!=='touch')tools?.cancel();});
    on(window,'blur',()=>{tools?.cancel();keys.clear();route=[];arrival=null;slideX=slideY=0;jumpStart=null;});
    function syncScene(s){
      const id=s.scene+'|'+(south.active(s)?'south':s.village?.inGreenhouse?'glass'+s.village.glassRoom:'')+'|'+(s.house||'')+'|'+(s.scene==='cave'?s.adv?.run+'-'+s.adv?.floor:anexos.dentro(s)?.id||'');
      const inside=s.scene==='farm'&&farmVisual.room(s)==='farmhouse';
      if(inside!==naCasa||sceneKey!==id||s!==stateRef){
        farmPieces.sair(stateRef);impacto=null;jumpStart=null;naCasa=inside;apoioVisual=null;
      }
      if(sceneKey!==id||s!==stateRef){
        cadeira=null;visita=null;
        tools?.cancel();
        const sceneAnterior=sceneKey?.split('|')[0];
        sceneKey=id;stateRef=s;crowd=bodies.criar(mapScale(s),s.scene==='town');occupants=[];obstacles=[];retryAfter=0;nearText=null;route=[];arrival=null;camera=null;hover=null;
        if(s.scene==='interior')dir='up';
        if(s.scene==='town'&&sceneAnterior==='interior')dir='down';
        caveFade=sceneAnterior&&s.scene==='cave'&&!s.adv?.festivalMatch?{start:null}:null;
        if(caveFade){
          keys.clear();touchX=touchY=0;walk=false;dash=null;jumpStart=null;
          lastAim={x:0,y:1};
        }
        if(s.scene==='cave'&&s.adv?.heading)dir=s.adv.heading;
        tracks.clear();stride=0;idleTime=0;fallenAt=null;slideX=slideY=0;if(fx?.id!=='travel')fx=null;
        const hasBody=s.scene==='cave'&&!s.adv.dead&&!s.adv.festivalMatch&&s.adv.corpse?.floor===s.adv.floor;
        if(hasBody)globalThis.Aventura.view(s);
        // Retomar saves anteriores à interdição no lado acessível da ponte.
        const recuo=s.scene==='town'&&vigias.bloqueio(s.x*1250,s.y*833);
        if(recuo){s.x=recuo.x;s.y=recuo.y;}
        if(!collision(nav(s),s.x,s.y)){const near=coords(nav(s),closest(nav(s),s));s.x=near.x;s.y=near.y;}
        if(hasBody&&placeCorpse(s,nav(s)))api.save?.();
      }
    }
    // Impulso de exploração, sem invulnerabilidade nem fadiga acumulada.
    function startDash(){
      const s=state(),A=globalThis.Aventura;if(!s||impacto||api.blocked()||anexos.dentro(s)||tools?.charging()||tools?.busy()||filling)return;
      const now=performance.now();if(now<dashReadyAt||dash)return;
      const cost=Math.max(1,(A?.dodgeCost?.(s)??6)*2/3);
      if(s.energy<cost){api.notice?.('Vigor insuficiente para o impulso.');return;}
      s.energy-=cost;dashReadyAt=now+1000*(A?.dodgeRecovery?.(s)??1.2)*.5;
      const keyAim=movementInput(),len=Math.hypot(keyAim.dx,keyAim.dy);
      const aim=len?{x:keyAim.dx/len,y:keyAim.dy/len}:lastAim;
      route=[];arrival=null;dash={x:aim.x,y:aim.y,distance:A?.dodgeDistance?.(s)??54,at:now,done:0};
      fx={action:'dodge',before:dir,aimDir:player.heading(aim.x,aim.y,dir),at:now,x:s.x,y:s.y,freeDash:true};
      api.save?.();
    }
    function dashStep(s){
      const progress=CorpoGolpes.impulso((performance.now()-dash.at)/310);
      let left=(progress-dash.done)*dash.distance;
      dash.done=progress;
      const tryMove=(nx,ny)=>{const p={x:nx,y:ny};if(passage(s,p)&&clearPassage(nav(s),s,p)){s.x=nx;s.y=ny;return true;}return false;};
      dir=player.heading(dash.x,dash.y,dir);walk=false;
      while(left>0){
        const step=Math.min(4,left),move=step/mapScale(s);
        const nx=s.x+dash.x*move/W,ny=s.y+dash.y*move/H;
        if(!(tryMove(nx,ny)||(dash.x&&tryMove(nx,s.y))||(dash.y&&tryMove(s.x,ny)))){
          dash=null;return;
        }
        walk=true;left-=step;
      }
      if(progress>=1)dash=null;
    }
    function update(s,dt,blocked){
      const {scene,x,y}=s;
      movePlayer(s,dt,blocked);
      // Use o deslocamento real, inclusive no último passo de uma rota de
      // clique/toque. Não viaje por ficar parado ou por chegar do outro mapa.
      if(blocked||s.scene!==scene||s.x===x&&s.y===y)return;
      let exit;
      if(scene==='farm'&&!south.active(s)&&!farmVisual.room(s)&&!anexos.dentro(s)){
        const px=s.x*1500,py=s.y*1000;
        if(s.x>x&&px>=1460&&py>=425&&py<=468)exit='>town';
        if(s.y<y&&py<=140&&py>=120&&px>=327&&px<=368)exit='>cave';
      }else if(scene==='town'&&s.y>y&&s.y*833>=795&&Math.abs(s.x*1250-631)<=24)exit='>farm';
      if(exit){
        route=[];arrival=null;walk=false;
        activate(places[scene].find(p=>p.area===exit));
      }
    }
    function movePlayer(s,dt,blocked){
      syncScene(s);
      if(blocked){if(!wasBlocked){keys.clear();route=[];arrival=null;}slideX=slideY=0;walk=false;wasBlocked=true;return;}
      if(s.scene==='farm'&&!south.active(s))farmVisual.watchDoor(s);
      if(farmPass&&farmPass.state!==s)farmPass=null;
      if(farmPass&&(farmPass.door==='greenhouse'||farmPass.leaving||farmVisual.isOpen(s))){
        const job=farmPass;farmPass=null;route=path(nav(s),s,job.goal);arrival=job.action;hover=null;
      }
      if(wasBlocked&&fx?.replay){fx.replay=false;fx.at=performance.now();}
      wasBlocked=false;
      // Encostar na parede não produz deslocamento. Verificar a intenção de
      // atravessar antes da colisão, inclusive se a folha ainda estiver girando.
      const input=movementInput();
      if(cadeira){
        if(input.dx||input.dy||route.length)cadeira=null;
        else{walk=false;return;}
      }
      if(portal?.cross){
        const pending=portal,age=performance.now()-pending.cross;
        if(input.dy>0||pending.state!==s||s.scene!=='town'||s.village?.door!==pending.p.area.slice(5))portal=null;
        else{
          dir='up';walk=age>=0;
          if(age>=210){
            portal=null;walk=false;
            if(reachableInteraction(s,s,pending.p))api.action('v:cross:'+pending.p.area.slice(5));
          }
          return;
        }
      }
      if(s.scene==='town'&&s.village?.door&&input.dy<-.15){
        const id=s.village.door,entry=townDoors.byId[id.slice(6)];
        const target=places.town.find(p=>p.area==='door:'+id);
        if(entry&&target&&Math.abs(s.x*1250-entry.opening[0]-entry.opening[2]/2)<=entry.opening[2]/2+1&&
          (s.y-target.y)*833<=5&&reachableInteraction(s,s,target)){
          route=[];arrival=null;activate(target);return;
        }
      }
      let {dx,dy}=input;
      const a=s.adv,ice=s.scene==='cave'&&a?.visited?.[a.run+'-'+a.floor]?.terrain?.mine;
      const slick=ice?.theme==='ice'&&GaleriasGelo.isSlick(ice,s.x*W,s.y*H);
      let step=dt*(s.scene==='cave'?121:133)*(globalThis.Aventura?.speed?.(s)??1)*(slick?1.15:1)/mapScale(s);
      if(south.riding(s)){
        if(farmVisual.room(s)||tools?.equipped())south.dismount(s);
        else step*=1.3;
      }
      if(dx||dy){const l=Math.hypot(dx,dy);lastAim={x:dx/l,y:dy/l};}
      if(dash&&s.scene!=='cave'){dashStep(s);return;}
      const auto=!dx&&!dy&&route.length>0;
      // O ponto central da feira pode estar ocupado. Aplique o mesmo alcance
      // do clique, sem atravessar uma banca ou exigir os pés sobre o vendedor.
      if(auto&&s.scene==='town'&&arrival?.area==='market'&&dist(s,arrival)*mapScale(s)<60&&reachableInteraction(s,s,arrival)){
        const market=arrival;route=[];arrival=null;walk=false;activate(market);return;
      }
      if(auto&&arrival?.stair&&dist(s,arrival)*mapScale(s)<60&&reachableInteraction(s,s,arrival)){
        const stair=arrival;route=[];arrival=null;walk=false;activate(stair);return;
      }
      if(a&&a.rootUntil>a.clock){
        if(dx||dy){dir=player.heading(dx,dy,dir);a.heading=dir;}
        slideX=slideY=0;walk=false;return;
      }
      if(slick&&!route.length){
        const input=Math.hypot(dx,dy),blend=1-Math.exp(-dt*(input?8:6));
        slideX+=((input?dx/input:0)-slideX)*blend;slideY+=((input?dy/input:0)-slideY)*blend;
        dx=slideX;dy=slideY;step*=Math.hypot(dx,dy);
        if(!input&&Math.hypot(dx,dy)<.03){slideX=slideY=dx=dy=0;}
      }else slideX=slideY=0;
      if(auto&&arrival?.site?.kind==='discovery'&&dist(s,arrival)*mapScale(s)<=74&&reachableInteraction(s,s,arrival)){
        const p=arrival;route=[];arrival=null;activate(p);return;
      }
      if(auto&&(arrival?.area==='trap'||arrival?.node)&&dist(s,arrival)*mapScale(s)<=52&&reachableInteraction(s,s,arrival)){
        const target=arrival;route=[];arrival=null;walk=false;activate(target);return;
      }
      const seguirMercador=arrival?.area==='wandering-merchant';
      if(auto&&(arrival?.npc&&!arrival.atDesk||arrival?.enemy||seguirMercador)){
        const entity=seguirMercador?globalThis.MercadorCaverna.current(s):
          arrival.npc?occupants.find(a=>a.key===arrival.npc):obstacles.find(a=>a.key===arrival.enemy);
        if(!entity){route=[];arrival=null;return;}
        const live=seguirMercador?{...arrival,x:entity.x,y:entity.y}:{...arrival,x:entity.x/W,y:entity.y/H};
        const ready=arrival.enemy?globalThis.Aventura.weaponTargetInReach(s,arrival.enemy):dist(s,live)*mapScale(s)<(seguirMercador?62:35);
        if(ready&&reachableInteraction(s,s,live)){
          route=[];arrival=null;activate(live);return;
        }
        if(dist(arrival,live)>18||route.length===1&&dist(s,route[0])<step+1){
          arrival=live;route=path(nav(s),s,live);
          if(!route.length)return;
        }
      }
      if(auto&&route.length){
        const a=route[0],d=dist(a,s);
        if(d<=step+1&&passage(s,a)){
          if(!clearPassage(nav(s),s,a)){route=[];arrival=null;walk=false;return;}
          s.x=a.x;s.y=a.y;route.shift();
          if(!route.length&&arrival){const p=arrival;arrival=null;if(dist(s,p)*(s.scene==='cave'?caveFloor.escala:1)<64&&reachableInteraction(s,s,p))activate(p);}
          walk=true;return;
        }
        dx=(a.x-s.x)*W;dy=(a.y-s.y)*H;
      }
      const length=Math.hypot(dx,dy);
      walk=false;if(!length)return;
      const nx=s.x+dx/length*step/W,ny=s.y+dy/length*step/H;
      const dest={x:nx,y:ny};
      if(auto&&!passage(s,dest)){
        walk=false;const now=performance.now();
        if(now>=retryAfter){
          retryAfter=now+550;
          const near=obstacles.filter(a=>Math.hypot(a.x-s.x*W,a.y-s.y*H)*mapScale(s)<84);
          const market=s.scene==='town'&&arrival?.area==='market';
          const alternative=path(nav(s),s,market?arrival:route.at(-1),(a,b)=>bodies.passagem({...pixels(a),rx:8/mapScale(s),ry:4/mapScale(s)},pixels(b),near),market);
          if(alternative.length&&(!market||dist(alternative.at(-1),arrival)*mapScale(s)<60&&reachableInteraction(s,alternative.at(-1),arrival)))route=alternative;
        }
        return;
      }
      const free=passage(s,dest);
      if(free&&clearPassage(nav(s),s,dest)){s.x=nx;s.y=ny;walk=true;return;}
      if(!free&&s.scene==='cave'&&clearPassage(nav(s),s,dest)){
        for(const o of obstacles)if(!caveFloor.separado(dest,o.enemy))caveFloor.encostar(s,o.enemy);
      }
      if(dx&&passage(s,{x:nx,y:s.y})&&clearPassage(nav(s),s,{x:nx,y:s.y})){s.x=nx;walk=true;}
      if(dy&&passage(s,{x:s.x,y:ny})&&clearPassage(nav(s),s,{x:s.x,y:ny})){s.y=ny;walk=true;}
      // Correção de quina: contra borda curva ou canto de canteiro, desvia em diagonal curta.
      // Contra parede reta todos os desvios ainda avançam para dentro dela e continuam bloqueados.
      if(!walk&&!auto){
        for(const turn of [.6,-.6,.95,-.95]){
          const c=Math.cos(turn),sn=Math.sin(turn),ux=(dx*c-dy*sn)/length,uy=(dx*sn+dy*c)/length;
          const p={x:s.x+ux*step*.85/W,y:s.y+uy*step*.85/H};
          if(passage(s,p)&&clearPassage(nav(s),s,p)){s.x=p.x;s.y=p.y;walk=true;break;}
        }
        if(!walk&&s.scene==='cave'&&!a.festivalMatch&&obstacles.length>1&&clearPassage(nav(s),s,dest)){
          const f=a.visited[a.run+'-'+a.floor];
          walk=caveFloor.abrirPassagem(s,dest,f.nodes,obstacles.map(o=>o.enemy));
        }
      }
    }
    function atrasoVisual(age){
      if(!fx||fx.freeDash&&fx.id!=='av:dash'||age>=1)return 0;
      if(fx.action==='dodge')return 1-CorpoGolpes.impulso(age/.31);
      if(fx.technique&&Grimorio.steps[fx.technique.id])return 1-GestosEquipados.travel(fx.technique,age);
      if(CorpoGolpes.travel(fx.skill))return 1-(CorpoGolpes.sample(fx.skill,Math.max(0,age))?.travel??1);
      return 0;
    }
    // Só reduz o buffer da cidade após perda sustentada de quadros.
    // Mantém a lente e o tamanho dos controles e evita alternar resoluções.
    let amostras=0,lentos=0,economizar=false,larguraCidade=0,alturaCidade=0;
    function cameraFor(s,dt,now){
      const box=canvas.getBoundingClientRect();
      if(!box.width||!box.height)return null;
      const resolution=Math.min(window.devicePixelRatio||1,1.5);
      let cw=Math.round(box.width*resolution),ch=Math.round(box.height*resolution);
      if(s.scene!=='town'||larguraCidade!==cw||alturaCidade!==ch){
        larguraCidade=cw;alturaCidade=ch;amostras=lentos=0;economizar=false;
      }
      if(s.scene==='town'&&!economizar&&cw*ch>750000&&!api.blocked()&&!globalThis.document?.hidden){
        if(dt>.023)lentos++;
        if(++amostras===48){economizar=lentos>=10;amostras=lentos=0;}
      }
      const fator=economizar?Math.max(.68,Math.sqrt(710000/(cw*ch))):1;
      if(canvas.style&&canvas.style.imageRendering!==(economizar?'auto':''))canvas.style.imageRendering=economizar?'auto':'';
      const bufferW=Math.round(cw*fator),bufferH=Math.round(ch*fator);
      if(canvas.width!==bufferW||canvas.height!==bufferH){canvas.width=bufferW;canvas.height=bufferH;}
      const portrait=box.width<600&&box.height>box.width;
      const closePortrait=portrait&&['interior','cave','town'].includes(s.scene);
      const base=closePortrait?Math.max(resolution*(s.scene==='town'?1.08:.98),Math.min(cw/460,ch/620)):Math.min(cw/960,ch/560);
      const farmRoom=s.scene==='farm'&&farmVisual.room(s);
      // Reserva espaço para paredes, móveis altos e o contorno do cômodo no quadro.
      // As caixas de cultivo continuam legíveis, com folga para a personagem circular.
      const gr=farmRoom==='farmhouse'&&globalThis.PlantaCabana?.grade(s);
      const roomScale=gr?Math.min(cw/(gr.w*16+75),ch/(gr.h*16+99)):farmRoom==='greenhouse'?Math.max(resolution*1.06,Math.min(cw/540,ch/450)):farmRoom?Math.min(cw/295,ch/236):0;
      const anexo=anexos.dentro(s);
      // Móveis desenhados podem avançar além das dimensões do piso; a margem evita cortes laterais.
      const escalaAnexo=anexo?Math.min(cw/(anexo.largura+180),ch/(anexo.profundidade+180)):0;
      // No campo, mantém as mãos e ferramentas legíveis também em telas estreitas.
      const exterior=s.scene==='farm'&&!farmRoom&&!anexo;
      const fieldScale=exterior?Math.max(resolution*1.12,Math.min(cw/740,ch/430)):0;
      // Interiores rurais já usam dimensões locais de cômodo; não aplicar o zoom duplo do mapa externo.
      const localFarmRoom=!!(farmRoom||anexo);
      const shopScale=s.scene==='interior'?Math.min(cw/698,ch/412):0;
      const targetScale=Math.max(cw/W,ch/H,Math.max(base,fieldScale,roomScale,escalaAnexo,shopScale)*zoom*(localFarmRoom?1:mapScale(s)));
      const t=camera?1-Math.exp(-12*dt):1;
      const prior=camera?.rawScale??camera?.scale;
      const rawScale=s.scene==='farm'&&camera?prior+(targetScale-prior)*t:targetScale;
      // Zoom em múltiplo inteiro do pixel da arte: todos os pixels do cenário ficam do mesmo
      // tamanho na tela, sem colunas de 4 e 5 px alternadas que serrilham as bordas.
      const texelW=s.scene==='farm'&&!farmRoom&&!anexo?W/1500:s.scene==='town'?W/1250:0;
      const scale=(texelW?Math.max(1,Math.round(rawScale*texelW))/texelW:rawScale)*fator;
      cw=bufferW;ch=bufferH;
      const width=cw/scale,height=ch/scale;
      // A física já resolveu o destino. A câmera segue a pose, sem saltar antes do impulso.
      const atraso=s.scene==='cave'&&fx?atrasoVisual((now-fx.at)/1000):0;
      const cx=atraso?s.x+(fx.x-s.x)*atraso:s.x,cy=atraso?s.y+(fx.y-s.y)*atraso:s.y;
      let x=clamp(cx*W-width/2,0,W-width),y=clamp(cy*H-height*.54,0,H-height);
      if(api.rescueTalk?.()){
        if(window.innerWidth>=1024&&window.innerHeight>=560)x=clamp(cx*W-width*.31,0,W-width);
        else y=clamp(cy*H-height*.33,0,H-height);
      }
      if(farmRoom==='greenhouse'){
        const center=H/2-25;
        x=width>=526?(W-width)/2:clamp(x,W/2-263,W/2+263-width);
        y=height>=426?center-height/2:clamp(y,center-213,center+213-height);
      }
      if(farmRoom==='farmhouse'){
        // Mostra quarto e cozinha juntos. No zoom manual, a câmera segue a sola dentro do cômodo.
        // O enquadramento acompanha o tamanho da obra entregue.
        const l=(gr?gr.x-12:861)*W/1500,r=(gr?gr.x+gr.w*16+12:1108)*W/1500,
          top=(gr?gr.y-52:133)*H/1000,bottom=319*H/1000;
        x=width>=r-l?(l+r-width)/2:clamp(x,l,r-width);
        y=clamp(height>=bottom-top?(top+bottom-height)/2:clamp(y,top,bottom-height),0,H-height);
      }
      if(anexo){
        const mx=(anexo.largura+28)/2,my=(anexo.profundidade+62)/2,cy=H/2-15;
        x=width>=2*mx?(W-width)/2:clamp(x,W/2-mx,W/2+mx-width);
        y=height>=2*my?cy-height/2:clamp(y,cy-my,cy+my-height);
      }
      if(s.scene==='interior'){
        const g=interiorGeo(s),[w,h]=g.layout.size,l=g.X(-w/2)-26,r=g.X(w/2)+26,top=g.Y(h/2)-84,bottom=g.frame.b+Math.max(54,(closePortrait?134:94)*resolution/scale);
        x=width>=r-l?(r+l-width)/2:clamp(x,l,r-width);
        const reveal=s.house==='House_Fishery'?clamp((s.y*H-g.frame.b+195)/92,0,1):0;
        const visibleTop=top+reveal*108;
        // Moradores e balcões ficam acima do herói: ele aparece mais baixo no quadro para não cortar quem está atrás do balcão.
        y=height>=bottom-visibleTop?(bottom+visibleTop-height)/2:clamp(cy*H-height*.68,visibleTop,bottom-height);
      }
      if(south.active(s)){
        const ww=1024*W/1500,hh=576*H/1000;
        x=width>=ww?(ww-width)/2:clamp(x,0,ww-width);y=height>=hh?(hh-height)/2:clamp(y,0,hh-height);
      }
      const projecao=s.scene==='interior'?globalThis.ProjecaoInteriores?.planta(interiorGeo(s)):null;
      if(projecao){
        const {mx,my,largura,altura}=projecao,p=projecao.ponto(cx*W,cy*H);
        const l=mx-largura/2-28,r=mx+largura/2+28,top=my-altura/2-87,bottom=my+altura/2+90;
        x=width>=r-l?mx-width/2:clamp(p.x-width/2,l,r-width);
        y=height>=bottom-top?(top+bottom-height)/2:clamp(p.y-height*.54,top,bottom-height);
      }
      const lastX=camera?camera.left+(s.scene==='farm'?(camera.width-width)*.5:0):x;
      const lastY=camera?camera.top+(s.scene==='farm'?(camera.height-height)*.54:0):y;
      const snap=v=>texelW?Math.round(v*scale)/scale:v;
      const left=snap(lastX*(1-t)+x*t),top=snap(lastY*(1-t)+y*t);
      return {projecao,left,top,right:left+width,bottom:top+height,scale,rawScale,width,height,portrait};
    }
    function shadow(x,y,w){
      ctx.fillStyle='#17191154';ctx.beginPath();ctx.ellipse(x,y-1,w*.39,w*.105,0,0,Math.PI*2);ctx.fill();
    }
    function drawGuard(s,e,x,y,height){
      const mask=globalThis.TaticasInimigos.focusMask(e);
      if(!mask)return;
      const lunge=e.pending?.id==='meteorLunge';
      ctx.save();
      ctx.translate(Math.round(x),Math.round(y-height*.55));
      const vertical=e.meteorPhase===2;
      for(const bit of [1,2]){
        if(!(mask&bit))continue;
        const offset=(bit===1?-1:1)*(height*.48+6);
        ctx.save();ctx.translate(vertical?0:offset,vertical?offset:0);
        ctx.rotate(Math.PI/4);
        ctx.fillStyle='#29172b';ctx.fillRect(-6,-6,12,12);
        ctx.fillStyle=lunge?'#ff734b':'#ffd456';ctx.fillRect(-4,-4,8,8);
        ctx.fillStyle='#fff8ce';ctx.fillRect(-2,-2,4,4);
        ctx.restore();
      }
      ctx.restore();
    }
    // O retrato e a leitura de guarda compartilham o mesmo alvo, em coordenadas da tela.
    // A promoção é efêmera. Carregar uma campanha nunca repete o anúncio.
    function mostrarNivel(s,now){
      const up=globalThis.Aventura?.promotion?.(s);
      if(!up)return;
      const t=(now-up.at)/1000;
      if(t<0||t>=1.65)return;
      const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const pos=ctx.getTransform().transformPoint({x:s.x*W,y:s.y*H});
      const unit=Math.max(.7,canvas.width/canvas.clientWidth);
      const head=(s.scene==='interior'?52:42)*actorScale(s)*camera.scale/(unit*mapScale(s));
      const lift=reduced?0:14*(1-Math.pow(1-Math.min(1,t*2.3),3));
      ctx.save();
      ctx.setTransform(unit,0,0,unit,Math.round(pos.x),Math.round(pos.y));
      ctx.globalAlpha=Math.min(1,t*12,(1.65-t)*3);
      function star(x,y,k,color){
        ctx.fillStyle=color;
        ctx.fillRect(x-k,y-3*k,2*k,6*k);
        ctx.fillRect(x-3*k,y-k,6*k,2*k);
        ctx.fillStyle='#fff8cc';ctx.fillRect(x-k,y-k,k*2,k*2);
      }
      if(!reduced)for(let i=0;i<16;i++){
        const u=(t-(i%5)*.09)/1.05;
        if(u<0||u>1)continue;
        const side=i%2?1:-1;
        const x=Math.round(side*(12+i%7*4+10*Math.sin(u*Math.PI)));
        const y=Math.round(-6-u*(head+22)+i%4*4);
        star(x,y,Math.sin(u*Math.PI)>.78?2:1,i%3?'#ffc45e':'#62e1d6');
      }
      const y=Math.round(Math.max(20-pos.y/unit,-head-17-lift));
      const label=up.label?(globalThis.Idioma?.texto?.(up.label)||up.label):(globalThis.Idioma?.escolher('Nível','Level')||'Nível')+' '+up.level;
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 23px Georgia, serif';
      const edge=Math.ceil(ctx.measureText(label).width/2)+13;
      ctx.lineJoin='round';ctx.strokeStyle='#27172b';ctx.lineWidth=5;ctx.strokeText(label,0,y);
      ctx.fillStyle='#ffc258';ctx.fillText(label,0,y+1);
      ctx.fillStyle='#fff1b4';ctx.fillText(label,0,y-1);
      star(-edge,y,2,'#e59c41');star(edge,y,2,'#e59c41');
      ctx.restore();
    }
    function guardianHud(s,v){
      const e=globalThis.Aventura.guardianFocus(s,v.enemies);
      if(!e||v.hiddenHUD?.includes('bossHp'))return;
      const width=canvas.clientWidth||canvas.width,small=width<800,k=canvas.width/width;
      const span=Math.min(small?288:382,width-82);
      const header=small&&canvas.parentElement?.querySelector('.world-head');
      const y=header?Math.max(98,Math.ceil(header.getBoundingClientRect().bottom-canvas.getBoundingClientRect().top)+37):small?145:37;
      ctx.save();ctx.setTransform(k,0,0,k,0,0);ctx.translate(Math.round((width-span+38)/2),y);
      const label=(text,x,y,size,color,max,align='left')=>{
        ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='bold '+size+'px Georgia, "Times New Roman", serif';
        ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#2b1b1b';ctx.strokeText(text,x,y,max);
        ctx.fillStyle=color;ctx.fillText(text,x,y,max);
      };
      const name=globalThis.Idioma?.texto(e.name)||e.name;
      label(name,span/2,-15,small?15:19,'#ffedbe',span-8,'center');
      const bar=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,Math.round(w),h);};
      bar(-8,0,span+8,14,'#341e20');bar(-8,1,span+7,12,'#dfae61');bar(-8,3,span+5,8,'#49292c');
      const fill=(span-4)*e.hp/e.maxHp;
      bar(0,3,fill,8,'#932a31');bar(0,4,fill,4,'#d5493c');bar(0,4,fill,1,'#ff9c69');
      for(let i=1;i<4;i++)bar(Math.round((span-4)*i/4),3,1,8,'#50222c99');
      ctx.save();ctx.translate(span,7);ctx.rotate(Math.PI/4);
      bar(-6,-6,12,12,'#4a2b24');bar(-4,-4,8,8,'#ffd68a');bar(-2,-2,4,4,'#8b3137');ctx.restore();
      ctx.save();ctx.translate(-22,0);
      const disc=(r,ink)=>{ctx.fillStyle=ink;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();};
      disc(31,'#301c1a');disc(29,'#dda452');disc(27,'#60432b');disc(26,'#ffde93');disc(24,'#263638');ctx.clip();
      ctx.imageSmoothingEnabled=false;
      const art=globalThis.CriaturasAnimadas,tex=art?.texture(e.type,[0,0],'downRight',1);
      ctx.translate(0,tex?48:36);
      if(tex)art.draw(ctx,tex,e.type,[0,0],1,68);
      else globalThis.CombateAnimado?.portrait(ctx,e,atlas,drawSprite);
      ctx.restore();
      ctx.restore();
    }
    let waterSilhouette;
    function marginEcho(t){
      // A memória ainda não revela rosto, nome ou insígnia.
      if(!waterSilhouette){
        const pose=globalThis.AparicoesVaalara?.portrait('Nyx',.38);
        if(!pose)return;
        waterSilhouette=document.createElement('canvas');
        waterSilhouette.width=pose.width;waterSilhouette.height=pose.height;
        const g=waterSilhouette.getContext('2d');
        // Só a cabeça e o manto passam pelo reflexo. As asas ficam fora da margem.
        g.beginPath();g.moveTo(45,6);g.lineTo(67,6);g.lineTo(66,23);
        g.lineTo(62,29);g.lineTo(75,35);g.lineTo(81,69);g.lineTo(30,69);
        g.lineTo(37,35);g.lineTo(50,29);g.lineTo(46,24);
        g.closePath();g.clip();g.drawImage(pose,0,0);g.globalCompositeOperation='source-atop';
        const mist=g.createLinearGradient(0,0,0,pose.height);
        mist.addColorStop(0,'#192338');mist.addColorStop(.34,'#233347');
        mist.addColorStop(.55,'#83bfd87a');mist.addColorStop(1,'#abedff00');
        g.fillStyle=mist;g.fillRect(0,0,pose.width,pose.height);
      }
      ctx.save();ctx.globalAlpha*=.78+.08*Math.sin(t*2);
      ctx.drawImage(waterSilhouette,.17*W-35,.46*H-86+Math.sin(t*2),70,52);ctx.restore();
    }
    function renderActors(s,v,t,residents,near,visible=camera){
      let heldTarget;
      const actors=[],add=(x,y,key,height,frame=0)=>actors.push({x,y,key,height,frame});
      const anexo=anexos.dentro(s);
      if(s.scene==='farm'&&!anexo&&!south.active(s))south.warmFloor(s);
      const landscape=s.scene==='farm'&&globalThis.AtmosferaRural?.images(s,img,hdFator)||img;
      const masks=anexo||south.active(s)||s.scene==='farm'&&s.village?.inGreenhouse?[]:s.scene==='town'?cityPieces(s,visible,t,{pessoas:residents,ocultos:copasSobreTelhado}):globalThis.AmbienteAnimado?.masks?.(s,camera,landscape,t)||[];
      for(const m of masks){
        if(s.scene==='farm'&&!farmVisual.outdoorMask(s,m))continue;
        if(s.scene==='farm'&&!farmVisual.room(s)&&Math.abs(m.y-306*H/1000)<1&&Math.abs(m.x-1010*W/1500)<52){
          const facade=m.draw;m.draw=g=>{facade(g);farmVisual.reveal(g,s,img,drawSprite);};
        }
        actors.push(m);
      }
      const field=s.scene==='farm'?tools?.visual(s,t*1000)??s:s;
      if(s.scene==='farm'&&s.village?.inGreenhouse)actors.push(...farmVisual.render(ctx,s,img,camera,drawSprite,t,near?.area==='plots'?near.index:null,field));
      else if(anexo)actors.push(...anexos.atores(anexo,drawSprite,img,s),...residents);
      else if(s.scene==='farm'&&!south.active(s)){
        const externos=farmPieces.atores(camera,landscape,t,globalThis.ArvoresRurais?.hidden(s),globalThis.AtmosferaRural?.season?.(s.day),s);
        externos.push(...rockActors(s,t));
        if(s.village&&globalThis.ArvoresRurais)externos.push(...ArvoresRurais.actors(field,camera,landscape,t));
        actors.push(...farmVisual.exteriores(s,externos));
        actors.push(...residents);
        actors.push(...farmVisual.render(ctx,s,landscape,camera,drawSprite,t,near?.area==='plots'?near.index:null,field));
      }else if(s.scene==='town'){
        actors.push(...residents.filter(p=>p.kind!=='figurante'));
        const checkpoint=globalThis.Aldeia?.festivalCheckpoint?.(s);
        if(checkpoint)add(checkpoint.x*W,checkpoint.y*H,checkpoint.escort?'chest_closed':'wall_top',30);
      }else if(s.scene==='interior'){
        const geom=interiorGeo(s),{furniture}=geom;
        if(salao.ativa(s))actors.push(...frequentadores(s).sentados);
        for(const p of furniture)if(p.sprite!=='rug'){
          const actor={x:p.x,y:p.y,key:p.sprite,height:p.height,furnishing:p.name,fixture:p.fixture};
          if(globalThis.InterioresJogo)actor.draw=g=>InterioresJogo.furniture(g,s.house,geom,p,t);
          actors.push(actor);
        }
        for(const d of geom.doors)actors.push({x:d.x,y:d.y+.5,draw:ctx=>{
          const k=globalThis.PercursoNoturno?.opening(s,d)||0;
          const t=tranca?.house===s.house&&tranca.leaf===d.id?(performance.now()-tranca.at)/310:1;
          // A tentativa de entrada só tensiona a folha. A travessia dos moradores controla a abertura.
          const toque=!k&&t<1?Math.sin(4*Math.PI*t)*(1-t):0;
          // A grade já faz parte da divisória da cela no jogo e na prévia.
          if(s.house==='House_Prison'&&/^cell_/.test(d.id)){
            if(toque)globalThis.OficinaBairros?.trinco(ctx,d.x,d.y,toque);
            return;
          }
          urban.roomDoor(ctx,d,k,toque,drawSprite);
        }});
        const keepsakes=globalThis.ObjetosMoradores?.items(s);
        for(const wall of geom.walls)actors.push({x:(wall.x1+wall.x2)/2,y:wall.y,height:20,wall,keepsakes});
        for(const resident of residents){
          const bed=resident.activity==='sleep'&&furniture.find(p=>p.name==='bed_'+resident.key);
          // O colchão sustenta quem dorme: desenhe o corpo sobre a cama, mantendo o ponto da pose.
          actors.push(bed?{...resident,depthY:bed.y+.25,bed}:resident);
        }
      }else if(v&&s.adv.festivalMatch){
        for(const e of v.enemies)actors.push({x:e.x*W,y:e.y*H,e,height:42});
      }else if(v){
        for(const stair of caveFloor.escadas){
          const x=stair.x*W,y=stair.y*H;
          actors.push({x,y,draw:g=>{
            if(art?.passage)return art.passage(g,stair,x,y,v.band);
            const pic=img('arte/'+stair.arte+'.png');
            if(pic)g.drawImage(pic,x-pic.width/2,y-pic.height);
          }});
        }
        const cart=caveFloor.cart,art=globalThis.BiomasCaverna;
        const merchant=globalThis.MercadorCaverna.current(s);
        if(merchant&&!merchant.legacy){
          const pose={x:merchant.x*W,y:merchant.y*H,...globalThis.MercadorCaverna.pose(merchant)};
          const key='npc_vaalara_wanderer_01';
          const vendor=HabitantesAnimados.body(key,'npc',pose,HabitantesAnimados.porte(key,s.scene),t);
          actors.push({...pose,draw:g=>{
            shadow(pose.x,pose.y,vendor.height);
            HabitantesAnimados.draw(g,vendor,img);
          }});
        }
        if(v.band&&art?.obstacle)actors.push({x:cart.x,y:cart.y,draw:ctx=>art.obstacle(ctx,v.band,cart.x,cart.y,t)});
        else add(cart.x,cart.y,'prop_mine_cart',cart.height);
        function revealMarker(x,y){
          actors.push({x,y:y+1,draw:ctx=>{
            const top=Math.round(y-38-Math.sin(t*3)*2),cx=Math.round(x);
            ctx.fillStyle='#54452c';ctx.fillRect(cx-3,top-1,6,4);
            ctx.fillStyle='#f4d78b';ctx.fillRect(cx-2,top,4,2);ctx.fillRect(cx-1,top+2,2,2);
          }});
        }
        const breaks=new Map();
        for(const ev of globalThis.Aventura.effects(s)){
          if((ev.kind==='shatter'||ev.kind==='crack')&&ev.run===s.adv.run&&ev.floor===v.floor&&Date.now()-ev.at<1100)breaks.set(ev.target,ev);
        }
        for(const site of v.sites||[]){
          if(site.kind==='discovery'){
            let x=site.x*W,y=site.y*H;
            const age=s.adv.clock-site.activated;
            const strikeAge=s.adv.clock-site.chipped;
            if(strikeAge>=0&&strikeAge<.18&&!semTransicao?.matches)x+=Math.sin(strikeAge*80)*(1-strikeAge/.18);
            if(site.impact&&age>=0&&age<.5){
              const slide=Math.sin(Math.PI*age*2);
              x+=(site.impact.x*W-x)*slide;y+=(site.impact.y*H-y)*slide;
            }
            if(x<visible.left-100||x>visible.right+100||y<camera.top-100||y>camera.bottom+130)continue;
            const flat=['lake','oil','spring'].includes(site.type);
            actors.push({x,y,depthY:flat?-1:y,flat,draw:ctx=>globalThis.DescobertasArte?.draw(ctx,site,x,y,t,s.adv.clock,img)});
            continue;
          }
          const x=site.x*W,y=site.y*H;if(site.sensed&&!site.opened&&!site.broken)revealMarker(x,y);
          if(site.ashwingNest){
            actors.push({x,y,draw:ctx=>{
              ctx.fillStyle='#49352d';ctx.fillRect(x-12,y-5,24,6);ctx.fillRect(x-8,y,16,2);
              ctx.fillStyle='#a17850';ctx.fillRect(x-13,y-6,6,2);ctx.fillRect(x+5,y-4,8,2);ctx.fillRect(x-5,y-2,7,2);
              ctx.fillStyle='#bbd4d4';ctx.fillRect(x-3,y-12,6,8);ctx.fillRect(x-2,y-14,4,2);
              ctx.fillStyle='#f2f5df';ctx.fillRect(x-2,y-11,2,4);
            }});continue;
          }
          if(site.lichOwner){
            actors.push({x,y,draw:ctx=>{
              ctx.fillStyle='#332c3d';ctx.fillRect(x-7,y-3,14,4);ctx.fillRect(x-4,y-13,8,12);
              ctx.fillStyle='#b8a882';ctx.fillRect(x-5,y-14,10,3);ctx.fillRect(x-5,y-4,10,2);
              ctx.fillStyle=Math.sin(t*4)>0?'#c7caff':'#9b88c5';ctx.fillRect(x-2,y-10,4,5);
            }});continue;
          }
          if(site.kind==='treasure'){actors.push({x,y,draw:ctx=>art.treasure(ctx,site,x,y,t,v.terrain||s.adv)});continue;}
          if(!art)continue;
          const hit=breaks.get(site.id),age=hit?(Date.now()-hit.at)/1000:2,contact=age<.28;
          actors.push({x,y,vista:site.kind==='vista',ossada:site.kind==='vista'&&site.band===5,draw:ctx=>{
            art.landmark(ctx,{...site,x:x+(contact?Math.sin(age*55)*2*(1-age/.28):0),y},t);
            if(hit)art.fragments(ctx,site.band,x,y,age,hit);
          }});
        }
        const floor=v.layout||v.floor||1;
        if(!art)for(let i=0;i<17;i++){
          const x=(.044+.92*hash(i,4,floor))*W,y=(i%2?.144:.915)*H;
          add(x,y,i%3?'chunk_stalactites':'chunk_mushrooms_giant',54+hash(i,7,floor)*52);
        }
        for(const n of v.nodes){
          const x=n.x*W,y=n.y*H;
          if(n.remaining<=0||n.pedraRetirada){
            actors.push({x,y,flat:true,draw:ctx=>art?.stoneBase?.(ctx,x,y,v.band)});
            continue;
          }
          if(n.sensed)revealMarker(x,y);
          actors.push({x,y,draw:ctx=>{
            if(!art?.ore?.(ctx,n,x,y,v.band))drawSprite(ctx,'chunk_ore_mound',x,y,40);
          }});
        }
        const altar=hotspots(s,v).find(p=>p.altar);
        if(altar){
          add(altar.x*W,altar.y*H,'wall_top',28);
          const x=altar.x*W,y=altar.y*H;ctx.save();ctx.translate(x,y);ctx.scale(1/caveFloor.escala,1/caveFloor.escala);
          art?.altarLight?.(ctx);ctx.restore();
        }
        if(s.adv?.corpse?.floor===v.floor)add((s.adv.corpse.x??.36)*W,(s.adv.corpse.y??.70)*H,'chest_closed',36);
        for(const e of v.enemies)actors.push({x:e.x*W,y:e.y*H,e,height:EscalaCriaturas.altura(e.type)});
        // No abate, manter a última silhueta só durante a pausa de contato.
        const strike=fx?.swing?.contact;
        if(strike&&s.adv.clock>=strike.at&&s.adv.clock-strike.at<.04&&!v.enemies.some(e=>e.id===strike.id)){
          const e={...strike,hp:0,maxHp:1,dead:true};
          heldTarget=e.id;
          actors.push({x:e.x*W,y:e.y*H,e,height:EscalaCriaturas.altura(e.type)});
        }
        for(const e of v.covered||[])actors.push({x:e.x*W,y:e.y*H,e,covered:true,height:EscalaCriaturas.altura(e.type)});
      }
      if(fx?.swing?.cancelled||fx?.heal?.cancelled||fx?.cast?.cancelled)fx=null;
      const rawAge=fx?t-fx.at/1000:Infinity;
      let poseAge=globalThis.CombateAnimado?.attackAge(fx?.swing||fx?.heal||fx?.cast,s.adv?.clock,rawAge)??rawAge;
      if(fx?.heal?.delaySeconds){
        const release=fx.heal.delaySeconds;
        poseAge=poseAge<release?poseAge*.145/release:poseAge-release+.145;
      }
      const elapsed=poseAge*(fx?.swingRate||1);
      fallenAt=v?.dead?(fallenAt??t):null;
      const hit=v?.effect?.kind==='hit'?(Date.now()-v.effect.at)/1000:Infinity;
      const striking=fx?.swing&&!fx.swing.cancelled&&poseAge<fx.recovery&&/^(axe|great)$/.test(Tecnica.family(fx.swing.art));
      const recoiling=!striking&&hit>=0&&hit<.25&&hit<elapsed;
      const charging=s.adv?.charge||s.adv?.chargingSkill;
      const bowCharge=charging&&(s.adv.chargingSkill||globalThis.AventuraDados?.weapons?.[s.adv.right]?.type===4);
      const drawTarget=bowCharge&&v?.enemies?.find(e=>e.id===v.target);
      const arrowAction=fx?.skill?.startsWith('skill_ranged_')||globalThis.AventuraDados?.weapons?.[fx?.weapon]?.type===4;
      if(fx?.shot&&elapsed<=fx.recovery){
        const shot=fx.shot;
        fx.aimDir=player.heading((shot.tx-shot.x)*W,(shot.ty-shot.y)*H,fx.aimDir);
      }
      const assento=sentarVisual(s,t),posto=cadeira||(assento?.sentado&&assento.lugar);
      const sono=globalThis.PlantaCabana?.sono(s,t*1000);
      const assisted=s.scene==='farm'&&!!s.village?.fountainVisit;
      const facing=assisted?'left':sono?(sono.f===2?'up':'down'):posto?(['down','left','up','right'][posto.facing]??(posto.lado<0?'right':'left')):globalThis.MiraControle?.lockHeading?.(s,v)||(drawTarget?player.heading((drawTarget.x-s.x)*W,(drawTarget.y-s.y)*H,dir):
        (rawAge<fx?.castDuration||arrowAction&&elapsed<.58*(fx.action==='heavy'||fx.action==='released'?1.7:1)?fx.aimDir:dir));
      const braced=s.scene==='cave'&&globalThis.Aventura?.guardActive(s);
      const showGuard=braced&&(fx?.action==='guard'||elapsed>1||!fx?.action);
      const action=showGuard?'guard':fx?.action==='guard'?null:fx?.action;
      const pose=player.pose({skill:fx?.skill,equipment:s.adv,weapon:(!s.adv?.charge&&fx?.weapon)||s.adv?.right,dir:facing,distance:stride,walking:walk,idleTime,action:recoiling?'hurt':action,age:recoiling?hit:showGuard?Math.min(.8,elapsed):elapsed,
        charge:charging?{age:s.adv.clock-charging.start,bow:!!s.adv.chargingSkill||globalThis.AventuraDados?.weapons?.[s.adv.right]?.type===4}:null,
        deadTime:fallenAt==null?null:t-fallenAt});
      if(jumpStart!==null&&(t-jumpStart>=jumpDuration||pose.action||charging||braced||recoiling||
        fallenAt!=null||dash||portal?.cross||south.riding(s)||fx?.recovery>elapsed))jumpStart=null;
      const jumpPhase=jumpStart===null?null:Math.max(0,(t-jumpStart)/jumpDuration);
      const slide=atrasoVisual(elapsed);
      if(s.scene==='cave'&&s.village?.party?.length)for(const ally of GrupoCampanha.members(s))actors.push({ally,x:ally.x*W,y:ally.y*H,height:55});
      actors.push({x:(s.x+((fx?.x??s.x)-s.x)*slide)*W,y:(s.y+((fx?.y??s.y)-s.y)*slide)*H,pose,height:s.scene==='interior'?52:42,player:true});
      const escalaEfeitos=s.scene==='farm'||s.scene==='cave'?mapScale(s):1;
      const heroi=actors.at(-1);
      if(s.adv){
        ctx.save();ctx.scale(1/escalaEfeitos,1/escalaEfeitos);
        globalThis.CombateAnimado?.drawPillars?.(ctx,s,t,W*escalaEfeitos,H*escalaEfeitos);
        globalThis.CombateAnimado?.drawGuardians?.(ctx,s,t,W*escalaEfeitos,H*escalaEfeitos,heroi.height*actorScale(s));
        ctx.restore();
      }
      if(sono)heroi.depthY=Math.max(heroi.y,sono.y+46);
      if(assento){
        const {lugar,k,ajuste}=assento;
        heroi.x+=(lugar.x-heroi.x)*k;
        heroi.y+=(lugar.y-heroi.y)*k;
        heroi.depthY=Math.max(heroi.y,lugar.y+1);
        heroi.y+=ajuste;
      }
      let mostrarPose,heroBehind=false,grip;
      const restoreGrip=()=>{
        ctx.save();ctx.imageSmoothingEnabled=false;
        ctx.drawImage(grip.mask,grip.x,grip.y,grip.w,grip.h);
        ctx.restore();
      };
      for(const actor of actors.sort((a,b)=>(a.depthY??a.y)-(b.depthY??b.y))){
        const {x,y,key,height,frame,e}=actor;
        if(actor.wall){
          const wall=actor.wall;
          if(camera.projecao||wall.x2>=camera.left&&wall.x1<=camera.right){
            if(globalThis.InterioresJogo)InterioresJogo.partition(ctx,s.house,interiorGeo(s),wall);
            else urban.wall(ctx,wall);
            if(actor.keepsakes?.length)ObjetosMoradores.draw(ctx,interiorGeo(s),wall,actor.keepsakes);
          }
          continue;
        }
        const iso=camera.projecao;
        if(iso){
          ctx.save();
          if(actor.draw&&!actor.furnishing)iso.parede(ctx,y);
          else if(actor.bed)iso.emPe(ctx,actor.bed.x,actor.bed.y);
          else iso.emPe(ctx,x,y);
        }
        try{
        if(actor.draw){
          if(s.scene==='cave'){
            ctx.save();ctx.translate(x,y);ctx.scale(1/caveFloor.escala,1/caveFloor.escala);ctx.translate(-x,-y);
            const dx=(x-heroi.x)*caveFloor.escala,dy=(y-heroi.y)*caveFloor.escala;
            // A ossada só ocupa a metade inferior da célula do atlas.
            const width=actor.vista?80:26,top=actor.ossada?76:actor.vista?132:54;
            // O objeto permanece opaco. A pose visível é recomposta depois da passagem.
            if(!actor.flat&&opacidadeFrente(dx,dy,width,top)<1)heroBehind=true;
            actor.draw(ctx);ctx.restore();
          }else actor.draw(ctx);
          continue;
        }
        if(!iso&&(x<visible.left-80||x>visible.right+80||y<camera.top-80||y>camera.bottom+height))continue;
        if(actor.kind==='viajante'){
          salao.viajante(ctx,actor,t);
        }else if(actor.worker){
          GrupoCampanha.drawWorker(ctx,actor,x,y,actorScale(s)/mapScale(s),img,t);
        }else if(actor.ally){
          const a=s.adv,ally=actor.ally;
          const prism=ally.key==='npc_hess'&&
            (a.clock-a.allyTactics?.[ally.key]?.last?.A3<1.5||
             (a.rites?.buffs?.A3?.ally===ally.key&&a.rites.buffs.A3.until>a.clock));
          const id=ally.lastTechnique,elapsed=a.clock-a.allyTactics?.[ally.key]?.last?.[id];
          const buff=a.rites?.buffs?.[id];
          const protect=ally.key==='npc_hess'?prism:!!id&&(
            elapsed>=0&&elapsed<1.6||buff?.ally===ally.key&&buff.until>a.clock||
            a.grimCasts?.some(q=>q.ally===ally.key));
          grip=GrupoCampanha.draw(ctx,ally,x,y,actorScale(s)/mapScale(s),img,a.clock,protect);
        }else if(actor.inhabitant){
          if(actor.kind!=='npc')shadow(x,y,height*.68*actorScale(s)/mapScale(s));
          // A colcha modular começa mais acima que no atlas. Alinhar só a pose ao travesseiro.
          const rest=actor.restAmount??1;
          const leito=actor.bed&&globalThis.InterioresJogo;
          // O resolvedor de corpos pode desviar os pés do apoio sólido.
          // Ao deitar, ancorar a pose no travesseiro da própria cama.
          const {x:poseX,y:poseY,height:tamanho}=leito
            ?HabitantesAnimados.bedPose({...actor,x,y},actor.bed,rest):{x,y,height:actor.height};
          const fade=actor.fade;
          if(fade<1){ctx.save();ctx.globalAlpha*=fade;}
          if(actor.family&&(actor.child||actor.asleep)){
            PresencaFamilia.draw(ctx,actor,img);
            if(fade<1)ctx.restore();
            continue;
          }
          const paint=()=>HabitantesAnimados.draw(ctx,{...actor,world:true,x:poseX,y:poseY,height:tamanho*actorScale(s)/mapScale(s)},img);
          if(actor.kind==='npc')composeSprite(ctx,paint);else paint();
          if(fade<1)ctx.restore();
          if(actor.bed&&rest>.35){
            const bed=actor.bed;
            if(rest>.85)HabitantesAnimados.sono(ctx,bed.x,bed.y-79,t,actor.key);
            if(globalThis.InterioresJogo){InterioresJogo.quilt(ctx,s.house,interiorGeo(s),bed);continue;}
            ctx.save();ctx.beginPath();ctx.rect(bed.x-bed.height,bed.y-bed.height*.48,bed.height*2,bed.height*.48);
            ctx.clip();drawSprite(ctx,bed.sprite,bed.x,bed.y,bed.height);ctx.restore();
          }
        }else if(e){
          ctx.save();ctx.scale(1/escalaEfeitos,1/escalaEfeitos);
          globalThis.CombateAnimado?.drawEnemy(ctx,s,v,t,e,x*escalaEfeitos,y*escalaEfeitos,height,W*escalaEfeitos,H*escalaEfeitos,atlas,enemyAttacks,drawSprite,shadow);
          ctx.restore();
          if(grip?.target!=null&&grip.target===e.id&&!actor.covered)restoreGrip();
          if(!actor.covered&&e.boss&&e.hp>0&&!e.sealed&&globalThis.TaticasInimigos)drawGuard(s,e,x,y,height);
        }else{
          if(actor.player){
            const h=height*actorScale(s)/mapScale(s),base=img('arte/personagem.png');
            const unarmed=fx?.weapon==='unarmed'&&elapsed<.58;
            if(action==='dodge'&&elapsed>.035&&elapsed<.31){
              const dx=x-fx.x*W,dy=y-fx.y*H,len=Math.hypot(dx,dy);
              if(len>2){
                const u=(elapsed-.035)/.275,pixel=h/38;
                ctx.save();ctx.globalAlpha*=.75*(1-u);
                ctx.fillStyle=s.scene==='cave'?'#cfccc2':'#ebc17c';
                for(let i=0;i<5;i++){
                  const side=(i%2?1:-1)*(2+i)*u,back=(5+2*i)*u;
                  const px=fx.x*W-(dx*back+dy*side)*pixel/len;
                  const py=fx.y*H+(dx*side-dy*back)*pixel/len;
                  ctx.fillRect(px,py-Math.sin(u*Math.PI)*(2+i%3)*pixel,pixel*(1+i%2),pixel);
                }
                ctx.restore();
              }
            }

            const crossing=portal?.cross&&s.scene==='town';
            if(crossing){
              const f=Math.min(1,Math.max(0,(performance.now()-portal.cross)/210)),u=f*f*(3-2*f);
              const [x0,y0,w,h]=townDoors.byId[portal.p.area.slice(11)].opening;
              ctx.save();ctx.translate(((x0+w/2)/1250-s.x)*W*u,((y0+h-4)/833-s.y)*H*u);
              ctx.globalAlpha*=1-u*u;
            }
            const rim=s.scene==='cave'&&globalThis.CombateAnimado?.heroRim?.(ctx,s,v,W*escalaEfeitos,H*escalaEfeitos);
            const saddle=south.riding(s);
            if(saddle){south.horse(ctx,x,y,t,walk,facing);ctx.save();ctx.translate(0,-11);}
            const pintarHeroi=ctx=>composeSprite(ctx,()=>{
              const shown=globalThis.HeroiEquipado?.draw(ctx,base,x,y,h,s.adv,{sentado:!!assento?.sentado||assisted,
                world:true,rural:s.scene==='farm'||s.scene==='town'||s.scene==='interior',tool:fx?.tool,toolTier:s.village?.tools?.[fx?.tool||action]||0,onTip:tools?.tip,outcrop:fx?.id?.startsWith('v:outcrop:'),dir:facing,time:t,age:poseAge,walking:walk,moveDir:dir,distance:stride,action,
                aim:fx?.aimDir,before:fx?.before,freeDash:fx?.freeDash,guard:showGuard,recovery:fx?.recovery,jumpPhase,
                comboStep:fx?.swing?.comboStep,finisher:fx?.swing?.finisher,contactPhase:fx?.swing?.phase,
                contactTarget:striking?(fx.swing.contact||(!fx.swing.done&&v?.enemies?.find(e=>e.id===fx.swing.target))):null,
                charge:charging?{age:s.adv.clock-charging.start}:null,dead:fallenAt!=null,deadTime:fallenAt==null?0:t-fallenAt,pose,skill:fx?.skill,technique:fx?.technique,rank:fx?.cast?.rank,unarmed
              });
              if(!shown)player.draw(ctx,base,x,y,h,actor.pose);
            });
            if(sono)PlantaCabana.repousar(ctx,sono,x,y,h,pintarHeroi);
            else if(!crossing&&!saddle&&(s.scene==='town'||s.scene==='cave')){
              mostrarPose=guardarPose(x,y,h,pintarHeroi,s.scene==='cave'?
                g=>player.draw(g,base,x,y,h,actor.pose):null);
            }else pintarHeroi(ctx);
            if(saddle)ctx.restore();
            if(rim)ctx.restore();
            if(crossing)ctx.restore();
          }
          else{
            if(actor.fixture){
              const f=actor.fixture;ctx.fillStyle='#211c142f';ctx.fillRect(Math.round(x-f.width*.46)+3,Math.round(y-f.depth*.65)+2,Math.round(f.width*.92),Math.round(f.depth*.65));
            }else shadow(x,y,s.scene==='cave'?height/caveFloor.escala:height);
            if(actor.fixture)urban.drawFixture(ctx,actor.fixture,x,y);
            else if(key==='room_lamp'){
              ctx.fillStyle='#644a30';ctx.fillRect(x-5,y-3,10,3);ctx.fillRect(x-2,y-14,4,12);
              ctx.fillStyle='#ceb986';ctx.fillRect(x-4,y-20,8,8);ctx.fillStyle='#f7de92';ctx.fillRect(x-2,y-25,4,6);
            }else drawSprite(ctx,key,x,y,s.scene==='cave'?height/caveFloor.escala:height,frame);
            if(actor.furnishing&&!actor.fixture)interiorDetail(ctx,actor.furnishing,x,y,height);
            if(s.scene==='interior')globalThis.AmbienteAnimado?.prop?.(ctx,key,x,y,height,t);
          }
        }
        }finally{if(iso)ctx.restore();}
      }
      if(s.scene==='town'||heroBehind)mostrarPose?.(s.scene==='town'?.6:.8);
      ctx.save();ctx.scale(1/escalaEfeitos,1/escalaEfeitos);
      // Preservar só os pixels visíveis imediatamente antes das partículas.
      // Um obstáculo que já cobria a mão continua na frente dela.
      if(grip){
        // Incluir os chifres só após a ordenação dos atores. O recorte
        // guarda a cena visível, inclusive um inimigo à frente do rosto.
        grip.addPortrait?.();
        const g=grip.mask.getContext('2d'),m=ctx.getTransform();
        const x=grip.x*escalaEfeitos*m.a+m.e,y=grip.y*escalaEfeitos*m.d+m.f;
        g.save();g.imageSmoothingEnabled=false;g.globalCompositeOperation='source-in';
        g.drawImage(ctx.canvas,x,y,grip.w*escalaEfeitos*m.a,grip.h*escalaEfeitos*m.d,0,0,grip.mask.width,grip.mask.height);
        g.restore();
      }
      // O contorno de perigo deve sobreviver a um baú ou a uma vista em primeiro plano.
      if(s.scene==='cave')globalThis.DescobertasArte?.blessing(ctx,s,v,t,W*escalaEfeitos,H*escalaEfeitos,img);
      globalThis.CombateAnimado?.drawGround?.(ctx,s,v,t,W*escalaEfeitos,H*escalaEfeitos);
      globalThis.CombateAnimado?.drawEffects(ctx,s,v,t,W*escalaEfeitos,H*escalaEfeitos,atlas,drawSprite,heldTarget);
      ctx.restore();
      if(grip)restoreGrip();
      // O desenho da folha da porta acompanha village.door na própria fachada.
      if(portal&&s.village?.door!==portal.p.area.slice(5))portal=null;
    }
    function atmosphere(s,t){
      if(s.scene==='farm'&&!south.active(s)){
        ambient(ctx,'fish_v15',.724*W,.68*H,43,t);
      }
      const outdoors=s.scene==='town'||(s.scene==='farm'&&!farmVisual.room(s)&&!anexos.dentro(s));
      if(s.scene==='interior'){
        const light=ctx.createRadialGradient(W*.49,H*.45,60,W*.5,H*.45,620);
        light.addColorStop(0,'#f9cb7210');light.addColorStop(.7,'#51311a0f');light.addColorStop(1,'#24191b72');
        ctx.fillStyle=light;
        if(camera.projecao)ctx.fillRect(-512,-512,W+1024,H+1024);
        else ctx.fillRect(camera.left,camera.top,camera.width,camera.height);
      }
      const sky=outdoors&&globalThis.AtmosferaRural;
      if(sky)sky.draw(ctx,s,camera,t);
      if(outdoors&&!sky&&(s.hour>=18||s.hour<6)){
        ctx.fillStyle=s.hour>=20||s.hour<5?'#15263e65':'#a2755640';ctx.fillRect(camera.left,camera.top,camera.width,camera.height);
      }
      if(outdoors&&!sky&&['Chuva','Tempestade','Neve'].includes(s.village?.weather)){
        const snow=s.village.weather==='Neve';ctx.strokeStyle=snow?'#f6f4e4b0':'#d6e5e678';ctx.lineWidth=snow?2:1;
        ctx.beginPath();for(let i=0;i<75;i++){
          const x=camera.left+((hash(i,5,7)*camera.width+t*(snow?9:42))%camera.width);
          const y=camera.top+((hash(i,9,5)*camera.height+t*(snow?28:220))%camera.height);
          ctx.moveTo(x,y);ctx.lineTo(x+(snow?1:2),y+(snow?2:9));
        }ctx.stroke();
      }
      if(s.scene==='cave'){
        const x=s.x*W,y=s.y*H;
        // A câmera acompanha a luz sem recompilar o gradiente de três cores
        // na GPU. O raster mantém um texel por pixel de tela, inclusive no zoom.
        const scale=camera.scale;
        const cx=(x-camera.left)*scale,cy=(y-camera.top)*scale;
        const dx=Math.round(cx),dy=Math.round(cy);
        if(!halo||halo.scale!==scale||halo.w!==canvas.width||halo.h!==canvas.height||
           Math.abs(dx-halo.x)>96||Math.abs(dy-halo.y)>96){
          halo?.image.close?.();
          const w=canvas.width,h=canvas.height;
          const image=BiomasCaverna.buildHalo({w,h,scale,cx,cy});
          halo={image,scale,w,h,x:dx,y:dy};
        }
        ctx.save();ctx.setTransform(1,0,0,1,0,0);
        ctx.drawImage(halo.image,dx-halo.x-96,dy-halo.y-96);ctx.restore();
        const shadow=s.adv.shadowBlindUntil-s.adv.clock;
        if(shadow>0){
          const veil=ctx.createRadialGradient(x,y,32,x,y,Math.max(88,camera.width*.29));
          veil.addColorStop(0,'#1b102800');veil.addColorStop(.62,'#23173280');veil.addColorStop(1,'#160e21ce');
          ctx.save();ctx.globalAlpha=Math.min(1,shadow*4);
          ctx.fillStyle=veil;ctx.fillRect(camera.left,camera.top,camera.width,camera.height);ctx.restore();
        }
        const ash=s.adv.ashBlindUntil-s.adv.clock;
        if(ash>0){
          ctx.save();ctx.globalAlpha=Math.min(1,ash*4,(1.01-ash)*7);
          const haze=ctx.createRadialGradient(x,y,8,x,y,Math.max(72,camera.width*.36));
          haze.addColorStop(0,'#54494a26');haze.addColorStop(.35,'#65575865');haze.addColorStop(1,'#514748d2');
          ctx.fillStyle=haze;ctx.fillRect(camera.left,camera.top,camera.width,camera.height);
          ctx.restore();
        }
      }
      if(south.active(s))return;
      if(s.scene==='farm'){
        ctx.save();farmVisual.clipExterior(ctx,s);globalThis.AmbienteAnimado?.foreground(ctx,s,camera,t);ctx.restore();
      }else if(s.scene!=='town')globalThis.AmbienteAnimado?.foreground(ctx,s,camera,t,s.scene==='interior'?interiorGeo(s).furniture:[],hash);
    }
    let warmKey='',warmState,halo;
    function prepareCave(s){
      const a=s.adv;
      if(!a||api.visibleRange||a.festivalMatch||!globalThis.BiomasCaverna?.prepare)return;
      const farm=s.scene==='farm'&&!farmVisual.room(s)&&!s.village?.inGreenhouse&&Math.hypot((s.x-.232)*W,(s.y-.152)*H)<350;
      if(!farm&&s.scene!=='cave'){warmKey='';return;}
      const key=[a.world,a.run,s.scene,a.floor].join('/');
      if(warmState===s&&warmKey===key)return;
      warmState=s;warmKey=key;
      const depths=farm?[a.floor]:[a.floor+1];
      if(!farm&&a.visited[a.run+'-'+(a.floor-1)])depths.push(a.floor-1);
      const schedule=globalThis.requestIdleCallback||((fn)=>setTimeout(fn,20));
      for(const depth of depths)if(depth>0&&depth<=101)schedule(()=>{
        if(!active||warmKey!==key||state()!==s)return;
        BiomasCaverna.prepare(s,depth,W,H);
        if(farm){
          for(const stair of caveFloor.escadas){
            const src='arte/'+stair.arte+'.png';
            if(!cache.has(src)){
              img(src);
              cache.get(src)?.decode?.().catch(()=>{});
            }
          }
        }
        if(farm&&!halo){
          const view=cameraFor({...s,scene:'cave'},0);
          if(!view)return;
          const w=canvas.width,h=canvas.height,scale=view.scale,cx=w/2,cy=h*.54;
          BiomasCaverna.prepareHalo({w,h,scale,cx,cy},image=>{
            if(!active||halo||warmKey!==key||state()!==s){image.close();return;}
            halo={image,scale,w,h,x:Math.round(cx),y:Math.round(cy)};
          });
        }
      },{timeout:400});
    }
    function frame(now){
      if(!active)return;raf=requestAnimationFrame(frame);
      const s=state(),elapsed=Math.max(0,(now-last)/1000)||.016,dt=Math.min(.045,elapsed);last=now;
      if(!s||!canvas.clientWidth||!canvas.clientHeight)return;
      const blocked=api.blocked();
      if(blocked&&fingers.size)clearTouches();
      prepareCave(s);
      syncScene(s);refreshBodies(s,now/1000,dt);const prevX=s.x,prevY=s.y;
      const previousScene=sceneKey;
      if(filling){
        if(filling.state!==s||!globalThis.Aldeia?.atWell(s))filling=null;
        else if(now-filling.start>=2400){
          const next=filling.nextPlot;filling=null;
          if(!blocked&&s.village?.inGreenhouse&&Number.isInteger(next))walkTo('plots',next);
        }
      }
      if(impacto&&now>=impacto.at){
        farmPieces.quebrar(s,impacto.p,now/1000);
        impacto=null;
      }
      const paused=blocked||!!impacto||!!filling||tools?.busy()||tools?.charging();
      if(paused)jumpStart=null;
      // Uma rota longa não deve perder tempo a cada quadro lento. Testar colisão
      // a cada passo e encerrar assim que o jogador atingir a interação.
      const routeTime=s.scene==='farm'&&!paused&&route.length&&!globalThis.document?.hidden&&!wasBlocked
        ?Math.min(1.05,elapsed):dt;
      const speaker=api.conversation?.();
      if(speaker){
        // Continuam bloqueados ferramentas, portais e outras interações.
        movePlayer(s,dt,false);
        const actor=occupants.find(a=>a.key===speaker);
        if(!actor||dist(s,{x:actor.x/W,y:actor.y/H})*mapScale(s)>82)api.endConversation();
      }else update(s,dt,paused);
      for(let left=routeTime-dt;left>.0001&&route.length&&s.scene==='farm'&&!api.blocked();left-=.045){
        update(s,Math.min(left,.045),false);
      }
      syncScene(s);
      if(s.scene!=='cave'&&s.village?.party?.length)GrupoCampanha.members(s);
      if(sceneKey!==previousScene)refreshBodies(s,now/1000,0);
      if(s.scene==='interior'&&s.village)s.village.room=interiorGeo(s).roomAt(s.x,s.y)||s.village.room;
      const dx=(s.x-prevX)*W,dy=(s.y-prevY)*H;
      if(!blocked&&sceneKey===previousScene&&s.scene==='cave'&&(dx||dy)){
        const msg=globalThis.Aventura?.stepTrap(s,{x:prevX,y:prevY});
        if(msg){api.notice?.(msg);api.save?.();}
      }
      if(walk&&sceneKey===previousScene&&(dx||dy)){
        // Um ciclo por altura do corpo, independente do zoom e da escala do mapa.
        const height=(s.scene==='interior'?52:42)*actorScale(s);
        stride+=Math.hypot(dx,dy)*mapScale(s)*70/height;
        dir=player.heading(dx,dy,dir);idleTime=0;
        if(s.scene==='cave')s.adv.heading=dir;
      }
      else idleTime+=dt;
      camera=cameraFor(s,dt,now);if(!camera)return;
      const v=cave(s),residents=occupants,points=hotspots(s,v,residents);
      if(api.overhear){
        const meeting=!blocked&&globalThis.EncontrosMoradores?.active(s);
        const local=meeting&&meeting.place===(s.scene==='interior'?s.house:s.scene);
        const nearby=local&&(!meeting.square||PracaBrasa.together(meeting,residents))&&
          points.some(p=>p.npc&&meeting.present.includes(p.npc)&&dist(s,p)*mapScale(s)<126);
        api.overhear(nearby?meeting:null,now);
      }
      const near=nearest(s,v,points);
      const currentLabel=tools?.status(s,dir,blocked,dx,dy)||
        (near?.stair||near?.cabana||near?.seat||near?.furniture?near.label:'');
      if(currentLabel!==nearText){nearText=currentLabel;api.near(currentLabel);}
      ctx.setTransform(camera.scale,0,0,camera.scale,-camera.left*camera.scale,-camera.top*camera.scale);
      ctx.imageSmoothingEnabled=false;
      // No comparador, o enquadramento e as luzes continuam comuns aos dois lados.
      // Só a área de desenho e a seleção de componentes urbanos seguem o divisor.
      const range=api.visibleRange?.();
      let visible=camera;
      if(camera.projecao){
        ctx.fillStyle='#191a16';ctx.fillRect(camera.left,camera.top,camera.width,camera.height);
        camera.projecao.piso(ctx);
        visible={...camera,left:-256,right:W+256};
      }
      if(range){
        const [from,to]=range;
        if(from>=to)return;
        const left=camera.left+camera.width*from,right=camera.left+camera.width*to;
        ctx.save();ctx.beginPath();
        ctx.rect(left-2,camera.top-1,right-left+4,camera.height+2);ctx.clip();
        visible={...camera,left:left-18,right:right+18,origin:camera};
      }
      const anexo=anexos.dentro(s);
      const inGlass=s.scene==='farm'&&s.village?.inGreenhouse;
      if(inGlass)globalThis.EstufaVisual.draw(ctx,s,now/1000,drawSprite);
      else if(south.active(s))south.draw(ctx,tools?.visual(s,now)??s,now/1000,camera,img);
      else if(anexo)anexos.chao(ctx,anexo,drawSprite);
      else ground(ctx,s.scene,s,{...visible,band:v?.band,floor:v?.layout??v?.floor??1,terrain:v?.terrain,trap:v?.trap});
      if(s.scene==='farm'&&!anexo)globalThis.GestosRurais?.network?.(ctx,s,now);
      renderActors(s,v,now/1000,residents,near,visible);
      if(api.rescueTalk?.()==='margin')marginEcho(now/1000);
      if(s.scene==='farm'&&!anexo&&!south.active(s)&&!inGlass)globalThis.GestosRurais?.wellSurface(ctx,now,!!filling);
      if(!anexo&&!inGlass)atmosphere(s,now/1000);
      if(!camera.projecao&&s.scene==='interior'&&s.house==='House_Fishery')urban.shopFront(ctx,interiorGeo(s),s.y*H,drawSprite,camera);
      // Ao ampliar o buffer reduzido, o navegador já interpola a imagem.
      if(!economizar)suavizarCena(canvas,ctx);
      if(route.length){
        const dst=route.at(-1);ctx.strokeStyle='#f4e2a6';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.ellipse(dst.x*W,dst.y*H,8,3,0,0,Math.PI*2);ctx.stroke();
      }
      tools?.draw(ctx,s,now,img);
      mostrarNivel(s,now);
      if(s.scene==='cave'&&v)guardianHud(s,v);
      if(s.scene==='cave'){
        if(cursorMira&&!globalThis.RodasCombate?.ativa()&&globalThis.MiraControle?.usaMouse?.(s))MiraControle.mouse(s,pointer(cursorMira));
        globalThis.MiraControle?.draw(ctx,s,W,H,v);
        globalThis.ControlesCampanha?.drawUse(ctx,s,W,H);
      }
      if(filling){
        ctx.save();
        if(south.active(s))ctx.translate((336-619)*1.024,(320-254)*1.024);
        if(inGlass)ctx.translate((612-619)*1.024,(591-254)*1.024);
        GestosRurais.fillWell(ctx,filling,(now-filling.start)/2400);ctx.restore();
      }
      if(range)ctx.restore();
      if(caveFade){
        caveFade.start??=performance.now();
        const u=Math.max(0,(now-caveFade.start)/300);
        if(u>=1)caveFade=null;
        else{
          ctx.fillStyle='rgba(18,16,22,'+(1-u*u*(3-2*u))+')';
          ctx.fillRect(camera.left,camera.top,camera.width,camera.height);
        }
      }else if(fx?.id==='travel'&&s.scene!=='cave'){const f=(now-fx.at)/400;if(f>=0&&f<1){ctx.fillStyle='rgba(19,23,19,'+(.75*(1-f))+')';ctx.fillRect(camera.left,camera.top,camera.width,camera.height);}}
    }
    img('arte/sprites-0.png');img('arte/sprites-1.png');
    raf=requestAnimationFrame(frame);
    return {heading:()=>{const {dx,dy}=movementInput();return player.heading(dx,dy,dir);},
      dodgeHeading:olhar=>{
        const {dx,dy}=movementInput();
        return ControlesCampanha.rumoEsquiva(player.heading(dx,dy,null),olhar||dir);
      },
      mapSpots:()=>{const s=state();return hotspots(s,cave(s));},
      startDash,zoomBy,pointer,directPlot:id=>tools?.directPlot(id),
      toolKey:key=>tools?.key({key,preventDefault(){},stopImmediatePropagation(){}}),
      beginInteract(){const s=state();if(s&&globalThis.NoitesNyx?.threat(s)?.near&&defend(s))return;
        if(!filling&&!api.blocked()&&!tools?.begin(s,dir,'pad'))interact();},
      endInteract(cancel){if(cancel||api.blocked())tools?.cancel();else tools?.release(state(),'pad');},
      interact,effect,focus,walkTo,steer,walkDuringTalk,stop(){farmPieces.sair(stateRef);halo?.image.close?.();tools?.dispose();active=false;cancelAnimationFrame(raf);events.forEach(remove=>remove());}};
  }
  const enemyAttacks={};
  for(const key of Object.keys(atlas)){
    const i=key.indexOf('_atk_');if(i>0)enemyAttacks[key.slice(0,i)]??=key;
  }
  // Uma só passada em coordenadas de tela para todos os mapas e atores.
  // O buffer é reutilizado. Não há mistura com o quadro anterior.
  const buffers=new WeakMap();
  function suavizarCena(canvas,ctx){
    let difusao=buffers.get(canvas);
    if(typeof document==='undefined'||canvas.width<2||canvas.height<2)return;
    const w=Math.ceil(canvas.width/2),h=Math.ceil(canvas.height/2);
    if(!difusao){
      const layer=document.createElement('canvas');
      difusao=layer.getContext('2d');
      buffers.set(canvas,difusao);
    }
    const layer=difusao.canvas;
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
    difusao.globalCompositeOperation='copy';
    difusao.drawImage(canvas,0,0,w,h);
    ctx.save();ctx.resetTransform();ctx.imageSmoothingEnabled=true;
    ctx.globalAlpha=.33;
    ctx.drawImage(layer,0,0,canvas.width,canvas.height);
    ctx.restore();
  }
  function townMap(canvas,s,hidden){
    const cam={left:0,right:W,top:0,bottom:H},t=performance.now()/1000;
    canvas.tempoDaCidade=t;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#191a16';ctx.fillRect(0,0,W,H);
    CidadeComponentes.terreno(ctx,cam,img,{ocultos:hidden,estado:s});
    const actors=cityPieces(s,cam,t,{ocultos:new Set([...(hidden||[]),...copasSobreTelhado])});
    actors.sort((a,b)=>(a.depthY??a.y)-(b.depthY??b.y)).forEach(a=>a.draw(ctx));
    suavizarCena(canvas,ctx);
    // O mapa pode ser aberto a partir de uma jornada direta antes do primeiro quadro.
    const pending=[...cache.values()].filter(image=>!image.complete);
    if(pending.length)pending[0].addEventListener('load',()=>{if(canvas.isConnected)townMap(canvas,s,hidden);},{once:true});
  }
  function farmMap(canvas,s,hidden){
    const cam={left:0,right:W,top:0,bottom:H},t=performance.now()/1000,ctx=canvas.getContext('2d');
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;
    canvas.tempoDaCidade=t;
    ground(ctx,'farm',s,cam);
    const trees=globalThis.ArvoresRurais;
    const omit=new Set([...(hidden||[]),...(trees?.hidden(s)||[])]);
    if(south.active(s)){south.draw(ctx,s,t,cam,img);suavizarCena(canvas,ctx);return;}
    const landscape=globalThis.AtmosferaRural?.images(s,img,hdFator)||img;
    const externos=[...farmPieces.atores(cam,landscape,t,omit,globalThis.AtmosferaRural?.season?.(s.day),s),...rockActors(s,t),...(s.village&&trees?trees.actors(s,cam,landscape,t):[])];
    const actors=[...farmVisual.exteriores(s,externos),...farmVisual.render(ctx,s,landscape,cam,drawSprite,t)];
    actors.sort((a,b)=>(a.depthY??a.y)-(b.depthY??b.y)).forEach(a=>a.draw(ctx));
    suavizarCena(canvas,ctx);
  }
  function combatRoute(s,spots,navigation){
    const foes=spots.filter(p=>p.area==='battle'&&p.enemy&&!p.neutral).sort((l,r)=>dist(s,l)-dist(s,r));
    for(const target of foes){
      if(dist(s,target)*caveFloor.escala<62&&reachableInteraction(s,s,target))return {target,steps:[{x:s.x,y:s.y}]};
      const steps=path(navigation,s,target),end=steps.at(-1);
      if(end&&dist(end,target)*caveFloor.escala<62&&reachableInteraction(s,end,target))return {target,steps};
    }
    return null;
  }
  function oreRoute(s,spots,navigation){
    const veins=spots.filter(p=>p.node&&(p.tier<=s.adv.pick||p.tier===s.adv.pick+1&&!p.pedraRetirada)).sort((l,r)=>
      Number(l.tier>s.adv.pick)-Number(r.tier>s.adv.pick)||dist(s,l)-dist(s,r));
    for(const target of veins){
      if(dist(s,target)*caveFloor.escala<52&&reachableInteraction(s,s,target))return {target,steps:[{x:s.x,y:s.y}]};
      const positions=Array.from({length:8},(_,i)=>({x:target.x+42*Math.cos(i*Math.PI/4)/(W*caveFloor.escala),y:target.y+42*Math.sin(i*Math.PI/4)/(H*caveFloor.escala)}));
      positions.sort((l,r)=>dist(s,l)-dist(s,r));
      for(const approach of positions){
        if(!collision(navigation,approach.x,approach.y)||!reachableInteraction(s,approach,target))continue;
        const steps=path(navigation,s,approach),end=steps.at(-1);
        if(end&&dist(end,target)*caveFloor.escala<60&&reachableInteraction(s,end,target))return {target,steps};
      }
    }
    return null;
  }
  function localMap(canvas,s){
    const ctx=canvas.getContext('2d'),cv={left:0,right:W,top:0,bottom:H,width:W,height:H};
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;
    const annex=anexos.dentro(s);
    if(annex){anexos.chao(ctx,annex,drawSprite);suavizarCena(canvas,ctx);return;}
    if(s.scene==='cave'){
      const floor=globalThis.Aventura.view(s);
      Object.assign(cv,{band:floor.band,floor:floor.layout??floor.floor,terrain:floor.terrain,trap:floor.trap});
    }
    ground(ctx,s.scene,s,cv);
    suavizarCena(canvas,ctx);
  }
  // Enquadramento local da mesma cena usada durante o jogo, sem avatar ou HUD.
  // Uma cópia evita alterar a sala atual e os caches da partida durante a comparação.
  function housePreview(canvas,state,room='ground'){
    const sheet=[MoveisVale.sheet,MoveisVale.bedding,MoveisVale.trunk,MoveisVale.dining,MoveisVale.decor,MoveisVale.kitchen].find(img=>!img.complete);
    if(sheet){
      sheet.addEventListener('load',()=>housePreview(canvas,state,room),{once:true});return;
    }
    const v=state.village;
    const s={...state,housePreview:true,hour:12,village:{...v,weather:'Sol',home:{...v.home,roomId:room}}};
    const annex=room!=='ground'&&CasaAmpliada.plan(s);
    const q=annex?null:PlantaCabana.grade(s);
    const width=annex?annex.largura:q.w*16,height=annex?annex.profundidade:q.h*16;
    const scale=3;
    canvas.width=(width+20)*scale;canvas.height=(height+68)*scale;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.scale(scale,scale);
    ctx.translate(10,50);
    let actors;
    if(annex){
      ctx.translate((width-W)/2,(height-H)/2);
      anexos.chao(ctx,annex,drawSprite);
      actors=anexos.atores(annex,drawSprite,img,s);
    }else{
      ctx.translate(-q.x,-q.y);
      PlantaCabana.piso(ctx,s);
      ctx.scale(1/1.024,1/1.024);
      actors=PlantaCabana.atores(s,0);
    }
    actors.sort((a,b)=>(a.depthY??a.y)-(b.depthY??b.y)).forEach(a=>a.draw(ctx));
    if(annex){
      // As páginas do atlas podem ainda estar carregando na primeira visita.
      const keys=['ground_deck','wall_plank','wall_stone',...annex.objetos.map(o=>o.sprite)];
      const pending=new Set();
      for(const key of keys){
        const frame=atlas[key]?.[0];if(!frame)continue;
        const src='arte/sprites-'+frame[0]+'.png';
        if(!img(src)&&!cache.get(src).complete)pending.add(cache.get(src));
      }
      if(pending.size){
        Promise.all([...pending].map(image=>new Promise(done=>{
          image.addEventListener('load',done,{once:true});image.addEventListener('error',done,{once:true});
        }))).then(()=>{
          if(canvas.isConnected)housePreview(canvas,state,room);
        });
        return;
      }
    }
    canvas.dataset.ready='true';
  }
  globalThis.Mundo={mount,prepareRoomGrid,path,collision,combatRoute,interiorGeo,interiorClear,interiorSpots,orientarPeca,frentePeca,townMap,farmMap,localMap,housePreview,places};
  if(typeof module!=='undefined')module.exports={places,collision,path,farmNav,navGrid:grid,interiorGeo,interiorClear,interiorSpots,orientarPeca,frentePeca,extraPoses,figuranteNoPiso,placaLivre,opacidadeFrente};
})();
