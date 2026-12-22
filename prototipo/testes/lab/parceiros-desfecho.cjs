'use strict';
const assert=require('node:assert/strict');
require('./preparo.cjs');
const E=require('../../estado'),V=require('../../aldeia'),R=require('../../rotinas-cidade'),D=require('../../aldeia-dados');
const action='v:residents:say:couple';
function meet(s,id,hour){
  s.hour=hour;
  const p=R.plan(s,id);
  s.house=p.place?.startsWith('House_')?p.place:null;
  s.scene=s.house?'interior':p.place;
  s.village.chosen=id;s.village.node=null;
}
function available(s){
  return V.actions(s,'residents').some(a=>a.id===action&&!a.disabled);
}
function speak(s){
  assert.ok(available(s),JSON.stringify([s.village.chosen,s.hour,s.scene,s.house]));
  const line=V.act(s,action);
  assert.equal(V.info(s,'residents')[1],line);
  return line;
}
function reload(s){
  let raw;
  const storage={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(structuredClone(s),'par',storage));
  const copy=E.carregar('par',storage);assert.ok(copy);return copy;
}
const seen=new Set();
for(const id of D.romanceable){
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=215;v.treeSeed=17;v.visitor=null;
  v.quests.mq_act1_00.done=true;
  v.quests.mq_act3_05_fragment_of_life={done:true,finishedDay:85};
  s.adv.fragments=['water','memory','life'];
  if(id==='npc_maelor')v.chainLog.sq_maelor_3={done:true};
  v.friend[id]=150;
  const hour=R.night(id)?21:12;
  meet(s,id,hour);
  v.continuity.book='open';
  assert.ok(!available(s));
  v.romance[id]={stage:1,talk:0,gift:0,day:90};
  assert.ok(!available(s));
  v.romance[id].stage=2;
  const published=speak(s);seen.add(published);
  v.continuity.book='sealed';
  const privateLine=speak(s);seen.add(privateLine);
  v.quests.mq_act4_02_the_jailer={done:true};
  assert.ok(!available(s));
  v.quests.mq_act4_03_vel_karaum={done:true};
  v.romance[id].stage=3;
  v.stories={[id==='npc_liora'?'vows':'wedding_'+id]:{answer:id==='npc_liora'?'kitchen':'home',day:100}};
  v.epilogue={day:210,letter:'next'};s.adv.ending='protect';
  meet(s,id,hour);assert.equal(speak(s),privateLine);
  v.epilogue.council='next';
  for(const end of ['protect','seal','use']){
    s.adv.ending=end;
    meet(s,id,R.night(id)?11:7);
    const before=R.plan(s,id),line=speak(s);seen.add(line);
    assert.deepEqual(R.plan(s,id),before);
    const loaded=reload(s);meet(loaded,id,hour);
    assert.equal(speak(loaded),line);
    loaded.scene=loaded.scene==='town'?'farm':'town';
    assert.ok(!available(loaded));
    assert.ok(!V.info(loaded,'residents').includes(line));
  }
  const last=V.info(s,'residents')[1];
  s.hour=R.night(id)?3:23;
  assert.equal(R.plan(s,id).activity,'sleep',id);
  assert.ok(!V.info(s,'residents').includes(last));
  assert.ok(!available(s),id);
  if(id==='npc_savra'){
    v.rescue={lost:id,partner:id,resolved:210};
    meet(s,id,hour);assert.ok(!available(s));
  }
}
assert.equal(seen.size,D.romanceable.length*5);
console.log('Dia 215, semente 17 ·',seen.size,'falas distintas, recarga dos três finais, sono, crise, ausência e rota sem casal OK');
