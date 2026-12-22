'use strict';
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade'),D=require('../aldeia-dados');
const F=require('../familia-vaalara'),H=require('../historias-vaalara');
const pip='npc_pip',lio='npc_liora',prefix='v:residents:say:story_';
function start(id){
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=id==='npc_nymiriano'?86:id==='npc_maelor'?71:15;
  v.treeSeed=17;
  v.quests.mq_act1_00.done=true;
  if(s.day>=71)v.quests.mq_act3_04_warden_of_silence={done:true};
  if(s.day>=86){v.quests.mq_act3_05_fragment_of_life={done:true};s.adv.fragments=['water','memory','life'];}
  v.romance[id]={stage:3,talk:0,gift:0,day:10};
  v.friend[id]=150;
  if(id===lio){v.stories={song:{day:5,answer:'beat'}};v.chainLog.sq_liora_1={done:true};}
  if(id==='npc_maelor')v.chainLog.sq_maelor_3={done:true};
  return s;
}
function load(s){
  let raw;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(structuredClone(s),'teste',store),'save');
  const copy=E.carregar('teste',store);assert.ok(copy,'load');return copy;
}
function meet(s,id,days=1){
  const v=s.village;
  s.scene='town';s.house=null;
  if(days)V.advanceHours(s,24*days+6-s.hour);
  v.visitor=null;s.hour=R.night(id)?21:12;
  const p=R.plan(s,id);
  if(p.place?.startsWith('House_'))V.act(s,'v:enter:'+p.place);
  else s.scene=p.place;
  v.chosen=id;v.node=null;
}
function available(s,key){
  return V.actions(s,'residents').some(a=>a.id===prefix+key&&!a.disabled);
}
function play(s,key,answer){
  assert.ok(available(s,key),key+' day '+s.day+' '+s.scene+' '+s.house);
  const prompt=V.act(s,prefix+key);
  assert.equal(V.info(s,'residents')[1],prompt);
  assert.ok(available(s,key+'_'+answer),key+'_'+answer);
  const result=V.act(s,prefix+key+'_'+answer);
  assert.equal(V.info(s,'residents')[1],result);
  assert.equal(s.village.stories[key].answer,answer);
  assert.ok(!available(s,key));
}
function night(s,key){
  s.scene='farm';s.house=null;s.hour=21;
  assert.ok(V.actions(s,'bed').find(a=>a.id==='v:bed:family_'+key),key);
  const answer=V.act(s,'v:bed:family_'+key);
  assert.ok(answer.length>12);
  assert.ok(!V.actions(s,'bed').some(a=>a.id.startsWith('v:bed:family_')));
  assert.equal(load(s).village.daily.familyNight,key);
}
function fever(s,answer){
  const copy=structuredClone(s);
  copy.village.quests.mq_act4_02_the_jailer={done:true};
  meet(copy,lio);assert.ok(!F.next(copy,lio));
  play(copy,'fever',answer);
  assert.ok(load(copy));
}
for(const id of D.romanceable){
  let s=start(id);
  const li=id===lio;
  const wedding=li?'vows':'wedding_'+id;
  meet(s,id);
  s.village.romance[id].stage=2;assert.ok(!available(s,wedding));
  s.village.romance[id].stage=3;
  if(id==='npc_alaric'){
    V.act(s,prefix+wedding);V.act(s,prefix+wedding+'_back');assert.ok(!H.married(s.village,id));
  }
  play(s,wedding,li?'kitchen':id==='npc_savra'?'town':'home');
  assert.ok(V.info(s,'residents').includes('Casamento'));
  const weddingDay=s.day;
  if(li){meet(s,id);play(s,'morning','quiet');}
  meet(s,id);
  if(id==='npc_savra'){
    s.village.weather='Sol';assert.match(F.prompt(s.village,'habit_'+id)[0],/Se chover/);
    s.village.weather='Chuva';assert.equal(F.prompt(s.village,'habit_'+id),undefined);
    s.village.weather='Sol';
  }
  play(s,'habit_'+id,li?'b':'a');
  meet(s,id);play(s,'album_'+id,'habit');
  assert.ok(H.anniversary({...s,day:weddingDay+112},id));
  night(s,'book');s=load(s);
  meet(s,id);
  const two=structuredClone(s);play(two,'plan1_'+id,'no');meet(two,id,30);
  assert.ok(!F.next(load(two),id)&&!F.child(two.village,1));
  play(s,'plan1_'+id,'yes');
  meet(s,id,6);assert.ok(!available(s,'welcome1_'+id));
  meet(s,id);const cancel=structuredClone(s);play(cancel,'welcome1_'+id,'no');
  assert.ok(!F.child(load(cancel).village,1));
  play(s,'welcome1_'+id,li?'sing':'rock');
  if(li)fever(s,'baby');
  night(s,'cradle');
  meet(s,pip);play(s,'stamp1','foot');
  s=load(s);meet(s,id,26);assert.ok(!available(s,'play1_'+id));
  meet(s,id);play(s,'play1_'+id,'again');
  night(s,'tale');meet(s,pip);play(s,'mail1','picture');
  if(li){
    fever(s,'child');
    meet(s,id);play(s,'plan2_'+id,'yes');meet(s,id,7);play(s,'welcome2_'+id,'sing');
    meet(s,pip);play(s,'stamp2','hand');meet(s,id,27);play(s,'play2_'+id,'draw');
    night(s,'siblings');meet(s,pip);play(s,'mail2','lunch');
    const v=s.village;v.quests.mq_act3_05_fragment_of_life={done:true};v.flags.liora_morta=true;
    assert.ok(!F.next(s,id));assert.ok(!H.anniversary({...s,day:weddingDay+112},id));
    assert.ok(!H.valid({...v.stories,welcome1_npc_liora:{day:2,answer:'rock'}},s.day));
  }
  assert.ok(load(s));console.log(id,'OK');
}
const shared=start('npc_alaric'),v=shared.village;
meet(shared,'npc_alaric');play(shared,'wedding_npc_alaric','town');
v.romance.npc_savra={stage:3,talk:0,gift:0,day:10};
meet(shared,'npc_savra');assert.ok(!available(shared,'wedding_npc_savra'));
meet(shared,'npc_alaric');play(shared,'share_npc_alaric','yes');
meet(shared,'npc_savra');play(shared,'wedding_npc_savra','home');
assert.ok(load(shared));console.log('Consentimento OK');
