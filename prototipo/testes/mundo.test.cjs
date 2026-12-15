'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../mundo-dados.js');
require('../habitantes-animados.js');
require('../combate-animado.js');
require('../ambiente-animado.js');
const {places, collision, path:route,interiorGeo,interiorSpots} = require('../mundo.js');

const meters = (a,b)=>Math.hypot(1536*(a.x-b.x),1024*(a.y-b.y));
test('o recuo da rua de oficinas se liga à malha urbana nos dois sentidos',()=>{
  const niche={x:957/1250,y:414.826/833},services=places.town.find(p=>p.area==='services');
  for(const [start,end] of [[niche,services],[services,niche]]){
    const steps=route('town',start,end);
    assert.ok(steps.length&&meters(steps.at(-1),end)<.01);
    let from=start;
    for(const to of steps){
      const samples=Math.ceil(meters(from,to)*2);
      for(let i=1;i<=samples;i++){
        const t=i/samples;
        assert.ok(collision('town',from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t));
      }
      from=to;
    }
  }
});
test('as cinco soleiras de jardim e curral permitem virar para cada lado sem atravessar os apoios pintados',()=>{
  const {byId}=require('../enderecos-cidade.js');
  for(const [id,left,right,front] of [['Residential_1',12,15,15],['AnimalYard',26,23,16],
      ['Manor',25,25,22],['Dagna',25,25,13],['Residential_2',24,24,12]]){
    const start=byId[id];
    for(const [dx,dy,length] of [[-1,0,left],[1,0,right],[0,1,front]]){
      for(let n=0;n<=length;n++)assert.ok(collision('town',start.x+dx*n/1250,start.y+dy*n/833),id);
    }
  }
  for(const [x,y] of [[1094,586],[729,566],[897,580],[928,580],[932,710]]){
    assert.equal(collision('town',x/1250,y/833),false,[x,y].join(','));
  }
});
test('a viela de Renko alcança os fundos pelo lado do poço sem atravessar a horta',()=>{
  const {pathBehindRenko,byId}=require('../enderecos-cidade.js');
  const shop=byId.Residential_2;
  assert.deepEqual(pathBehindRenko[0],[shop.x,shop.y]);
  for(const [px,py] of [[994,653],[958,648],[865,642]])assert.equal(collision('town',px/1250,py/833),false);
  for(let i=0;i<pathBehindRenko.length;i++){
    const a=pathBehindRenko[i],b=pathBehindRenko[(i+1)%pathBehindRenko.length];
    for(let k=0;k<=20;k++)assert.ok(collision('town',a[0]+(b[0]-a[0])*k/20,a[1]+(b[1]-a[1])*k/20));
  }
  const rear={x:938/1250,y:584/833};
  for(const [from,to] of [[shop,rear],[rear,shop]]){
    const steps=route('town',from,to);assert.ok(steps.length>0);
    assert.ok(meters(steps.at(-1),to)<16);
    assert.ok(steps.some(p=>p.x*1250>=1002&&p.y*833<676&&p.y*833>631));
  }
});
function expectReachable(scene,start,target) {
  const chain=route(scene,start,target);
  const last=chain.at(-1)||start;
  assert.ok(meters(last,target)<32,scene+' → '+target.area+' deve alcançar a interação');
  for(const step of chain)assert.ok(collision(scene,step.x,step.y),scene+' atravessou obstáculo');
}

test('caminhada até cada marco e cada fachada nas quatro áreas',()=>{
  const origin={x:.502,y:.8};
  for(const [scene,points] of Object.entries(places)){
    for(const spot of points)expectReachable(scene,origin,spot);
  }
  const ids=places.town.map(p=>p.area).filter(v=>v.startsWith('door:')).map(v=>v.slice(5)).sort();
  assert.deepEqual(ids,Object.keys(InterioresMundo).sort());
});

test('da soleira dos 24 imóveis até cada sala pública e cada posto identificado no programa',()=>{
  const ids=Object.keys(InterioresMundo);
  assert.equal(ids.length,24);
  for(const id of ids){
    const scene='interior:'+id,start={x:.5,y:.832},g=interiorGeo({house:id}),spots=interiorSpots({house:id});
    assert.equal(spots.filter(p=>p.waypoint).length,g.rectangles.filter(r=>!g.locked(r.id)).length,id);
    assert.deepEqual(spots.filter(p=>p.action).map(p=>p.action).sort(),Object.values(g.program.actions).map(a=>a[1]).sort(),id);
    for(const room of g.rectangles.filter(r=>g.locked(r.id)))assert.equal(collision(scene,(room.l+room.r)/3072,(room.t+room.b)/2048),false);
    for(const spot of spots)expectReachable(scene,start,spot);
  }
});

test('cada fachada devolve à mesma soleira ao sair de um interior recarregado',()=>{
  const A=require('../aldeia.js');
  for(const door of places.town.filter(p=>p.area.startsWith('door:'))){
    const id=door.area.slice(5);
    let s={scene:'town',x:door.x,y:door.y,day:1,hour:12,hp:100,energy:100,mana:100,gold:100,bag:{}};
    A.init(s);
    for(let hour=0;hour<24&&s.village.door!==id;hour++){
      s.hour=hour;A.act(s,'v:door:'+id);
    }
    assert.equal(s.village.door,id);
    A.act(s,'v:cross:'+id);assert.equal(s.house,id);assert.ok(collision('interior:'+id,s.x,s.y));
    for(const pose of [undefined,{x:-1,y:.6}]){
      const old=JSON.parse(JSON.stringify(s));old.village.returnPose=pose;
      A.init(old);A.act(old,'v:leave');assert.equal(meters(old,door),0,id);
    }
    s=JSON.parse(JSON.stringify(s));A.init(s);A.act(s,'v:leave');
    assert.equal(s.scene,'town');assert.equal(s.village.door,null);assert.equal(meters(s,door),0);
    assert.ok(collision('town',s.x,s.y),id);
  }
});

test('as águas e bordas seguram o jogador',()=>{
  assert.equal(collision('farm',.78,.70),false);
  assert.equal(collision('town',.158,.765),false);
  assert.equal(collision('cave',.01,.50),false);
  assert.equal(collision('interior:House_Inn',.5,.98),false);
});

test('a rota contorna a bacia e as paredes inclusive entre dois pontos da malha',()=>{
  const cx=634/1250,cy=359/833;
  const routes=[['town',{x:cx,y:cy+.055},{x:cx,y:cy-.055}]];
  for(const id of Object.keys(InterioresMundo)){
    const scene='interior:'+id;
    for(const target of interiorSpots({house:id}))routes.push([scene,{x:.5,y:.832},target]);
  }
  for(const [scene,start,end] of routes){
    let prev=start;
    for(const step of route(scene,start,end)){
      if(collision(scene,prev.x,prev.y))
        for(let i=1;i<=8;i++)assert.ok(collision(scene,prev.x+(step.x-prev.x)*i/8,prev.y+(step.y-prev.y)*i/8),scene);
      prev=step;
    }
    assert.ok(meters(prev,end)<32);
  }
  assert.equal(collision('town',cx,cy),false);
  assert.equal(collision('farm',.66,.27),false);
});

test('na pousada a cama, a cadeira e o balcão têm apoio físico na base da própria figura',()=>{
  const id='House_Inn',geo=interiorGeo({house:id});
  for(const [name,sprite] of [['GuestBed_Inn','bed'],['seat_01','chair'],['counter_npc_orlan','table']]){
    const p=geo.furniture.find(f=>f.name===name);
    assert.equal(p.sprite,sprite);assert.ok(p.support.depth>5);
    assert.equal(collision('interior:'+id,p.x/1536,(p.y-p.support.depth/2)/1024),false);
  }
});

test('sequências usam somente quadros inteiros dentro das folhas locais',()=>{
  const pages=new Set();
  for(const [name,frames] of Object.entries(QuadrosMundo)){
    assert.ok(frames.length,name);
    for(const [sheet,x,y,w,h] of frames){
      pages.add(sheet);
      assert.ok(Number.isInteger(sheet)&&w>0&&h>0&&x>=0&&y>=0&&x+w<=1024&&y+h<=1024,name);
    }
  }
  for(const page of pages)assert.ok(fs.existsSync(path.resolve(__dirname,'..','arte','sprites-'+page+'.png')));
  for(const dir of ['left','right','up','down'])assert.ok(QuadrosMundo['walk/'+dir].length>=4);
});

test('rota aberta antes do primeiro frame após continuar chega e abre a interação',()=>{
  const original={};
  for(const key of ['window','requestAnimationFrame','cancelAnimationFrame','Image'])original[key]=Object.getOwnPropertyDescriptor(globalThis,key);
  let tick,clock=0,opened,state={scene:'farm',x:.5,y:.6,day:1,hour:8};
  const listener={addEventListener(){},removeEventListener(){}};
  const noop=()=>{};
  const ctx=new Proxy({measureText:()=>({width:32}),createRadialGradient:()=>({addColorStop:noop})},{get:(obj,key)=>obj[key]??noop});
  const canvas={...listener,style:{},width:640,height:400,clientWidth:640,clientHeight:400,
    getContext:()=>ctx,getBoundingClientRect:()=>({width:640,height:400,left:0,top:0})};
  let world;
  try{
    globalThis.window=listener;globalThis.Image=class {};
    globalThis.requestAnimationFrame=f=>{tick=f;return 1;};globalThis.cancelAnimationFrame=noop;
    world=Mundo.mount(canvas,{state:()=>state,blocked:()=>false,open:id=>{opened=id;},near:noop,action:noop,travel:noop});
    for(let repeat=0;repeat<2;repeat++){
      state={...state,x:.5,y:.6};opened=null;
      assert.equal(world.walkTo('plots'),true);
      // A segunda caminhada usa quadros de um segundo com o mesmo destino.
      const interval=repeat?1000:17;
      for(let i=0;i<(repeat?12:600)&&!opened;i++){clock+=interval;tick(clock);}
      assert.equal(opened,'plots');
    }
  }finally{
    world?.stop();
    for(const [key,descriptor] of Object.entries(original)){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
    }
  }
});
test('plantas urbanas projetam a profundidade e conservam toda a mobília sem cruzar bases',()=>{
  for(const [house,layout] of Object.entries(InterioresMundo)){
    const g=interiorGeo({house}),dx=g.X(1)-g.X(0),dy=g.Y(0)-g.Y(1);
    assert.ok(dx>dy&&dy/dx>=.70&&dy/dx<=.80,house+' projeção do piso');
    assert.deepEqual(g.furniture.filter(p=>!p.supplemental).map(p=>p.name).sort(),layout.props.map(p=>p[0]).sort(),house);
    assert.ok(g.windows.every(w=>w.x>g.frame.l&&w.x<g.frame.r&&w.y<g.frame.t),house);
    for(const [i,a] of g.furniture.entries())for(const b of g.furniture.slice(i+1)){
      if(a.room!==b.room||!a.support||!b.support)continue;
      const x=Math.min(a.x+a.support.width/2,b.x+b.support.width/2)-Math.max(a.x-a.support.width/2,b.x-b.support.width/2);
      const y=Math.min(a.y,b.y)-Math.max(a.y-a.support.depth,b.y-b.support.depth);
      assert.ok(x<=3||y<=3,house+' : '+a.name+' / '+b.name);
    }
  }
  const orcs=interiorGeo({house:'House_CarvalhoTorto'}),home=interiorGeo({house:'House_GateKeeper'});
  assert.ok(orcs.furniture.find(p=>p.sprite==='bed').height>home.furniture.find(p=>p.sprite==='bed').height);
});

test('24 soleiras acompanham folhas distintas, fachadas bloqueiam os pés e o cais do moinho encontra a margem',()=>{
  const {entries,bases}=require('../enderecos-cidade.js');
  assert.equal(new Set(entries.map(e=>e.leaf.join(','))).size,24);
  for(const entry of entries){
    const [x,y,w,h]=entry.leaf;
    const spot=places.town.find(p=>p.area==='door:House_'+entry.id);
    assert.ok(Math.abs(spot.x*1250-(x+w/2))<1e-6,entry.id);
    const step=spot.y*833-(y+h);
    assert.ok(step>=5&&step<=20,entry.id);
    assert.ok(collision('town',spot.x,spot.y),entry.id);
  }
  for(const [l,t,r,b] of bases)assert.equal(collision('town',(l+r)/2500,(t+b)/1666),false);
  assert.ok(collision('town',190/1250,524/833));
  assert.equal(collision('town',300/1250,603/833),false);
  assert.equal(collision('town',300/1250,641/833),false);
});

test('cada entrada interna acompanha a escala da respectiva folha exterior e bloqueia as laterais da escada',()=>{
  const W=1536,H=1024,entries=require('../enderecos-cidade.js').entries;
  for(const entry of entries){
    const scene='interior:House_'+entry.id,g=interiorGeo({house:'House_'+entry.id});
    assert.ok(entry.leaf[3]*H*require('../avenidas-cidade.js').scale/833>=42,entry.id);
    assert.equal(g.threshold,Math.round(entry.leaf[2]*W/1250*52/42),entry.id);
    const y=(g.frame.b+8)/H;
    assert.equal(collision(scene,.5,y),true,entry.id);
    for(const side of [-1,1])assert.equal(collision(scene,.5+side*(g.threshold/2+2)/W,y),false,entry.id);
  }
});
