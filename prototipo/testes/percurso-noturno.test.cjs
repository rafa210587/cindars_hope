'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');require('../interiores-programa');
const world=require('../mundo'),R=require('../rotinas-cidade'),H=require('../habitantes-animados');
const Q=require('../caminho-quartos'),C=require('../corpos-mundo'),P=require('../percurso-noturno');
const state=hour=>({scene:'town',day:1,hour,village:{herd:{},quests:{mq_act3_05_fragment_of_life:{done:true}}}});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const coords=a=>({x:a.x,y:a.y});
const scale=place=>place==='town'?1.75:1;
function clear(place,actor,x,y){
  if(place==='town')return world.collision('town',x/1536,y/1024);
  if(actor.restAmount!=null)return true;
  return Q.clear(world.interiorGeo({house:place}),actor.key,x,y);
}
// Simular juntos os moradores de cada mapa com o resolvedor físico da campanha.
for(const [hour,going,night] of [[22,true,false],[6,false,false],[0,true,true],[10,false,true]]){
  test('Percurso coletivo às '+hour+'h, sem saltos e sem bloqueios',()=>{
    const s=state((hour||24)-.15),run=P.create(world),dt=1/25;
    const expected=Object.keys(R.profiles).filter(id=>R.night(id)===night);
    const result=new Map(),crowds=new Map();
    run.update(s,10,dt,[]);s.hour=hour;if(hour===0)s.day++;
    for(let frame=0;frame<2500;frame++){
      run.update(s,10+frame*dt,dt,[]);
      const byPlace=new Map();
      for(const [id,j] of run.active){
        if(!result.has(id))result.set(id,{room:false,street:false,bed:false,walked:0,house:j.house});
        const r=result.get(id);
        if(j.angle>.95){if(j.leaf===j.door)r.room=true;else r.street=true;}
        if(j.rest>.99)r.bed=true;
        if(!byPlace.has(j.place))byPlace.set(j.place,[]);
        byPlace.get(j.place).push(P.pose(j,frame*dt));
      }
      for(const [place,actors] of byPlace){
        if(!crowds.has(place))crowds.set(place,C.criar(scale(place)));
        const actual=crowds.get(place).resolver(actors,{x:0,y:0},(x,y,a)=>clear(place,a,x,y),dt);
        for(const a of actual){
          const r=result.get(a.key);
          if(r.prev&&r.place===place){
            const step=dist(a,r.prev);
            assert.ok(step<=55*dt/scale(place)+.01,a.key+' salto '+step+' '+place+' '+frame);
            r.walked+=step;
          }
          if(r.place&&place!==r.place)assert.ok(r.street,a.key+' mudou de mapa sem porta');
          assert.ok(clear(place,a,a.x,a.y),a.key+' fora da malha '+place);
          r.prev=coords(a);r.place=place;
        }
        run.commit({scene:place==='town'?'town':'interior',house:place},actual);
      }
      if(!run.active.size&&!run.waiting.size)break;
    }
    assert.deepEqual([...run.active.values()].map(j=>[j.id,j.place,j.i,coords(j),j.steps[j.i]]),[]);
    assert.deepEqual([...result.keys()].sort(),expected.sort());
    for(const [id,r] of result){
      assert.ok(r.bed&&r.room&&r.walked>30,id+' sem completar a caminhada, porta ou cama');
      const destination=R.presence(s,id).place;
      assert.equal(r.place,going?r.house:destination,id);
      if(going){
        const bed=Q.route(world.interiorGeo({house:r.house}),id).bed;
        assert.ok(dist(r.prev,{x:bed.x+5,y:bed.y-bed.height*.32})<1,id);
      }
      console.log(id,hour,Math.round(r.walked),r.street?'rua':'interno');
    }
  });
}
for(const [hour,ids] of [[18,['npc_liora','npc_tibbet']],[19,['npc_gurd','npc_hund']]]){
  test('Chegada antecipada ao salão às '+hour+'h',()=>{
    const run=P.create(world),s=state(hour-.1),dt=.04,doors=new Set(),inside=new Set(),rooms=new Map();
    run.update(s,0,dt,[]);s.hour=hour;
    for(let i=0;i<1800;i++){
      run.update(s,i*dt,dt,[]);
      const groups=new Map();
      for(const j of run.active.values()){
        if(j.place==='town'&&j.angle>.95)doors.add(j.id);
        if(j.place===j.house)inside.add(j.id);
        if(!groups.has(j.place))groups.set(j.place,[]);
        groups.get(j.place).push(P.pose(j,i*dt));
      }
      for(const [place,group] of groups){
        if(!rooms.has(place))rooms.set(place,C.criar(scale(place)));
        const actors=rooms.get(place).resolver(group,{x:0,y:0},(x,y,a)=>clear(place,a,x,y),dt);
        run.commit({scene:place==='town'?'town':'interior',house:place},actors);
      }
      if(!run.active.size&&!run.waiting.size)break;
    }
    assert.deepEqual([...run.active.keys()],[]);
    for(const id of ids)assert.ok(doors.has(id)&&inside.has(id),id);
  });
}

test('Pip espera a soleira ocupada e continua quando o jogador sai',()=>{
  const s=state(21.9),run=P.create(world),dt=.04,crowd=C.criar(1.75);
  const door=require('../caminho-ruas').door('House_Pip');
  const pilot={...door,rx:8/1.75,ry:4/1.75};
  let blocked=0,entered=false;
  run.update(s,1,dt,[]);s.hour=22;
  for(let frame=0;frame<1800;frame++){
    run.update(s,1+frame*dt,dt,[]);
    const j=run.active.get('npc_pip');
    if(!j)continue;
    if(j.place!=='town'){entered=true;break;}
    const poses=crowd.resolver([P.pose(j,frame*dt)],pilot,(x,y,a)=>clear('town',a,x,y),dt);
    run.commit(s,poses);
    if(dist(j,door)<13&&blocked<75){
      assert.equal(j.angle,0);
      if(++blocked===75)pilot.x+=50;
    }
  }
  assert.equal(blocked,75);assert.ok(entered);
});

test('voltar da prévia noturna ao meio-dia não inicia uma travessia de quarto',()=>{
  const run=P.create(world),s=state(23);
  run.update(s,0,.04,[]);
  s.hour=12;
  run.update(s,1,.04,[]);
  assert.equal(run.active.size,0);
  assert.equal(run.waiting.size,0);
});
