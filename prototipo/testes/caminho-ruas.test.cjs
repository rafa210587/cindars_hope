'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const world=require('../mundo.js'),routines=require('../rotinas-cidade.js');
const residents=require('../habitantes-animados.js'),roads=require('../caminho-ruas.js');
const state=hour=>({scene:'town',day:1,hour,village:{quests:{mq_act3_05_fragment_of_life:{done:true}}}});
const townDoors=world.places.town.filter(p=>p.area.startsWith('door:House_'));
const key=p=>p.x+','+p.y;
function auditor(){
  const edges=new Set();
  const tracked={...world,path(){assert.fail('A cidade original não deve precisar da malha completa');}};
  return function verify(a,b,label){
    const points=roads.route(tracked,a,b);
    assert.ok(points.length,label+' sem rota');
    assert.deepEqual(points[0],{x:a.x,y:a.y},label+' origem');
    assert.deepEqual(points.at(-1),{x:b.x,y:b.y},label+' destino');
    for(let j=1;j<points.length;j++){
      const p=points[j-1],q=points[j],len=Math.hypot(q.x-p.x,q.y-p.y);
      assert.ok(len>0,label+' passo nulo');
      const id=[key(p),key(q)].sort().join('/');
      if(edges.has(id))continue;
      edges.add(id);
      const n=Math.ceil(len*3);
      for(let i=0;i<=n;i++){
        const x=p.x+(q.x-p.x)*i/n,y=p.y+(q.y-p.y)*i/n;
        assert.ok(world.collision('town',x/1536,y/1024),label+' obstáculo em '+[x,y]);
      }
    }
  };
}

test('as soleiras reais dos 24 endereços se conectam nos dois sentidos',()=>{
  const verify=auditor();
  assert.equal(townDoors.length,24);
  for(const p of townDoors){
    const a=roads.door(p.area.slice(5));
    assert.deepEqual(a,{x:p.x*1536,y:p.y*1024});
    assert.ok(world.collision('town',p.x,p.y));
    for(const q of townDoors)verify(a,roads.door(q.area.slice(5)),p.area+' → '+q.area);
  }
  assert.equal(roads.door('House_Inexistente'),null);
});

test('os 30 moradores podem retornar de cada turno à soleira de seu dormitório',()=>{
  const verify=auditor(),ids=Object.keys(routines.profiles),sampled=new Set();
  assert.equal(ids.length,30);
  const homes=new Map(ids.map(id=>[id,roads.door(routines.plan(state(3),id).place)]));
  for(const hour of [6,8,9,12,15,16,18,19,21,23]){
    const s=state(hour);
    for(const id of ids){
      const place=routines.plan(s,id).place;
      if(!place?.startsWith('House_'))continue;
      verify(roads.door(place),homes.get(id),id+' '+hour+'h');
      sampled.add(id);
    }
    for(let t=0;t<30;t+=2)for(const actor of residents.town(s,t)){
      if(!homes.has(actor.key))continue;
      verify(actor,homes.get(actor.key),actor.key+' '+hour+'h');
      sampled.add(actor.key);
    }
  }
  assert.deepEqual([...sampled].sort(),ids.sort());
});

test('Tovin pode interromper a ronda das 6h e voltar para casa em qualquer trecho',()=>{
  const s=state(6),home=roads.door(routines.plan(state(3),'npc_tovin').place);
  const verify=auditor();
  for(let i=0;i<300;i++){
    const actor=residents.town(s,i/10).find(a=>a.key==='npc_tovin');
    assert.ok(actor);
    verify(actor,home,'Tovin aos '+i/10+' s');
  }
});

test('o cache evita novas consultas por quadro, não expõe mutações e respeita mudança de revisão',()=>{
  let probes=0,closed=false;
  const w={...world,collision(...args){probes++;return !closed&&world.collision(...args);}};
  const start=roads.door('House_Temple'),end=roads.door('House_GateKeeper');
  const first=roads.route(w,start,end),cost=probes;
  assert.ok(first.length>1&&cost<5000);
  first[0].x=0;first.pop();
  for(let i=0;i<100;i++){
    const path=roads.route(w,start,end);
    assert.deepEqual(path[0],start);assert.deepEqual(path.at(-1),end);
  }
  assert.equal(probes,cost);
  const original=globalThis.CidadeComponentes;
  try{
    globalThis.CidadeComponentes={revisao:original.revisao+1};
    closed=true;assert.deepEqual(roads.route(w,start,end),[]);
  }finally{globalThis.CidadeComponentes=original;}
});

test('ponto inválido ou rua cortada não cria teletransporte sobre o obstáculo',()=>{
  const a=roads.door('House_Inn'),b=roads.door('House_Temple');
  let calls=0;
  const w={collision:(scene,x,y)=>x<.215||x>.225,path:()=>{calls++;return [ {x:b.x/1536,y:b.y/1024} ];}};
  assert.deepEqual(roads.route(w,a,b),[]);assert.equal(calls,1);
  assert.deepEqual(roads.route(w,null,b),[]);
  assert.deepEqual(roads.route(w,{x:NaN,y:0},b),[]);
});
