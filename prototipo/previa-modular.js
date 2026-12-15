(() => {
  const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d');
  const hero=new Image();hero.src='arte/personagem.png';
  const state=Estado.novo();Aldeia.init(state);state.hour=12;
  const kit=ModulosCenario,street=MobiliarioVaalara.street();
  const town=(center,player,zoom=3)=>({city:true,center,player,zoom,parts:[]});
  function exterior(n,inside){
    const door=CidadeComponentes.porId.get('porta-Residential_'+n);
    const x=door.x+door.w/2,y=door.y+door.h;
    return {...town([x,y-32],[x+9,y+12],2.8),inside};
  }
  function annex(key,cx,y){
    const entry=FazendaVisual.portaAnexo(key),x=Math.round(entry.x*1500);
    return {parts:kit.annex(key),origin:[cx,y],scale:1,center:[cx,y-56],player:[x+11,Math.round(entry.y*1000)+6],
      zoom:2,house:key,doorX:x,annex:true};
  }
  const scenes={
    ...OficinaInteriores.scenes(),
    atelier:exterior(3,'mirela'),solar:exterior(4,'savra'),
    quintal:{parts:OficinaQuintal.parts(),center:[1048,415],player:[1113,419],zoom:2.96},
    estufa:{parts:[{name:'Demarcação da estufa'}],center:[1164,245],player:[1156,332],zoom:2.65},
    casa:{parts:kit.home(false),center:[995,224],origin:[1006,300],scale:1,player:[1015,332],zoom:2,house:'farmhouse'},
    pomar:{parts:[],center:[335,411],player:[312,463],zoom:2.4},
    lago:{parts:[],center:[1216,638],player:[1030,668],zoom:2.4},
    rio:town([192,530],[200,568],3.2),
    cais:{parts:kit.dock(),center:[997,618],origin:[0,0],scale:1,player:[1003,661],zoom:3},
    galinheiro:annex('coop',497,705),celeiro:annex('barn',622,732),
    queijaria:annex('cheese',754,731),vinicola:annex('wine',875,730),
    cidade:{...town([732,621],[735,677]),parts:kit.home(true),origin:[728,660],scale:.49,house:'House_Residential_1',building:'predio-residencia-1'},
    renko:{...town([930,625],[941,691]),parts:kit.home('shop'),origin:[929,675],scale:.53,house:'House_Residential_2',building:'predio-residencia-2'},
    curral:town([1040,576],[1042,663],2.95),horta:town([495,620],[581,636]),
    feira:town([321,396],[318,422]),praca:town([629,366],[620,403],2.7),
    oficinas:town([1025,427],[1049,445],2.7),portao:town([630,742],[627,763])
  };
  let id='casa',mode='montagem',scene=scenes.casa,disabled=new Set(),shown=[];
  let open=0,target=0,last=0,stamp=0;
  const map=document.createElement('canvas'),render=FazendaVisual.render,overlay=FazendaVisual.overlay;
  const originalActors=CidadeComponentes.atores;
  const motion=MovimentoVaalara,wind=VentoCidade.desenhar;
  const active=key=>mode==='montagem'&&motion.enabled(id,key)&&!disabled.has(motion.labels[key]);
  VentoCidade.desenhar=(g,p,draw,t,sx,sy)=>{
    if(p.tipo!=='arvore'||!active('wind'))return wind(g,p,draw,t,sx,sy);
    return motion.crown(g,p,draw,t,sx,sy);
  };
  const gamma=Uint8ClampedArray.from({length:256},(_,i)=>255*(i/255)**.82);
  const cache=new Map();
  function sprite(key,bounds,draw,animated){
    let layer=cache.get(key);
    if(!layer){
      layer=document.createElement('canvas');layer.width=bounds[2]*(key.density||1);layer.height=bounds[3]*(key.density||1);cache.set(key,layer);
    }else if(!animated)return layer;
    const g=layer.getContext('2d',{willReadFrequently:true});
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,layer.width,layer.height);
    g.scale(key.density||1,key.density||1);g.translate(-bounds[0],-bounds[1]);
    draw(kit.brush(g,{open:key===scene?open:0,house:key.house,time:stamp/1000}),disabled);
    const pixels=g.getImageData(0,0,layer.width,layer.height),data=pixels.data;
    for(let i=0;i<data.length;i+=4)if(data[i+3])for(let j=i;j<i+3;j++)data[j]=gamma[data[j]];
    g.putImageData(pixels,0,0);return layer;
  }
  function place(g,layer,x,y,scale,light,blur){
    g.save();g.imageSmoothingEnabled=true;
    g.filter='saturate(1.14) contrast(1.1) brightness('+light+') blur('+blur+'px)';
    g.drawImage(layer,x,y,layer.width*scale,layer.height*scale);g.restore();
  }
  function assembly(g,s){
    const dock=s===scenes.cais,bounds=dock?[880,506,288,272]:[-144,-212,288,272];
    const layer=sprite(s,bounds,b=>{
      for(const p of s.parts)if(s!==scene||!disabled.has(p.name))p.draw(b);
    },false);
    const [x,y]=s.origin,k=s.scale;
    place(g,layer,x+bounds[0]*k,y+bounds[1]*k,k,dock?.81:s.city?.84:.88,s.city?.78:s.zoom*.36);
    if(s.parts.some(p=>p.name==='Chaminé')&&(s!==scene||!disabled.has('Chaminé'))){
      const cx=x+(s.city?64:s.annex?-20:-93)*k,cy=y-(s.city?153:s.annex?138:173)*k;
      g.save();
      for(let j=0;j<7;j++){
        const f=(stamp/3100+j/7)%1;
        g.fillStyle='rgba(224,215,190,'+(.32*(1-f))+')';g.beginPath();
        g.arc(cx+k*f*(15+5*Math.sin(stamp/860+f*5)),cy-33*k*f,k*(1.8+4*f),0,2*Math.PI);g.fill();
      }
      g.restore();
    }
  }
  // Os adaptadores só existem nesta página. Preservar a ordenação do motor pelos pés.
  FazendaVisual.render=function(...args){
    const actors=render(...args);
    if(mode!=='original'&&['casa','quintal','estufa'].includes(id)){
      OficinaQuintal.adapt(actors,id,disabled,mode,stamp/1000);
    }
    if(scene.annex&&mode!=='original'){
      for(const s of Object.values(scenes).filter(s=>s.annex)){
        const actor=actors.find(a=>Math.abs(a.y-s.origin[1]*1024/1000)<.01&&a.height>90);
        if(actor)actor.draw=g=>{
          if(mode==='base'&&scene===s)return;
          g.save();g.scale(1536/1500,1024/1000);assembly(g,s);g.restore();
        };
      }
      // No original, a cerca usa uma folha e uma segunda passagem de oclusão.
      // A nova peça desenha os dois trechos com o vão da porteira já aberto.
      return actors.filter(a=>!(a.x===535*1536/1500&&a.y===742*1024/1000)
        &&!(a.x===516.5*1536/1500&&a.y===746*1024/1000));
    }
    return id==='casa'&&mode!=='original'?actors.filter(a=>a.x!==984*1536/1500||a.y!==302*1024/1000):actors;
  };
  FazendaVisual.overlay=function(g,get){
    if(id!=='cais'||mode==='original')return overlay(g,get);
    // O vale só fornece as tábuas na passagem de overlay. Conservar todas as
    // camadas de solo e a margem, omitindo apenas a madeira substituída.
    overlay(g,key=>key==='referencias/vale.webp'?emptyDeck:get(key));
    g.save();g.scale(1536/1500,1024/1000);
    kit.water(kit.brush(g));g.restore();
  };
  const emptyDeck=document.createElement('canvas');
  emptyDeck.width=emptyDeck.height=1;
  const sx=1536/1250,sy=1024/833;
  function view(){
    const [x,y]=scene.center,w=610/scene.zoom,h=280/scene.zoom;
    return {left:(x-w)*sx,right:(x+w)*sx,top:(y-h)*sy,bottom:(y+h)*sy};
  }
  function visible(p){
    const v=view();return p.x*sx<v.right&&(p.x+p.w)*sx>v.left&&p.y*sy<v.bottom&&(p.y+p.h)*sy>v.top;
  }
  CidadeComponentes.atores=(cam,get,options)=>{
    if(mode==='original')return originalActors(view(),get,options);
    // O filtro de peças pertence aos atores. Nunca envie os IDs ao terreno.
    const ocultos=new Set(options.ocultos);
    for(const s of [scenes.cidade,scenes.renko])ocultos.add(s.building);
    for(const item of shown)if(item.draw||mode==='base'||disabled.has(item.name))
      for(const key of item.ids)ocultos.add(key);
    const actors=originalActors(view(),get,{...options,ocultos});
    for(const actor of actors){
      const p=actor.componente,draw=actor.draw;
      if(p.id==='arvore-urbana-20'&&p.x===50&&p.y===485){
        // Compensação visual local até a margem de pedra, sem salvar um novo layout.
        const dx=155-(p.x+p.w/2),dy=512-p.pe;
        actor.x+=dx*sx;actor.y+=dy*sy;actor.depthY=actor.y;
        actor.componente={...p,x:p.x+dx,y:p.y+dy,pe:p.pe+dy};
        actor.draw=g=>{g.save();g.translate(dx*sx,dy*sy);draw(g);g.restore();};
      }
      const effect=p.id==='fonte-central'&&active('jets')?motion.jets:
        p.id==='agua-lago-do-moinho'&&active('flow')?motion.flow:null;
      if(effect)actor.draw=g=>{
        draw(g);g.save();g.scale(sx,sy);effect(g,stamp/1000,true);g.restore();
      };
    }
    function insert(p,draw){
      actors.push({componente:{...p,tipo:'modulo',grupo:'previa'},x:p.x*sx,y:p.pe*sy,depthY:(p.profundidade??p.pe)*sy,
        draw(g){g.save();g.scale(sx,sy);draw(g);g.restore();}});
    }
    for(const s of [scenes.cidade,scenes.renko]){
      const p=CidadeComponentes.porId.get(s.building);
      if(visible(p)&&(s!==scene||mode!=='base'))insert(p,g=>assembly(g,s));
    }
    for(const item of shown){
      if(!item.draw||mode==='base'||disabled.has(item.name))continue;
      const pieces=item.ids.map(key=>CidadeComponentes.porId.get(key));
      const p=pieces.reduce((a,b)=>a.pe>b.pe?a:b);
      const pad=item.padding??10;
      const x=Math.min(...pieces.map(q=>q.x))-pad,y=Math.min(...pieces.map(q=>q.y))-pad-2;
      const bounds=[x,y,Math.max(...pieces.map(q=>q.x+q.w))-x+pad,Math.max(...pieces.map(q=>q.y+q.h))-y+pad];
      insert(p,g=>place(g,sprite(item,bounds,item.draw,item.animated),x,y,1/(item.density||1),item.density?.83:.79,.79));
    }
    return actors;
  };
  function paint(){
    if(scene.room)return OficinaInteriores.paint(ctx,map,state,scene,mode,disabled,hero,stamp/1000);
    const {city,center,player,zoom}=scene,w=city?1250:1500,h=city?833:1000;
    state.scene=city?'town':'farm';
    if(map.width!==w*2){map.width=w*2;map.height=h*2;}
    const surface=map.getContext('2d');
    surface.save();surface.resetTransform();surface.beginPath();
    surface.rect((center[0]-600/zoom)*2-2,(center[1]-267/zoom)*2-2,2400/zoom+4,1068/zoom+4);
    surface.clip();(city?Mundo.townMap:Mundo.farmMap)(map,state,new Set());surface.restore();
    ctx.setTransform(zoom,0,0,zoom,600-center[0]*zoom,267-center[1]*zoom);
    ctx.fillStyle='#15231e';ctx.fillRect(center[0]-600/zoom,center[1]-267/zoom,1200/zoom,534/zoom);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(map,0,0,w,h);
    if(!city){
      if(active('jets'))motion.jets(ctx,stamp/1000,false);
      if(active('flow'))motion.flow(ctx,stamp/1000,false);
    }
    if(!city&&scene.origin&&!scene.annex&&mode==='montagem')assembly(ctx,scene);
    if(mode==='base')return;
    kit.brush(ctx).shade(player[0],player[1]-2,13,4);
    PersonagemAnimado.draw(ctx,hero,...player,city?25:30,{key:'idle/down',dir:'down',frame:0,lean:0,lift:0,bend:0,turn:0});
  }
  const controls=()=>[...scene.parts,...motion.controls(id),...shown.flatMap(p=>p.parts?p.parts.map(name=>({name,owner:p})):p)];
  function refresh(){
    for(const key of [...Object.keys(scenes),'original','base','montagem'])$('#'+key)?.setAttribute('aria-pressed',key===id||key===mode);
    $('#salas').value=scene.room?id:'';
    const destination=scene.returnTo||scene.inside||({casa:'lar',cidade:'sylveth',renko:'loja'})[id];
    $('#inside').hidden=!destination;
    $('#inside').textContent=scene.room?'Voltar ao exterior':'Ver interior';
    $('#inside').onclick=()=>location.hash=destination;
    const modules=controls(),n=modules.length;
    $('aside').textContent=mode==='original'?'Cena original':mode==='base'?'Base original · módulos ocultos':modules.filter(p=>!disabled.has(p.name)).length+' de '+n+' módulos';
    $('#door').hidden=!scene.house||mode!=='montagem'||disabled.has('Porta');
    $('#door').textContent=target?'Fechar porta · E':'Abrir porta · E';
    cache.delete(scene);stamp=-Infinity;
  }
  for(const {id,key,label} of OficinaBairros.catalog){
    $('#salas').add(new Option(label,id));
    const door=EnderecosCidade.byId[key],x=door.x*1250,y=door.y*833;
    scenes['rua-'+id]={...town([x,y-49],[x+9,y],2.8),inside:id};
  }
  function select(next){
    scene=scenes[id=next];disabled.clear();mode='montagem';open=target=0;canvas.dataset.abertura='0';cache.clear();
    shown=scene.city?street.filter(item=>item.ids.some(key=>visible(CidadeComponentes.porId.get(key)))):[];
    const group=$('.controls');group.replaceChildren();
    for(const p of controls()){
      const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=true;
      box.onchange=()=>{
        mode='montagem';
        if(box.checked)disabled.delete(p.name);else disabled.add(p.name);
        if(p.owner)cache.delete(p.owner);
        refresh();
      };
      label.append(box,' '+p.name);group.append(label);
      if(p.children?.length){
        const list=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent=p.children.length===1?'1 peça':p.children.length+' peças';
        list.append(summary);group.append(list);
        for(const item of p.children){
          const tag=document.createElement('label'),check=document.createElement('input');
          check.type='checkbox';check.checked=true;
          check.onchange=()=>{
            mode='montagem';
            if(check.checked)disabled.delete(item.part);else disabled.add(item.part);
            refresh();
          };
          tag.append(check,' '+item.part.split(' · ').at(-1)+' · '+OficinaBairros.label(item));list.append(tag);
        }
      }
    }
    refresh();
  }
  function toggle(){
    if($('#door').hidden)return;
    target=1-target;last=performance.now();refresh();
  }
  $('#door').onclick=toggle;
  document.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)toggle();});
  canvas.onclick=e=>{
    if(!scene.house)return;
    const r=canvas.getBoundingClientRect(),[x,y]=scene.origin;
    const dx=((e.clientX-r.left)*1200/r.width-600)/scene.zoom+scene.center[0]-(scene.doorX??x);
    const dy=((e.clientY-r.top)*534/r.height-267)/scene.zoom+scene.center[1]-y;
    if(Math.abs(dx)<21*scene.scale&&dy>-49*scene.scale&&dy<6*scene.scale)toggle();
  };
  $('#salas').onchange=e=>{if(e.target.value)location.hash=e.target.value;};
  for(const key of Object.keys(scenes))if($('#'+key))$('#'+key).onclick=()=>{
    if(location.hash!=='#'+key)location.hash=key;
    else select(key);
  };
  for(const key of ['original','base','montagem'])$('#'+key).onclick=()=>{mode=key;refresh();};
  $('#reset').onclick=()=>select(id);
  function frame(now){
    if(open!==target){
      const step=Math.max(0,now-last)/(scene.city?480:target?420:350);
      open=target?Math.min(1,open+step):Math.max(0,open-step);
      cache.delete(scene);canvas.dataset.abertura=String(open);
    }else if(now-stamp<50){requestAnimationFrame(frame);return;}
    last=stamp=now;paint();canvas.dataset.scene=id;canvas.dataset.mode=mode;requestAnimationFrame(frame);
  }
  const fromHash=()=>Object.hasOwn(scenes,location.hash.slice(1))?location.hash.slice(1):'casa';
  window.addEventListener('hashchange',()=>select(fromHash()));
  hero.decode().then(()=>{
    select(fromHash());requestAnimationFrame(frame);
    setTimeout(()=>{document.body.dataset.ready='true';},1500);
  });
})();
