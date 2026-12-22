'use strict';
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade'),M=require('../encontros-moradores'),D=require('../aldeia-dados');
const L=M.life,finish='v:quests:finish:'+L.crisis;
const roles={npc_liora:'npc_gruta',npc_alaric:'npc_velorin',npc_savra:'npc_eiran',npc_thalindra:'npc_maelor'};
const seed=()=>{
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=113;s.hour=12;s.scene='town';v.weather='Sol';v.treeSeed=17;v.visitor=null;
  s.adv.fragments=['water','memory','life'];s.adv.deepestXpFloor=95;
  for(const q of D.story){
    if(q.id===L.crisis){
      v.quests[q.id]={done:false,spoken:true,kills:0};
      Object.assign(s.bag,q.cost);break;
    }
    v.quests[q.id]={done:true,finishedDay:q.id===L.life?85:1};
  }
  return s;
};
function reload(s){
  let raw;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(structuredClone(s),'teste',store),'save');
  const copy=E.carregar('teste',store);assert.ok(copy,'load');return copy;
}
function get(s,id){return V.actions(s,id.split(':')[1]).find(a=>a.id===id);}
function act(s,id){
  const a=get(s,id);assert.ok(a,id);assert.ok(!a.disabled,id+' '+a.disabled);
  return V.act(s,id);
}
function meet(s,id){
  s.scene='town';s.house=null;s.hour=R.night(id)?21:12;s.village.visitor=null;
  const p=R.plan(s,id);
  if(p.place?.startsWith('House_'))V.act(s,'v:enter:'+p.place);
  s.village.chosen=id;s.village.node=null;
}
function task(s,id,key){
  meet(s,id);const action='v:residents:say:vida_'+key;
  const words=act(s,action);
  assert.equal(V.info(s,'residents')[1],words);
  assert.ok(!get(s,action));return words;
}
const dry=seed();dry.adv.carried.push(dry.adv.fragments.pop());
meet(dry,'npc_hund');assert.ok(!get(dry,'v:residents:say:vida_wheel'));
assert.ok(!L.progress(dry));
const soon=seed();soon.day=soon.village.lastDay=112;
assert.ok(!get(soon,'v:quests:vida:rush'));
const waiting=seed();V.advanceHours(waiting,24*28);
assert.ok(!waiting.village.flags.pip_morto&&!waiting.village.flags.liora_morta);
assert.ok(!waiting.village.quests[L.crisis].done);
const candle=seed();
assert.ok(!L.line(candle,'npc_yael'));
candle.village.encounters={vida_letra:102};
assert.match(L.line(candle,'npc_yael'),/vela/);
candle.village.flags.pedra_ilessa_yael=true;
assert.match(L.line(candle,'npc_yael'),/embrulho/);
const old=seed();old.village.chainLog.sq_hund_2={done:true,choice:'abrir'};
assert.match(task(old,'npc_hund','wheel'),/desenho/);
for(const partner of [null,...Object.keys(roles)]){
  for(const route of partner?['rush','valve','archive','both','watch']:['rush','valve']){
    let s=seed(),v=s.village;
    if(partner){
      v.romance[partner]={stage:2,talk:0,gift:0,day:60};
      task(s,partner,'join');
    }else{
      meet(s,'npc_liora');assert.ok(!get(s,'v:residents:say:vida_join'));
    }
    const safePip=['valve','both','watch'].includes(route);
    const safeMate=!partner||['archive','both','watch'].includes(route);
    if(safePip){task(s,'npc_sael','tide');task(s,'npc_hund','wheel');}
    if(partner&&safeMate){
      task(s,partner==='npc_thalindra'?'npc_mara':'npc_thalindra','records');
      task(s,roles[partner],'voice');
    }
    const gold=s.gold;
    V.act(s,finish);assert.equal(s.gold,gold);assert.ok(!v.quests[L.crisis].done);
    const key='v:quests:vida:'+({both:'valve',watch:'watch',rush:'rush'}[route]||'ready');
    const warning=act(s,key);
    if(!safePip)assert.match(warning,/Pip/);
    if(!safeMate)assert.ok(warning.includes(D.people[partner].name.split(' ')[0])||partner==='npc_alaric');
    act(s,'v:quests:vida:back');assert.ok(get(s,finish).disabled);
    act(s,key);s=reload(s);v=s.village;
    const lost=!safeMate?partner:!safePip?'npc_pip':null;
    if(lost){v.party=[lost];v.focus=lost;v.companions[lost]=0;v.visitor=lost;}
    act(s,finish);V.act(s,finish);
    assert.equal(s.gold,gold+D.story.find(q=>q.id===L.crisis).gold);
    assert.ok(v.quests[L.crisis].done);
    assert.equal(M.absent(v,'npc_pip'),!safePip);
    assert.equal(M.absent(v,'npc_liora'),partner==='npc_liora'&&!safeMate);
    if(partner)assert.equal(M.absent(v,partner),!safeMate);
    if(lost){
      assert.ok(!v.party.includes(lost)&&!v.focus&&!v.visitor);
      assert.ok(!V.farmWorkers(v).includes(lost));
      assert.equal(R.plan(s,lost).place,undefined);
      assert.ok(!R.open(s,lost));
    }
    assert.ok(!L.valid({...v,rescue:{...v.rescue,pip:!safePip}},s.day));
    s=reload(s);v=s.village;
    assert.equal(v.rescue.plan,key.split(':').at(-1));
    s.scene='farm';s.house=null;V.advanceHours(s,24+7-s.hour);
    assert.equal(v.visitor,safePip?'npc_pip':'npc_hund');
    assert.ok(L.line(s,v.visitor));
    if(safePip&&!safeMate){
      const comfort=partner==='npc_alaric'?'space':'stay';
      const answer=act(s,'v:visitors:say:vida_'+comfort);
      assert.equal(V.info(s,'visitors')[1],answer);
      assert.equal(reload(s).village.rescue.comfort,comfort);
      assert.ok(!get(s,'v:visitors:say:vida_stay')&&!get(s,'v:visitors:say:vida_space'));
    }
    if(partner==='npc_liora'&&!safeMate){
      s.hour=19;assert.ok(!R.open(s,'npc_gruta'));
    }
    for(let d=0;d<12;d++){
      if(d===1&&!safePip&&!safeMate)assert.equal(v.visitor,'npc_orlan');
      const q=M.schedule(s,R);
      assert.ok(!q?.present.some(id=>M.absent(v,id)));
      V.advanceHours(s,24);
    }
    assert.ok(!v.encounters?.vida_volta||safePip);
    assert.ok(!v.encounters?.vida_turnos||!safePip);
    assert.ok(!v.encounters?.vida_ensaio||!M.loss(v));
    assert.ok(reload(s));
    console.log(partner||'amizade',route,'OK');
  }
}
