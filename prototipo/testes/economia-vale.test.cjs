const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const D=require('../aldeia-dados.js'),A=require('../aldeia.js'),pack=require('../mochila.js');
require('../piso-caverna.js');
const marks=require('../marcas.js');
function fresh(){
  const s={scene:'farm',day:1,hour:8,gold:100,energy:100,hp:100,mana:100,bag:{}};
  A.init(s);return s;
}
const act=(s,cmd)=>{
  if(cmd==='water:fill'||cmd==='water:bottle'){s.x=.663;s.y=.646;}
  return A.act(s,'v:'+cmd);
};
const option=(s,cmd)=>A.actions(s,cmd.split(':')[0]).find(o=>o.id==='v:'+cmd);
const sleep=s=>act(s,'bed:sleep');
function ship(s,id){while(s.bag[id]){assert.ok(option(s,'shipping:put:'+id));act(s,'shipping:put:'+id);}}

test('remessa de pratos de ingredientes próprios paga a tabela rural mesmo com asset legado zerado',()=>{
  const s=fresh(),foods={carrot_stew:35,moonbean_soup:50,spicy_sunpepper:70,starroot_pie:105,crystal_jam:115};
  for(const [meal,price] of Object.entries(foods)){
    const id='item_consumable_food_'+meal;s.bag[id]=1;
    assert.equal(A.shipmentQuote(s,id,1).added,price,id);
  }
});

test('colheita adubada só cabe se a pilha da qualidade correta comportar todo o lote',()=>{
  const s=fresh(),fruit='item_crop_crystal_berry',silver=fruit+'_silver';
  s.village.index=0;Object.assign(s.village.plots[0],{seed:'item_seed_crystal_berry',tilled:true,age:5,fert:true});
  s.bag=Object.fromEntries(Array.from({length:39},(_,i)=>['ocupado_'+i,1]));
  const limit=pack.stackLimit(silver);
  for(const [id,n,canHarvest] of [[fruit,1,false],[silver,limit-1,false],[silver,limit-2,true]]){
    delete s.bag[fruit];delete s.bag[silver];s.bag[id]=n;assert.ok(pack.sync(s));
    const row=option(s,'plots:harvest');assert.equal(!row.disabled,canHarvest);
    assert.deepEqual(row.harvest,{item:silver,quantity:2});
  }
  act(s,'plots:harvest');assert.equal(s.bag[silver],limit);assert.equal(s.village.plots[0].age,1);
});

test('semana de forrageio e de trigo pagam no amanhecer; água não rende moeda',()=>{
  let s=fresh();const fruit='item_fruit_wild_grape';
  for(let day=1;day<=7;day++){
    for(let i=0;i<10;i++){act(s,'forest:fruit');act(s,'water:fill');}
    assert.equal(s.bag.item_material_water||0,day-1);
    act(s,'water:bottle');assert.equal(s.bag.item_material_water,day);
    assert.equal(option(s,'shipping:put:item_material_water'),undefined);
    ship(s,fruit);sleep(s);
    if(day===1){assert.equal(s.gold,112);s=JSON.parse(JSON.stringify(s));}
  }
  assert.equal(s.gold,136);
  const field=fresh();
  for(let i=0;i<4;i++){field.village.index=i;act(field,'plots:till');act(field,'plots:seed:item_seed_wheat');}
  for(let d=0;d<3;d++){
    for(let i=0;i<4;i++){field.village.index=i;act(field,'plots:water');}act(field,'water:fill');sleep(field);
  }
  for(let i=0;i<4;i++){field.village.index=i;act(field,'plots:harvest');}
  ship(field,'item_crop_wheat');while(field.day<8)sleep(field);
  assert.equal(field.gold,196);
});
test('estufa mantém o solo seco na tempestade e permite cultivo no inverno',()=>{
  const s=fresh();s.bag.item_material_wood=60;s.gold=2800;act(s,'buildings:greenhouse');
  for(let i=0;i<5;i++)sleep(s);
  let i=0;while(s.village.weather!=='Tempestade'&&i++<100)sleep(s);
  assert.equal(s.village.plots[0].watered,true);assert.equal(s.village.plots[10].watered,false);
  s.day=85;
  act(s,'plots:till');assert.match(option(s,'plots:seed:item_seed_wheat').disabled,/estufa/);
  for(const [i,grade] of [[10,'silver'],[11,'gold']]){
    s.village.index=i;act(s,'plots:till');act(s,'plots:seed:item_seed_wheat');s.bag.fertilizer_improved=1;
    act(s,grade==='gold'?'plots:fert-improved':'plots:fert');
    for(let d=0;d<3;d++){act(s,'water:fill');act(s,'plots:water');sleep(s);}
    act(s,'plots:harvest');assert.equal(s.bag['item_crop_wheat_'+grade],3);
  }
});
test('vinícola entrega três garrafas após dois dias, uma vez mesmo após retomar',()=>{
  let s=fresh();s.village.homesBuilt.push('wine');s.bag.item_crop_brigandini_grape=5;act(s,'workshop:process:wine');
  sleep(s);assert.ok(option(s,'workshop:finish:wine').disabled);s=JSON.parse(JSON.stringify(s));sleep(s);
  act(s,'workshop:finish:wine');act(s,'workshop:finish:wine');ship(s,'item_consumable_food_vale_wine');sleep(s);
  assert.equal(s.gold,460);
});
test('pilhas antigas migram, Mirela abre oito espaços e cabe mais de um animal da espécie',()=>{
  const s=fresh();s.pack=Array(40).fill(null);s.pack[0]={id:'item_seed_wheat',n:1};s.pack[1]={...s.pack[0]};s.selectedItemSlot=1;
  pack.sync(s,true);assert.equal(s.pack.filter(o=>o?.id==='item_seed_wheat').length,1);assert.equal(s.pack[0].n,4);
  s.village.flags.service_unlock_mirela_backpack_upgrade=true;pack.sync(s,true);assert.equal(s.pack.length,48);
  s.gold=10000;s.village.homesBuilt=['coop','barn'];
  for(let i=0;i<5;i++)act(s,'animals:buy:animal_chicken');
  assert.equal(Object.keys(s.village.herd).length,4);assert.match(option(s,'animals:buy:animal_chicken').disabled,/lotado/);
  act(s,'animals:buy:animal_sheep');s.bag.item_animal_feed=30;
  for(let day=0;day<13;day++){act(s,'animals:feed:animal_sheep');sleep(s);}
  act(s,'animals:collect:animal_sheep');
  assert.equal(s.bag.item_animal_wool,undefined);assert.equal(s.bag.item_animal_wool_premium,3);
});
test('oficina de níveis 2–5 ensina as quatro bombas por compra persistente',()=>{
  let s=fresh();s.gold=1000;s.bag.item_material_wood=20;
  for(const type of ['fire','frost','shock','toxic']){
    const cmd='workshop:study:recipe_unlock_bomb_'+type;
    assert.ok(option(s,cmd).disabled);act(s,'workshop:upgrade');assert.equal(option(s,cmd).disabled,'');act(s,cmd);
    s=JSON.parse(JSON.stringify(s));assert.ok(s.village.unlocks['recipe_unlock_bomb_'+type]);
    assert.equal(option(s,cmd),undefined);
  }
});
test('pescaria exige a margem e seleciona só a tabela daquele corpo de água',t=>{
  t.mock.timers.enable({apis:['Date'],now:10000});
  for(const [floor,table] of [[5,'fishing_cave_lake_band_1_10'],[30,'fishing_cave_lake_band_26_40'],[75,'fishing_moonless_pool']]){
    const s=fresh();s.scene='cave';s.adv={run:1,world:1,floor,visited:{}};
    if(floor===75)while(marks.currentCaveMark(s)?.id!=='mark_nyx_pool')s.adv.world++;
    s.adv.visited['1-'+floor]={layout:72,sites:[{kind:'vista',x:.4,y:.4}],terrain:{mine:{lake:{x:600,y:440,phase:1}}}};
    const spot=A.fishingSpot(s);assert.equal(spot.table,table);
    s.x=s.y=.1;assert.equal(option(s,'water:cast'),undefined);
    Object.assign(s,{x:spot.x,y:spot.y});
    if(floor===75)assert.match(option(s,'water:cast').disabled,/20h/);
    s.hour=22;act(s,'water:cast');t.mock.timers.tick(2000);act(s,'water:reel');
    assert.ok(D.fish[table].some(row=>s.bag[row.id]));
  }
});
test('o mapa conduz da escada à margem nos poços, lagos e santuário reais',()=>{
  require('../mundo-dados.js');
  const world=require('../mundo.js'),adventure=require('../aventura.js');
  for(const floor of [5,10,26,35,40,75]){
    const s=fresh();Object.assign(s,{scene:'cave',level:1,xp:0,x:.17,y:.8});
    adventure.init(s);s.adv.floor=floor;s.adv.world=floor===26?717:713; // Lago glacial presente no 26.
    if(floor===75)while(marks.currentCaveMark(s)?.id!=='mark_nyx_pool')s.adv.world++;
    adventure.view(s);
    const terrain={nodes:s.adv.visited['1-'+floor].nodes},spot=A.fishingSpot(s);
    const route=world.path(terrain,PisoCaverna.patamar('ascent'),spot);
    assert.ok(world.collision(terrain,spot.x,spot.y),floor);
    assert.ok(route.length,floor);const last=route.at(-1);
    assert.ok(Math.hypot((last.x-spot.x)*1536,(last.y-spot.y)*1024)<10,floor);
  }
});
test('metais avançados da forja caem uma vez pela espécie do bestiário',()=>{
  const adventure=require('../aventura.js');
  for(const [type,ingredient] of [['enemy_starfall_remnant','star_iron'],['enemy_construct_sentry','bromecian_alloy'],['enemy_veilkin_voidknight','stabilized_blackstone']]){
    const s=fresh();Object.assign(s,{scene:'cave',level:1,xp:0,x:.5,y:.6});
    adventure.init(s);adventure.view(s);
    const foe=s.adv.visited['1-1'].enemies[0];foe.type=type;foe.hp=foe.maxHp=1;
    Object.assign(s,{x:foe.x,y:foe.y});s.adv.target=foe.id;
    ateImpacto(s,'av:light');
    assert.equal(foe.hp,0);assert.equal(s.bag['item_material_'+ingredient],1);
  }
});
