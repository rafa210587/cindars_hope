'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),P=require('../procedencia');
require('../mundo-dados');
const farm=require('../fazenda-visual'),world=require('../mundo');
const wood='item_material_wood',act=(s,id)=>E.dispatch(s,'v:'+id),sleep=s=>act(s,'bed:sleep');
const stores=new WeakMap();
test('prévia do investimento segue o desconto e o preço real do lote',()=>{
  const s=E.novo();
  assert.deepEqual(A.projectReturn(s,'cheese'),{input:75,output:125,days:1,batches:20});
  assert.deepEqual(A.projectReturn(s,'wine'),{input:180,output:360,days:2,batches:10});
  s.village.flags.service_unlock_nimble_move_discount=true;s.bag.nimble_pocket_level=1;
  assert.equal(A.projectReturn(s,'cheese').batches,16);
  assert.equal(A.projectReturn(s,'wine').batches,8);
});
test('vinhos de qualidade mostram o nome correto sem deslocar o atlas de itens',()=>{
  const items=require('../itens-vaalara'),id='item_consumable_food_vale_wine';
  assert.equal(items.name(id+'_silver','pt-BR'),'Vinho do vale (prata)');
  assert.equal(items.name(id+'_gold','en'),'Vale Wine (Gold)');
  assert.equal(items.position(id+'_gold'),items.position(id));
});
test('as quatro parcelas extras preservam posição, acesso e estado visual em ambas as ordens',()=>{
  const s=E.novo(),v=s.village;
  const positions=i=>Array.from({length:4},(_,n)=>{const {x,y}=farm.location(i+n,s);return [x,y];});
  assert.equal(farm.stageOf(s,'expansion'),0);
  v.construction={id:'expansion',ready:3};assert.equal(farm.stageOf(s,'expansion'),1);
  sleep(s);assert.equal(farm.stageOf(s,'expansion'),2);
  sleep(s);assert.equal(farm.stageOf(s,'expansion'),3);
  const first=positions(10);v.homesBuilt=['greenhouse','expansion'];assert.deepEqual(positions(14),first);
  for(const [x,y] of first)assert.ok(world.collision('farm',x,y));
});
test('cada projeto exige preço e madeira integrais e entrega apenas no amanhecer contratado',()=>{
  for(const [id,b] of Object.entries(A.blueprint)){
    const s=E.novo(),v=s.village;
    if(id==='kitchen'||id==='pantry')v.homesBuilt.push('expansion');
    if(id==='pantry')v.homesBuilt.push('kitchen');
    s.gold=b.gold-1;s.bag[wood]=b.wood;M.sync(s);
    act(s,'buildings:'+id);assert.deepEqual([v.construction,s.gold,s.bag[wood]],[null,b.gold-1,b.wood],id);
    s.gold++;s.bag[wood]--;M.sync(s);act(s,'buildings:'+id);
    assert.deepEqual([v.construction,s.gold,s.bag[wood]],[null,b.gold,b.wood-1],id);
    s.bag[wood]++;M.sync(s);act(s,'buildings:'+id);
    assert.deepEqual(v.construction,{id,ready:s.day+b.days});assert.equal(s.gold,0);assert.ok(!s.bag[wood]);
    for(let i=0;i<b.days;i++){assert.ok(!v.homesBuilt.includes(id));sleep(s);}
    assert.ok(v.homesBuilt.includes(id));assert.equal(v.construction,null);
    sleep(s);assert.equal(v.homesBuilt.filter(key=>key===id).length,1);
  }
});
test('filhotes só crescem alimentados e cada adulto entrega uma unidade por ciclo mais o bônus de Senya',()=>{
  for(const [species,maturity,cycle] of [['chicken',3,1],['cow',5,1],['goat',5,2],['sheep',4,3]]){
    let s=E.novo();s.gold=500;s.bag.item_animal_feed=30;s.village.homesBuilt=['coop','barn'];M.sync(s);
    const animal='animal_'+species,feed=()=>{act(s,'animals:feed:'+animal);sleep(s);};
    act(s,'animals:buy:'+animal);sleep(s);assert.equal(s.village.herd[animal].growing,maturity);
    feed();s=reload(s);assert.equal(s.village.herd[animal].growing,maturity-1);
    for(let i=1;i<maturity;i++)feed();
    assert.equal(s.village.herd[animal].growing,0);
    for(let i=0;i<cycle*3;i++){assert.equal(s.village.herd[animal].stock,Math.floor(i/cycle));feed();}
    // A ovelha termina o terceiro ciclo no dia 14, completando ¼ + ¼ + ½.
    const total=species==='sheep'?4:3;
    const pet=s.village.herd[animal];assert.equal(pet.stock,total);
    assert.equal(pet.premium||0,[1,2,3].filter(i=>maturity+cycle*i>=7).length);
    delete pet.growing;pet.days=cycle-1;s=reload(s);feed();assert.equal(s.village.herd[animal].stock,total+1);
  }
});
test('a cozinha não transforma queijo ou vinho instantaneamente, mesmo após construir',()=>{
  for(const [id,annex,input,n] of [['recipe_vale_wine','wine','item_crop_brigandini_grape',5],['recipe_goat_cheese','cheese','item_animal_goat_milk',2]]){
    const s=E.novo();s.village.homesBuilt.push('kitchen');s.village.station=3;s.bag[input]=n;M.sync(s);
    for(const built of [false,true]){
      if(built)s.village.homesBuilt.push(annex);
      const q=A.reviewCraft(s,'workshop',id,1);
      assert.equal(q.token,null);assert.match(q.blocked,built?/Use a estação/:/Construa/);
      act(s,'workshop:make:'+id);assert.equal(s.bag[input],n);assert.equal(s.village.jobs.length,0);
      assert.equal(s.village.process[annex],undefined);
    }
  }
});
test('28 dias com um animal, obra e ração comprada liquidam as remessas uma vez',()=>{
  const routes=[['chicken',false,-36],['cow',false,-99],['goat',false,-255],['sheep',false,-151],['goat',true,-755]];
  for(const [species,dairy,net] of routes){
    const s=E.novo(),v=s.village,animal='animal_'+species,product=AldeiaDados.animals[animal].product;
    // Capital e material separados para comparar a mesma janela a partir da adoção.
    s.gold=3000;delete s.bag.item_animal_feed;s.bag[wood]=54;M.sync(s);
    for(const id of [species==='chicken'?'coop':'barn',...(dairy?['cheese']:[])]){
      act(s,'buildings:'+id);for(let i=0;i<A.blueprint[id].days;i++)sleep(s);
    }
    act(s,'animals:buy:'+animal);assert.ok(v.herd[animal]);
    for(let day=1;day<=28;day++){
      if((s.bag.item_animal_feed||0)<Pastagem.rations(animal))act(s,'animals:feedbag');
      act(s,'animals:feed:'+animal);sleep(s);act(s,'animals:collect:'+animal);
      if(dairy&&v.process.cheese)act(s,'workshop:finish:cheese');
      if(dairy&&(s.bag[product]||s.bag[product+'_premium']))act(s,'workshop:process:cheese');
      for(const item of [product,product+'_premium','item_consumable_food_goat_cheese']){
        if(s.bag[item])act(s,'shipping:put:'+item);
      }
    }
    sleep(s);assert.equal(s.gold-3000,net,species);sleep(s);assert.equal(s.gold-3000,net,species);
  }
});
test('duas cabras sustentam a queijaria e superam a venda direta no segundo ciclo de 28 dias',()=>{
  const milk='item_animal_goat_milk',cheese='item_consumable_food_goat_cheese';
  function revenue(process){
    const s=E.novo(),v=s.village,balances=[];
    s.gold=3000;delete s.bag.item_animal_feed;s.bag[wood]=54;M.sync(s);
    for(const id of process?['barn','cheese']:['barn']){
      act(s,'buildings:'+id);
      for(let i=0;i<A.blueprint[id].days;i++)sleep(s);
    }
    for(let n=0;n<2;n++)act(s,'animals:buy:animal_goat');
    const keys=Object.keys(v.herd);
    assert.equal(keys.length,2);
    for(let day=1;day<=56;day++){
      for(const key of keys){
        if((s.bag.item_animal_feed||0)<Pastagem.rations(key))act(s,'animals:feedbag');
        act(s,'animals:feed:'+key);
      }
      sleep(s);
      for(const key of keys)act(s,'animals:collect:'+key);
      if(process&&v.process.cheese)act(s,'workshop:finish:cheese');
      if(process&&(s.bag[milk]||s.bag[milk+'_premium']))act(s,'workshop:process:cheese');
      for(const item of process?[cheese]:[milk,milk+'_premium']){
        const qty=s.bag[item]||0;
        for(let n=0;n<qty;n++)act(s,'shipping:put:'+item);
        assert.ok(!s.bag[item]);
      }
      if(day%28===0)balances.push(s.gold-3000);
    }
    return balances;
  }
  assert.deepEqual(revenue(false),[165,1815]);
  assert.deepEqual(revenue(true),[-85,2865]);
});
test('leite de primeira e uvas de diferentes qualidades preservam a origem e a produção ao recarregar',()=>{
  const grape='item_crop_brigandini_grape',milk='item_animal_goat_milk_premium';
  let s=E.novo();s.village.homesBuilt=['cheese','wine'];
  s.bag={[milk]:1,[grape]:1,[grape+'_silver']:2,[grape+'_gold']:2};s.pack=Array(40).fill(null);P.create(s);M.sync(s);
  act(s,'workshop:process:cheese');act(s,'workshop:process:wine');assert.deepEqual(s.bag,{});
  sleep(s);s=reload(s);act(s,'workshop:finish:cheese');act(s,'workshop:finish:wine');
  assert.deepEqual(s.bag,{item_consumable_food_goat_cheese:1});
  sleep(s);act(s,'workshop:finish:wine');act(s,'workshop:finish:wine');
  const wine='item_consumable_food_vale_wine_silver';
  s=reload(s);assert.equal(s.bag[wine],3);assert.equal(A.shipmentQuote(s,wine,3).added,540);
  P.give(s,'bag',grape+'_gold',P.purchased(5,100));s.bag[grape+'_gold']=5;M.sync(s);
  act(s,'workshop:process:wine');sleep(s);s=reload(s);sleep(s);act(s,'workshop:finish:wine');
  const gold='item_consumable_food_vale_wine_gold';
  assert.equal(s.bag[gold],3);assert.equal(A.shipmentQuote(s,gold,3).added,95);
});
test('pratos feitos com os ingredientes próprios indicados superam sua venda direta',()=>{
  for(const [id,r] of Object.entries(AldeiaDados.recipes)){
    if(r.station!==3||id==='recipe_goat_cheese'||id==='recipe_vale_wine')continue;
    const s=E.novo();s.bag={...r.ingredients,[r.output]:r.qty};s.pack=Array(40).fill(null);P.create(s);M.sync(s);
    const raw=Object.entries(r.ingredients).reduce((sum,[item,n])=>sum+(A.shipmentQuote(s,item,n)?.added||0),0);
    assert.ok(A.shipmentQuote(s,r.output,r.qty).added>raw,id);
  }
});
test('bosque e seis canteiros iniciais pagam o galinheiro no dia 6, ainda sem pagar a cozinha',()=>{
  const s=E.novo();
  for(let i=0;i<3;i++)act(s,'forest:tree');
  assert.equal(s.bag[wood],12);
  act(s,'buildings:coop');assert.equal(s.gold,100);assert.equal(s.village.construction,null);
  for(let day=1;day<=5;day++){
    for(let i=0;i<6;i++){
      const harvest=i<4?4:5;
      if(day===1){act(s,'plots:till');act(s,'plots:seed:item_seed_'+(i<4?'wheat':'carrot'));}
      if(day===harvest)act(s,'plots:harvest');
      else if(day<harvest&&!s.village.plots[i].watered){
        if(!s.village.water){s.x=.663;s.y=.646;act(s,'water:fill');}
        act(s,'plots:water');
      }
      act(s,'plots:next');
    }
    for(let i=0;i<6;i++)act(s,'plots:prev');
    if(day>=4){
      const item=day===4?'item_crop_wheat':'item_crop_carrot',n=day===4?8:4;
      assert.equal(s.bag[item],n);
      for(let i=0;i<n;i++)act(s,'shipping:put:'+item);
      assert.equal(s.gold,day===4?100:196);
    }
    sleep(s);
  }
  assert.equal(s.gold,260);
  act(s,'buildings:kitchen');assert.equal(s.village.construction,null);
  act(s,'buildings:coop');sleep(s);assert.deepEqual(s.village.homesBuilt,[]);sleep(s);
  assert.equal(s.day,8);assert.equal(s.gold,10);
  assert.deepEqual(s.village.homesBuilt,['coop']);
});
test('ajudante não excede a lotação do baú nem perde a pedra ao tentar guardar',()=>{
  const s=E.novo(),stone='item_material_stone';
  s.village.companions.npc_pip=7;
  s.village.chest=Object.fromEntries(Object.keys(AldeiaDados.items).filter(id=>id!==stone).slice(0,24).map(id=>[id,1]));
  s.bag[stone]=2;P.create(s);M.sync(s);
  sleep(s);assert.equal(s.bag[stone],2);assert.ok(!s.village.chest[stone]);
  s.village.homesBuilt.push('kitchen','pantry');sleep(s);
  assert.equal(s.bag[stone],1);assert.equal(s.village.chest[stone],1);
});
function reload(s){
  let raw;
  const store=stores.get(s)||{getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  assert.ok(E.salvar(s,'teste',store));
  const restored=E.carregar('teste',store);assert.ok(restored);stores.set(restored,store);return restored;
}
test('casa em três etapas cobra uma vez, sobrevive ao save e respeita a cozinha urbana',()=>{
  let s=E.novo();s.gold=2880;s.bag[wood]=80;M.sync(s);
  act(s,'buildings:pantry');assert.equal(s.village.construction,null);
  act(s,'workshop:station:3');assert.equal(s.village.station,1);
  s.scene='interior';act(s,'workshop:station:3');assert.equal(s.village.station,3);
  s.scene='farm';assert.match(A.reviewCraft(s,'workshop','recipe_grilled_fish',1).blocked,/cozinha/);
  act(s,'buildings:kitchen');assert.equal(s.village.construction,null);
  act(s,'buildings:expansion');sleep(s);s=reload(s);sleep(s);
  assert.equal(s.village.plots.length,14);
  act(s,'buildings:kitchen');act(s,'buildings:kitchen');act(s,'buildings:coop');
  assert.deepEqual([s.gold,s.bag[wood]],[1680,40]);
  sleep(s);s=reload(s);sleep(s);assert.equal(farm.innerTarget('kitchen',s),undefined);
  sleep(s);assert.ok(farm.innerTarget('kitchen',s));
  act(s,'buildings:pantry');sleep(s);assert.equal(farm.innerTarget('pantry',s),undefined);
  s=reload(s);sleep(s);assert.equal(farm.innerTarget('pantry',s),undefined);sleep(s);assert.ok(farm.innerTarget('pantry',s));
  assert.deepEqual([s.gold,s.bag[wood]||0,s.village.plots.length],[80,0,14]);
  assert.deepEqual(s.village.homesBuilt,['expansion','kitchen','pantry']);
});
test('porta, mapa de colisão e ações diretas respeitam a entrega',()=>{
  const s=E.novo();s.gold=3800;s.bag[wood]=90;s.bag.item_animal_goat_milk=1;M.sync(s);
  const pass=(x,y)=>world.collision('farm-open:'+farm.layoutFor(s),x/1500,y/1000);
  assert.ok(!pass(1159,286)&&!pass(1040,201)&&!pass(930,269));
  for(const id of ['wine','cheese']){
    act(s,'workshop:process:'+id);assert.ok(!s.village.process[id]);
    assert.equal(farm.spots(s,[]).find(p=>p.building===id).area,'buildings');
  }
  act(s,'buildings:cheese');act(s,'workshop:process:cheese');assert.ok(!s.village.process.cheese);
  for(let i=0;i<3;i++)sleep(s);
  act(s,'workshop:process:cheese');assert.ok(s.village.process.cheese);
  act(s,'buildings:greenhouse');
  for(let i=0;i<5;i++){assert.ok(!pass(1159,286));assert.equal(farm.enterGlass(s),false);sleep(s);}
  assert.ok(!pass(1159,286));assert.ok(pass(1159,318));
  assert.ok(farm.enterGlass(s));assert.equal(farm.room(s),'greenhouse');
  assert.ok(pass(750,648));assert.ok(pass(612,627));assert.equal(pass(610,408),false);
  farm.leaveGlass(s);assert.ok(pass(1159,327));assert.equal(farm.room(s),null);
  s.village.homesBuilt.push('kitchen','pantry');assert.ok(pass(1040,201)&&pass(930,269));
});
test('partida antiga mantém cozinha, processadores, canteiros, trabalho pendente e obra',()=>{
  const s=E.novo(),v=s.village;delete v.farmVersion;
  v.homesBuilt=['coop'];v.process.wine={ready:3,originLots:P.plain('earned',3)};v.construction={id:'barn',ready:2};
  const r=reload(reload(s));assert.deepEqual(r.village.homesBuilt,['coop','cheese','wine','kitchen']);
  assert.deepEqual(r.village.process,v.process);assert.deepEqual(r.village.construction,v.construction);
  assert.deepEqual(r.village.plots,v.plots);assert.deepEqual(reload(E.novo()).village.homesBuilt,[]);
});
test('transferência simples e em lote respeitam o limite de tipos antes e depois da despensa',()=>{
  for(const [n,expanded,allowed] of [[24,false,false],[24,true,true],[47,true,true],[48,true,false]]){
    const s=E.novo(),ids=Object.keys(AldeiaDados.items).filter(id=>id!==wood).slice(0,n);
    if(expanded)s.village.homesBuilt.push('kitchen','pantry');
    s.village.chest=Object.fromEntries(ids.map(id=>[id,1]));s.bag={[wood]:1};
    s.pack=[{id:wood,n:1},...Array(39).fill(null)];P.create(s);M.sync(s);
    const row=A.actions(s,'chest').find(a=>a.id==='v:chest:put:'+wood);
    assert.equal(!row.disabled,allowed);
    const q=A.reviewChest(s,[{side:'bag',index:0,id:wood,quantity:1}]);
    if(!allowed){assert.equal(q.error,'chestFull');continue;}
    assert.ok(q.token);act(s,'chest:basket:'+q.token);
    assert.equal(Object.keys(reload(s).village.chest).length,n+1);
  }
});
