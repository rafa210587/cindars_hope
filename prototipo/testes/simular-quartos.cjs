'use strict';
const assert=require('node:assert/strict');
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

function verifyResident(id,house,g){
  const route=caminho.route(g,id);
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
}

// A planta é comum à casa. Permissão e caminho são individuais.
function simulate(){
  assert.equal(profiles.length,30);
  const houses=new Map(),errors=[];
  for(const id of profiles){
    const house=rotinas.plan(state,id).place;
    try{
      if(!houses.has(house))houses.set(house,mundo.interiorGeo({house}));
      verifyResident(id,house,houses.get(house));
    }catch(error){
      error.message=id+' em '+house+' — '+error.message;
      errors.push(error);
    }
  }
  if(errors.length)throw new AggregateError(errors,errors.map(e=>e.message).join('\n'));
  const inn=houses.get('House_Inn');
  assert.ok(inn);
  assert.equal(caminho.route(inn,'npc_renko'),null);
  let doors=0;
  for(const [house,g] of houses){
    const entry={x:768,y:g.frame.b};
    for(const door of g.doors){
      const target={x:door.x,y:door.y-12*door.side};
      const label=house+' / '+door.id;
      assert.ok(Number.isFinite(target.y),label);
      assert.deepEqual(caminho.publicRoute(g,entry,target),[],label);
      assert.deepEqual(caminho.publicRoute(g,target,entry),[],label);
      doors++;
    }
  }
  return {moradores:profiles.length,casas:houses.size,portas:doors};
}
module.exports=simulate;
if(require.main===module)console.log(simulate());
