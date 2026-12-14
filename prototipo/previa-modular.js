(() => {
  const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d');
  const hero=new Image();hero.src='arte/personagem.png';
  const state=Estado.novo();Aldeia.init(state);state.hour=12;
  const kit=ModulosCenario;
  const scenes={
    casa:{parts:kit.home(false),center:[995,224],origin:[1006,300],scale:1,player:[1015,332],zoom:2},
    cais:{parts:kit.dock(),center:[997,618],origin:[0,0],scale:1,player:[1003,661],zoom:3},
    cidade:{parts:kit.home(true),center:[732,621],origin:[728,658],scale:.49,player:[745,673],zoom:3}
  };
  let id='casa',mode='montagem',scene=scenes.casa,disabled=new Set();
  const map=document.createElement('canvas'),render=FazendaVisual.render,overlay=FazendaVisual.overlay;
  // Curva da arte HD aplicada somente à camada transparente da montagem.
  const gamma=Uint8ClampedArray.from({length:256},(_,i)=>255*(i/255)**.82);
  function acabamento(g){
    const pixels=g.getImageData(0,0,g.canvas.width,g.canvas.height),data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      if(!data[i+3])continue;
      for(let j=i;j<i+3;j++)data[j]=gamma[data[j]];
    }
    g.putImageData(pixels,0,0);
  }
  // Adaptadores restritos ao documento de prévia. O mundo e os saves da campanha não são abertos.
  FazendaVisual.render=function(...args){
    const actors=render(...args);
    return id==='casa'&&mode!=='original'?actors.filter(a=>a.x!==984*1536/1500||a.y!==302*1024/1000):actors;
  };
  FazendaVisual.overlay=function(g,get){
    if(id!=='cais'||mode==='original')return overlay(g,get);
    // Manter a margem exposta, sem os acessos da versão original.
    const bank=get('arte/fazenda/margem-do-cais.png'),yard=get('arte/fazenda/terreiro-solo.png');
    g.save();g.scale(1536/1500,1024/1000);
    if(bank)g.drawImage(bank,917,631);
    if(yard)g.drawImage(yard,475,599);
    kit.water(kit.brush(g));
    g.restore();
  };
  function paint(){
    const city=id==='cidade',w=city?1250:1500,h=city?833:1000;
    state.scene=city?'town':'farm';
    if(map.width!==w*2){map.width=w*2;map.height=h*2;}
    const hidden=new Set();
    if(city&&mode!=='original'){hidden.add('predio-residencia-1');hidden.add('porta-Residential_1');}
    (city?Mundo.townMap:Mundo.farmMap)(map,state,hidden);
    const {center,origin,scale,parts,player,zoom}=scene;
    ctx.setTransform(zoom,0,0,zoom,600-center[0]*zoom,267-center[1]*zoom);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(map,0,0,w,h);
    if(mode==='montagem'){
      const layer=document.createElement('canvas');
      layer.width=288;layer.height=272;
      const g=layer.getContext('2d'),b=kit.brush(g);
      const [ox,oy]=id==='cais'?[880,506]:[-144,-212];
      g.translate(-ox,-oy);
      for(const p of parts)if(!disabled.has(p.name))p.draw(b);
      acabamento(g);
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      const light=id==='cais'?.78:id==='cidade'?.88:.90;
      ctx.filter='saturate(1.3) contrast(1.06) brightness('+light+') blur('+(zoom*.30)+'px)';
      ctx.drawImage(layer,origin[0]+ox*scale,origin[1]+oy*scale,layer.width*scale,layer.height*scale);
      ctx.restore();
    }
    if(mode==="base")return;
    kit.brush(ctx).shade(player[0],player[1]-2,13,4);
    PersonagemAnimado.draw(ctx,hero,...player,city?25:30,{key:'idle/down',dir:'down',frame:0,lean:0,lift:0,bend:0,turn:0});
  }
  function refresh(){
    document.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn.id===id||btn.id===mode));
    $('aside').textContent=mode==='original'?'Cena original':mode==='base'?'Base original · módulos ocultos':(scene.parts.length-disabled.size)+' de '+scene.parts.length+' módulos';
    paint();
  }
  function select(next){
    scene=scenes[id=next];disabled.clear();mode='montagem';
    const group=$('.controls');group.replaceChildren();
    for(const p of scene.parts){
      const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=true;
      box.onchange=()=>{mode='montagem';if(box.checked)disabled.delete(p.name);else disabled.add(p.name);refresh();};
      label.append(box,' '+p.name);group.append(label);
    }
    refresh();
  }
  for(const key of Object.keys(scenes))$('#'+key).onclick=()=>select(key);
  for(const key of ['original','base','montagem'])$('#'+key).onclick=()=>{mode=key;refresh();};
  $('#reset').onclick=()=>select(id);
  hero.decode().then(()=>{
    select(id);
    // As dependências do mapa são carregadas em ondas conforme o motor monta os atores.
    const timer=setInterval(paint,200);
    setTimeout(()=>{clearInterval(timer);paint();document.body.dataset.ready='true';},1600);
    document.addEventListener('load',()=>requestAnimationFrame(paint),true);
    for(const key of ['casa','cais','cidade'])$('#'+key).addEventListener('click',()=>{
      for(const ms of [100,350,650,1200])setTimeout(paint,ms);
    });
  });
})();

