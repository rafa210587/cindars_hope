/* Limites do piso e contato das rodas do carrinho em pixels do mapa. */
(() => {
  // A planta e os saves usam a malha original. Cada unidade da planta ocupa
  // 15% mais pixels físicos, preservando as medidas dos corpos e objetos.
  const W=1536,H=1024,escala=2.645;
  const escadas=[
    {area:'ascent',x:.17,y:.80,arte:'escada-subida',label:'Subir um nível',profundidade:15},
    {area:'descent',x:.84,y:.23,arte:'escada-descida',label:'Descer um nível',profundidade:34}
  ];
  function patamar(area){
    const p=escadas.find(e=>e.area===area);
    return {x:p.x,y:p.y+14/(H*escala)};
  }
  function tocaEscada(px,py){
    return escadas.some(p=>{
      const dx=(px-p.x*W)*escala,dy=(py-p.y*H)*escala;
      if(dy < -p.profundidade-4||dy>4||Math.abs(dx)>38)return false;
      const margem=Math.max(-p.profundidade-dy,0,dy);
      // A borda do poço é chanfrada nos quatro cantos.
      const chanfro=p.area==='descent'?Math.max(0,6-Math.min(-dy,p.profundidade+dy)):0;
      return (Math.max(0,Math.abs(dx)-30+chanfro)/8)**2+(margem/4)**2<1;
    });
  }
  const encounters=globalThis.EncontrosCaverna||require('./encontros-caverna.js');
  const cart={x:.64*W,y:.26*H,height:65};
  const left=cart.x-30/escala,right=cart.x+30/escala,top=cart.y-18/escala,bottom=cart.y+3/escala;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const oreCache=new WeakMap(),sitesByNodes=new WeakMap(),reliefByNodes=new WeakMap();
  function layoutNoise(x,y,seed){
    let n=Math.imul(x+17,73856093)^Math.imul(y+23,19349663)^Math.imul(seed+9,83492791);
    n=Math.imul(n^(n>>>16),2246822519);return (n>>>0)/4294967296;
  }
  const distance=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
  function fixedAnchors(f){
    return [{x:.84,y:.23},{x:.17,y:.8},{x:.12,y:.86},{x:.5,y:.60},{x:cart.x/W,y:cart.y/H},
      {x:.23+.54*layoutNoise(18,7,f.layout),y:.24+.48*layoutNoise(22,31,f.layout)}];
  }
  function mineFloor(mine,x,y){
    return mine.rows[Math.floor(y/mine.cell)]?.[Math.floor(x/mine.cell)]==='.';
  }
  function buildStoneMine(f){
    const cell=16,cols=W/cell,rows=H/cell;
    const mask=Array.from({length:rows},()=>Array(cols).fill('#'));
    const noise=(a,b)=>layoutNoise(2101+a,b+809,f.layout);
    // A linha férrea cruza o pátio de carga, nasce na entrada e termina na escada de descida.
    const rail=[[260,818],[335+noise(1,0)*100,818],[485,700+noise(2,0)*70],
      [585+noise(3,0)*90,617],[768,614],[822+noise(4,0)*92,510],
      [806+noise(5,0)*122,365],[cart.x-55,cart.y],[cart.x,cart.y],
      [1070+noise(6,0)*64,cart.y],[1180,194+noise(7,0)*90],[1290,236]]
      .map(p=>p.map(Math.round));
    function carve(x,y,rx,ry){
      for(let j=Math.floor((y-ry)/cell);j<=Math.floor((y+ry)/cell);j++){
        for(let i=Math.floor((x-rx)/cell);i<=Math.floor((x+rx)/cell);i++){
          const px=(i+.5)*cell,py=(j+.5)*cell;
          if(i<7||i>89||j<9||j>57)continue;
          if(((px-x)/rx)**2+((py-y)/ry)**2<1)mask[j][i]='.';
        }
      }
    }
    function gallery(line,width){
      for(let i=1;i<line.length;i++){
        const [x,y]=line[i-1],[tx,ty]=line[i],n=Math.ceil(Math.hypot(tx-x,ty-y)/8);
        for(let k=0;k<=n;k++){
          const t=k/n,px=x+(tx-x)*t,py=y+(ty-y)*t;
          const bulge=width+4*Math.sin((px+2*py)*.019);
          carve(px,py,bulge,bulge*.86);
        }
      }
    }
    gallery(rail,58);
    const chambers=[];
    function room(x,y,rx,ry){
      carve(x,y,rx,ry);
      chambers.push([x,y]);
    }
    room(260,818,81,65);room(768,614,107,70);
    room(cart.x,cart.y,114,72);room(1290,236,83,64);
    const altar=fixedAnchors(f).at(-1),ax=altar.x*W,ay=altar.y*H;
    const spurEnds=[[184,878],[290+noise(8,0)*110,484+noise(9,0)*68],
      [570+noise(10,0)*115,267+noise(11,0)*70],[1100+noise(12,0)*100,717+noise(13,0)*70],
      [1200+noise(14,0)*95,463+noise(15,0)*65],[ax,ay],
      [230+noise(16,0)*115,240+noise(17,0)*58],[530+noise(18,0)*90,858],
      [1300+noise(19,0)*72,628+noise(20,0)*42]];
    for(const [i,end] of spurEnds.entries()){
      const origin=[rail[0],rail[2],rail[6],rail[4],rail[9],null,spurEnds[2],rail[2],spurEnds[4]][i]||
        rail.reduce((p,q)=>Math.hypot(q[0]-ax,q[1]-ay)<Math.hypot(p[0]-ax,p[1]-ay)?q:p);
      const elbow=[origin[0]+(end[0]-origin[0])*(.28+noise(i,20)*.44),
        origin[1]+(end[1]-origin[1])*(.28+noise(i,21)*.44)];
      gallery([origin,elbow,end],i?38+noise(i,22)*11:49);
      room(end[0],end[1],i?72+noise(i,23)*46:56,i?47+noise(i,24)*28:44);
    }
    const loopEnd=noise(91,0)>.5?spurEnds[2]:spurEnds[6];
    gallery([spurEnds[1],[spurEnds[1][0]+64,loopEnd[1]+72],loopEnd],39);
    // O ramal permite contornar o pátio do carrinho pela baia de carregamento.
    const loading=[Math.round(1006+noise(92,1)*74),Math.round(386+noise(92,2)*68)];
    const siding=[rail[6],[rail[6][0]+57,rail[6][1]+11],loading,
      [loading[0]+88,loading[1]-28],rail[10]];
    gallery(siding,42);room(...loading,82,58);
    const mine={cell,rows:mask.map(row=>row.join('')),rail,siding,lamps:[],overlook:loading};
    for(const [px,py] of [rail[1],rail[3],rail[5],rail[8],rail.at(-1),loading]){
      const x=px+8;let row=Math.floor(py/cell);
      while(mine.rows[row-1]?.[Math.floor(x/cell)]==='.')row--;
      mine.lamps.push([x,row*cell+5]);
    }
    mine.chambers=chambers;
    return mine;
  }
  function trackDistance(rail,x,y){
      let best=Infinity;
      for(let i=1;i<rail.length;i++){
        const [a,b]=rail[i-1],[c,d]=rail[i],dx=c-a,dy=d-b;
        const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
        best=Math.min(best,Math.hypot(x-a-t*dx,y-b-t*dy));
      }
      return best;
  }
  function populateMine(f,mine,noise,ajustarPopulacao){
    const {cell,rail}=mine,candidates=[],reserved=fixedAnchors(f);
    const railDistance=(x,y)=>trackDistance(rail,x,y);
    for(let j=10;j<57;j++)for(let i=8;i<89;i++){
      const x=(i+.5)*cell,y=(j+.5)*cell;
      if(!mineFloor(mine,x,y)||!mineFloor(mine,x-12,y+20)||!mineFloor(mine,x+12,y+28))continue;
      // A frente do veio precisa comportar o corpo inclusive nas quinas diagonais.
      if(!mineClear(mine,x-9,y+24)||!mineClear(mine,x+9,y+24)||!mineClear(mine,x,y+38))continue;
      if(reserved.some(p=>Math.hypot(x-p.x*W,y-p.y*H)<55))continue;
      candidates.push({x,y,space:Infinity,edge:!mineFloor(mine,x,y-22),track:railDistance(x,y)});
    }
    const fixedSpaces=[];
    function place(object,salt,score,radius,bodyRadius=radius,optional=false){
      let best,bestScore=-Infinity,spare;

      for(const [i,p] of candidates.entries()){
        if(p.space<radius){
          if(p.space>=bodyRadius&&(!spare||p.space>spare.space))spare=p;
          continue;
        }
        const value=score(p)+noise(i,salt)*19;
        if(value>bestScore){best=p;bestScore=value;}
      }
      // Em salões lotados, a distância de patrulha pode ceder até a largura física.
      // A reserva acumulada dos objetos anteriores e as zonas de chegada continuam bloqueadas.
      best??=spare;
      if(!best){
        if(optional)return false;
        throw Error('Mina sem espaço para '+object.id);
      }
      object.x=best.x/W;object.y=best.y/H;
      if(!optional)fixedSpaces.push({x:best.x,y:best.y,radius});
      for(const p of candidates)p.space=Math.min(p.space,Math.hypot(best.x-p.x,best.y-p.y)-radius);
      return true;
    }
    const composition=mine.encounter,[cache,hazard,lair,far,quiet]=composition.zones;
    const gap=(p,z)=>Math.hypot(p.x-z.x*W,p.y-z.y*H);
    // Conserva o centro de uma câmara sem encontros e sem móveis de interação.
    for(const p of candidates)if(gap(p,quiet)<68)p.space=0;
    if(composition.trap)place(composition.trap,509,p=>-gap(p,hazard)-Math.abs(p.track-68)*.3,45);
    f.nodes.forEach((n,i)=>place(n,70+i,p=>(p.edge?400:0)+Math.min(46,p.track)-
      gap(p,[cache,lair,far][i%3])*.13+noise(i,Math.round(p.x/80))*16,26));
    oreCache.delete(f.nodes);
    const refuges=[rail[0],mine.theme?[.5*W,.6*H]:rail[3],rail.at(-1)];
    const bays=[hazard,lair,far,...composition.patrolRooms.slice(3)];
    let boxIndex=0;
    f.sites.forEach((site,i)=>{
      const anchor=site.kind==='treasure'?cache:site.kind==='breakable'?bays[boxIndex++%bays.length]:(i%2?lair:far);
      const bay=site.kind==='vista'?mine.overlook:[anchor.x*W,anchor.y*H];
      place(site,100+i,p=>{
        let score=Math.min(30,p.track)-Math.hypot(p.x-bay[0],p.y-bay[1])*.36+
          (mineFloor(mine,p.x,p.y+48)?22:0);
        if(site.kind==='breakable'){
          score+=Math.min(115,p.space)*.62;
          if(p.track<40)score-=80;
          if(refuges.some(([x,y])=>Math.hypot(p.x-x,p.y-y)<150))score-=180;
        }
        if(site.kind==='treasure'){
          if(refuges.some(([x,y])=>Math.hypot(p.x-x,p.y-y)<228))score-=500;
          if(p.track<84)score-=180;
          const openSides=[[64,0],[-64,0],[0,64],[0,-64]].filter(([dx,dy])=>mineFloor(mine,p.x+dx,p.y+dy)).length;
          score+=openSides*15;
        }
        return score;
      },site.kind==='vista'?32:21);
    });
    // As três chegadas precisam continuar seguras mesmo depois de ocupar todos os ramais.
    for(const p of candidates)if(refuges.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<180))p.space=0;
    ajustarPopulacao?.();
    const chest=f.sites.find(s=>s.kind==='treasure');
    const bosses=f.enemies.filter(e=>e.boss);
    const bossRoom={x:mine.overlook[0]/W,y:mine.overlook[1]/H};
    for(const [i,e] of bosses.entries()){
      place(e,141+i,p=>-gap(p,bossRoom),27,14);
    }
    // Patrulhas não precisam do espaço de mineração à frente de cada veio.
    // Acrescentar pisos só após posicionar os marcos, sem alterar o sorteio da sala.
    const taken=new Set(candidates.map(p=>p.y*W+p.x));
    for(let j=10;j<57;j++)for(let i=8;i<89;i++){
      const x=(i+.5)*cell,y=(j+.5)*cell;
      if(taken.has(y*W+x)||!mineClear(mine,x,y)||!mineFloor(mine,x,y))continue;
      if(reserved.some(p=>Math.hypot(x-p.x*W,y-p.y*H)<55)||
         refuges.some(([a,b])=>Math.hypot(x-a,y-b)<180)||gap({x,y},quiet)<68)continue;
      const space=Math.min(...fixedSpaces.map(p=>Math.hypot(x-p.x,y-p.y)-p.radius));
      if(space>=7)candidates.push({x,y,space,edge:!mineFloor(mine,x,y-22),track:railDistance(x,y)});
    }
    if(mine.theme==='gate'||mine.theme==='archive'){
      for(const p of candidates)if(bosses.some(e=>gap(p,e)<158))p.space=0;
    }
    if(mine.theme==='ice'){
      // A margem sul liga o vestíbulo ao abrigo e permite contornar a ponte.
      const [vestibule,hub,south]=[0,4,8].map(i=>mine.chambers[i]);
      for(const p of candidates)for(const [a,b] of [[vestibule,hub],[hub,south]]){
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const t=clamp(((p.x-a[0])*dx+(p.y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);
        if(Math.hypot(p.x-a[0]-t*dx,p.y-a[1]-t*dy)<76)p.space=0;
      }
    }
    const patrol=f.enemies.filter(e=>!e.boss),packs=new Map();
    const guardIds=[],rooms=composition.patrolRooms;
    const chestPack=chest&&patrol[0]?.pack;
    const sentries=noise(85,441)<.32?2:3;
    let nextRoom=0;
    for(const [i,e] of patrol.entries()){
      let pack=packs.get(e.pack);
      const guarding=chestPack&&e.pack===chestPack;
      const room=pack?.room??nextRoom++;
      const home=pack|| (guarding?chest:rooms[(room-(chestPack?1:0)+rooms.length)%rooms.length]);
      const wallDweller=/bat|spider|crawler/.test(e.type);
      const placed=place(e,150+i,p=>{
        const distance=gap(p,home);
        const at={x:p.x/W,y:p.y/H};
        if(pack){
          // Irmãos ocupam o mesmo bolsão, com prioridade para o mesmo lado do paredão.
          const wall=distance<144&&!encounters.visible(mine,pack,at);
          return -distance*3-(wall?600:0);
        }
        const sight=guarding&&distance<128&&encounters.visible(mine,home,at);
        const watch=sight?(distance<=64?300:150):0;
        const routeBias=room%3===1?-Math.abs(p.track-36)*1.2:Math.min(32,p.track)*.35;
        return -distance+watch+(wallDweller&&p.edge?22:0)+routeBias-(p.neighbors||0)*60;
      },e.pack?11:14,5,true);
      if(!placed){
        const excedentes=new Set(patrol.slice(i));
        f.enemies=f.enemies.filter(enemy=>!excedentes.has(enemy));
        if(f.population)f.population.total=f.enemies.length;
        break;
      }
      if(e.pack){
        if(!pack){
          pack={id:e.pack,x:e.x,y:e.y,room,dx:0,dy:0};
          packs.set(e.pack,pack);
          // Escolha um curto trajeto caminhável para o bando percorrer em conjunto.
          for(let turn=0;turn<8;turn++){
            const angle=(noise(i,634)+turn/8)*Math.PI*2;
            const dx=Math.cos(angle)*48/W,dy=Math.sin(angle)*48/H;
            if([.25,.5,.75,1].every(t=>clear(e.x+t*dx,e.y+t*dy,f.nodes))){
              pack.dx=dx;pack.dy=dy;break;
            }
          }
        }
        e.postX=e.x;e.postY=e.y;
      }
      if(guarding&&guardIds.length<sentries&&Math.hypot((e.x-chest.x)*W,(e.y-chest.y)*H)<128&&encounters.visible(mine,e,chest))guardIds.push(e.id);
      for(const p of candidates)if(gap(p,e)<100)p.neighbors=(p.neighbors||0)+1;
    }
    composition.packs=Array.from(packs.values(),({id,dx,dy})=>({id,dx,dy}));
    if(chest){
      const detour=Math.round(escala*railDistance(chest.x*W,chest.y*H));
      const tier=guardIds.length?Math.min(3,guardIds.length+Number(detour>=320)):1;
      composition.cacheRisk={guardIds,detour,tier};
    }
  }

  function insideBanks(x,y,banks){
    if(!banks)return true;
    const row=clamp((y/H-.13)*16/.788,0,16),i=Math.min(15,Math.floor(row)),t=row-i;
    const at=side=>banks[side][i][0]*(1-t)+banks[side][i+1][0]*t;
    return x>=at('left')&&x<=at('right');
  }
  // Verifica rotas depois de posicionar os volumes sólidos. Dois veios em lados
  // opostos de uma garganta podem fechar uma passagem válida na planta vazia.
  function acessosLivres(f){
    const step=12,cols=W/step,rows=Math.floor(H/step);
    const visited=new Uint8Array(cols*rows),queue=new Int32Array(cols*rows);
    const index=(x,y)=>Math.round(y*H/step)*cols+Math.round(x*W/step);
    const start=index(.5,.6);
    queue[0]=start;visited[start]=1;
    const trap=f.terrain.mine.encounter.trap;
    let end=1;
    for(let k=0;k<end;k++){
      const at=queue[k];
      for(const delta of [-cols,cols,-1,1]){
        const next=at+delta;
        if(next<0||next>=visited.length||visited[next])continue;
        const x=(next%cols)*step/W,y=Math.floor(next/cols)*step/H;
        const safe=!trap||(((x-trap.x)*W/25)**2+((y-trap.y)*H/18)**2>1);
        if(safe&&clear(x,y,f.nodes)){visited[next]=1;queue[end++]=next;}
        else visited[next]=2;
      }
    }
    const goals=[...fixedAnchors(f),...orePositions(f.nodes),...f.sites];
    if(trap)goals.push(trap);
    const ok=goals.every(p=>{
      const at=index(p.x,p.y+.022);
      return [0,1,-1,cols,-cols,cols+1,cols-1].some(d=>visited[at+d]===1);
    });
    return {ok,step,cols,visited,queue:queue.subarray(0,end)};
  }
  // Elipses de apoio em pixels físicos. A copa, o símbolo e a parte
  // alta dos objetos podem sobrepor o personagem quando passa por trás.
  const floorByNodes=new WeakMap();
  const footprints={
    altar:[21,10],lake:[60,27],camp:[24,10],anvil:[13,7],pack:[14,6],vein:[19,8],
    garden:[18,7],wall:[28,9],crystal:[19,8],cart:[21,9],spring:[29,13],cursed:[18,9],
    nest:[19,8],eggs:[18,8],statue:[15,8],unstable:[19,8],tomb:[23,12],spores:[17,7]
  };
  const permanent=new Set(['altar','lake','camp','anvil','cart','spring','cursed','statue','tomb']);
  function footprint(p){
    return p.used&&!permanent.has(p.type)?null:footprints[p.type];
  }
  function discoveryAt(x,y,nodes){
    const items=floorByNodes.get(nodes)?.discoveries;
    if(!items)return false;
    for(const p of items){
      const base=footprint(p);
      if(!base)continue;
      const dx=(x-p.x)*W*escala,dy=(y-p.y)*H*escala;
      if((dx/(base[0]+8))**2+(dy/(base[1]+4))**2<1)return true;
    }
    return false;
  }
  const accessByFloor=new WeakMap();
  function placeDiscoveries(f,key){
    const access=accessByFloor.get(f);
    if(!access)return f.discoveries||[];
    accessByFloor.delete(f);
    const {step,cols,visited,queue}=access;
    if(f.depth>=100||f.enemies.some(e=>e.boss))return [];
    const mine=f.terrain.mine,items=encounters.discoveries(f.layout,mine.theme);
    if(!items.length)return [];
    const anchors=fixedAnchors(f),occupied=[...f.sites,...orePositions(f.nodes)];
    if(mine.encounter.trap)occupied.push(mine.encounter.trap);
    if(f.merchant)occupied.push(f.merchant);
    const point=at=>({x:(at%cols)*step/W,y:Math.floor(at/cols)*step/H});
    const quiet=mine.encounter.zones.find(zone=>zone.role==='quiet');
    const free=p=>(!quiet||distance(p,quiet)>=68)&&!anchors.some(a=>distance(a,p)<100)&&!occupied.some(a=>distance(a,p)<52)
      &&!f.enemies.some(e=>distance(e,p)<28);
    // Uma passagem atravessa rocha real entre dois trechos já alcançáveis.
    function passage(at){
      for(const delta of [-cols,-1,1,cols,-cols-1,-cols+1,cols-1,cols+1]){
        const near=point(at+delta*2);
        if(mineFloor(mine,near.x*W,near.y*H))continue;
        for(let j=8;j<=24;j++){
          const to=at+j*delta;
          if(visited[to]!==1)continue;
          const dest=point(to);
          if(distance(point(at),dest)<=36*step&&free(dest))return dest;
        }
      }
    }
    // Priorizar o leito natural para a água, a lateral dos trilhos para carga
    // e nichos na rocha para objetos verticais. A rota principal fica livre.
    function habitat(type,p){
      const x=p.x*W,y=p.y*H,track=trackDistance(mine.rail,x,y);
      const edge=!mineFloor(mine,x,y-34)||!mineFloor(mine,x-32,y)||!mineFloor(mine,x+32,y);
      if(type==='lake'||type==='spring')return mine.theme==='fungal'?track<25:track>46;
      if(type==='cart'||type==='pack'||type==='remains')return track>=17&&track<=42;
      if(type==='altar'||type==='camp')return track>42&&edge;
      if(['vein','garden','crystal','nest','eggs','statue','tomb','anvil'].includes(type))return track>24&&edge;
      return track>25;
    }
    // A malha já exclui rocha, escadas, minério e armadilhas. Reserve a
    // base somente se todas as outras células continuarem conectadas.
    const open=visited.slice(),seen=new Uint32Array(open.length),walk=new Int32Array(queue.length);
    const neighbors=[1,-1,cols,-cols];
    let serial=0,remaining=queue.length;
    function reserveBase(at,item){
      const base=footprint(item);
      if(!base)return true;
      const blocked=[];
      for(let dy=-1;dy<=1;dy++)for(let dx=-2;dx<=2;dx++){
        const index=at+dy*cols+dx;
        if(open[index]===1&&((dx*step*escala)/(base[0]+8))**2+((dy*step*escala)/(base[1]+4))**2<1){
          blocked.push(index);open[index]=0;
        }
      }
      let end=1;serial++;
      walk[0]=queue[0];seen[walk[0]]=serial;
      for(let i=0;i<end;i++)for(const delta of neighbors){
        const next=walk[i]+delta;
        if(open[next]===1&&seen[next]!==serial){seen[next]=serial;walk[end++]=next;}
      }
      if(end===remaining-blocked.length){remaining=end;return true;}
      for(const index of blocked)open[index]=1;
      return false;
    }
    const results=[];
    for(const [i,item] of items.entries()){
      const start=Math.floor(layoutNoise(i,9451,f.layout)*queue.length);
      for(let j=0;j<queue.length*2;j++){
        const at=queue[(start+j)%queue.length],p=point(at);
        if(visited[at+cols]!==1||!free(p)||!clear(p.x,p.y+42/(H*escala),f.nodes))continue;
        // Assegurar que a base não corte a única faixa de circulação de um corredor.
        const margin=item.type==='lake'?3:item.type==='spring'?2:1;
        if(item.type!=='wall'&&footprint(item)&&![-1,1].some(dir=>{
          for(let k=-margin;k<=margin;k++)if(visited[at+dir*cols+k]!==1)return false;
          return true;
        }))continue;
        if(j<queue.length&&item.type!=='wall'&&!habitat(item.type,p))continue;
        if(item.type==='wall'){
          item.dest=passage(at);
          if(!item.dest)continue;
          if(!reserveBase(at,item))continue;
          occupied.push(item.dest);
        }else if(item.type==='lake'&&[-2,2,-2*cols,2*cols].some(d=>visited[at+d]!==1))continue;
        if(item.type!=='wall'&&!reserveBase(at,item))continue;
        occupied.push(p);
        results.push({...item,...p,id:key+'-discovery'+i,kind:'discovery',used:false});
        break;
      }
    }
    return results;
  }
  function attachSites(f,key,player,fresh=false,definirElenco=null){
    if(!f.sites){
      const reserve=[...fixedAnchors(f),...orePositions(f.nodes),...f.enemies];
      if(player)reserve.push(player);
      const sites=[];
      const kinds=['vista','breakable','breakable','treasure'];
      if(fresh){
        const extra=4+Math.floor(layoutNoise(97,225,f.layout)*4),traces=1+Math.floor(layoutNoise(98,225,f.layout)*3);
        kinds.push(...Array(extra).fill('breakable'),...Array(traces).fill('trace'));
      }
      const firstTrace=Math.floor(layoutNoise(99,225,f.layout)*3);
      for(const [i,kind] of kinds.entries()){
        // Uma busca separada do RNG de inimigos e minério preserva seus resultados.
        let best,score=-Infinity;
        for(let j=0;j<180;j++){
          const point={x:.16+.68*layoutNoise(i*2,j,f.layout),y:.25+.51*layoutNoise(i*2+1,j,f.layout)};
          const gap=Math.min(...reserve.map(r=>distance(r,point)),...sites.map(r=>distance(r,point)-20));
          if(gap>score){best=point;score=gap;}
          if(gap>=86)break;
        }
        const maxHp=kind==='breakable'?2:0;
        const variant=kind==='trace'?(firstTrace+i)%3:Math.floor(layoutNoise(i,201,f.layout)*1024);
        sites.push({...best,id:key+'-site'+i,kind,maxHp,hp:maxHp,variant});
      }
      f.sites=sites;
    }
    if(fresh&&!f.terrain){
      let mine,access;
      const band=f.biomeBand??(f.depth<=10?0:f.depth<=25?1:f.depth<=40?2:3);
      if(band===0)mine=buildStoneMine(f);
      else if(band===1){
        mine=(globalThis.GaleriasFungicas||require('./galerias-fungicas.js')).build(f,layoutNoise);
        mine.theme='fungal';
      }else if(band===2){
        mine=(globalThis.GaleriasGelo||require('./galerias-gelo.js')).build(f,layoutNoise);
        mine.theme='ice';
      }else mine=(globalThis.GaleriasProfundas||require('./galerias-profundas.js')).build(f,layoutNoise);
      f.terrain={version:2,mine,formations:[]};
      const noise=(a,b)=>layoutNoise(2101+a,b+809,f.layout);
      reliefByNodes.set(f.nodes,f.terrain);sitesByNodes.set(f.nodes,f.sites);
      const ajustarPopulacao=definirElenco&&(()=>{
        const regras=globalThis.PopulacaoCaverna||require('./populacao-caverna.js');
        const medidas=regras.medir(mine,escala,patamar('ascent'),patamar('descent'),(x,y)=>clear(x,y,f.nodes));
        const chefes=f.enemies.filter(e=>e.boss).length;
        const total=regras.orcamento(f.depth,chefes);
        f.enemies=definirElenco(total-chefes);
        f.population={...medidas,total};
      });
      for(let attempt=0;attempt<16;attempt++){
        // Se a própria zona forma um gargalo, experimentar outro conjunto de
        // câmaras em vez de insistir nas mesmas imediações.
        if(attempt%4===0)mine.encounter=encounters.plan(mine,(a,b)=>noise(a+attempt*119,b));
        populateMine(f,mine,(a,b)=>layoutNoise(2101+a,b+809+attempt*193,f.layout),ajustarPopulacao);
        access=acessosLivres(f);
        if(access.ok)break;
      }
      if(!mine.encounter.trap)f.trap=false;
      encounters.dress(mine,f,noise);
      accessByFloor.set(f,access);
    }
    if(f.terrain&&reliefByNodes.get(f.nodes)!==f.terrain)reliefByNodes.set(f.nodes,f.terrain);
    if(floorByNodes.get(f.nodes)!==f)floorByNodes.set(f.nodes,f);
    if(sitesByNodes.get(f.nodes)!==f.sites)sitesByNodes.set(f.nodes,f.sites);
    return f;
  }
  function siteAt(x,y,nodes){
    return sitesByNodes.get(nodes)?.some(p=>{
      if(p.kind==='breakable'&&!p.hp)return false;
      const rx=(p.kind==='vista'?30:18)/escala+footX,ry=(p.kind==='vista'?12:9)/escala+footY;
      return (((p.x-x)*W)/rx)**2+(((p.y-y)*H-4/escala)/ry)**2<1;
    });
  }
  function nearby(x,y,allowed){
    if(allowed(x,y))return {x,y};
    for(let radius=4;radius<=256;radius+=4)for(let i=0;i<24;i++){
      const angle=i*Math.PI/12,cx=x+radius*Math.cos(angle)/W,cy=y+radius*Math.sin(angle)/H;
      if(allowed(cx,cy))return {x:cx,y:cy};
    }
    return {x,y};
  }
  // A posição de apresentação também corrige snapshots antigos sem regravar os nós.
  function orePositions(nodes){
    let points=oreCache.get(nodes);if(points)return points;
    points=[];
    for(const node of nodes){
      const point=nearby(node.x,node.y,(x,y)=>{
        const px=x*W,py=y*H;
        if(x<.09||x>.923||y<.154||y>.89)return false;
        // Preserve a posição já apresentada por snapshots históricos.
        if(px>cart.x-49&&px<cart.x+49&&py>cart.y-26&&py<cart.y+21)return false;
        for(const [ex,ey] of [[.84,.23],[.17,.80],[.50,.60]])
          if(Math.hypot((x-ex)*W,(y-ey)*H)<38)return false;
        return points.every(p=>(((x-p.x)*W/44)**2+((y-p.y)*H/25)**2)>=1);
      });
      points.push({...point,node});
    }
    oreCache.set(nodes,points);return points;
  }
  function oreAt(x,y,nodes){
    const removed=floorByNodes.get(nodes)?.pedrasRetiradas;
    return nodes&&orePositions(nodes).find(p=>p.node.remaining>0&&!removed?.includes(p.node.id)&&(((x-p.x)*W/(21/escala+footX))**2+(((y-p.y)*H+6/escala)/(11/escala+footY))**2)<1);
  }
  const footX=8/escala,footY=4/escala;
  function touchesRect(x,y,l,t,r,b){
    return (Math.max(l-x,0,x-r)/footX)**2+(Math.max(t-y,0,y-b)/footY)**2<1;
  }
  function mineClear(mine,x,y){
    const cell=mine.cell;
    for(let row=Math.floor((y-footY)/cell);row<=Math.floor((y+footY)/cell);row++)
      for(let col=Math.floor((x-footX)/cell);col<=Math.floor((x+footX)/cell);col++)
        if(mine.rows[row]?.[col]!=='.'&&touchesRect(x,y,col*cell,row*cell,(col+1)*cell,(row+1)*cell))return false;
    return true;
  }
  function clear(x,y,nodes){
    const relief=reliefByNodes.get(nodes),px=x*W,py=y*H;
    return px>=.067*W+footX&&px<=.946*W-footX&&py>=.13*H+footY&&py<=.918*H-footY&&
      !touchesRect(px,py,left,top,right,bottom)&&!tocaEscada(px,py)&&!oreAt(x,y,nodes)&&!siteAt(x,y,nodes)&&!discoveryAt(x,y,nodes)&&
      (!relief?.mine||mineClear(relief.mine,px,py))&&
      insideBanks(px-footX,py,relief?.banks)&&insideBanks(px+footX,py,relief?.banks)&&
      !relief?.formations.some(p=>((px-p.x)/(p.rx+footX))**2+((py-p.y)/(p.ry+footY))**2<1);
  }
  const dados=globalThis.AventuraDados||(typeof require==='function'?require('./aventura-dados.js'):null);
  const bases={hero:[8,4],common:[8,5],size_large:[12,7],size_huge:[16,9],size_boss:[19,11],boss:[14,8]};
  function baseDoCorpo(body){
    const size=bases[dados?.enemies[body.type]?.size];
    if(body.boss)return size&&size[0]>14?size:bases.boss;
    return size||(body.type?bases.common:bases.hero);
  }
  function separado(a,b,margin=0){
    const [ax,ay]=baseDoCorpo(a),[bx,by]=baseDoCorpo(b);
    return (((a.x-b.x)*W*escala)/(ax+bx+margin))**2+(((a.y-b.y)*H*escala)/(ay+by+margin))**2>=1-1e-8;
  }
  const contacts=new WeakMap();
  function encostar(hero,enemy){
    let set=contacts.get(hero);
    if(!set)contacts.set(hero,set=new Set());
    set.add(enemy);
  }
  function contatos(hero){
    const set=contacts.get(hero);
    if(set)contacts.delete(hero);
    return set;
  }
  function move(body,x,y,nodes,others=[],approach=null,hero=null,onContact=null){
    let px=clamp(body.x,.067,.946),py=clamp(body.y,.13,.918);
    const dx=clamp(x,.067,.946)-px,dy=clamp(y,.13,.918)-py;
    // Um save anterior pode ter uma criatura parada entre as rodas ou sobre um veio.
    const probe={type:body.type,boss:body.boss};
    function allowed(x,y,step=false){
      probe.x=x;probe.y=y;
      if(!clear(x,y,nodes))return false;
      for(const other of others)if(!separado(probe,other)){
        if(step&&hero===other)encostar(hero,body);
        if(step&&onContact)onContact(other,x-px,y-py,px,py);
        return false;
      }
      return true;
    }
    if(!allowed(px,py)){
      const onFloor=clear(px,py,nodes);
      // Um corpo empilhado em movimento será separado a passos curtos no
      // próximo ajuste local. Não transportá-lo até outra célula da sala.
      if(hero&&onFloor&&body.hp>0&&!body.boss)return;
      const free=nearby(px,py,(cx,cy)=>{
        if(!allowed(cx,cy))return false;
        if(onFloor){
          const count=Math.ceil(Math.hypot((cx-px)*W,(cy-py)*H)*escala/3);
          for(let i=1;i<count;i++)if(!clear(px+(cx-px)*i/count,py+(cy-py)*i/count,nodes))return false;
        }
        return true;
      });
      px=free.x;py=free.y;
    }
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx)*W,Math.abs(dy)*H)*escala/4));
    for(let i=0;i<steps;i++){
      if(dx&&allowed(px+dx/steps,py,true)&&(!approach||approach(px+dx/steps,py,px,py)))px+=dx/steps;
      if(dy&&allowed(px,py+dy/steps,true)&&(!approach||approach(px,py+dy/steps,px,py)))py+=dy/steps;
    }
    body.x=clamp(px,.067,.946);body.y=clamp(py,.13,.918);
  }
  // Só a criatura móvel cede. Avalia um passo por quadro, independentemente
  // do número de vizinhos. Um desvio lateral permite escapar junto à parede.
  function acomodar(body,hero,neighbors,nodes,dt,radius){
    if(!(dt>0)||body.pending||body.hp<=0||body.sealed)return;
    const sx=W*escala,sy=H*escala,near=[];
    let nx=0,ny=0,max=0;
    const [bx,by]=baseDoCorpo(body);
    function consider(o){
      if(o===body||o.hp<=0||o.sealed)return;
      const x=(body.x-o.x)*sx,y=(body.y-o.y)*sy;
      if(Math.abs(x)>54||Math.abs(y)>54)return;
      const [ox,oy]=baseDoCorpo(o),rx=bx+ox,ry=by+oy;
      const hard=(x/rx)**2+(y/ry)**2;
      const gap=Math.hypot(x,y);
      const reach=o===hero?Math.max(13,ry+3):
        radius?radius(body)+radius(o):Math.max(18,ry+6);
      const target=Math.max(reach,gap&&hard?gap/Math.sqrt(hard):rx);
      near.push({x,y,rx,ry,hard,target});
      if(gap>=target-1e-5)return;
      const force=target-gap;
      nx+=gap?force*x/gap:force;ny+=gap?force*y/gap:0;
      max=Math.max(force,max);
    }
    consider(hero);
    for(const o of neighbors)consider(o);
    if(!max)return;
    const step=Math.min(max,65*dt,3),axis=Math.atan2(ny,nx);
    // A solução nunca cria outra sobreposição. Se já houver várias,
    // reduz a penetração sem piorar o contato com os pés do jogador.
    let best=0,tx=body.x,ty=body.y;
    for(const angle of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI]){
      const dx=step*Math.cos(axis+angle),dy=step*Math.sin(axis+angle);
      let score=0;
      for(const n of near){
        const x=n.x+dx,y=n.y+dy,d=(x/n.rx)**2+(y/n.ry)**2;
        if(d<Math.min(1,n.hard)-1e-8){score=-1;break}
        score+=100*(Math.min(1,d)-Math.min(1,n.hard))+
          Math.min(n.target,Math.hypot(x,y))-Math.min(n.target,Math.hypot(n.x,n.y));
      }
      const x=body.x+dx/sx,y=body.y+dy/sy;
      if(score>best+1e-5&&clear(x,y,nodes)){best=score;tx=x;ty=y}
    }
    body.x=tx;body.y=ty;
  }
  // Último recurso no cerco. Um corpo comum cede um passo curto sem atravessar
  // a parede, o herói ou outro inimigo. Não deslocar ataques já anunciados.
  function abrirPassagem(hero,dest,nodes,enemies){
    const dx=(dest.x-hero.x)*W*escala,dy=(dest.y-hero.y)*H*escala;
    const length=Math.hypot(dx,dy);
    if(!length||length>8||!clear(dest.x,dest.y,nodes))return false;
    const near=enemies.filter(e=>!separado(hero,e,22));
    if(near.length<2)return false;
    const e=near.find(o=>!separado(dest,o));
    if(!e||e.pending||e.boss||dados?.enemies[e.type]?.mini||baseDoCorpo(e)[0]>8)return false;
    if(near.some(o=>o!==e&&!separado(dest,o)))return false;
    const others=[hero,...enemies.filter(o=>o!==e)];
    const sign=(e.y-hero.y)*H*dx>(e.x-hero.x)*W*dy?1:-1;
    for(const side of [sign,-sign]){
      const probe={type:e.type,x:e.x,y:e.y};
      move(probe,e.x+(dx-side*dy*.8)/(W*escala),e.y+(dy+side*dx*.8)/(H*escala),nodes,others);
      if(!separado(dest,probe)||Math.hypot((probe.x-e.x)*W,(probe.y-e.y)*H)*escala>length*1.3)continue;
      e.x=probe.x;e.y=probe.y;hero.x=dest.x;hero.y=dest.y;
      return true;
    }
    return false;
  }
  // Busca pela área conectada ao patamar, com folga para atingir o chefe pelos lados.
  function arenaPoint(f,near){
    const mine=f.terrain?.mine;
    if(!mine)return nearby(near.x,near.y,(x,y)=>clear(x,y,f.nodes));
    const {rows,cell}=mine,cols=rows[0].length,valid=new Set();
    const point=i=>({x:(i%cols+.5)*cell/W,y:(Math.floor(i/cols)+.5)*cell/H});
    const gap=(p,q)=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H);
    let start=null,startGap=Infinity;
    for(let y=0;y<rows.length;y++)for(let x=0;x<cols;x++){
      if(rows[y][x]!=='.')continue;
      const i=y*cols+x,p=point(i);
      if(!clear(p.x,p.y,f.nodes))continue;
      valid.add(i);const distance=gap(p,patamar('ascent'));
      if(distance<startGap){start=i;startGap=distance;}
    }
    if(start===null)return null;
    const queue=[start],seen=new Set(queue);let best=null,score=Infinity;
    for(let k=0;k<queue.length;k++){
      const i=queue[k],p=point(i);
      const adjacent=[i-1,i+1,i-cols,i+cols].filter(j=>valid.has(j)&&gap(p,point(j))<=cell+1e-5);
      const value=gap(p,near)+(4-adjacent.length)*64;
      if(value<score){best=p;score=value;}
      for(const j of adjacent)if(!seen.has(j)){
        const q=point(j);
        if(![.25,.5,.75].every(t=>clear(p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,f.nodes)))continue;
        queue.push(j);seen.add(j);
      }
    }
    return best;
  }
  const api={escala,combatTile:32,width:W*escala,height:H*escala,escadas,patamar,clear,move,separado,baseDoCorpo,encostar,contatos,acomodar,abrirPassagem,cart,orePositions,footprint,attachSites,placeDiscoveries,layoutNoise,arenaPoint};globalThis.PisoCaverna=api;
  if(typeof module!=='undefined')module.exports=api;
})();
