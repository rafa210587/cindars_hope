'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
require('../mundo-dados.js');
require('../interiores-programa.js');
const world=require('../mundo.js');
const dist=(a,b)=>Math.hypot((a.x-b.x)*1536,(a.y-b.y)*1024);

function verifyWalk(scene,start,end,label){
  const route=world.path(scene,start,end);
  let a=start;
  for(const b of route){
    const n=Math.max(1,Math.ceil(dist(a,b)/2));
    for(let i=0;i<=n;i++){
      const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
      assert.ok(world.collision(scene,x,y),label+' · obstáculo em '+[x,y]);
    }
    a=b;
  }
  assert.ok(dist(a,end)<24,label+' · restaram '+Math.round(dist(a,end))+' px');
  return a;
}

for(const house of Object.keys(InterioresMundo)){
  test(house+' · entrar, alcançar cada destino público e retornar à soleira',()=>{
    const g=world.interiorGeo({house}),spots=world.interiorSpots({house}),scene='interior:'+house;
    assert.deepEqual(spots.filter(p=>p.action).map(p=>p.furniture).sort(),Object.keys(g.program.actions||{}).sort());
    assert.deepEqual(spots.filter(p=>p.waypoint).map(p=>p.area.slice(5)).sort(),g.rectangles.filter(r=>!g.locked(r.id)).map(r=>r.id).sort());
    for(const room of g.rectangles.filter(r=>g.locked(r.id))){
      assert.equal(world.collision(scene,(room.l+room.r)/3072,(room.t+room.b)/2048),false,room.id+' particular');
    }
    const entry={x:.5,y:.832},exit=spots.find(p=>p.area==='leave');
    for(const p of spots){
      const label=p.furniture||p.area;
      const stop=verifyWalk(scene,entry,p,label);
      if(p.waypoint)assert.equal(g.roomAt(stop.x,stop.y),p.area.slice(5));
      verifyWalk(scene,stop,exit,label+' · saída');
    }
  });
}
