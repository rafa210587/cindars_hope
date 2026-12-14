(() => {
  const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d');
  const hero=new Image();hero.src='arte/personagem.png';
  const state=Estado.novo();Aldeia.init(state);state.hour=12;
  const kit=ModulosCenario,street=MobiliarioVaalara.street();
  const town=(center,player,zoom=3)=>({city:true,center,player,zoom,parts:[]});
  const scenes={
    casa:{parts:kit.home(false),center:[995,224],origin:[1006,300],scale:1,player:[1015,332],zoom:2,house:'farmhouse'},
    cais:{parts:kit.dock(),center:[997,618],origin:[0,0],scale:1,player:[1003,661],zoom:3},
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
  const gamma=Uint8ClampedArray.from({length:256},(_,i)=>255*(i/255)**.82);
  const cache=new Map();
  function sprite(key,bounds,draw,animated){
    let layer=cache.get(key);
    if(!layer){
      layer=document.createElement('canvas');layer.width=bounds[2];layer.height=bounds[3];cache.set(key,layer);
    }else if(!animated)return layer;
    const g=layer.getContext('2d',{willReadFrequently:true});
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,layer.width,layer.height);
    g.translate(-bounds[0],-bounds[1]);
    draw(kit.brush(g,{open:key===scene?open:0,house:key.house,time:stamp/1000}));
    const pixels=g.getImageData(0,0,layer.width,layer.height),data=pixels.data;
    for(let i=0;i<data.length;i+=4)if(data[i+3])for(let j=i;j<i+3;j++)data[j]=gamma[data[j]];
    g.putImageData(pixels,0,0);return layer;
  }
  function place(g,layer,x,y,scale,light,blur){
    g.save();g.imageSmoothingEnabled=true;
    g.filter='saturate(1.3) contrast(1.06) brightness('+light+') blur('+blur+'px)';
    g.drawImage(layer,x,y,layer.width*scale,layer.height*scale);g.restore();
  }
  function assembly(g,s){
    const dock=s===scenes.cais,bounds=dock?[880,506,288,272]:[-144,-212,288,272];
    const layer=sprite(s,bounds,b=>{
      for(const p of s.parts)if(s!==scene||!disabled.has(p.name))p.draw(b);
    },false);
    const [x,y]=s.origin,k=s.scale;
    place(g,layer,x+bounds[0]*k,y+bounds[1]*k,k,dock?.78:s.city?.88:.90,s.city?.45:s.zoom*.30);
    if(s.house&&(s!==scene||!disabled.has('Chaminé'))){
      const cx=x+(s.city?64:-93)*k,cy=y-(s.city?153:173)*k;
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
    return id==='casa'&&mode!=='original'?actors.filter(a=>a.x!==984*1536/1500||a.y!==302*1024/1000):actors;
  };
  FazendaVisual.overlay=function(g,get){
    if(id!=='cais'||mode==='original')return overlay(g,get);
    const bank=get('arte/fazenda/margem-do-cais.png'),yard=get('arte/fazenda/terreiro-solo.png');
    g.save();g.scale(1536/1500,1024/1000);
    if(bank)g.drawImage(bank,917,631);
    if(yard)g.drawImage(yard,475,599);
    kit.water(kit.brush(g));g.restore();
  };
  const sx=1536/1250,sy=1024/833;
  function view(){
    const [x,y]=scene.center,w=610/scene.zoom,h=280/scene.zoom;
    return {left:(x-w)*sx,right:(x+w)*sx,top:(y-h)*sy,bottom:(y+h)*sy};
  }
  function visible(p){
    const v=view();return p.x*sx<v.right&&(p.x+p.w)*sx>v.left&&p.y*sy<v.bottom&&(p.y+p.h)*sy>v.top;
  }
  CidadeComponentes.atores=(cam,get,options)=>{
    const actors=originalActors(view(),get,options);
    if(mode==='original')return actors;
    function insert(p,draw){
      actors.push({componente:{...p,tipo:'modulo',grupo:'previa'},x:p.x*sx,y:p.pe*sy,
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
      const x=Math.min(...pieces.map(q=>q.x))-10,y=Math.min(...pieces.map(q=>q.y))-12;
      const bounds=[x,y,Math.max(...pieces.map(q=>q.x+q.w))-x+10,Math.max(...pieces.map(q=>q.y+q.h))-y+10];
      insert(p,g=>place(g,sprite(item,bounds,item.draw,item.animated),x,y,1,.82,.37));
    }
    return actors;
  };
  function paint(){
    const {city,center,player,zoom}=scene,w=city?1250:1500,h=city?833:1000;
    state.scene=city?'town':'farm';
    if(map.width!==w*2){map.width=w*2;map.height=h*2;}
    const hidden=new Set();
    if(city&&mode!=='original'){
      hidden.add(scenes.cidade.building);hidden.add(scenes.renko.building);
      for(const item of shown)if(item.draw||mode==='base'||disabled.has(item.name))for(const key of item.ids)hidden.add(key);
    }
    const surface=map.getContext('2d');
    surface.save();surface.resetTransform();surface.beginPath();
    surface.rect((center[0]-600/zoom)*2-2,(center[1]-267/zoom)*2-2,2400/zoom+4,1068/zoom+4);
    surface.clip();(city?Mundo.townMap:Mundo.farmMap)(map,state,hidden);surface.restore();
    ctx.setTransform(zoom,0,0,zoom,600-center[0]*zoom,267-center[1]*zoom);
    ctx.fillStyle='#15231e';ctx.fillRect(center[0]-600/zoom,center[1]-267/zoom,1200/zoom,534/zoom);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(map,0,0,w,h);
    if(!city&&mode==='montagem')assembly(ctx,scene);
    if(mode==='base')return;
    kit.brush(ctx).shade(player[0],player[1]-2,13,4);
    PersonagemAnimado.draw(ctx,hero,...player,city?25:30,{key:'idle/down',dir:'down',frame:0,lean:0,lift:0,bend:0,turn:0});
  }
  function refresh(){
    for(const key of [...Object.keys(scenes),'original','base','montagem'])$('#'+key).setAttribute('aria-pressed',key===id||key===mode);
    const n=scene.parts.length+shown.length;
    $('aside').textContent=mode==='original'?'Cena original':mode==='base'?'Base original · módulos ocultos':(n-disabled.size)+' de '+n+' módulos';
    $('#door').hidden=!scene.house||mode!=='montagem'||disabled.has('Porta');
    $('#door').textContent=target?'Fechar porta · E':'Abrir porta · E';
    cache.delete(scene);stamp=-Infinity;
  }
  function select(next){
    scene=scenes[id=next];disabled.clear();mode='montagem';open=target=0;canvas.dataset.abertura='0';cache.clear();
    shown=scene.city?street.filter(item=>item.ids.some(key=>visible(CidadeComponentes.porId.get(key)))):[];
    const group=$('.controls');group.replaceChildren();
    for(const p of [...scene.parts,...shown]){
      const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=true;
      box.onchange=()=>{mode='montagem';if(box.checked)disabled.delete(p.name);else disabled.add(p.name);refresh();};
      label.append(box,' '+p.name);group.append(label);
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
    const dx=((e.clientX-r.left)*1200/r.width-600)/scene.zoom+scene.center[0]-x;
    const dy=((e.clientY-r.top)*534/r.height-267)/scene.zoom+scene.center[1]-y;
    if(Math.abs(dx)<21*scene.scale&&dy>-49*scene.scale&&dy<6*scene.scale)toggle();
  };
  for(const key of Object.keys(scenes))$('#'+key).onclick=()=>select(key);
  for(const key of ['original','base','montagem'])$('#'+key).onclick=()=>{mode=key;refresh();};
  $('#reset').onclick=()=>select(id);
  function frame(now){
    if(open!==target){
      const step=Math.max(0,now-last)/(scene.city?480:target?420:350);
      open=target?Math.min(1,open+step):Math.max(0,open-step);
      cache.delete(scene);canvas.dataset.abertura=String(open);
    }else if(now-stamp<100){requestAnimationFrame(frame);return;}
    last=stamp=now;paint();canvas.dataset.scene=id;canvas.dataset.mode=mode;requestAnimationFrame(frame);
  }
  hero.decode().then(()=>{
    select(id);requestAnimationFrame(frame);
    setTimeout(()=>{document.body.dataset.ready='true';},1500);
  });
})();
