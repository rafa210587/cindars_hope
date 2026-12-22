const {test}=require('node:test');
const assert=require('node:assert/strict');
const D=require('../aldeia-dados.js');
const A=require('../aldeia.js');
function fresh(){
  const s={scene:'farm',day:1,hour:8,gold:100,bag:{},hp:100,mana:100,energy:100,x:.5,y:.6,xp:0,level:1};
  A.init(s);return s;
}
const act=(s,id)=>A.act(s,'v:'+id);
test('dois cuidadores alimentam cada animal uma única vez na mesma manhã',()=>{
  const s=fresh(),v=s.village;
  v.companions={npc_zrix:5,npc_dagna:5};
  v.herd={animal_chicken:{fed:0,days:0,stock:0,neglect:0},animal_goat:{fed:0,days:0,stock:0,neglect:0}};
  s.bag.item_animal_feed=5;
  act(s,'bed:sleep');
  assert.equal(s.bag.item_animal_feed,2); // Galinha 1 e cabra 2, mesmo com dois cuidadores.
  assert.equal(v.herd.animal_chicken.fed,s.day);assert.equal(v.herd.animal_goat.fed,s.day);
});
function meet(s,id){
  const place=RotinasCidade.plan(s,id).place;
  if(place?.startsWith('House_')){s.scene='town';act(s,'enter:'+place);}
  else s.scene=place;
  s.village.chosen=id;
}
test('a licença de Tovin libera a venda pelo preço da barraca junto à feira',()=>{
  const s=fresh(),id='item_crop_wheat',feira=require('../enderecos-cidade.js').feira;
  s.hour=12;s.gold=250;s.scene='interior';s.house='House_Tovin';s.bag[id]=2;
  act(s,'services:license');assert.equal(s.village.flags.license,true);assert.equal(s.gold,50);
  s.village.marketTab='sell';
  act(s,'market:stall:'+id);assert.equal(s.bag[id],2);
  s.scene='town';act(s,'market:stall:'+id);assert.equal(s.bag[id],2);
  Object.assign(s,feira);act(s,'market:stall:'+id);
  assert.equal(s.bag[id],1);assert.equal(s.gold,62);
});
test('cicloColheitaVenda',()=>{
  const s=fresh();act(s,'plots:till');act(s,'plots:seed:item_seed_wheat');
  for(let i=0;i<3;i++){act(s,'plots:water');act(s,'bed:sleep');}
  assert.equal(s.village.plots[0].age,3);act(s,'plots:harvest');assert.equal(s.bag.item_crop_wheat,2);
  act(s,'shipping:put:item_crop_wheat');assert.equal(s.gold,100);act(s,'bed:sleep');assert.equal(s.gold,112);
  act(s,'bed:sleep');assert.equal(s.gold,112);assert.equal(s.bag.item_crop_wheat,1);
});
test('lojaFechadaPreservaSaldo',()=>{
  const s=fresh();s.scene='town';s.hour=23;const before=JSON.stringify(s);
  assert.match(act(s,'market:buy:item_seed_wheat'),/fechada/);assert.equal(JSON.stringify(s),before);
  s.hour=9;const price=D.items.item_seed_wheat.value;
  const stocked=D.shops[s.village.shop].stock.item_seed_wheat[0];
  for(let i=0;i<stocked;i++)act(s,'market:buy:item_seed_wheat');assert.equal(s.gold,100-price*stocked);
  assert.match(act(s,'market:buy:item_seed_wheat'),/esgotado/);act(s,'bed:sleep');s.hour=9;
  s.gold+=price;act(s,'market:buy:item_seed_wheat');assert.equal(s.bag.item_seed_wheat,5+stocked);
});
test('trabalhoRetomadoUmaEntrega',t=>{
  t.mock.timers.enable({apis:['Date'],now:10000});
  const s=fresh();s.scene='interior';s.house='House_Blacksmith';s.bag.item_material_iron_ore=2;act(s,'workshop:station:2');
  act(s,'workshop:make:recipe_forge_iron_sword');assert.equal(s.village.jobs.length,1);assert.equal(s.bag.item_material_iron_ore,undefined);
  const resumed=JSON.parse(JSON.stringify(s));A.init(resumed);
  assert.match(act(resumed,'workshop:collect:1'),/andamento/);
  t.mock.timers.tick(4500);act(resumed,'workshop:collect:1');act(resumed,'workshop:collect:1');
  assert.equal(resumed.bag.item_shop_weapon_sword_iron,1);assert.equal(resumed.village.jobs.length,0);
});
test('pesca exige janela, aceita cancelamento e encerra na captura',t=>{
  t.mock.timers.enable({apis:['Date'],now:10000});const s=fresh();
  act(s,'water:cast');act(s,'water:reel');assert.equal(s.village.lure,null);
  act(s,'water:cast');act(s,'water:cancel');assert.equal(s.village.lure,null);
  act(s,'water:cast');t.mock.timers.tick(2100);assert.match(act(s,'water:reel'),/Pescou/);
  assert.equal(Object.keys(s.bag).filter(id=>id.includes('fish_')).length,1);
  act(s,'water:cast');t.mock.timers.tick(7000);
  assert(A.actions(s,'water').some(a=>a.id==='v:water:cast'));
});
test('entrada nas 24 casas, serviço local, noites e retorno seguro',()=>{
  for(const id of Object.keys(D.homes)){
    const s=fresh();s.scene='town';s.x=.32;s.y=.81;s.hour=10;
    if(A.act(s,'v:door:'+id).includes('Atendimento'))s.hour=21;
    assert.equal(s.scene,'town');act(s,'door:'+id);act(s,'cross:'+id);assert.equal(s.house,id);
    assert.equal(s.scene,'interior');act(s,'leave');assert.equal(s.scene,'town');assert.equal(s.x,.32);assert.equal(s.y,.81);
  }
  const s=fresh();s.scene='town';s.hour=23;act(s,'enter:House_Inn');assert.equal(s.scene,'interior');s.village.room='guest_01';act(s,'tavern:sleep');
  assert.equal(s.gold,50);assert.equal(s.day,2);
});
test('diálogo original, amizade, trabalho e missão concedem um efeito por ação',()=>{
  const s=fresh();s.hour=10;meet(s,'npc_renko');const hello=act(s,'residents:talk');
  assert.match(hello,/Renko/);act(s,'residents:say:node_role');assert.equal(s.village.node,'node_role');
  s.bag.item_crop_wheat=1;act(s,'residents:gift');act(s,'companions:recruit:npc_renko');assert.equal(s.village.companions.npc_renko,undefined);
  s.village.friend.npc_renko=30;act(s,'companions:recruit:npc_renko');assert.equal(s.village.companions.npc_renko,undefined);
  s.village.chainLog.sq_renko_1={done:true};act(s,'companions:recruit:npc_renko');act(s,'companions:job:3');
  act(s,'bed:sleep');assert.equal(s.bag.item_material_wood,2);
  act(s,'forest:stone');act(s,'quests:accept:quest_first_supplies_for_cindar');
  act(s,'quests:deliver:quest_first_supplies_for_cindar');act(s,'quests:deliver:quest_first_supplies_for_cindar');assert.equal(s.gold,150);
});
test('estufa, processamento, animais e calendário sobrevivem à virada',()=>{
  const s=fresh();A.preset(s,'v-estufa');act(s,'buildings:greenhouse');assert.equal(s.village.plots.length,10);
  for(let i=0;i<4;i++){act(s,'bed:sleep');assert.equal(s.village.plots.length,10);}
  act(s,'bed:sleep');assert.equal(s.village.plots.length,18);
  A.preset(s,'v-animais');act(s,'animals:collect:animal_cow');act(s,'animals:feed:animal_cow');act(s,'bed:sleep');
  assert.equal(s.village.herd.animal_cow.stock,1);
  A.preset(s,'v-oficina');act(s,'workshop:process:cheese');act(s,'bed:sleep');act(s,'workshop:finish:cheese');
  assert.equal(s.bag.item_consumable_food_goat_cheese,1);
  s.day=28;s.hour=23;A.advanceHours(s,1);assert.equal(A.calendar(s).season,'Brasa');
});
test('os 21 capítulos exigem seus objetivos e persistem recompensa única',t=>{
  const s=fresh();s.scene='town';s.hour=10;s.adv={run:1,visited:{},kills:{},fragments:[],carried:[]};
  const previous=globalThis.Aventura,adventure=require('../aventura');
  t.after(()=>{globalThis.Aventura=previous;});
  let gold=s.gold;
  for(const q of D.story){
    act(s,'quests:story:'+q.id);
    assert(!s.village.quests[q.id].done);
    if(q.depth)s.adv.visited[q.depth]={depth:q.depth};
    if(q.cost&&!q.cost.item_quest_ledger_page&&!q.cost.item_quest_litany_verse)Object.assign(s.bag,q.cost);
    if(q.kills)s.adv.kills.mob=(s.adv.kills.mob||0)+q.kills;
    if(q.talk){
      if(D.people[q.talk]){s.hour=q.talk==='npc_maelor'?21:10;meet(s,q.talk);act(s,'residents:talk');}
      else {s.scene='cave';s.adv.floor=q.depth||90;Object.assign(s,require('../piso-caverna').patamar('ascent'));act(s,'ascent:audience:'+q.id);}
    }
    const type={mq_act1_04_guardiao_da_agua:'enemy_cave_mite_queen',mq_act2_04_gate_of_frost:'enemy_rimelock_colossus',mq_act4_02_the_jailer:'enemy_void_herald'}[q.id];
    if(type){assert(A.actions(s,'quests').find(x=>x.id.endsWith('finish:'+q.id)).disabled);s.adv.kills[type]=1;}
    const part={mq_act1_05_fragmento_da_agua:'water',mq_act2_05_fragment_of_memory:'memory',mq_act3_05_fragment_of_life:'life'}[q.id];
    if(part||q.id==='mq_act4_03_vel_karaum'){
      const pace=require('../ritmo-campanha'),stage=pace.stages.findIndex(row=>row[4]===q.id);
      s.day=s.village.lastDay=pace.due(s,stage);
    }
    if(part){assert(A.actions(s,'quests').find(x=>x.id.endsWith('finish:'+q.id)).disabled);s.adv.fragments.push(part);}
    if(q.cost?.item_quest_ledger_page)for(const house of ['House_Archive','House_Registry','House_MarketHall']){s.scene='interior';s.house=house;act(s,'interior:page');}
    if(q.cost?.item_quest_litany_verse)for(const floor of [75,76,77]){s.scene='cave';s.adv.floor=floor;s.adv.visited['1-'+floor]={depth:floor,sites:[{kind:'treasure',x:s.x,y:s.y}]};act(s,'caveChest:verse');}
    if(q.id.includes('thrall_mercy')){
      s.scene='cave';s.adv.floor=45;
      const foes=Array.from({length:3},(_,i)=>({type:'enemy_mindbound_thrall',id:'t'+i,x:s.x,y:s.y,hp:4,maxHp:10}));
      s.adv.visited['1-45']={depth:45,enemies:foes};assert.ok(adventure.sight(s,s,foes[0]));
      assert(A.actions(s,'quests').find(x=>x.id.endsWith('finish:'+q.id)).disabled);
      for(const foe of foes){act(s,'battle:mercy');assert(foe.freed);}
    }
    if(q.id.includes('quiet_priest'))act(s,'residents:verdict:exile');
    if(q.id.includes('broken_remembrance'))s.adv.carried.push('hope');
    if(q.id.includes('final_choice')){assert(A.actions(s,'quests').find(x=>x.id.endsWith('finish:'+q.id)).disabled);s.adv.fragments.push('hope');s.adv.ending='protect';}
    if(q.id==='mq_act4_03_vel_karaum'){
      assert(A.actions(s,'quests').find(x=>x.id.endsWith('finish:'+q.id)).disabled);
      act(s,'quests:vida:rush');
    }
    act(s,'quests:finish:'+q.id);act(s,'quests:finish:'+q.id);gold+=q.gold;
    assert(s.village.quests[q.id].done,q.id);assert.equal(s.gold,gold);
  }
});
test('presets apontam para operações reais e catálogo de receitas é navegável',()=>{
  for(const [id] of A.presets){const s=fresh();assert(A.preset(s,id));assert(A.actions(s,A.presetArea(id)).length>0,id);}
  const s=fresh(),ids=new Set(A.actions(s,'pocket').map(a=>a.id.split(':').at(-1)));
  for(const station of [1,2,3,4,6]){
    s.village.station=station;A.actions(s,'workshop').forEach(a=>ids.add(a.id.split(':').at(-1)));
  }
  for(const id of Object.keys(D.recipes))assert(ids.has(id),id);
});
test('23 cadeias pessoais e progressão de compromisso respeitam requisitos',()=>{
  assert.equal(D.chains.length,69);
  const s=fresh();s.hour=10;meet(s,'npc_nimble');
  act(s,'residents:request:sq_nimble_1');s.bag.item_material_wood=10;
  act(s,'residents:scene:sq_nimble_1:serrar');assert.equal(s.village.chainLog.sq_nimble_1.done,true);
  assert.equal(s.bag.item_material_wood,undefined);assert.equal(s.village.friend.npc_nimble,11); // entrega +8 e serrar junto +3
  assert(A.actions(s,'residents').find(a=>a.id.endsWith('sq_nimble_2')).disabled);
  A.preset(s,'v-romance');act(s,'residents:confess');
  assert.equal(s.village.romance.npc_sylveth.stage,1);
  for(let stage=2;stage<=3;stage++){
    for(let i=0;i<3;i++){
      act(s,'bed:sleep');s.hour=10;meet(s,'npc_sylveth');
      act(s,'residents:talk');act(s,'residents:talk');
      if(i===0){act(s,'residents:gift');assert.equal(s.village.romance.npc_sylveth.stage,stage-1);}
    }
    assert.equal(s.village.romance.npc_sylveth.stage,stage);
  }
  assert(A.info(s,'residents').includes('Compromisso'));
});
test('festivais, aniversário e banca de Nyx usam dias específicos',()=>{
  const s=fresh();s.scene='town';s.hour=21;A.preset(s,'v-noite');
  act(s,'market:lunar:item_seed_shadowroot');assert.equal(s.bag.item_seed_shadowroot,1);
  s.day=8;act(s,'market:lunar:item_seed_shadowroot');assert.equal(s.bag.item_seed_shadowroot,1);
  assert.equal(Object.keys(D.festivals).length,8);assert.equal(Object.keys(D.birthdays).length,28);
  s.day=D.birthdays.npc_sylveth;s.hour=10;s.village.chosen='npc_sylveth';s.bag.item_crop_carrot=1;
  act(s,'residents:gift');assert.equal(s.village.friend.npc_sylveth,4);
});

test('oito serviços urbanos e segredos preservam preço, efeito e datas',t=>{
  const s=fresh();s.scene='town';s.hour=21;s.gold=2000;
  s.adv={run:1,floor:40,seen:{enemy_silence_warden:true,enemy_ashwing_matriarch:true,enemy_goblin_warchief:true},kills:{},visited:{}};
  for(const id of Object.keys(D.people))s.village.friend[id]=150;
  assert.equal(A.actions(s,'services').filter(a=>a.id.startsWith('v:services:profession:')).length,8);
  meet(s,'npc_yael');act(s,'residents:profession:service_yael_book_order');
  for(let i=0;i<3;i++)act(s,'bed:sleep');assert.equal(s.bag.tome_ice_studies,1);
  s.hour=10;meet(s,'npc_brumdar');
  const discount=()=>A.actions(s,'services').find(r=>r.id==='v:services:profession:service_brumdar_repair_discount');
  s.village.friend.npc_brumdar=59;assert.match(discount().disabled,/Requer amizade nível 3.*Grátis.*30%/);
  s.village.friend.npc_brumdar=60;assert.ok(!discount().disabled);assert.match(discount().detail,/Grátis.*30%.*reparo de armas/);
  act(s,'services:profession:service_brumdar_repair_discount');assert.equal(s.village.flags.repairDiscount,true);
  const previous=globalThis.Aventura;globalThis.Aventura=require('../aventura.js');t.after(()=>{globalThis.Aventura=previous});
  s.adv.visited['1-40']={enemies:[{type:'enemy_silence_warden',hp:1,x:s.x,y:s.y}]};
  s.scene='cave';s.bag.item_consumable_agua_viva=1;act(s,'battle:offering');assert.equal(s.village.flags.warden_peaceful_forever,true);
  act(s,'battle:egg');assert.ok(!s.village.flags.coldEgg);
  act(s,'battle:duel');s.adv.kills.enemy_goblin_warchief=1;act(s,'battle:truce');assert.ok(!s.village.flags.goblinNeutralRun,'um abate remoto não estabelece a trégua');
  s.adv.visited['1-40']={enemies:[]}; // Andar salvo na versão com a provisão unitária.
  s.bag.item_material_glowcap=5;act(s,'battle:scq_merchant_list_1');const before=s.gold;act(s,'battle:merchant');assert.equal(s.gold,before-18);
});
test('153 fichas do catálogo abrem interações e cada receita prepara a ação exata',()=>{
  let total=0;
  for(const group of ['homes','recipes','shops','people','animals'])for(const id of Object.keys(D[group])){
    const s=fresh(),area=A.preview(s,group,id),actions=A.actions(s,area);assert(actions.some(a=>!a.disabled),id);
    if(group==='recipes'){
      const annex={recipe_vale_wine:'wine',recipe_goat_cheese:'cheese'}[id];
      assert.equal(actions[0].id,annex?'v:workshop:process:'+annex:'v:'+area+':make:'+id);
      assert.equal(actions[0].disabled,'');A.act(s,actions[0].id);
      if(annex)assert.ok(s.village.process[annex]);else assert.equal(s.village.jobs[0].id,id);
    }
    total++;
  }
  assert.equal(total,153);
});

test('a agenda respeita presença, banho e diária dependem do cômodo e cada balcão mantém seu comércio',()=>{
  const s=fresh();s.scene='town';s.hour=12;s.energy=15;s.gold=300;
  s.village.chosen='npc_brumdar';s.bag.item_crop_wheat=1;
  for(const action of ['residents:talk','residents:gift','tavern:sleep','services:profession:service_gruta_thermal_bath'])act(s,action);
  assert.equal(s.village.friend.npc_brumdar||0,0);assert.equal(s.bag.item_crop_wheat,1);
  assert.equal(s.energy,15);assert.equal(s.gold,300);assert.equal(s.day,1);

  act(s,'enter:House_Inn');act(s,'services:counter:npc_gruta');
  assert.equal(s.village.activeCounter,'npc_gruta');
  act(s,'services:counter:npc_orlan');
  assert.equal(s.village.activeCounter,'npc_gruta');assert.equal(s.village.shop,'shop_gruta');
  s.village.activeCounter=null;s.village.room='salon';act(s,'services:profession:service_gruta_thermal_bath');assert.equal(s.gold,300);
  s.village.room='bath';act(s,'services:profession:service_gruta_thermal_bath');
  assert.equal(s.gold,250);assert.equal(s.energy,100);
  s.village.room='guest_02';act(s,'tavern:sleep');assert.equal(s.day,2);assert.equal(s.gold,200);
});

test('arsenal e grimório respeitam o vendedor, inclusive ao repetir um comando antigo',()=>{
  const adventure=require('../aventura.js'),s=fresh();s.gold=500;
  A.preview(s,'shops','shop_brumdar');
  const weapon=adventure.actions(s,'market').find(a=>a.id.startsWith('av:purchase:'));
  assert.ok(weapon);assert.ok(!adventure.actions(s,'market').some(a=>a.id.startsWith('av:learn:')));
  A.preview(s,'shops','shop_thalindra');
  const spell=adventure.actions(s,'market').find(a=>a.id.startsWith('av:learn:'));
  assert.ok(spell);
  A.preview(s,'shops','shop_mella');const gold=s.gold;
  assert.equal(adventure.actions(s,'market').length,0);
  for(const id of [weapon.id,spell.id])adventure.act(s,id);
  assert.equal(s.gold,gold);assert.ok(A.actions(s,'market').some(a=>a.id==='v:market:buy:item_consumable_food_bread'&&!a.disabled));
  s.scene='town';assert.ok(!A.actions(s,'market').some(a=>a.id.startsWith('v:market:buy:')&&!a.disabled));
});
test('oito festas exibem jornada específica e recompensa anual única',t=>{
  const previous=globalThis.Aventura,combat=require('../aventura');globalThis.Aventura=combat;
  t.after(()=>{globalThis.Aventura=previous;});
  const booth=require('../barraca-festival').spot;
  for(const [day,festival] of Object.entries(D.festivals)){
    const s=fresh();s.day=Number(day);combat.init(s);s.hour=21;
    act(s,'calendar:enroll');assert(!Object.keys(s.village.events).length);
    s.scene='town';Object.assign(s,{x:booth.x,y:booth.y});act(s,'festival:enroll');assert(A.actions(s,'festival').find(a=>a.id==='v:festival:festival-finish').disabled);
    const v=s.village;
    switch(festival.id){
    case 'festival_plantio':
      for(let i=0;i<5;i++){act(s,'plots:till');act(s,'plots:seed:item_seed_thandra_wheat');act(s,'plots:next');}break;
    case 'festival_caravana':case 'festival_torneio':{
      s.adv.kills.mob=3;assert(A.actions(s,'festival').find(x=>x.id.endsWith('festival-finish')).disabled);
      let checkpoint;
      while((checkpoint=A.festivalCheckpoint(s))){
        Object.assign(s,{x:checkpoint.x,y:checkpoint.y});act(s,'festival:bout');assert.equal(s.scene,'cave');
        const foe=s.adv.festivalMatch.arena.enemies[0];
        for(let i=0;i<200&&s.adv.festivalMatch;i++){
          s.x=foe.x-.004;s.y=foe.y;
          if(i%4===0)combat.act(s,'av:light');combat.tick(s,.125);
        }
        assert.equal(s.scene,'town');assert.ok(v.events[checkpoint.key].wins>checkpoint.stage);
      }
      assert.equal(Object.keys(s.adv.visited).length,0);break;
    }
    case 'festival_luas':for(const moon of ['Alihana','Senya','Nyx'])act(s,'shrine:echo:'+moon);break;
    case 'festival_colheita':s.bag.item_crop_wheat_gold=1;break;
    case 'festival_veus':act(s,'market:veil');break;
    case 'festival_vigilia':act(s,'shrine:vigil');break;
    case 'festival_ano_novo':
      s.bag.item_crop_wheat=5;for(const id of RotinasCidade.peopleAt(s,'town').slice(0,5)){meet(s,id);act(s,'residents:gift');}break;
    }
    s.scene='town';Object.assign(s,{x:booth.x,y:booth.y});
    const before=s.gold;act(s,'festival:festival-finish');assert(s.gold>before,festival.id);
    const after=s.gold;act(s,'festival:festival-finish');assert.equal(s.gold,after);
  }
});

