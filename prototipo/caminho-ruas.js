// As ruas usam as coordenadas da pintura (1250 x 833). Os consumidores passam
// pontos no espaço do mundo, mantendo a mesma origem dos pés do personagem.
(()=>{
  'use strict';
  const addresses=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
  const W=1536,H=1024;
  const px=({x,y})=>({x:x*W,y:y*H});
  const norm=({x,y})=>({x:x/W,y:y/H});
  const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
  function door(house){
    const entry=addresses.byId[house?.replace(/^House_/,'')];
    return entry?px(entry):null;
  }

  // Esquinas compartilhadas das linhas de circulação. A geometria de mundo.js
  // define o que é transitável, inclusive a passarela, o canal e as vielas.
  const streets=[
    ["CarvalhoTorto","Inn",[222,411],[260.4,404.9],[289.4,416.5],[307,441],[329,416],[401,412],[428.2,416.5],[449,418],[520,422],[538.2,439.6],[581,456],[638,468],[695,455],[756,444],[839.1,445.4],[837,448],[914.4,445.4],[945,449],[1052,450],[1052,428],[1100,418],"Blacksmith"],
    [[307,441],[324,392],[324.1,364.4],[319,361],"MarketHall",[364.6,323.9],[376.2,289.2],[365,265],[405,251],"Temple","Archive"],
    [[324,392],[318,380],[324.1,376],[324.1,364.4]],
    [[449,418],"Bakery"],
    [[428.2,416.5],[428.2,433.9],[377,476],[379,589],[468,596],[530,596],[620,607],[711,593],[780,598],[861,593],[935,593],[999,595],[1108,592],[1134.3,590],[1140,584.3],"AnimalYard"],
    [[428.2,416.5],[405.1,410.7],[202.5,468.6],[179.4,485.9],[179.4,514.8],[191,538],[202.5,549.5],"Fishery",[214,606],[174,583]],
    [[468,596],"Pip"],
    [[620,607],[594,608],"Tovin"],
    [[711,593],"Residential_4"],
    [[780,598],"Manor"],
    [[861,593],"Residential_3"],
    [[935,593],"Dagna"],
    [[999,595],[995.4,549.5],"Tannery"],
    [[638,468],[634,551],[620,607],[631,681],[637,741],"GateKeeper"],
    [[780,598],[816,601.6],[816,659.5],[804.4,671],[740.7,688.4],"Residential_1"],
    [[740.7,688.4],[789,679],[856.5,682.6],[869,695],"Residential_2"],
    ["Residential_2",[995.4,676.8],[1006,670],[1006.9,630.5],[1001.2,624.8],[999,595],[966.4,526.4],[949.1,468.6],[949.1,457],[945,449]],
    [[1052,428],[1030,424],[1010,438],[1013,413],"Workshop"],
    [[837,448],"AlchemyLab"],
    [[520,422],[515,410.7],[514,352],[521,306],[586,285],[635,276],[706,295],[704,297],[711.8,295],[740.7,318.2],[748,329],[752.3,347.1],[756,399],[756,444]],
    [[521,306],[505,262],[405,251]],
    [[505,262],[630.8,254.5],[635,248],[659.7,260.3],[769,263],[822,261],[911,256]],
    [[635,248],[635,276]],
    [[822,261],"Registry","Chamber","Prison",[911,256]],
    [[514,352],[491.9,387.6],[449,418]]
  ];
  const nodes=[],adj=[],byPoint=new Map();
  function junction(ref){
    const p=typeof ref==='string'?door(ref):px({x:ref[0]/1250,y:ref[1]/833});
    const id=p.x+','+p.y;
    if(!byPoint.has(id)){byPoint.set(id,nodes.length);nodes.push(p);adj.push([]);}
    return byPoint.get(id);
  }
  for(const line of streets){
    let a=junction(line[0]);
    for(const ref of line.slice(1)){
      const b=junction(ref),len=dist(nodes[a],nodes[b]);
      adj[a].push({to:b,len});adj[b].push({to:a,len});a=b;
    }
  }

  // Avaliação preguiçosa: só varrer segmentos usados. Invalidar as duas
  // direções da aresta quando o editor altera qualquer apoio urbano.
  const caches=new WeakMap();
  function cacheFor(world){
    const revision=globalThis.CidadeComponentes?.revisao||0;
    let c=caches.get(world.collision);
    if(!c||c.revision!==revision){
      c={revision,edges:new Map(),routes:new Map()};caches.set(world.collision,c);
    }
    return c;
  }
  function clear(world,a,b){
    const steps=Math.ceil(dist(a,b)*2);
    for(let i=1;i<=steps;i++){
      const t=i/steps;
      if(!world.collision('town',(a.x+(b.x-a.x)*t)/W,(a.y+(b.y-a.y)*t)/H))return false;
    }
    return true;
  }
  function connect(world,p){
    const order=nodes.map((v,i)=>({i,d:dist(v,p)})).sort((a,b)=>a.d-b.d);
    for(const {i,d} of order){
      if(d>170)break;
      if(clear(world,p,nodes[i]))return i;
    }
    return -1;
  }
  function shortest(start,end,edges){
    const costs=new Float64Array(nodes.length).fill(Infinity);
    const prev=new Int16Array(nodes.length).fill(-1),seen=new Uint8Array(nodes.length);
    costs[start]=0;
    for(;;){
      let best=Infinity,k=-1;
      for(let i=0;i<nodes.length;i++)if(!seen[i]&&costs[i]<best){best=costs[i];k=i;}
      if(k===-1)return [];
      if(k===end)break;
      seen[k]=1;
      for(const {to,len} of adj[k]){
        if(costs[to]<=best+len||edges.get(edgeKey(k,to))===false)continue;
        costs[to]=best+len;prev[to]=k;
      }
    }
    const chain=[];
    for(let i=end;i>=0;i=prev[i])chain.push(i);
    return chain.reverse();
  }
  const edgeKey=(a,b)=>Math.min(a,b)*nodes.length+Math.max(a,b);
  function viaStreets(world,a,b,edges){
    const first=connect(world,a),last=connect(world,b);
    if(first<0||last<0)return [];
    for(;;){
      const chain=shortest(first,last,edges);
      if(!chain.length)return [];
      let open=true;
      for(let i=1;i<chain.length;i++){
        const u=chain[i-1],v=chain[i],key=edgeKey(u,v);
        if(!edges.has(key))edges.set(key,clear(world,nodes[u],nodes[v]));
        if(!edges.get(key)){open=false;break;}
      }
      if(open)return [a,...chain.map(i=>nodes[i]),b];
    }
  }
  function plan(world,a,b,edges){
    if(!world.collision('town',a.x/W,a.y/H)||!world.collision('town',b.x/W,b.y/H))return [];
    if(dist(a,b)<180&&clear(world,a,b))return [a,b];
    const street=viaStreets(world,a,b,edges);
    if(street.length)return street;
    // Apoios editados podem fechar o trajeto habitual. Só então consultar
    // a malha completa. Não ligar por reta dois trechos desconectados.
    const alt=[a,...world.path('town',norm(a),norm(b)).map(px),b];
    return alt.every((p,i)=>!i||clear(world,alt[i-1],p))?alt:[];
  }
  function route(world,start,end){
    if(![start?.x,start?.y,end?.x,end?.y].every(Number.isFinite))return [];
    const {edges,routes}=cacheFor(world);
    const key=start.x+','+start.y+'/'+end.x+','+end.y;
    if(!routes.has(key)){
      const points=plan(world,start,end,edges).filter((p,i,arr)=>!i||dist(p,arr[i-1])>0);
      if(routes.size>=128)routes.delete(routes.keys().next().value);
      routes.set(key,points.map(({x,y})=>({x,y})));
    }
    return routes.get(key).map(p=>({...p}));
  }
  // Só prepara as arestas fixas. O destino móvel e seus conectores
  // continuam sendo calculados a partir da posição real na saída.
  function* warm(world,a,b){
    const {edges}=cacheFor(world),first=connect(world,a);
    yield;
    const last=connect(world,b);
    if(first<0||last<0)return;
    const chain=shortest(first,last,edges);
    for(let i=1;i<chain.length;i++){
      const u=chain[i-1],v=chain[i],key=edgeKey(u,v);
      if(edges.has(key))continue;
      yield;
      edges.set(key,clear(world,nodes[u],nodes[v]));
    }
  }
  const api={door,route,warm};globalThis.CaminhoRuas=api;
  if(typeof module!=='undefined')module.exports=api;
})();
