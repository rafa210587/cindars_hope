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
    for(const item of g.furniture){
      if(item.sprite==='cupboard'||['personal_archive','decor_specimens'].includes(item.name)){
        const room=g.rectangles.find(r=>r.id===item.room);
        const id=house+'/'+item.name;
        assert.ok(Math.abs(item.y-item.support.depth-room.t)<.01,id+' · fundo no rodapé');
        if(room.t===g.frame.t){
          assert.ok(g.windows.every(w=>Math.abs(w.x-item.x)>=65),id+' · janela livre');
        }else{
          // Um rodapé contínuo pode ser formado por duas divisórias adjacentes.
          const half=Math.max(24,item.support.width/2);
          for(let x=item.x-half;x<=item.x+half;x++){
            assert.ok(g.walls.some(w=>w.top==null&&w.y===room.t&&x>=w.x1&&x<=w.x2),id+' · vão livre');
          }
          assert.ok(g.doors.every(d=>d.y!==room.t||Math.abs(d.x-item.x)>60),id+' · porta livre');
        }
      }
      if(g.locked(item.room)||!item.support)continue;
      const label=item.room+'/'+item.name;
      assert.ok(item.approach,label);
      const stop=verifyWalk(scene,entry,item.approach,label);
      assert.equal(g.roomAt(stop.x,stop.y),item.room,label);
      const dy=stop.y*1024-item.y;
      assert.ok(dy>0&&dy<32,label+' · acesso frontal');
      assert.ok(Math.abs(stop.x*1536-item.x)<item.support.width/2+11,label);
      verifyWalk(scene,stop,exit,label+' · volta');
    }
    for(const p of spots){
      const label=p.furniture||p.area;
      const stop=verifyWalk(scene,entry,p,label);
      if(p.waypoint)assert.equal(g.roomAt(stop.x,stop.y),p.area.slice(5));
      verifyWalk(scene,stop,exit,label+' · saída');
    }
  });
}
