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

test('plantas compactas preservam a escala do piso e os apoios dentro das salas',()=>{
  for(const [house,source] of Object.entries(InterioresMundo)){
    const id=house.slice(6),g=world.interiorGeo({house});
    assert.deepEqual(g.layout.rooms.map(r=>r[0]),source.rooms.map(r=>r[0]),id);
    const area=g.rectangles.reduce((sum,r)=>sum+(r.r-r.l)*(r.b-r.t),0);
    assert.ok(Math.abs(area-(g.frame.r-g.frame.l)*(g.frame.b-g.frame.t))<.01,id);
    assert.ok(g.layout.size[0]<InterioresMundo[house].size[0],id);
    assert.equal(g.layout.size[1],InterioresMundo[house].size[1],id);
    for(const item of g.furniture.filter(p=>p.support)){
      const room=g.rectangles.find(r=>r.id===item.room),half=item.support.width/2;
      const label=id+' / '+item.name;
      assert.ok(item.x-half>=room.l&&item.x+half<=room.r,label);
      assert.ok(item.y<=room.b&&item.y-item.support.depth>=room.t-.01,label);
      if(item.y-item.support.depth>room.t+12)continue;
      for(const gap of g.gaps.filter(v=>!v.vertical&&Math.abs(v.line-room.t)<.01))
        assert.ok(item.x+half<=gap.a||item.x-half>=gap.b,label+' · passagem');
      for(const door of g.doors.filter(d=>Math.abs(d.y-room.t)<.01))
        assert.ok(Math.abs(item.x-door.x)>=half+21,label+' · porta');
    }
  }
});
test('acervo de cada salão preserva a função do local',()=>{
  const pieces=id=>world.interiorGeo({house:'House_'+id}).furniture;
  assert.equal(pieces('Chamber').filter(p=>p.name.startsWith('council_chair_')).length,8);
  assert.equal(pieces('GateKeeper').filter(p=>p.sprite==='bed'||p.acervo==='cot').length,3);
  assert.deepEqual(pieces('MarketHall').filter(p=>p.name.startsWith('display_table_')).map(p=>p.acervo).sort(),['cheese','produce']);
  const smith=pieces('Blacksmith'),x=name=>smith.find(p=>p.name===name).x;
  assert.ok(Math.abs(x('decor_heat_zone')-x('Station_Forge'))<70);
});

test('o banho só abre para o corredor e o biombo resguarda a banheira',()=>{
  const g=world.interiorGeo({house:'House_Inn'});
  const bath=g.rectangles.find(r=>r.id==='bath'),hall=g.rectangles.find(r=>r.id==='corridor');
  const openings=g.gaps.filter(v=>v.vertical?
    (v.line===bath.l||v.line===bath.r)&&v.a<bath.b&&v.b>bath.t:
    (v.line===bath.t||v.line===bath.b)&&v.a<bath.r&&v.b>bath.l);
  assert.equal(openings.length,1);
  const [entry]=openings;
  assert.ok(entry.vertical&&entry.line===hall.l&&entry.line===bath.r);
  const tub=g.furniture.find(p=>p.name==='bath_tub'),screen=g.furniture.find(p=>p.name==='privacy_screen');
  assert.ok(tub.x<screen.x&&screen.x<entry.line&&tub.y<screen.y);
  assert.ok(!g.doors.some(d=>d.from==='bath'));
});
