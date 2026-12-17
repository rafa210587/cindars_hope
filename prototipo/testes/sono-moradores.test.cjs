'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const dados=require('../aldeia-dados.js');
const aldeia=require('../aldeia.js');
require('../mundo-dados.js');
require('../interiores-programa.js');
const rotinas=require('../rotinas-cidade.js'),habitantes=require('../habitantes-animados.js');
const corpos=require('../corpos-mundo.js'),mundo=require('../mundo.js');
const roster=Object.keys(rotinas.profiles);
const state=(hour,day=1)=>({day,hour,scene:'interior',village:{
  herd:{},weather:'Chuva',quests:{mq_act3_05_fragment_of_life:{done:true}}
}});

test('cada um dos 30 moradores tem uma cama privada sem consumir vaga de hospedagem',()=>{
  const found=[],guests=[];
  for(const house of Object.keys(dados.homes)){
    const g=mundo.interiorGeo({house});
    for(const f of g.furniture.filter(p=>p.sprite==='bed')){
      if(f.name.startsWith('GuestBed_')){guests.push(f.name);continue;}
      const id=f.name.slice(4),plan=rotinas.plan(state(3),id);
      found.push(id);
      assert.equal(plan.place,house,id);
      assert.equal(plan.anchor,f.name,id);
      assert.ok(g.locked(f.room),id);
      // A cabeceira sobe na parede. Só o apoio de chão pertence à área caminhável.
      const wall=g.rectangles.find(r=>r.id===f.room);
      assert.equal(Math.round(f.y-wall.t),65,id);
      assert.ok(f.y<=wall.b-54,id+' × divisória');
      for(const dx of [-31,31])for(const dy of [-56,0]){
        assert.equal(g.roomAt((f.x+dx)/1536,(f.y+dy)/1024),f.room,id);
      }
      if(!f.support){
        const room=g.rectangles.find(r=>r.id===f.room);
        assert.ok(f.y<room.b-54&&f.y>=room.t+56,id+' × parede');
        for(const other of g.furniture.filter(p=>p!==f&&p.room===f.room)){
          const hw=other.sprite==='room_lamp'?12:39;
          assert.ok(Math.abs(f.x-other.x)>39+hw||other.y<f.y-88||f.y<other.y-other.height,id+' × '+other.name);
        }
        assert.equal(mundo.collision('interior:'+house,f.x/1536,f.y/1024),false,id);
      }
    }
  }
  assert.equal(roster.length,30);
  assert.deepEqual(found.sort(),[...roster].sort());
  assert.deepEqual(guests.sort(),['GuestBed_Inn','GuestBed_Inn_02']);
});

test('os 30 corpos passam da rotina à cama individual e retomam o expediente sem duplicação',()=>{
  const sims=new Map();
  for(const hour of [21.9,22,23,0,1.9,2,3,5.9,6,9.9,10]){
    const s=state(hour),seen=new Set(),asleep=new Set();
    for(const house of Object.keys(dados.homes)){
      s.house=house;
      const g=mundo.interiorGeo(s),free=(x,y,room)=>mundo.collision('interior:'+house,x,y,room);
      const proposed=habitantes.interior(s,hour,g,free,mundo.path);
      if(!sims.has(house))sims.set(house,corpos.criar());
      const actual=sims.get(house).resolver(proposed,{x:768,y:905},(x,y,a)=>free(x/1536,y/1024,a.privateRoom),1/30);
      for(const actor of actual.filter(p=>p.kind==='npc')){
        assert.ok(!seen.has(actor.key),actor.key);seen.add(actor.key);
        if(actor.activity!=='sleep')continue;
        const bed=g.furniture.find(p=>p.name==='bed_'+actor.key);
        assert.ok(bed,actor.key);
        assert.ok(Math.abs(bed.x-actor.x)<10&&Math.abs(bed.y-actor.y)<32,actor.key);
        assert.equal(actor.moving,false,actor.key);
        asleep.add(actor.key);
      }
    }
    for(const actor of habitantes.town(s,hour))assert.ok(!seen.has(actor.key),actor.key);
    for(const id of roster){
      const expected=rotinas.night(id)?hour>=2&&hour<10:hour>=22||hour<6;
      assert.equal(asleep.has(id),expected,id+' às '+hour);
    }
  }
});

test('sono respeita o desbloqueio da Fonte e o plantão dos anfitriões até meia-noite',()=>{
  const s=state(23);
  s.village.quests={};
  assert.equal(rotinas.plan(s,'npc_nymiriano').place,undefined);
  for(const day of Object.keys(dados.festivals)){
    const late=state(23,+day),host=rotinas.hostOnDuty(late);
    if(!host)continue;
    assert.equal(rotinas.plan(late,host[0]).route,'festival');
    assert.equal(rotinas.plan(state(3,+day+1),host[0]).activity,'sleep');
  }
});

test('o jogador continua acordado às 2h e os dois plantonistas dormem pela manhã',()=>{
  const estado=require('../estado.js');
  for(const id of ['npc_yael','npc_maelor']){
    const s=estado.novo();aldeia.init(s);s.hour=1+50/60;
    assert.equal(rotinas.plan(s,id).place,'town');
    estado.tempo(s,1/6);
    assert.equal(s.hour,2);
    estado.tempo(s,4);
    assert.equal(s.hour,6);
    const {place,activity}=rotinas.plan(s,id);
    assert.equal(activity,'sleep');
    s.scene='town';
    aldeia.act(s,'v:enter:'+place);
    assert.equal(s.house,place);assert.equal(s.scene,'interior');
    const g=mundo.interiorGeo(s),free=(x,y)=>mundo.collision('interior:'+place,x,y);
    assert.ok(habitantes.interior(s,0,g,free,mundo.path).some(a=>a.key===id&&a.activity==='sleep'));
    estado.tempo(s,4);
    assert.notEqual(rotinas.plan(s,id).activity,'sleep');
  }
});
