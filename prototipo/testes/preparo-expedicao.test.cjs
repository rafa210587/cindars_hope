'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const village=require('../aldeia.js'),av=require('../aventura.js'),pack=require('../mochila.js'),state=require('../estado.js');
const wood='item_ammo_arrow_wood',bow='weapon_bow_basic';
const buy=(s,sku)=>state.dispatch(s,'v:market:buy:'+sku);
function openStall(s){
  // A caminhada é coberta pelo playtest no navegador. Aqui se exercita o mesmo atendimento.
  s.scene='town';state.tempo(s,2);
  state.dispatch(s,'v:market:choose');state.dispatch(s,'v:market:shop:shop_weapons_armor');
}
function floor(s){
  s.scene='cave';s.adv.visited['1-1']={depth:1,enemies:[],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
}
test('dano elemental da flecha independe da rolagem de queimadura ou lentidão',()=>{
  function shoot(kind,world){
    const s=state.novo();floor(s);const a=s.adv;
    const e={id:'alvo',type:'enemy_undead_shambler',hp:200,maxHp:200,x:s.x+.01,y:s.y,next:100,phase:1};
    a.visited['1-1'].enemies=[e];a.world=world;a.right=bow;a.durability[bow]=80;
    a.worn={ammo:'item_ammo_arrow_'+kind};ateImpacto(s,'av:light');return {damage:200-e.hp,burn:e.periodic?.status_burn?.remaining||0};
  }
  const fire=[],frost=[];
  for(let seed=1;seed<=32;seed++){fire.push(shoot('fire',seed));frost.push(shoot('frost',seed));}
  assert.ok(fire.some(r=>r.burn)&&fire.some(r=>!r.burn));
  // Parear pela semente conserva o mesmo roll crítico nas duas munições.
  assert.ok(fire.every((row,i)=>row.damage>frost[i].damage));
});
test('campanha nova compra arco e feixe e usa até a última flecha após salvar',()=>{
  const s=state.novo();openStall(s);
  assert.equal(s.gold,100);assert.ok(av.actions(s,'market').some(r=>r.id==='av:purchase:'+bow&&r.label==='Arco básico'&&!r.disabled));
  assert.ok(village.actions(s,'market').some(r=>r.label==='Comprar · Flecha de madeira ×10'));
  state.dispatch(s,'av:purchase:'+bow);assert.equal(s.gold,65);
  buy(s,wood);assert.equal(s.bag[wood],10);assert.equal(s.gold,45);
  state.dispatch(s,'av:equipMode');state.dispatch(s,'av:right:'+bow);assert.equal(s.adv.right,bow);
  state.dispatch(s,'av:wear:'+wood);assert.equal(s.bag[wood],9);assert.equal(s.adv.worn.ammo,wood);
  state.dispatch(s,'av:takeOff:ammo');assert.equal(s.bag[wood],10);
  state.dispatch(s,'av:wear:'+wood);floor(s);
  for(let i=0;i<9;i++){s.adv.clock+=2;ateImpacto(s,'av:light',state.dispatch);}
  assert.equal(s.bag[wood],undefined);assert.equal(s.adv.worn.ammo,wood);
  const values=new Map(),disk={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  assert.ok(state.salvar(s,'campanha',disk));
  const loaded=state.carregar('campanha',disk);loaded.adv.clock+=2;
  const before=loaded.energy;ateImpacto(loaded,'av:light',state.dispatch);assert.ok(loaded.energy<before);
  assert.equal(loaded.adv.worn.ammo,undefined);
  const after=loaded.energy;loaded.adv.clock+=2;ateImpacto(loaded,'av:light',state.dispatch);
  state.dispatch(loaded,'av:takeOff:ammo');assert.equal(loaded.energy,after);assert.equal(loaded.bag[wood],undefined);
});
test('recusa arma exclusiva e prata antes da cadeia e diferencia qualidade defensiva',()=>{
  const s=state.novo();openStall(s);const offers=()=>{const ids=new Set();for(let i=0;i<8;i++){
    for(const row of av.actions(s,'market'))ids.add(row.id);av.act(s,'av:armsPage');}return ids;};
  assert.ok(!offers().has('av:purchase:weapon_sword_silver'));s.gold=4000;av.act(s,'av:purchase:weapon_sword_blackstone');assert.equal(s.gold,4000);
  s.village.chainLog.sq_brumdar_3={done:true};assert.ok(!offers().has('av:purchase:weapon_sword_silver'));
  village.preview(s,'shops','shop_brumdar');assert.ok(offers().has('av:purchase:weapon_sword_silver'));
  assert.ok(!offers().has('av:purchase:weapon_sword_meteoric'));
  buy(s,'item_shop_armor_leather');state.dispatch(s,'av:wear:item_shop_armor_leather');const flat=()=>av.stats(s).find(row=>row.id==='defense').value;
  assert.equal(flat(),6);s.adv.worn.armor='item_armor_heavy_blackstone';const base=flat();s.adv.worn.armor+='_living_forge_q2';assert.ok(flat()>base);
});
test('óleos, antídoto, refeição e proteção usam carga, duração e persistência',()=>{
  const s=state.novo();function use(id){s.bag[id]=1;return pack.act(s,'pack:food:'+id);}
  use('item_consumable_oil_fire');assert.deepEqual(s.adv.coating,{weapon:s.adv.right,element:'fire',until:180});
  use('item_consumable_potion_ice_resist');assert.equal(s.adv.iceResistUntil,300);
  use('item_consumable_potion_antidote');assert.equal(s.bag.item_consumable_potion_antidote,1);
  s.adv.dot={status:'poison',end:3};pack.act(s,'pack:food:item_consumable_potion_antidote');assert.equal(s.adv.dot,undefined);
  s.hunger=s.mana=0;use('item_consumable_food_moonbean_soup');assert.deepEqual([s.hunger,s.mana],[45,20]);
  use('item_consumable_food_tear_tonic');assert.equal(av.limits(s).mana,130);
  const saved=JSON.parse(JSON.stringify(s));village.advanceHours(saved,24);assert.equal(av.limits(saved).mana,100);
});
test('dois nós retirados devolvem pontos e liberam slots antigos, preservando a esquiva normal',()=>{
  let s=state.novo();s.adv.ranks={crafting_pack_order:1,survival_emergency_roll:2,'crafting.mecanismo_campo':1};
  s.adv.slots=['skill_survival_emergency_roll',null,'skill_crafting_mecanismo_campo',null];s.adv.selected='crafting.mecanismo_campo';
  s=JSON.parse(JSON.stringify(s));const before=s.adv.points;
  av.init(s);av.init(s);assert.equal(s.adv.points,before+3);assert.equal(s.adv.ranks.crafting_pack_order,1);
  assert.deepEqual(s.adv.slots,[null,null,null,null]);assert.equal(s.adv.selected,null);
  for(const id of ['survival_emergency_roll','crafting.mecanismo_campo']){
    assert.equal(require('../aventura-dados.js').nodes[id],undefined);av.act(s,'av:buy:'+id);assert.equal(s.adv.points,before+3);
  }
  floor(s);s.adv.heading='right';const x=s.x;av.act(s,'av:dodge');assert.ok(s.x>x);assert.ok(s.energy<100);
});
test('Mochila Ordenada exige pré-requisito e um ponto, restaura atalhos e protege reserva vazia após recarga',()=>{
  let s=state.novo();s.adv.points=2;av.act(s,'av:tree:crafting');
  const train=id=>{av.act(s,'av:node:'+id);return av.act(s,'av:buy:'+id);};
  assert.match(train('crafting_pack_order'),/Requer/);assert.equal(s.adv.points,2);
  assert.match(pack.act(s,'pack:savePreset'),/Treine/);train('crafting_fast_hands');train('crafting_pack_order');assert.equal(s.adv.points,0);
  const carrot='item_crop_carrot',stone='item_material_stone';s.bag[carrot]=1;pack.sync(s);const index=s.pack.findIndex(slot=>slot?.id===carrot);
  pack.act(s,'pack:select:'+index);pack.act(s,'pack:reserve');pack.act(s,'pack:bind:0');pack.act(s,'pack:savePreset');s.quick[0]=null;
  delete s.bag[carrot];s.bag[stone]=2;pack.sync(s);
  assert.equal(s.pack[index],null);
  const diskMap=new Map(),disk={getItem:k=>diskMap.get(k),setItem:(k,v)=>diskMap.set(k,v)};
  assert.ok(state.salvar(s,'campanha',disk));s=state.carregar('campanha',disk);
  pack.act(s,'pack:loadPreset');assert.equal(s.quick[0],carrot);
  pack.act(s,'pack:select:'+s.pack.findIndex(slot=>slot?.id===stone));assert.match(pack.act(s,'pack:move:'+index),/reserva/);
  s.bag[carrot]=1;pack.sync(s);assert.equal(s.pack[index].id,carrot);
  pack.act(s,'pack:select:'+index);pack.act(s,'pack:unreserve');assert.equal(pack.reserved(s,index),undefined);
});
test('resistência a fogo e gelo reduz projétil real pela metade e expira no relógio',()=>{
  function received(element,potion,expire=false){
    const s=state.novo();floor(s);
    if(potion){s.bag[potion]=1;pack.act(s,'pack:food:'+potion);}
    const f=s.adv.visited['1-1'];
    if(expire)s.adv.clock=301;
    f.shots=[{id:'hostil',creature:'enemy_goblin_scrounger',art:'tiro',x:s.x-.001,y:s.y,dx:1,dy:0,left:100,speed:380,damage:24,element,statuses:[]}];
    av.tick(s,.05);return 100-s.hp;
  }
  for(const [element,kind] of [['fire','fire'],['ice','ice']]){
    const potion='item_consumable_potion_'+kind+'_resist';
    assert.equal(received(element),24);assert.equal(received(element,potion),12);assert.equal(received(element,potion,true),24);
  }
});
test('rajada exige três flechas e arco, sem cobrar ao recusar',()=>{
  const s=state.novo();floor(s);s.adv.slots[0]='skill_ranged_multishot_fan';s.bag[wood]=3;
  assert.match(av.act(s,'av:slot:0'),/arco ou besta/);assert.equal(s.bag[wood],3);
  s.adv.right=bow;s.adv.durability[bow]=80;s.bag[wood]=2;
  assert.match(av.act(s,'av:slot:0'),/3 flecha/);assert.equal(s.energy,100);
  s.bag[wood]=3;av.act(s,'av:slot:0');assert.equal(s.bag[wood],undefined);assert.ok(s.energy<100);
});
test('varinha de gelo usa sua última carga, conserva a arma e volta carregada após dormir',()=>{
  const s=state.novo();floor(s);const id='weapon_wand_frost';s.bag['item_'+id]=1;
  av.act(s,'av:equipRight:item_'+id);av.act(s,'av:spell:spell_ice_spike');
  assert.equal(s.adv.spell,'spell_ice_spike');s.adv.wandCharges={[id]:1};
  av.act(s,'av:magic');assert.equal(s.mana,95);assert.equal(s.adv.wandCharges[id],0);
  s.adv.clock+=5;assert.match(av.act(s,'av:magic'),/sem cargas/);assert.equal(s.mana,95);
  s.scene='farm';state.dispatch(s,'v:bed:sleep');assert.equal(s.adv.right,id);
  assert.deepEqual(s.adv.wandCharges,{});
});
test('Rações reduz a fome e mantém a fadiga diurna; kits e campo exigem um lugar seguro',()=>{
  const before=state.novo(),after=state.novo();after.adv.ranks.survival_low_rations=3;
  state.tempo(before,1);state.tempo(after,1);
  assert.ok(Math.abs((100-after.hunger)/(100-before.hunger)-.70)<1e-9);assert.equal(after.fatigue,before.fatigue);
  const s=state.novo();floor(s);const a=s.adv,f=a.visited['1-1'];s.energy=40;s.fatigue=35;s.hp=30;a.slots[0]='skill_survival_kit_emergencia';s.bag.item_consumable_field_dressing=1;
  f.enemies=[{id:'sentinela',type:'enemy_goblin_scrounger',hp:100,x:s.x+.015,y:s.y}];assert.match(av.act(s,'av:slot:0'),/Afaste-se/);
  assert.equal(s.bag.item_consumable_field_dressing,1);f.enemies=[];av.act(s,'av:slot:0');
  assert.ok(s.energy>40&&s.fatigue<35);assert.equal(s.hp,30);
});
test('Confluência cobra três pontos pelas três patentes e preserva a escolha exclusiva',()=>{
  const id='magic_capstone_elemental_confluence',s=state.novo();av.preview(s,'nodes',id);
  const before=s.adv.points;
  av.act(s,'av:buy:'+id);av.act(s,'av:variant:senya');
  for(let i=0;i<3;i++)av.act(s,'av:buy:'+id);
  av.act(s,'av:variant:anya');assert.equal(s.adv.variants.magic,'senya');
  assert.equal(s.adv.ranks[id],3);assert.equal(s.adv.points,before-3);
});
test('Ritmo de Batalha aceita três patentes e só ativa Kaand ao quebrar uma guarda',()=>{
  const id='melee_capstone_battle_rhythm',s=state.novo();
  av.preview(s,'nodes',id);const a=s.adv,before=a.points;
  for(let i=0;i<4;i++)av.act(s,'av:buy:'+id);
  assert.equal(a.ranks[id],3);assert.equal(a.points,before-3);
  floor(s);av.act(s,'av:variant:kaand');
  const e={id:'alvo',type:'enemy_undead_shambler',hp:600,maxHp:600,x:s.x+.001,y:s.y,next:100,phase:1};
  a.visited['1-1'].enemies=[e];a.slots[0]='skill_melee_investida_quebra_guarda';
  a.right='weapon_axe_iron';a.left=null;a.durability[a.right]=80;
  const damage=()=>av.stats(s).find(row=>row.id==='lightDamage').value;
  const base=damage();av.act(s,'av:slot:0');assert.equal(damage(),base);
  e.pending={form:4,id:'action_icebound_sentinel_glacial_guard'};a.clock+=10;av.act(s,'av:slot:0');
  assert.equal(a.battleRhythm?.variant,'kaand');assert.ok(Math.abs(damage()-base*1.3)<1);
  const copy=JSON.parse(JSON.stringify(s));av.init(copy);
  assert.equal(copy.adv.ranks[id],3);assert.deepEqual(copy.adv.battleRhythm,a.battleRhythm);
  a.clock+=8;assert.equal(damage(),base);
});
test('Kanthor recompensa um acerto confirmado por bloqueio preciso, sem ativar por dano periódico',()=>{
  const s=state.novo();floor(s);const a=s.adv,f=a.visited['1-1'];
  a.ranks.melee_capstone_battle_rhythm=3;a.variants={melee:'kanthor'};a.grace=0;
  const e={id:'alvo',type:'enemy_undead_shambler',hp:600,maxHp:600,x:s.x+.001,y:s.y,next:1e6,phase:1};
  f.enemies=[e];s.hp=50;a.heading='left';av.act(s,'av:block');
  a.dot={end:a.clock+2,next:a.clock,damage:4};av.tick(s,.05);
  assert.equal(a.battleRhythm,undefined);delete a.dot;
  function shoot(){f.shots=[{id:'alvo',x:s.x,y:s.y,dx:1,dy:0,left:100,speed:250,damage:8,element:'physical',statuses:[]}];av.tick(s,.05);}
  const guarded=s.hp;shoot();assert.equal(s.hp,guarded);assert.ok(a.battleRhythm?.charge);
  // Bloqueio à esquerda, presa à direita. Errar preserva a carga do julgamento.
  const injured=s.hp;ateImpacto(s,'av:light');assert.equal(s.hp,injured);assert.ok(a.battleRhythm.charge);
  a.clock+=1;a.heading='right';ateImpacto(s,'av:light');assert.equal(s.hp,injured+3);assert.equal(a.battleRhythm.charge,false);
  a.clock+=1;ateImpacto(s,'av:light');assert.equal(s.hp,injured+3);
  a.clock=a.guard+.41;a.heading='left';av.act(s,'av:block');shoot();a.heading='right';s.hp=av.limits(s).hp;s.energy=40;
  const cost=av.stats(s).find(row=>row.id==='attackEnergy').value;
  a.clock+=1;ateImpacto(s,'av:light');assert.equal(s.energy,40-cost+10);
});
test('bloquear no ritmo nega só o primeiro impacto nos 150 ms; reforçar a guarda não rearma a janela',()=>{
  const s=state.novo();floor(s);const a=s.adv,f=a.visited['1-1'];a.grace=0;a.heading='left';
  function shot(dt){f.shots=[{x:s.x,y:s.y,dx:1,dy:0,left:100,speed:250,damage:10,element:'physical',statuses:[]}];av.tick(s,dt);}
  const hp=s.hp;av.act(s,'av:block');shot(.14);assert.equal(s.hp,hp);shot(.005);assert.ok(s.hp<hp);
  const hp2=s.hp;av.act(s,'av:block');shot(.01);assert.ok(s.hp<hp2);
  a.clock=a.guard+.41;av.act(s,'av:block');const hp3=s.hp;shot(.16);assert.ok(s.hp<hp3);
});
test('golpes de espada esgotam a postura real, interrompem o inimigo e ativam Kaand',()=>{
  const s=state.novo();floor(s);const a=s.adv;
  a.ranks.melee_capstone_battle_rhythm=2;a.variants={melee:'kaand'};
  const e={id:'alvo',type:'enemy_undead_shambler',hp:900,maxHp:900,x:s.x+.001,y:s.y,next:1e5,phase:1};
  a.visited['1-1'].enemies=[e];a.right='weapon_sword_iron';a.durability[a.right]=100;
  function heavy(){a.clock+=.8;s.energy=100;ateImpacto(s,'av:heavy');}
  heavy();const initial=e.posture;assert.ok(initial>0);assert.equal(a.battleRhythm,undefined);
  a.clock+=20;heavy();assert.equal(e.posture,initial);
  for(let i=0;i<10&&!a.battleRhythm;i++)heavy();
  assert.equal(a.battleRhythm.variant,'kaand');assert.equal(a.battleRhythm.rank,2);
  assert.ok(e.postureStun>a.clock&&e.nextPostureBreak>e.postureStun);
  const until=a.battleRhythm.until;heavy();assert.equal(a.battleRhythm.until,until);
});
