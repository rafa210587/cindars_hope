'use strict';
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');
const E=require('../estado'),V=require('../aldeia'),M=require('../encontros-moradores');
const R=require('../rotinas-cidade'),S=require('../dimensoes-sociais');
const ledger='mq_act3_01_blackstone_ledger',memory='mq_act2_05_fragment_of_memory';
function start(){
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=65;s.scene='town';s.hour=6;
  v.treeSeed=17;v.visitor=null;v.weather='Sol';
  s.adv.fragments.push('water','memory');
  v.quests[memory]={done:true};v.quests[ledger]={done:true};
  return s;
}
function reload(state){
  let raw;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(structuredClone(state),'teste',store));
  const s=E.carregar('teste',store);assert.ok(s);return s;
}
function approach(s,id){
  s.scene='town';s.house=null;s.hour=R.night(id)?21:12;s.village.visitor=null;
  const p=R.plan(s,id);
  if(p.place.startsWith('House_'))V.act(s,'v:enter:'+p.place);
  s.village.chosen=id;s.village.node=null;
}
function get(s,id){return V.actions(s,'residents').find(a=>a.id===id);}
function play(s,id){
  const a=get(s,id);assert.ok(a,id);assert.ok(!a.disabled,a.disabled);
  return V.act(s,id);
}
function find(s,q){
  for(let seed=1;seed<500;seed++){
    s.village.treeSeed=seed;
    if(M.schedule(s,R)===q)return;
  }
  assert.fail(q.id);
}
for(const q of M.scenes.filter(q=>q.memory&&!q.memory.path)){
  const arc=q.memory.arc,s=start(),v=s.village,id=arc.a,prefix='v:residents:say:'+arc.key;
  const life=arc.key==='lem_pausa';
  if(life){
    assert.ok(!M.memories.eligible(s,q.memory));
    s.adv.fragments.push('life');
    assert.ok(!M.memories.eligible(s,q.memory));
    v.quests.mq_act3_05_fragment_of_life={done:true};
  }
  find(s,q);
  const dry=structuredClone(s);dry.adv.carried.push(dry.adv.fragments.pop());
  assert.ok(!M.schedule(dry,R)?.memory);
  const late=structuredClone(s);late.adv.fragments.push(life?'hope':'life');assert.ok(!M.schedule(late,R)?.memory);
  const early=structuredClone(s);delete early.village.quests[ledger];delete early.village.quests[memory];
  assert.equal(M.memories.eligible(early,q.memory),!['lem_margem','lem_tinta','lem_ronda'].includes(arc.key));
  if(q.route){
    const rain=structuredClone(s);rain.village.weather='Chuva';
    assert.notEqual(M.schedule(rain,R)?.id,q.id);
  }
  for(const npc of q.present){
    for(const patch of [{party:[npc]},{visitor:npc},{activeCounter:npc}]){
      const away=structuredClone(s);Object.assign(away.village,patch);
      assert.notEqual(M.schedule(away,R)?.id,q.id);
    }
  }
  V.advanceHours(s,q.hour-6);assert.equal(M.active(s),q);
  const past=structuredClone(s),[entry,choice]=arc.prior;
  past.village.chainLog[entry]={done:false,choice};
  assert.deepEqual(M.lines(past,q),M.lines(s,q));
  past.village.chainLog[entry].done=true;
  assert.notDeepEqual(M.lines(past,q),M.lines(s,q));
  const peerChoice={lem_banco:['trust_npc_velorin_1','perguntar'],lem_troco:['sq_maelor_1','falta']}[arc.key];
  if(peerChoice){
    const [key,choice]=peerChoice;
    past.village.chainLog[key]={done:true,choice};
    assert.notDeepEqual(M.lines(past,q)[1],M.lines(s,q)[1]);
  }
  const missed=reload(s);
  assert.equal(M.memories.discoveredLinks(v,id).length,0);
  assert.ok(S.witness(s,q));
  assert.equal(M.memories.discoveredLinks(v,id).length,1);assert.ok(!S.witness(s,q));
  assert.ok(!get(s,prefix));
  for(const path of ['close','share','alone']){
    const x=reload(path==='alone'?missed:s);
    V.advanceHours(x,24+6-x.hour);
    approach(x,id);
    assert.equal(!!get(x,prefix),path!=='alone');
    if(path!=='alone'){
      const [key,choice,pt]=arc.prior;
      x.village.chainLog[key]={done:false,choice};
      assert.equal(play(x,prefix),arc.question[0]);
      play(x,prefix+'_later');assert.ok(!x.village.memoryReplies);
      x.village.chainLog[key].done=true;
      assert.equal(play(x,prefix),pt);
      assert.equal(V.info(x,'residents')[1],pt);
      const before=S.snapshot(x.village,id);
      const reply=play(x,prefix+'_'+path);
      assert.equal(V.info(x,'residents')[1],reply);
      assert.ok(!get(x,prefix));
      const after=S.snapshot(x.village,id);
      assert.equal(after.trust-before.trust,path==='close'?2:0);
      assert.equal(after.respect-before.respect,path==='share'?2:0);
      const bad=structuredClone(x.village);delete bad.witnessed;
      assert.ok(!M.memories.valid(bad,x.day));
    }
    const next=reload(x);
    next.scene='town';next.house=null;
    V.advanceHours(next,24*3+6-next.hour);
    assert.equal(next.day,69);
    const final=M.scenes.find(row=>row.id===arc.key+'_'+path);
    assert.ok(!M.memories.eligible({...next,day:68},final.memory));
    for(const other of M.scenes.filter(row=>row.memory?.arc===arc&&row.memory.path)){
      assert.equal(!!M.memories.eligible(next,other.memory),other===final);
    }
    find(next,final);V.advanceHours(next,final.hour-next.hour);
    assert.equal(M.active(next),final);
    assert.equal(M.active(reload(next)),final);
    assert.ok(!M.memories.witnessedTie(next.village,arc.a,arc.b));
    assert.ok(S.witness(next,final));
    assert.deepEqual(M.memories.witnessedTie(reload(next).village,arc.b,arc.a),final.memory.tie);
    V.advanceHours(next,1);
    assert.deepEqual(M.traces(next,final.place)[0].note,final.memory.after);
    assert.ok(M.bond(next,arc.a,arc.b)>=2);
    assert.ok(M.memories.valid(next.village,next.day));
    const habit=reload(next);
    habit.day=habit.village.lastDay=70;habit.village.visitor=null;habit.village.weather='Sol';
    habit.hour=({lem_bolso:8,lem_fole:17,lem_barra:12,lem_canto:19,lem_margem:12,lem_troco:21,lem_ronda:13,lem_tinta:12,lem_banco:12,lem_pausa:18})[arc.key];
    const normal=structuredClone(habit);
    delete normal.village.encounters[final.id];
    const p=R.basePlan(habit,arc.b),base=R.basePlan(normal,arc.b);
    assert.notEqual(p.intent,base.intent,final.id);
    // A memória reserva a rotina contra outras visitas, sem alterar o trajeto.
    assert.deepEqual(p,{...base,intent:p.intent,reserved:true},final.id);
    habit.day=habit.village.lastDay=73;normal.day=normal.village.lastDay=73;
    assert.deepEqual(R.basePlan(habit,arc.b),R.basePlan(normal,arc.b));
  }
  console.log(arc.key,'close, share, alone OK');
}
for(const seed of [17,108,257,512,863]){
  const s=start();s.village.treeSeed=seed;V.advanceHours(s,24*28);
  const log=s.village.encounters||{},seen=Object.keys(log).filter(k=>k.startsWith('lem_'));
  assert.ok(M.valid(log,s.day,s.village));assert.ok(M.memories.valid(s.village,s.day));
  assert.equal(seen.length,18);assert.ok(seen.every(k=>!k.endsWith('_share')&&!k.endsWith('_close')));
  console.log(seed,seen.length,'cenas em 28 dias');
  s.adv.fragments.push('life');
  s.village.quests.mq_act3_05_fragment_of_life={done:true};
  V.advanceHours(s,24*28);
  assert.ok(log.lem_pausa>=93&&log.lem_pausa_alone>=log.lem_pausa+4);
  assert.ok(M.memories.valid(s.village,s.day));
}
