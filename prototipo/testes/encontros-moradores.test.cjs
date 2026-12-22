'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),R=require('../rotinas-cidade'),M=require('../encontros-moradores');
const F=require('../encontros-falas'),D=require('../aldeia-dados');
require('../aventura');require('../mundo-dados');
const H=require('../habitantes-animados'),World=require('../mundo');
function base(phase=0,loss=false){
  const s=E.novo(),v=s.village;s.day=3;s.hour=6;v.weather='Sol';v.visitor=null;
  if(phase>0)v.quests.mq_act1_05_fragmento_da_agua={done:true};
  if(phase>1)v.quests.mq_act3_04_warden_of_silence={done:true};
  if(loss&&phase===2){v.quests.mq_act3_05_fragment_of_life={done:true};v.flags.liora_morta=true;}
  return s;
}
function arrange(id){
  const q=M.scenes.find(q=>q.id===id),s=base(q.phase,true);
  if(q.life){
    s.day=118;s.adv.fragments.push('water','memory','life');
    const v=s.village;v.flags.liora_morta=false;
    if(q.life.when!=='before'){
      v.quests.mq_act4_03_vel_karaum={done:true,finishedDay:113};
      v.rescue={resolved:113,pip:q.life.when!=='loss'};
      if(!v.rescue.pip)v.flags.pip_morto=true;
    }
  }
  if(q.memory){
    const {arc,path}=q.memory,v=s.village;
    s.day=69;s.adv.fragments.push('water','memory');
    v.quests.mq_act2_05_fragment_of_memory={done:true};
    v.quests.mq_act3_01_blackstone_ledger={done:true};
    if(arc.key==='lem_pausa'){
      s.adv.fragments.push('life');
      v.quests.mq_act3_05_fragment_of_life={done:true};
    }
    if(path){
      v.encounters={[arc.key]:64};
      if(path!=='alone'){
        v.witnessed={[arc.key]:64};v.memoryReplies={[arc.key]:{path,day:65}};
      }
    }
  }
  if(q.agreement){
    const row=q.agreement;
    s.day=89;s.adv.fragments.push('water');
    s.village.encounters={junta_fonte:32};
    delete s.village.quests.mq_act3_05_fragment_of_life;
    s.village.quests[row.gate]={done:true};
    s.village.waterOrders={[row.key]:{answer:row.answer,start:32,day:33}};
  }
  if(q.district){
    s.day=q.district.water?38:30;
    s.village.encounters={aba_chapeu:29};
    if(q.district.water){
      s.adv.fragments.push('water');
      s.village.encounters.junta_fonte=32;
    }
  }
  if(q.square){
    s.day=30;
    if(q.square.route==='bica')s.adv.fragments.push('water');
    if(q.square.choice)s.village.chainLog.sq_pip_1={done:true,choice:q.square.choice};
  }
  if(q.story){
    const v=s.village;
    for(const key of ['mq_act1_00','mq_act1_05_fragmento_da_agua',q.story.gate])v.quests[key]={done:true};
    if(q.story.key==='markers')v.quests.mq_act3_05_fragment_of_life={done:true};
    v.stories={[q.story.key+'_return']:{answer:q.answer,day:2}};
  }
  if(q.request)s.village.chainLog[q.request]={done:true,choice:q.choice};
  for(let n=0;n<1000;n++){
    s.village.treeSeed=n;
    if(M.schedule(s,R)===q){s.hour=q.hour-.5;return s;}
  }
  assert.fail('Encontro inalcançável '+id);
}
test('as três fases dependem da campanha, nunca do andar, dias passados ou nível isolado',()=>{
  const s=base(),v=s.village;
  s.day=80;s.level=99;s.adv.floor=101;s.adv.chapter=4;assert.equal(M.phase(v),0);
  v.quests.mq_act1_05_fragmento_da_agua={done:true};assert.equal(M.phase(v),1);
  v.chainLog.sq_thalindra_3={done:false};assert.equal(M.phase(v),1);
  v.chainLog.sq_thalindra_3.done=true;assert.equal(M.phase(v),2);
  const late=base(2);
  late.village.quests.mq_act3_05_fragment_of_life={done:true};
  V.advanceHours(late,24*35);
  assert.deepEqual(Object.keys(late.village.encounters).sort(),['copia','nomes']);
  assert.equal(M.traces(late,'House_Inn').length,0);
});
test('os 228 encontros são alcançáveis e têm falas bilíngues, rostos no mesmo local e vestígio',()=>{
  assert.equal(M.scenes.length,228);
  for(const q of M.scenes){
    const s=arrange(q.id),v=s.village,before={...v.friend};
    const text=F[q.id],prior=q.agreement||q.memory?M.traces(s,q.place):[];
    for(const [id,pt,en] of text.lines)assert.ok(D.people[id]&&pt&&en&&pt!==en,q.id);
    assert.ok(text.after[0]&&text.after[1]);
    assert.ok(!M.active(s));V.advanceHours(s,.5);
    assert.equal(M.active(s),q);
    const local=q.place==='town';
    s.scene='town';
    if(!local){V.act(s,'v:enter:'+q.place);assert.equal(s.house,q.place,q.id);}
    const area=local?'town':'interior:'+q.place;
    const clear=(x,y)=>World.collision(area,x,y);
    const actors=local?H.town(s,2):H.interior(s,2,World.interiorGeo(s),clear);
    const group=actors.filter(a=>q.present.includes(a.key));
    assert.equal(group.length,q.present.length,q.id);
    for(const id of q.present){
      const actor=group.find(a=>a.key===id);
      assert.ok(actor&&clear(actor.x/1536,actor.y/1024),q.id+' '+id);
      assert.equal(R.plan(s,id).place,q.place);
      if(D.people[id].shop&&R.open(s,id))assert.equal(R.basePlan(s,id).place,q.place,id);
      assert.ok(Math.hypot(actor.x-group[0].x,actor.y-group[0].y)<100);
    }
    assert.deepEqual(v.friend,before);
    for(const [a,b] of q.pairs)assert.equal(M.bond(s,b,a),q.memory?.path?2:1);
    assert.deepEqual(M.traces(s,q.place),prior);
    V.advanceHours(s,1);
    assert.ok(!M.active(s));assert.deepEqual(M.traces(s,q.place)[0].note,text.after);
    if(q.id==='ingressos'){
      assert.equal(M.bond(s,'npc_gruta','npc_liora'),0);
      assert.ok(!actors.some(a=>a.key==='npc_liora'));
    }
  }
});
test('uma mudança de ato não corta a conversa já iniciada',()=>{
  const s=arrange('xicaras');V.advanceHours(s,.5);
  s.village.quests.mq_act1_05_fragmento_da_agua={done:true};
  assert.equal(M.active(s).id,'xicaras');
  assert.equal(R.plan(s,'npc_maelor').place,'House_Temple');
  V.advanceHours(s,1);assert.ok(!M.active(s));
  assert.equal(R.plan(s,'npc_maelor').place,'town');
});
test('mesma agenda antes e depois de salvar, sem repetir vínculo ao atravessar horários ou dormir',()=>{
  const s=arrange('sementes');let raw;
  const store={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',store));
  const loaded=E.carregar('teste',store);
  assert.equal(M.schedule(loaded,R).id,'sementes');
  V.advanceHours(loaded,1);assert.equal(M.active(loaded).id,'sementes');
  assert.ok(E.salvar(loaded,'teste',store));const copy=E.carregar('teste',store);
  assert.equal(M.active(copy).id,'sementes');
  V.rest(s);assert.equal(s.village.encounters.sementes,3);
  V.advanceHours(copy,24*25);
  assert.equal(M.bond(copy,'npc_sylveth','npc_pip'),1);
  assert.equal(copy.village.encounters.sementes,3);
  assert.equal(M.traces(copy,'town','npc_pip')[0].note,F.sementes.week);
  assert.ok(M.valid(copy.village.encounters,copy.day));
  for(const invalid of [{x:1},{copia:-1},{copia:3,nomes:3},{copia:{}},{nomes:999},[]])
    assert.equal(M.valid(invalid,8),false);
});
test('plantões, festivais, visitas, chuva e descanso têm prioridade',()=>{
  const s=arrange('farinha');
  s.village.visitor='npc_renko';
  assert.notEqual(M.schedule(s,R)?.id,'farinha');
  s.village.visitor=null;V.advanceHours(s,.5);
  assert.equal(R.plan(s,'npc_renko').place,'House_Bakery');
  assert.equal(R.open(s,'npc_mella'),false);
  V.advanceHours(s,1);
  assert.equal(R.plan(s,'npc_renko').place,'House_Residential_2');
  const outside=arrange('sementes');outside.village.weather='Chuva';
  assert.notEqual(M.schedule(outside,R)?.id,'sementes');
  outside.day=7;assert.equal(M.schedule(outside,R),null);
  const night=arrange('copia');V.advanceHours(night,.5);
  assert.equal(R.plan(night,'npc_thalindra').place,'town');
  V.advanceHours(night,1);assert.equal(R.plan(night,'npc_thalindra').activity,'sleep');
  V.advanceHours(night,7);assert.equal(R.plan(night,'npc_thalindra').activity,'sleep');
  V.advanceHours(night,1);assert.notEqual(R.plan(night,'npc_thalindra').activity,'sleep');
});

test('desdobramentos exigem a decisão concluída, respeitam a fase e persistem após recarga',()=>{
  function possible(s){
    const ids=new Set();
    for(let n=0;n<160;n++){
      s.village.treeSeed=n;
      ids.add(M.schedule(s,R)?.id);
    }
    return ids;
  }
  const branches=M.scenes.filter(q=>q.request);
  assert.equal(branches.length,8);
  for(const q of branches){
    const sibling=branches.find(b=>b.request===q.request&&b.id!==q.id);
    const s=base(q.phase),v=s.village;
    const log=v.chainLog[q.request]={choice:q.choice,done:false};
    assert.ok(!possible(s).has(q.id));
    log.done=true;
    const options=possible(s);
    assert.ok(options.has(q.id)&&!options.has(sibling.id),q.id);
    if(q.phase){
      const early=base();
      early.village.chainLog[q.request]=log;
      assert.ok(!possible(early).has(q.id));
    }
    const late=base(2);
    late.village.chainLog[q.request]=log;
    assert.ok(possible(late).has(q.id));
    if(q.present.includes('npc_liora')){
      assert.ok(!options.has('correia'));
      late.village.quests.mq_act3_05_fragment_of_life={done:true};
      late.village.flags.liora_morta=true;
      assert.ok(!possible(late).has(q.id));
    }
    const live=arrange(q.id);
    V.advanceHours(live,.5);
    let raw;
    const store={getItem:()=>raw,setItem:(_,value)=>raw=value};
    assert.ok(E.salvar(live,'teste',store));
    const copy=E.carregar('teste',store);
    assert.equal(M.active(copy)?.id,q.id);
    V.advanceHours(copy,24*20);
    assert.equal(M.bond(copy,...q.present),1);
    assert.deepEqual(M.traces(copy,q.place).find(t=>t.day===3)?.note,F[q.id].after);
  }
});
