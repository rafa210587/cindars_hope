'use strict';
// Cenários de agenda isolados. Os dias de entrada e o fragmento são condições iniciais.
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');require('../mundo-dados');
const M=require('../encontros-moradores'),R=require('../rotinas-cidade'),V=require('../aldeia'),E=require('../estado');
const W=require('../mundo'),H=require('../habitantes-animados'),B=M.districts;
const props=require('../objetos-moradores');
function start(day,wet){
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=day;s.scene='town';s.hour=6;
  v.weather='Sol';v.visitor=null;
  if(wet)s.adv.fragments.push('water');
  return s;
}
function reload(s){
  let raw;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',store));
  const copy=E.carregar('teste',store);assert.ok(copy);return copy;
}
for(const q of M.scenes.filter(q=>q.district)){
  const wet=!!q.district.water;
  let s=start(wet?38:30,wet);
  if(!wet)s.village.encounters={aba_chapeu:29};
  else s.village.encounters={aba_chapeu:29,junta_fonte:32};
  for(let i=1;i<=200;i++){s.village.treeSeed=i;if(M.schedule(s,R)===q)break;}
  assert.equal(M.schedule(s,R)?.id,q.id);
  const seed=s.village.treeSeed;
  const variant={
    pao_sombra:['sq_renko_1','pote'],ritmo_bicas:['sq_gruta_1','peixe'],copo_janela:['sq_corvus_1','esperar']
  }[q.id];
  if(variant){
    const [key,choice]=variant,original=M.lines(s,q);
    s.village.chainLog[key]={choice,done:false};
    assert.deepEqual(M.lines(s,q),original);
    s.village.chainLog[key].done=true;
    assert.notDeepEqual(M.lines(s,q),original);
    assert.deepEqual(M.lines(reload(structuredClone(s)),q),M.lines(s,q));
    delete s.village.chainLog[key];
  }
  s.hour=q.hour-.5;V.advanceHours(s,.5);
  assert.equal(M.active(s),q);
  V.act(s,'v:enter:'+q.place);assert.equal(s.house,q.place);
  const clear=(x,y)=>W.collision('interior:'+q.place,x,y);
  const group=H.interior(s,2,W.interiorGeo(s),clear).filter(a=>q.present.includes(a.key));
  assert.equal(group.length,2);assert.ok(group.every(a=>clear(a.x/1536,a.y/1024)));
  assert.ok(Math.hypot(group[0].x-group[1].x,group[0].y-group[1].y)<100);
  for(const id of q.present)assert.equal(R.plan(s,id).meeting,q.id);
  s=reload(s);assert.equal(M.active(s),q);
  V.advanceHours(s,1);assert.ok(!M.active(s));
  assert.equal(M.traces(s,q.place)[0].day,s.day);assert.equal(M.schedule(s,R),null);
  for(const patch of [{party:[q.present[0]]},{activeCounter:q.present[0]},{visitor:q.present[1]}]){
    const c=start(s.day,wet);Object.assign(c.village,{treeSeed:seed,encounters:{aba_chapeu:29,...wet?{junta_fonte:32}:{}},...patch});
    assert.notEqual(M.schedule(c,R)?.id,q.id);
  }
  const late=start(s.day,wet);
  late.village.quests.mq_act2_05_fragment_of_memory={done:true};
  for(let i=0;i<25;i++){
    late.village.treeSeed=i;
    assert.ok(!M.schedule(late,R)?.district);
  }
  console.log(q.id,'semente',seed,'dia',s.day,'hora',q.hour,'OK');
}
for(const day of [24,30,57]){
  const s=start(day,false),v=s.village;
  s.hour=19;s.adv.carried.push('water');
  for(const house of ['House_Bakery','House_Inn','House_Temple']){
    const shelf=props.items({...s,house});
    assert.equal(shelf.some(o=>o.key==='brasa'),day===30);
    assert.ok(!shelf.some(o=>o.key==='agua'));
    assert.ok(props.items({...s,house,adv:{fragments:['water']}}).some(o=>o.key==='agua'));
  }
  const dry=R.basePlan(s,'npc_gruta');
  assert.equal(dry.intent.includes('hortelã'),day===30);
  assert.equal(dry.stage,'back');
  s.adv.fragments.push(s.adv.carried.pop());
  assert.match(R.basePlan(s,'npc_gruta').intent,/jarras/);
  v.chainLog.sq_corvus_1={done:true,choice:'esperar'};
  assert.match(R.basePlan(s,'npc_corvus').intent,/reservado/);
  v.flags.roseira_dupla=true;
  assert.match(R.basePlan(s,'npc_tibbet').intent,/duas roseiras/);
  s.hour=8;v.visitor='npc_tibbet';assert.equal(R.plan(s,'npc_tibbet').place,'farm');
  s.hour=9;assert.notEqual(R.plan(s,'npc_tibbet').place,'farm');
}
for(const seed of [17,108,257,512,863]){
  const s=start(29,false);s.village.treeSeed=seed;
  for(let day=29;day<=56;day++){
    if(day===32)s.adv.fragments.push('water');
    V.advanceHours(s,24);
  }
  const log=s.village.encounters;
  assert.ok(M.valid(log,s.day));assert.ok(!Object.values(log).some(day=>day===42||day===56));
  const seen=B.scenes.filter(q=>log[q.id]);
  assert.equal(seen.length,B.scenes.length);
  for(const q of seen)assert.ok(log[q.id]>=(q.water?32:29));
  console.log(seed,seen.map(q=>q.id+'@'+log[q.id]).join(' '));
}
