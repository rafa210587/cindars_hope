const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia'),D=require('../aldeia-dados'),R=require('../rotinas-cidade'),M=require('../mochila');
const final=D.chains.filter(q=>q.step===3);
function fresh(){const s=E.novo();A.init(s);V.init(s);s.hour=10;s.gold=1000;return s;}
function meet(s,npc){
  for(const h of [s.hour,10,15,21,0]){
    s.hour=h;const p=R.plan(s,npc);
    if(!p.place||p.activity==='sleep')continue;
    s.scene=p.place.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;
    s.village.chosen=npc;s.village.room=D.homes[s.house]?.rooms[0];return;
  }
  assert.fail('Sem encontro para '+npc);
}
function unlock(s,npc){
  const q=final.find(q=>q.npc===npc);s.village.flags[q.service]=true;
  if(q.item)s.bag[q.item]=1;
  return JSON.parse(JSON.stringify(s));
}
const act=(s,id)=>V.act(s,'v:'+id),opt=(s,id)=>V.actions(s,id.split(':')[0]).find(a=>a.id==='v:'+id);
const favor=npc=>'residents:favor:'+npc;
test('remessa expressa de Pip só reduz a procura a partir de amanhã',()=>{
  const s=unlock(fresh(),'npc_pip'),id='item_crop_wheat';
  s.village.shipment[id]=24;meet(s,'npc_pip');
  act(s,favor('npc_pip'));
  assert.deepEqual(s.village.cropSales,[{day:1,sold:{[id]:24}}]);
  assert.equal(DemandaRural.quote(s,id).discount,0);
  s.day++;assert.equal(DemandaRural.quote(s,id).discount,5);
});
function charge(s,id){const gold=s.gold;act(s,id);return gold-s.gold;}
function rejected(s,id){const state=JSON.stringify([s.gold,s.bag,s.village.daily]);act(s,id);assert.equal(JSON.stringify([s.gold,s.bag,s.village.daily]),state);}
const dailyCases={
  brumdar:[s=>{s.adv.durability[s.adv.right]=89;},s=>{assert.equal(s.adv.durability[s.adv.right],100);assert.equal(s.gold,992);}],
  ozzra:[s=>{s.hp=1;},s=>{assert.equal(s.gold,950);assert.equal(s.bag.scroll_cast_heal_minor,1);A.act(s,'av:read:scroll_cast_heal_minor');assert.ok(s.hp>1);assert.ok(!s.bag.scroll_cast_heal_minor);}],
  eiran:[s=>{s.village.herd.animal_chicken={days:0,fed:0,neglect:6,stock:0};},s=>{assert.equal(s.gold,985);assert.equal(s.village.herd.animal_chicken.neglect,0);act(s,'bed:sleep');assert.equal(s.village.herd.animal_chicken.stock,1);}],
  gruta:[s=>{s.hunger=1;},s=>{assert.ok(s.bag.item_consumable_food_hearty_omelette);M.act(s,'pack:food:item_consumable_food_hearty_omelette');assert.ok(s.hunger>1);}],
  dagna:[s=>{s.adv.visited={'1-9':{depth:9,nodes:[{remaining:2}]},'1-14':{depth:14,nodes:[{remaining:0}]},'2-26':{depth:26,nodes:[{remaining:5}]}};},s=>assert.equal(s.village.oreHint,9)],
  corvus:[s=>{s.adv.barrier=0;},s=>assert.equal(s.adv.barrier,15)],
  gurd:[s=>{s.village.resourceUses=10;},s=>{
    assert.equal(s.village.resourceUses,7);
    act(s,'forest:wood');act(s,'forest:wood');
    const energy=s.energy;
    act(s,'forest:wood');
    assert.equal(s.energy,energy);assert.equal(s.village.resourceUses,9);assert.equal(s.bag.item_material_wood,4);
    act(s,'forest:forage');assert.equal(s.village.resourceUses,10);assert.equal(s.bag.item_material_fiber,1);
  }],
  pip:[s=>{s.gold=0;s.village.shipment.item_crop_wheat=3;s.village.flags.registry=true;},s=>{assert.equal(s.gold,33);assert.equal(s.village.sales,3);act(s,'bed:sleep');assert.equal(s.gold,33);}],
  alaric:[()=>{},s=>{
    assert.equal(s.adv.patrolNextTrap,true);s.scene='cave';
    for(const depth of [2,3]){s.adv.floor=depth;A.view(s);s.adv.visited['1-'+depth].trap=depth===3;}
    s.adv.floor=1;A.act(s,'av:down');assert.equal(s.adv.patrolNextTrap,true);
    A.act(s,'av:down');assert.equal(s.adv.patrolNextTrap,false);assert.equal(s.adv.visited['1-3'].trap,false);
  }],
  renko:[()=>{},s=>{
    for(const [index,id] of ['item_essence_arcane','item_material_frost_core','item_material_wyrmling_scale'].entries()){
      if(index){s.hour=10;meet(s,'npc_renko');assert.equal(charge(s,favor('npc_renko')),Math.ceil(D.items[id].value*1.25));}
      else assert.equal(1000-s.gold,Math.ceil(D.items[id].value*1.25));
      assert.equal(s.bag[id],1);act(s,'shipping:put:'+id);act(s,'bed:sleep');assert.ok(s.gold<=1000);
    }
  }],
  liora:[s=>{s.energy=s.mana=2;},s=>{assert.equal(s.energy,27);assert.equal(s.mana,27);}],
  orlan:[s=>{s.hp=1;},s=>{assert.equal(s.day,1);assert.ok(s.hour>=18&&s.hour<=20);assert.equal(s.hp,A.limits(s).hp);assert.equal(s.gold,1000);}],
  savra:[s=>{s.bag.item_material_rot_gland=1;s.adv.dot={end:10,status:'poison'};},s=>{assert.ok(!s.bag.item_material_rot_gland);M.act(s,'pack:food:item_consumable_potion_antidote');assert.ok(!s.adv.dot);}],
  maelor:[s=>{s.day=21;s.hour=21;},s=>assert.ok(s.village.flags.nyx)]
};
for(const [name,[setup,verify]] of Object.entries(dailyCases)){
  const npc='npc_'+name;
  test(final.find(q=>q.npc===npc).service,()=>{
    let s=fresh();setup(s);meet(s,npc);const id=favor(npc);
    assert.ok(!opt(s,id));rejected(s,id);s=unlock(s,npc);
    const row=opt(s,id);assert.ok(row,id);assert.ok(!row.disabled,row.disabled);
    act(s,id);
    if(name==='gruta'){
      assert.ok(!opt(s,id).disabled);act(s,id);assert.equal(s.bag.item_consumable_food_pumpkin_soup,1);
    }
    if(name!=='orlan')rejected(s,id);
    verify(s);
  });
}
const otherCases={
  thalindra:s=>{meet(s,'npc_thalindra');s.bag.item_material_rot_gland=1;return charge(s,'services:profession:service_thalindra_analysis');},
  sylveth:s=>{meet(s,'npc_sylveth');s.village.shop='shop_sylveth';const seed='item_seed_sunpepper';act(s,'market:seed:'+seed);return s.bag[seed]||0;},
  zrix:s=>{A.preset(s,'av-death');A.act(s,'av:respawn');A.act(s,'av:recoverPaid');const gold=s.gold;A.act(s,'av:recoverPaid');assert.equal(s.gold,gold);return gold;},
  hund:s=>{s.village.hunt={week:0,kills:0};s.adv.kills.enemy_cave_bat=3;const first=s.gold;act(s,'services:hunt');act(s,'services:hunt');return s.gold-first;},
  mirela:s=>{M.sync(s,true);M.act(s,'pack:select:47');assert.equal(s.selectedItemSlot,s.pack.length===48?47:0);return s.pack.length;},
  tovin:s=>{s.scene='interior';s.house='House_Tovin';s.hour=12;const fee=charge(s,'services:license');assert.ok(s.village.flags.license);s.village.marketTab='sell';s.scene='town';Object.assign(s,require('../enderecos-cidade').feira);s.bag.item_crop_wheat_gold=1;return [fee,-charge(s,'market:stall:item_crop_wheat_gold')];},
  mara:s=>{s.scene='interior';s.house='House_Registry';const fee=charge(s,'services:registry');s.village.shipment.item_crop_wheat_gold=10;act(s,'bed:sleep');return [fee,s.village.lastReceipt];},
  nimble:s=>{s.bag.item_material_wood=24;const fee=charge(s,'buildings:barn');for(let i=0;i<3;i++)act(s,'bed:sleep');assert.ok(s.village.homesBuilt.includes('barn'));return fee;},
  yael:s=>{s.hour=21;meet(s,'npc_yael');const fee=charge(s,'residents:profession:service_yael_book_order'),days=s.village.book.ready-s.day;for(let i=0;i<days;i++)act(s,'bed:sleep');assert.equal(s.bag.tome_ice_studies,1);return [fee,days];}
};
const expected={thalindra:[80,40],sylveth:[0,1],zrix:[950,970],hund:[80,100],mirela:[40,48],tovin:[[200,24],[130,26]],mara:[[100,252],[65,264]],nimble:[650,520],yael:[[200,3],[100,1]]};
for(const [name,exercise] of Object.entries(otherCases)){
  const npc='npc_'+name;
  test(final.find(q=>q.npc===npc).service,()=>{
    assert.deepEqual(exercise(fresh()),expected[name][0]);
    assert.deepEqual(exercise(unlock(fresh(),npc)),expected[name][1]);
  });
}
test('a matriz cobre todos os serviços finais vivos',()=>{
  assert.deepEqual([...Object.keys(dailyCases),...Object.keys(otherCases)].map(k=>'npc_'+k).sort(),final.map(q=>q.npc).sort());
});
test('a têmpera preserva ouro e favor diante de integridade máxima ou saldo insuficiente',()=>{
  const s=unlock(fresh(),'npc_brumdar');meet(s,'npc_brumdar');const id=favor('npc_brumdar');
  assert.ok(opt(s,id).disabled);rejected(s,id);
  s.adv.durability[s.adv.right]=10;s.gold=7;rejected(s,id);
  s.gold=8;act(s,id);assert.equal(s.gold,0);assert.equal(s.adv.durability[s.adv.right],30);
});
test('a mochila de Pip e a encomenda de sementes continuam disponíveis após tentativas de venda',()=>{
  const s=fresh();s.village.flags.license=true;s.village.marketTab='sell';s.scene='town';s.hour=12;
  Object.assign(s,require('../enderecos-cidade').feira);
  for(const id of ['pip_patched_backpack','item_quest_pip_seed_shop_parcel']){
    s.bag[id]=1;
    for(const key of ['shipping:put:','market:sell:','market:stall:']){
      assert.ok(!opt(s,key+id));act(s,key+id);assert.equal(s.bag[id],1);
    }
  }
  assert.equal(s.gold,1000);
});
