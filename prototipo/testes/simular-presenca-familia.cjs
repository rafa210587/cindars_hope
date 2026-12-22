'use strict';
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade'),D=require('../aldeia-dados');
require('../mundo-dados');
const P=require('../presenca-familia'),F=require('../familia-vaalara'),W=require('../mundo'),B=require('../corpos-mundo');
function setup(id){
  const s=E.novo(),v=s.village;
  Object.assign(s,{scene:'farm',day:215,hour:R.night(id)?11:7,x:1006/1500,y:.286});
  Object.assign(v,{weather:'Sol',treeSeed:17,visitor:null,lastDay:s.day,farmHouseDoor:true});
  v.quests.mq_act1_00.done=true;
  v.quests.mq_act3_05_fragment_of_life={done:true,finishedDay:85};
  s.adv.fragments=['water','memory','life'];
  if(id==='npc_maelor')v.chainLog.sq_maelor_3={done:true};
  v.romance[id]={stage:3,talk:0,gift:0,day:1};
  v.stories={
    [id==='npc_liora'?'vows':'wedding_'+id]:{answer:id==='npc_liora'?'kitchen':'home',day:15},
    ['habit_'+id]:{answer:'a',day:16},['album_'+id]:{answer:'habit',day:17},
    ['plan1_'+id]:{answer:'yes',day:18},['welcome1_'+id]:{answer:'rock',day:25},
    ['play1_'+id]:{answer:'draw',day:54},['plan2_'+id]:{answer:'yes',day:90},['welcome2_'+id]:{answer:'sing',day:97}
  };
  for(const entry of Object.values(v.stories))entry.day+=112;
  v.romance[id].day+=112;
  return s;
}
function run(s,inside,count){
  const terrain=W.farmNav(s),free=(x,y)=>W.collision(terrain,x/1500,y/1000),bodies=B.criar();
  const pilot=inside?{x:1006*1.024,y:292*1.024,rx:4,ry:2}:{x:1006*1.024,y:360*1.024,rx:4,ry:2};
  let actors;
  for(let frame=0;frame<96;frame++){
    const a=P.actors(s,frame/10,inside,free);
    assert.equal(a.length,count,JSON.stringify([s.hour,inside,a.map(x=>x.key)]));
    actors=bodies.resolver(a,pilot,(x,y)=>free(x/1.024,y/1.024),.1);
    assert.equal(actors.length,count);
    for(const actor of actors){
      if(actor.child&&actor.moving)assert.ok(Number.isFinite(actor.passada)||frame===0);
      assert.ok(free(actor.x/1.024,actor.y/1.024));
      assert.ok(B.passagem(actor,actor,actors,actor.bodyId));
    }
  }
  return actors;
}
for(const id of D.romanceable){
  const s=setup(id),v=s.village;
  assert.equal(R.plan(s,id).family,'cabin',id);
  const a=run(s,true,3);
  assert.equal(a.filter(p=>p.baby).length,1);
  assert.equal(a.filter(p=>p.child&&!p.baby).length,1);
  assert.equal(a.filter(p=>p.key===id).length,1);
  v.chosen=id;assert.ok(V.actions(s,'residents').some(a=>a.id==='v:residents:talk'),id);
  assert.ok(F.care(s,1)&&F.care(s,2));
  s.hour=R.night(id)?17:8;
  assert.equal(R.plan(s,id).family,'yard',id);
  run(s,false,2);run(s,true,1);
  v.weather='Chuva';run(s,true,3);run(s,false,0);
  s.hour=R.night(id)?21:12;
  assert.deepEqual(R.plan(s,id),R.basePlan(s,id));
  const late=R.night(id),sleep=late?2:22;
  s.hour=late?1.99:21.99;
  assert.notEqual(R.plan(s,id).activity,'sleep');
  if(late)assert.ok(R.open(s,id));
  s.hour=sleep;
  const withoutVows=structuredClone(s);
  delete withoutVows.village.stories;
  assert.notEqual(R.plan(withoutVows,id).place,'farm');
  assert.equal(R.plan(s,id).family,'cabin',id);
  const asleep=run(s,true,3);
  assert.ok(asleep.every(p=>p.asleep));
  assert.ok(asleep.find(p=>p.key===id).bedside);
  const beds=actors=>actors.filter(a=>a.child).map(a=>[a.key,a.x,a.y]);
  if(!late){
    s.hour=6;
    assert.deepEqual(beds(run(s,true,3)),beds(asleep));
    s.hour=sleep;
  }
  assert.equal(asleep.filter(p=>p.key===id).length,1);
  assert.ok(!R.open(s,id));
  assert.ok(!V.actions(s,'residents').some(a=>a.id==='v:residents:talk'&&!a.disabled));
  s.hour=late?9:5;assert.equal(R.plan(s,id).activity,'sleep');
  s.hour=late?10:6;assert.equal(R.plan(s,id).family,'cabin');
  assert.notEqual(R.plan(s,id).activity,'sleep');
  if(id==='npc_thalindra'){
    v.encounters={copia:s.day};s.hour=22;assert.notEqual(R.plan(s,id).activity,'sleep');
    s.hour=23;assert.equal(R.plan(s,id).family,'cabin');
    s.day++;s.hour=6;assert.equal(R.plan(s,id).activity,'sleep');
  }
  console.log(id,'OK');
}
const s=setup('npc_savra'),v=s.village;
for(const homes of [[],['expansion'],['kitchen'],['pantry']]){
  v.homesBuilt=homes;run(s,true,3);
}
v.invitations={npc_savra:{state:'accepted',day:s.day}};assert.ok(!R.plan(s,'npc_savra').family);
v.invitations={};
v.quests.mq_act4_03_vel_karaum={done:true};v.rescue={lost:'npc_savra'};
run(s,true,2);assert.ok(!R.plan(s,'npc_savra').place);
s.day+=28;s.hour=13;
assert.ok(run(s,true,2).every(a=>!a.baby));
assert.match(F.care(s,1),/mapa/);assert.match(F.care(s,2),/meia/);
const duo=setup('npc_savra');
duo.village.romance.npc_alaric={stage:3,day:118,talk:0,gift:0};
duo.village.stories.share_npc_savra={answer:'yes',day:140};
duo.village.stories.wedding_npc_alaric={answer:'town',day:143};
run(duo,true,4);duo.hour=23;assert.ok(run(duo,true,4).every(a=>a.asleep));duo.hour=8;run(duo,false,3);
duo.day+=28;run(duo,false,4);
duo.day=Number(Object.keys(D.festivals)[0]);assert.ok(!R.plan(duo,'npc_savra').family);
console.log('Casas, convite, ausência, irmãos, dois pares e festival OK');
