'use strict';
const assert=require('node:assert/strict');
require('./lab/preparo.cjs');
const V=require('../aldeia'),E=require('../estado'),R=require('../rotinas-cidade'),D=require('../aldeia-dados');
const water='item_material_water',bread='item_consumable_food_bread';
const cases=[
  ['carroca','renko','item_material_wood',4,['mella',bread],['renko',water]],
  ['calha','sylveth','item_material_stone',6,['corvus',bread],['sylveth','item_seed_carrot']],
  ['ceia','gruta','item_crop_wheat',1,['gruta',bread],['orlan',bread]]
];
function meet(s,npc){
  s.scene='town';s.house=null;s.hour=12;s.village.visitor=null;
  const id='npc_'+npc,p=R.plan(s,id);
  if(p.place.startsWith('House_'))V.act(s,'v:enter:'+p.place);
  s.village.chosen=id;s.village.node=null;
}
const saves=new WeakMap();
function reload(s){
  let raw;
  const store=saves.get(s)||{getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',store));
  const copy=E.carregar('teste',store);assert.ok(copy);saves.set(copy,store);return copy;
}
function market(s,[npc,item]){
  meet(s,npc);
  const v=s.village;
  v.shop='shop_'+npc;v.marketTab='buy';
  const action=V.actions(s,'market').find(a=>a.id==='v:market:buy:'+item);
  assert.ok(action,npc+' '+item);
  return action;
}
function get(s,id){return V.actions(s,'residents').find(a=>a.id===id);}
function play(s,id){
  const action=get(s,id);assert.ok(action,id);assert.ok(!action.disabled,action.disabled);
  return V.act(s,id);
}
const M=require('../encontros-moradores');
function advanceToMeeting(s,key,stage,answer){
  const expected=key+'_'+stage+'_'+answer;
  for(let i=0;i<28;i++){
    const q=M.schedule(s,R);
    if(q?.agreement){
      assert.equal(q.id,expected);
      assert.ok(!D.festivals[(s.day-1)%112+1]);
      const away=structuredClone(s);
      away.village.party=[q.present[0]];
      assert.notEqual(M.schedule(away,R)?.id,expected);
      if(q.route){
        const rain=structuredClone(s);rain.village.weather='Chuva';
        assert.notEqual(M.schedule(rain,R)?.id,expected);
      }
      V.advanceHours(s,q.hour-s.hour);
      assert.equal(M.active(s)?.id,expected);
      assert.equal(M.active(reload(structuredClone(s)))?.id,expected);
      V.advanceHours(s,1);
      assert.equal(M.traces(s,q.place)[0].note[0],q.agreement.after[0]);
      return s.day;
    }
    V.advanceHours(s,24);
  }
  assert.fail('Faltou '+expected);
}
function nextMorning(s){
  s.scene='town';s.house=null;
  V.advanceHours(s,24+6-s.hour);
}
function checkDistribution(s,local,trade,answer){
  for(const [branch,pair] of [['local',local],['trade',trade]]){
    const normal=structuredClone(s);delete normal.village.waterOrders;
    const actual=market(structuredClone(s),pair).offer,base=market(normal,pair).offer;
    assert.equal(actual.stock-base.stock,answer==='split'?1:answer===branch?2:0);
    assert.equal(actual.price,answer==='local'&&branch==='local'?Math.round(.9*base.price):base.price);
  }
}
for(const [name,npc,item,qty,local,trade] of cases)for(const branch of ['local','trade','split']){
  let s=E.novo();s.day=s.village.lastDay=33;s.hour=12;s.village.treeSeed=17;s.village.weather='Sol';
  const key='agua_'+name,prefix='v:residents:say:'+key,deliver=prefix+'_'+branch;
  meet(s,npc);s.adv.carried.push('water');
  assert.ok(!get(s,prefix));s.adv.fragments.push(s.adv.carried.pop());
  const memory='mq_act2_05_fragment_of_memory';
  s.village.quests[memory]={done:true};assert.ok(!get(s,prefix));delete s.village.quests[memory];
  const prompt=play(s,prefix);assert.equal(V.info(s,'residents')[1],prompt);
  play(s,prefix+'_later');assert.ok(!s.village.waterOrders);
  play(s,prefix);play(s,prefix+'_accept');
  assert.ok(V.trackQuest(s,key));assert.equal(V.journal(s,key)[0].state,'active');
  s.bag[item]=qty-1;s.bag[water]=2;
  const initial=s.gold;
  assert.ok(get(s,deliver).disabled);V.act(s,deliver);
  assert.equal(s.gold,initial);assert.equal(s.bag[item],qty-1);
  s.bag[item]=qty;s.bag[water]=1;
  assert.ok(get(s,prefix+'_split').disabled);
  s.bag[water]=2;
  s=reload(s);meet(s,npc);play(s,prefix);
  const carried=structuredClone(s);
  carried.adv.fragments=[];carried.adv.carried.push('water');
  assert.ok(!get(carried,deliver));
  const later=structuredClone(s);later.village.quests[memory]={done:true};
  assert.ok(get(later,deliver));
  const answer=play(s,deliver);
  const ties=s.village.social['npc_'+npc];
  assert.equal(ties.respect,branch==='trade'?2:1);
  assert.equal(ties.trust,branch==='local'?2:1);
  assert.equal(V.info(s,'residents')[1],answer);
  assert.equal(s.gold,initial+(branch==='trade'?24:12));
  assert.ok(!s.bag[item]);assert.equal(s.bag[water]||0,branch==='split'?0:2);
  assert.equal(V.journal(s,key)[0].state,'done');assert.equal(s.village.trackedQuest,null);
  const log=s.village.waterOrders;
  assert.ok(!PedidosAgua.valid({[key]:{...log[key],answer:'fake'}},s.day));
  assert.ok(!PedidosAgua.valid({[key]:{...log[key],day:s.day+1}},s.day));
  s=reload(s);meet(s,npc);s.bag[item]=qty;
  V.act(s,deliver);assert.equal(s.bag[item],qty);
  assert.equal(s.gold,initial+(branch==='trade'?24:12));
  for(const [route,pair] of [['local',local],['trade',trade]]){
    const [seller,goods]=pair,shop='shop_'+seller;
    const before=structuredClone(s);delete before.village.waterOrders;
    const normal=market(before,pair).offer;
    const extra=branch==='split'?1:branch===route?2:0;
    const offer=market(s,pair).offer;
    if(branch==='local'&&extra){
      assert.equal(offer.price,Math.round(normal.price*.9));
      const a=market(s,pair),gold=s.gold;
      assert.ok(!a.disabled,a.disabled);V.act(s,a.id);
      assert.equal(s.gold,gold-offer.price);
      assert.equal(market(s,pair).offer.price,normal.price);
      assert.ok(Procedencia.quote(s,'bag',goods,1,999).total<offer.price);
    }else assert.equal(offer.price,normal.price);
    assert.equal(offer.stock-normal.stock,extra);
    if(!extra)continue;
    s.village.stock[shop+'/'+goods]=normal.stock;
    for(let n=0;n<extra;n++){
      const buy=market(s,pair);assert.ok(!buy.disabled,buy.disabled);
      const gold=s.gold;V.act(s,buy.id);assert.equal(s.gold,gold-buy.offer.price);
    }
    assert.ok(market(s,pair).disabled);
    assert.equal(market(reload(structuredClone(s)),pair).offer.stock,0);
  }
  V.advanceHours(s,24);
  const peer=name==='carroca'?'mella':name==='calha'?'tibbet':'orlan';
  meet(s,peer);
  const echo='v:residents:say:agua_retorno';
  const response=play(s,echo);
  assert.equal(V.info(s,'residents')[1],response);
  assert.ok(!get(s,echo));
  assert.ok(!get(reload(structuredClone(s)),echo));
  const pair=branch==='trade'?trade:local;
  const base=pair[1]===water?20:D.shops['shop_'+pair[0]].stock[pair[1]][0];
  assert.equal(market(s,pair).offer.stock,base+(branch==='split'?1:2));
  V.advanceHours(s,24*6);
  assert.equal(market(s,pair).offer.stock,base);
  nextMorning(s);
  const quests=s.village.quests;
  quests.mq_act1_05_fragmento_da_agua={done:true};
  for(let seed=1;seed<=50;seed++){
    s.village.treeSeed=seed;
    assert.ok(!M.schedule(s,R)?.agreement);
  }
  s.village.treeSeed=17;
  quests.mq_act2_01_records_of_silver={done:true};
  const silver=advanceToMeeting(s,key,'prata',branch);
  nextMorning(s);checkDistribution(s,local,trade,branch);
  quests[memory]={done:true};
  V.advanceHours(s,24*28);
  quests.mq_act3_01_blackstone_ledger={done:true};
  const ledger=advanceToMeeting(s,key,'conta',branch);
  const pact='v:residents:say:pacto_'+key;
  nextMorning(s);meet(s,npc);
  play(s,pact);play(s,pact+'_later');
  assert.ok(!s.village.waterOrders[key].pact);
  const original=structuredClone(s);
  for(const answer of ['local','trade','split',null]){
    const state=structuredClone(original);
    const oldGold=state.gold;
    if(answer){
      const question=play(state,pact);
      assert.equal(V.info(state,'residents')[1],question);
      play(state,pact+'_'+answer);
      assert.ok(!get(state,pact));
      assert.equal(state.village.waterOrders[key].answer,branch);
      assert.equal(state.gold,oldGold);
      checkDistribution(state,local,trade,branch);
      const forged=structuredClone(state);
      const wrong=structuredClone(state);
      wrong.village.waterOrders[key].answer=branch==='local'?'trade':'local';
      assert.ok(!M.valid(wrong.village.encounters,wrong.day,wrong.village));
      forged.village.waterOrders[key].signed=ledger;
      assert.ok(!PedidosAgua.valid(forged.village.waterOrders,forged.day,forged.village));
    }
    const saved=reload(state);
    nextMorning(saved);checkDistribution(saved,local,trade,answer||branch);
    saved.village.quests.mq_act3_05_fragment_of_life={done:true};
    V.advanceHours(saved,24*28);
    saved.village.quests.mq_act4_01_litany_complete={done:true};
    meet(saved,npc);assert.ok(!get(saved,pact));nextMorning(saved);
    advanceToMeeting(saved,key,'pacto',answer||branch);
    nextMorning(saved);checkDistribution(saved,local,trade,answer||branch);
    V.advanceHours(saved,24*7);
    checkDistribution(saved,local,trade,null);
    assert.equal(Object.keys(saved.village.encounters).filter(k=>k.startsWith(key+'_')).length,3);
  }
  console.log(name,branch,'prata',silver,'conta',ledger,'4 destinos OK');
}
// As três entregas coexistem. A disputa do Livro-Razão não exige ter visto a cena de Prata.
for(const treeSeed of [17,108,257,512,863]){
  const s=E.novo(),v=s.village;
  s.day=v.lastDay=66;s.hour=6;v.treeSeed=treeSeed;s.adv.fragments=['water'];
  v.quests.mq_act2_05_fragment_of_memory={done:true};
  v.quests.mq_act3_01_blackstone_ledger={done:true};
  v.waterOrders=Object.fromEntries(cases.map(([name],i)=>['agua_'+name,{start:30,day:31+i,answer:['local','trade','split'][i]}]));
  V.advanceHours(s,24*28);
  const ids=Object.keys(v.encounters||{}).filter(k=>k.startsWith('agua_'));
  assert.deepEqual(ids.sort(),['agua_calha_conta_trade','agua_carroca_conta_local','agua_ceia_conta_split']);
  assert.ok(M.valid(v.encounters,s.day,v));
  v.quests.mq_act4_05_final_choice={done:true};
  v.quests.mq_act4_01_litany_complete={done:true};
  V.advanceHours(s,24*28);
  assert.equal(Object.keys(v.encounters).filter(k=>k.startsWith('agua_')).length,3);
  console.log('Agenda conjunta',treeSeed,'OK');
}
