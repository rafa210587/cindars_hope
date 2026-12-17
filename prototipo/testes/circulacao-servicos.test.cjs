'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');require('../interiores-programa.js');
const world=require('../mundo.js');
test('a circulação dos 13 balcões permite caminhar da rua ao posto de trabalho nos dois sentidos',()=>{
  let homes=0,counters=0;
  const W=1536,H=1024;
  function walk(scene,start,end,label){
    const steps=world.path(scene,start,end);let a=start;
    for(const b of [...steps,end]){
      const length=Math.hypot((b.x-a.x)*W,(b.y-a.y)*H);
      if(b===end)assert.ok(length<26,label+' sem aproximação');
      const n=Math.max(1,Math.ceil(length/3));
      for(let i=0;i<=n;i++){
        const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
        assert.ok(world.collision(scene,x,y),label+' trecho bloqueado');
      }
      a=b;
    }
  }
  for(const house of Object.keys(InterioresMundo)){
    homes++;const g=world.interiorGeo({house}),scene='interior:'+house;
    const desks=g.furniture.filter(f=>f.name.startsWith('counter_'));
    assert.equal(Object.keys(g.servicePosts).length,desks.length,house);
    for(const desk of desks){
      counters++;const id=desk.name.slice(8),{front,gate,back,work}=g.servicePosts[id];
      assert.ok(front.y*H>desk.y&&back.y*H<desk.y-desk.support.depth,id);
      assert.ok(Math.abs(gate.x*W-desk.x)>desk.fixture.width/2+10,id);
      const stops=[{x:.5,y:.863},front,gate,back,work];for(let i=1;i<stops.length;i++){
        walk(scene,stops[i-1],stops[i],id);walk(scene,stops[i],stops[i-1],id);
      }
    }
  }
  assert.equal(homes,24);assert.equal(counters,13);
});

test('a nave tem passagem contínua entre os bancos e os fundos da padaria ficam alcançáveis',()=>{
  const temple=world.interiorGeo({house:'House_Temple'});
  const nave=temple.rectangles.find(r=>r.id==='nave'),pews=temple.furniture.filter(p=>p.fixture?.type==='pew');
  assert.equal(pews.length,8);
  assert.equal(new Set(pews.map(p=>p.y)).size,4);
  for(const p of pews){
    assert.equal(world.collision('interior:House_Temple',p.x/1536,(p.y-6)/1024),false);
    for(const x of [nave.l+78,nave.r-78])assert.equal(world.collision('interior:House_Temple',x/1536,p.y/1024),true);
  }
  const x=(nave.l+nave.r)/2;
  for(let y=pews[0].y-20;y<nave.b+5;y+=3)for(const dx of [-24,0,24])
    assert.equal(world.collision('interior:House_Temple',(x+dx)/1536,y/1024),true);
  const house='House_Bakery',g=world.interiorGeo({house}),oven=g.furniture.find(f=>f.name==='oven'),back=g.servicePosts.npc_mella.back,work=g.servicePosts.npc_mella.work;
  const ovens=g.furniture.filter(p=>p.fixture?.type==='oven');
  assert.equal(ovens.length,2);
  assert.equal(ovens[0].y,ovens[1].y);
  assert.ok(Math.abs(ovens[0].x-ovens[1].x)>=80);
  assert.equal(oven.fixture.type,'oven');assert.ok(oven.fixture.width>70&&oven.fixture.height>52);
  assert.ok(world.path('interior:'+house,back,work).length>0);
  assert.equal(g.roomAt(work.x,work.y),'bakery');
});
