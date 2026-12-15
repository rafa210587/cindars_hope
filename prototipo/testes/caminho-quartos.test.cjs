'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
require('../interiores-programa.js');
const mundo=require('../mundo.js'),rotinas=require('../rotinas-cidade.js'),caminho=require('../caminho-quartos.js');
const profiles=Object.keys(rotinas.profiles);
const state={hour:3,day:1,village:{quests:{mq_act3_05_fragment_of_life:{done:true}}}};

function walk(points,free,description){
  assert.ok(points.length>=2,description);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.33));
    for(let j=0;j<=n;j++){
      const x=a.x+dx*j/n,y=a.y+dy*j/n;
      if(!free(x,y))assert.fail(description+' bloqueado em '+x+','+y);
    }
  }
}

for(const id of profiles)test(id+' atravessa a própria porta entre a soleira e a cama nos dois sentidos',()=>{
  const house=rotinas.plan(state,id).place,g=mundo.interiorGeo({house}),route=caminho.route(g,id);
  assert.ok(route,id);
  const {points,bed,door}=route;
  assert.equal(bed.name,'bed_'+id);
  assert.ok(g.doors.includes(door)&&g.furniture.includes(bed));
  assert.equal(door.id,bed.room);
  assert.deepEqual(points[0],{x:768,y:g.frame.b});
  assert.deepEqual(points.at(-1),{x:bed.x,y:bed.y+12});
  assert.equal(points.filter(p=>p.x===door.x&&p.y===door.y).length,1);
  const scene='interior:'+house;
  const publicFloor=(x,y)=>mundo.collision(scene,x/1536,y/1024);
  const free=(x,y)=>caminho.clear(g,id,x,y);
  assert.ok(free(door.x,door.y));
  assert.ok(!publicFloor(door.x,door.y));
  assert.ok(!caminho.clear(g,'visitante',door.x,door.y));
  assert.ok(!free(door.x-12,door.y)&&!free(door.x+12,door.y));
  assert.ok(!publicFloor(bed.x,bed.y+12));
  for(const d of g.doors)if(d!==door)assert.equal(free(d.x,d.y),false);
  walk(points,free,id+' ida');
  walk([...points].reverse(),free,id+' volta');
  const approach=points.at(-4);
  walk(points.slice(0,-3),publicFloor,id+' área pública');
  const post=g.servicePosts[id];
  for(const [name,p] of Object.entries(post||{})){
    const position={x:p.x*1536,y:p.y*1024};
    for(const [a,b] of [[position,approach],[approach,position]]){
      const path=caminho.publicRoute(g,a,b);
      assert.deepEqual(path[0],a);
      assert.deepEqual(path.at(-1),b);
      walk(path,publicFloor,id+' '+name);
    }
  }
});

test('a rota pública nunca entra em dormitórios nem atribui chaves a visitantes',()=>{
  assert.equal(profiles.length,30);
  const g=mundo.interiorGeo({house:'House_Inn'}),entry={x:768,y:g.frame.b};
  assert.equal(caminho.route(g,'npc_renko'),null);
  for(const door of g.doors){
    const target={x:door.x,y:door.y-12*door.side};
    assert.deepEqual(caminho.publicRoute(g,entry,target),[]);
    assert.deepEqual(caminho.publicRoute(g,target,entry),[]);
  }
});
