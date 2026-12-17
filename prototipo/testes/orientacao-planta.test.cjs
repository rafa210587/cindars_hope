'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('../mundo-dados');
require('../interiores-programa');
const world=require('../mundo');
const W=1536,H=1024;
const center=p=>({x:p.x,y:p.y-p.support.depth/2});
const pixels=p=>({x:p.x*W,y:p.y*H});
function near(a,b,tolerance=.001){
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<tolerance,JSON.stringify({a,b}));
}
function walk(scene,from,to){
  const route=world.path(scene,from,to);
  let a=pixels(from);
  for(const step of route){
    const b=pixels(step);
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/2));
    for(let i=0;i<=n;i++){
      assert.ok(world.collision(scene,(a.x+(b.x-a.x)*i/n)/W,(a.y+(b.y-a.y)*i/n)/H));
    }
    a=b;
  }
  near(a,pixels(to),16);
}

test('quatro vistas conservam centro e altura e alternam largura e profundidade sem deformação',()=>{
  const p={x:77,y:81,height:51,support:{width:60,depth:20}};
  for(const f of [1,2,3,0]){
    assert.equal(world.orientarPeca(p,f),p);
    near(center(p),{x:77,y:71});
    assert.equal(p.height,51);
    assert.equal(p.support.width,f%2?20:60);
    assert.equal(p.support.depth,f%2?60:20);
    const [x,y]=[[77,95],[53,71],[77,47],[101,71]][f];
    near(world.frentePeca(p,14),{x,y});
    near(world.frentePeca(p,14,0,true),{x:154-x,y:142-y});
  }
  assert.throws(()=>world.orientarPeca(p,4),RangeError);
  assert.equal(p.facing,0);
});

test('a planta aplica a direção do catálogo e recalcula o atendimento sem reutilizar a rota anterior',()=>{
  const house='House_Bakery',name='counter_npc_mella',scene='interior:'+house;
  const program=ProgramaInteriores[house],previous=program.facing;
  program.facing={...previous,[name]:1};
  try{
    const g=world.interiorGeo({house}),counter=g.furniture.find(p=>p.name===name);
    assert.equal(counter.facing,1);
    const c=center(counter);
    for(const f of [1,2,3,0]){
      if(counter.facing!==f)world.orientarPeca(counter,f);
      const spot=world.interiorSpots({house}).find(p=>p.furniture===name);
      const {front,back,gate,work}=g.servicePosts.npc_mella;
      near(center(counter),c);
      near(pixels(spot),pixels(front));
      near(pixels(spot),world.frentePeca(counter,14));
      near(pixels(back),world.frentePeca(counter,14,0,true));
      assert.equal(world.collision(scene,(c.x+30)/W,c.y/H),!!(f%2));
      assert.equal(world.collision(scene,c.x/W,(c.y+30)/H),!(f%2));
      walk(scene,{x:.5,y:.832},spot);
      walk(scene,back,gate);
      walk(scene,gate,work);
      walk(scene,work,back);
    }
  }finally{
    if(previous)program.facing=previous;
    else delete program.facing;
  }
});

test('o clique acompanha a vista da peça e ignora o espaço que a frente ocupava',()=>{
  const geo={house:'House_Bakery',frame:{l:0,r:200,t:0,b:200},furniture:[]};
  const p={room:'shop',name:'counter_npc_mella',x:100,y:100,support:{width:80,depth:20},approach:{x:.5,y:.7}};
  geo.furniture.push(p);
  const iso=require('../projecao-interiores').planta(geo);
  const spots=[{action:'shop_mella',furniture:p.name}],old=globalThis.GiroPecas;
  const art={[p.name]:[0,80,40]};
  try{
    globalThis.GiroPecas={size(house,item){
      assert.equal(house,geo.house);
      return item.facing%2?[20,64]:[80,40];
    }};
    for(const facing of [0,1,2,3]){
      world.orientarPeca(p,facing);
      const side=facing%2;
      assert.equal(iso.alvo(p.x,p.y-10,spots,art),spots[0]);
      assert.equal(iso.alvo(p.x+28,p.y-10,spots,art),side?undefined:spots[0]);
      assert.equal(iso.aproximar(p.x,p.y-55,art),side?p.approach:undefined);
    }
  }finally{
    if(old)globalThis.GiroPecas=old;
    else delete globalThis.GiroPecas;
  }
});

test('cama amplia o alvo de lado, enquanto estante e armário o estreitam',()=>{
  require('../moveis-vale');
  const geo={house:'House_Inn',frame:{l:0,r:200,t:0,b:200},furniture:[]};
  const iso=require('../projecao-interiores').planta(geo);
  for(const [sprite,name,dx,wider] of [['bed','GuestBed_Inn',32,true],['cupboard','book_shelf_w',17,false],['cupboard','guest_storage_01',17,false]]){
    const p={sprite,name,x:100,y:100,support:{width:46,depth:20},approach:{x:.5,y:.5}};
    geo.furniture[0]=p;
    for(const facing of [0,1,2,3]){
      world.orientarPeca(p,facing);
      assert.equal(iso.aproximar(p.x,p.y-10),p.approach);
      const hit=iso.aproximar(p.x+dx,p.y-10);
      assert.equal(hit,!!(facing%2)===wider?p.approach:undefined,name+' / '+facing);
    }
  }
});
