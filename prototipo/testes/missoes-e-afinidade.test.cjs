'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia'),D=require('../aldeia-dados'),R=require('../rotinas-cidade');
function fresh(){const s=E.novo();A.init(s);V.init(s);s.hour=10;s.gold=1000;return s;}
test('o chamado inicial acompanha o primeiro encontro e a retomada de saves antigos',()=>{
  const s=fresh(),id='mq_act1_00';assert.equal(s.village.quests[id].done,false);
  meet(s,'npc_pip');V.act(s,'v:residents:talk');assert.equal(s.village.quests[id].spoken,false);
  meet(s,'npc_corvus');V.act(s,'v:residents:talk');assert.equal(s.village.quests[id].spoken,true);
  const copy=JSON.parse(JSON.stringify(s));V.init(copy);const gold=copy.gold;
  V.act(copy,'v:quests:finish:'+id);V.act(copy,'v:quests:finish:'+id);
  assert.equal(copy.gold,gold);assert.ok(copy.village.quests[id].done);
  const old=fresh();delete old.village.quests[id];old.village.quests.mq_act1_01_fonte_adormecida={done:false,spoken:true};
  V.init(old);assert.ok(old.village.quests[id].done);assert.equal(old.village.quests.mq_act1_01_fonte_adormecida.spoken,true);
});
function meet(s,id){
  const p=R.plan(s,id);s.scene=p.place?.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;
  s.village.chosen=id;s.village.room=D.homes[s.house]?.rooms[0];
}
function stage(s,id){
  const q=D.chains.find(q=>q.id===id);
  for(const prev of D.chains.filter(x=>x.npc===q.npc&&x.step<q.step))s.village.chainLog[prev.id]={done:true};
  s.village.friend[q.npc]=150;s.adv.chapter=5;meet(s,q.npc);
  V.act(s,'v:residents:request:'+id);assert.ok(s.village.chainLog[id]);return q;
}
test('Gruta recebe o banquete da barraca da Colheita e preserva a entrega antiga',()=>{
  const feast=D.festivals[63].dish,caseId='sq_gruta_3';
  for(const item of [feast,'item_festival_cake']){
    const s=fresh();stage(s,caseId);
    s.bag.item_consumable_food_festival_cake=1;
    assert.ok(!V.actions(s,'services').some(action=>action.id==='v:services:objective:'+caseId));
    V.act(s,'v:residents:scene:'+caseId+':guardar');
    assert.ok(!s.village.chainLog[caseId].done);
    s.bag[item]=1;
    V.act(s,'v:residents:scene:'+caseId+':guardar');assert.ok(s.village.flags.service_unlock_gruta_daily_dishes);
    assert.equal(s.bag[item],undefined);assert.equal(s.bag.item_consumable_food_festival_cake,1);
    const wallet=s.gold;V.act(s,'v:residents:scene:'+caseId+':guardar');assert.equal(s.gold,wallet);
  }
});
test('dois pratos com efeito podem ser retirados de Gruta por dia, inclusive após retomar',()=>{
  const id='npc_gruta',key='v:residents:favor:'+id,omelette='item_consumable_food_hearty_omelette',soup='item_consumable_food_pumpkin_soup';
  const s=fresh();meet(s,id);s.village.flags.service_unlock_gruta_daily_dishes=true;
  V.act(s,key);assert.equal(s.bag[omelette],1);
  const restored=JSON.parse(JSON.stringify(s));V.init(restored);V.act(restored,key);assert.equal(restored.bag[soup],1);
  V.act(restored,key);assert.equal(restored.bag[soup],1);assert.equal(restored.bag[omelette],1);
  restored.village.daily['favor/'+id]=true;V.act(restored,key);assert.equal(restored.bag[soup],2);
  V.advanceHours(restored,24);meet(restored,id);V.act(restored,key);assert.equal(restored.bag[omelette],2);
});
test('Dagna varia as conversas entre dias e reconhece o mapa que liberou',()=>{
  const s=fresh(),lines=new Set();
  s.village.friend.npc_dagna=60;
  s.village.flags.service_unlock_dagna_vein_map=true;
  for(const day of [1,2,3,4,5]){
    s.day=day;meet(s,'npc_dagna');
    const line=V.act(s,'v:residents:talk');
    assert.equal(V.act(s,'v:residents:talk'),line);
    lines.add(line);
  }
  assert.equal(lines.size,5);
  assert.ok([...lines].some(line=>line.includes('mapa')));
});
test('Dagna recebe a pele do Glacier Maw depois da recarga e não oferece a coleta no bosque',()=>{
  const s=fresh(),id='item_quest_glacier_hide',quest='sq_dagna_3';stage(s,quest);
  s.scene='farm';assert.ok(!V.actions(s,'forest').some(row=>row.id.endsWith(quest)));
  A.preview(s,'enemies','enemy_glacier_maw');
  const enemy=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies[0];enemy.hp=1;
  s.x=enemy.x;s.y=enemy.y;
  assert.match(ateImpacto(s,'av:light'),/derrotado/);assert.equal(s.bag[id],1);
  ateImpacto(s,'av:light');assert.equal(s.bag[id],1);
  let raw;const disk={getItem:()=>raw,setItem:(k,v)=>{raw=v;}};
  assert.ok(E.salvar(s,'teste',disk));const loaded=E.carregar('teste',disk);meet(loaded,'npc_dagna');
  assert.equal(V.label(id),'Pele glacial');
  V.act(loaded,'v:residents:scene:'+quest+':dagna');assert.equal(loaded.bag[id],undefined);
  assert.ok(loaded.village.flags.service_unlock_dagna_vein_map);
  const gold=loaded.gold;V.act(loaded,'v:residents:scene:'+quest+':dagna');assert.equal(loaded.gold,gold);
});
test('a gravura antiga entrega uma única vez e ativa a análise a metade do preço',()=>{
  const s=fresh();stage(s,'sq_thalindra_3');s.bag.item_quest_nymirian_engraving=1;
  V.init(s);V.init(s);assert.equal(s.bag.item_key_nymirian_engraving,1);
  const first=s.gold;V.act(s,'v:residents:scene:sq_thalindra_3:guardar');assert.equal(s.bag.item_key_nymirian_engraving,undefined);
  const reward=s.gold;assert.ok(reward>first);V.act(s,'v:residents:scene:sq_thalindra_3:guardar');assert.equal(s.gold,reward);
  s.bag.item_material_rot_gland=1;V.act(s,'v:services:profession:service_thalindra_analysis');assert.equal(reward-s.gold,40);
});
test('cada caçada aceita só o grupo correto depois do aceite',()=>{
  const targets={boss_forge_tyrant:'enemy_forge_tyrant_vask',band_veilkin_witch:'enemy_veilkin_witch',band_grimfang:'enemy_grimfang_packleader',
    boss_packlord_ruvash:'enemy_packlord_ruvash',band_low_road_creature:'enemy_rot_beetle',band_2_miniboss:'enemy_packlord_ruvash',band_night_pest:'enemy_roost_cave_bat'};
  for(const q of D.chains.filter(x=>x.kind==='Defeat')){
    const s=fresh(),type=targets[q.target];s.adv.kills[type]=5;stage(s,q.id);s.adv.kills.enemy_draconic_elder=9;
    // Pedidos com cena concluem pela escolha; os demais pela entrega.
    const row=()=>V.actions(s,'residents').find(x=>x.id.endsWith('deliver:'+q.id)||x.id.includes(':scene:'+q.id+':'));
    assert.ok(row().disabled,q.id);s.adv.kills[type]+=q.qty;assert.ok(!row().disabled,q.id);
  }
});
test('cinco assinaturas exigem cinco moradores e o diário não substitui o veio do andar 15',()=>{
  const s=fresh();stage(s,'sq_tovin_3');for(let i=0;i<5;i++)V.act(s,'v:residents:talk');assert.equal(s.village.chainLog.sq_tovin_3.n,1);
  for(const id of ['npc_pip','npc_brumdar','npc_corvus','npc_mara']){meet(s,id);V.act(s,'v:residents:talk');}
  assert.equal(s.village.chainLog.sq_tovin_3.n,5);
  stage(s,'sq_dagna_2');s.adv.floor=15;s.scene='cave';const f=A.view(s),ore=f.nodes[0];
  Object.assign(s,{x:0,y:0});assert.ok(!V.actions(s,'quests').some(x=>x.id.includes(':explore:')));assert.ok(!V.actions(s,'mine').some(x=>x.id.includes(':explore:')));
  Object.assign(s,{x:ore.x,y:ore.y});V.act(s,'v:mine:explore:sq_dagna_2');assert.equal(s.village.chainLog.sq_dagna_2.n,1);
});
test('presente odiado preserva o estágio; o Nymirian tem agenda tardia e o Peregrino tem respostas',()=>{
  const s=fresh(),v=s.village;meet(s,'npc_ozzra');v.romance.npc_ozzra={stage:1,talk:3,gift:0};s.bag={item_material_wood:1};
  V.act(s,'v:residents:gift');assert.equal(v.romance.npc_ozzra.stage,1);assert.equal(v.romance.npc_ozzra.gift,0);
  assert.ok(!R.plan(s,'npc_nymiriano').place);v.quests.mq_act3_05_fragment_of_life={done:true};
  meet(s,'npc_nymiriano');assert.equal(s.house,'House_Temple');assert.match(V.act(s,'v:residents:talk'),/Fonte/);
  s.hour=15;meet(s,'npc_nymiriano');assert.equal(s.house,'House_Archive');meet(s,'npc_vaalara_wanderer_01');
  V.act(s,'v:residents:talk');assert.ok(V.actions(s,'residents').some(x=>x.id.includes(':say:')));
});
test('a caravana percorre duas paradas acessíveis; fuga ou derrota preservam o mundo e não contam vitória',()=>{
  require('../mundo-dados');const W=require('../mundo'),b=require('../barraca-festival').spot;
  let s=fresh();s.scene='town';s.day=21;s.x=b.x;s.y=b.y;
  V.act(s,'v:festival:enroll');const p=V.festivalCheckpoint(s);assert.ok(W.path('town',b,p).length);assert.ok(W.collision('town',p.x,p.y));
  s.x=p.x;s.y=p.y;V.act(s,'v:festival:bout');V.act(s,'v:battle:withdraw');
  assert.equal(s.scene,'town');assert.equal(s.village.events[p.key].wins||0,0);
  V.act(s,'v:festival:bout');s=JSON.parse(JSON.stringify(s));const enemy=s.adv.festivalMatch.arena.enemies[0];
  s.x=enemy.x-.004;s.y=enemy.y;s.hp=1;s.adv.grace=0;
  for(let i=0;i<80&&s.adv.festivalMatch;i++)A.tick(s,.125);
  assert.equal(s.scene,'town');assert.ok(s.hp>0);assert.ok(!s.adv.corpse);assert.equal(s.village.events[p.key].wins||0,0);
  assert.deepEqual(s.adv.visited,{});assert.equal(s.adv.run,1);
  s.village.events[p.key].wins=1;const q=V.festivalCheckpoint(s);assert.ok(W.path('town',p,q).length);assert.ok(W.collision('town',q.x,q.y));
});
test('o catálogo lista 23 serviços; pergaminho, prato, antídoto e descoberta lunar exigem os respectivos vínculos',()=>{
  // Consumidores externos de mochila, estações, licenças, remessa, resgate e mapas têm seus próprios contratos.
  const ns=D.chains.filter(q=>q.step===3);assert.equal(new Set(ns.map(q=>q.service)).size,23);
  const supplies={item_consumable_food_hearty_omelette:1,scroll_cast_heal_minor:1,item_consumable_potion_antidote:1};
  for(const [npc,id] of [['npc_gruta','item_consumable_food_hearty_omelette'],['npc_ozzra','scroll_cast_heal_minor'],['npc_savra','item_consumable_potion_antidote']]){
    const s=fresh(),q=ns.find(x=>x.npc===npc);meet(s,npc);
    assert.ok(!V.actions(s,'residents').some(x=>x.id.includes(':favor:')));
    s.village.flags[q.service]=true;if(q.item)s.bag[q.item]=1;s.bag.item_material_rot_gland=1;
    const before=s.bag[id]||0;V.act(s,'v:residents:favor:'+npc);assert.equal(s.bag[id]-before,supplies[id]);
    V.act(s,'v:residents:favor:'+npc);assert.equal(s.bag[id]-before,1);
  }
  const s=fresh();s.day=21;s.hour=21;meet(s,'npc_maelor');s.village.flags.service_unlock_maelor_night_guide=true;
  assert.ok(!s.village.flags.nyx);V.act(s,'v:residents:favor:npc_maelor');assert.ok(!s.village.flags.nyx);
  s.bag.luandil_lens=1;V.act(s,'v:residents:favor:npc_maelor');assert.ok(s.village.flags.nyx);
});
test('o gosto de Yael por peixe inclui o Mirrorfin capturado na caverna',()=>{
  const s=Estado.novo();s.scene='town';s.hour=21;s.village.chosen='npc_yael';s.bag.item_fish_mirrorfin=2;
  assert.match(Aldeia.act(s,'v:residents:gift'),/amizade \+2/);
  assert.equal(s.village.friend.npc_yael,2);assert.equal(s.bag.item_fish_mirrorfin,1);
  Aldeia.act(s,'v:residents:gift');assert.equal(s.village.friend.npc_yael,2);
});
