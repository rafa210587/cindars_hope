const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../procedencia'),V=require('../aldeia'),A=require('../aventura'),M=require('../mochila'),E=require('../estado');
const hp='item_consumable_potion_hp_small',wood='item_material_wood',timber='item_material_processed_wood';
const fresh=()=>{const s=E.novo();s.bag={};s.pack=Array(40).fill(null);P.create(s);return s;};
const buy=(s,id,n,total)=>{P.give(s,'bag',id,P.purchased(n,total));s.bag[id]=(s.bag[id]||0)+n;M.sync(s);};
const quote=(s,loc,id,n,unit=1000)=>P.quote(s,loc,id,n,unit).total;
function reload(s){M.sync(s);const l=JSON.parse(JSON.stringify(s));assert.ok(P.restore(l));return l;}
test('lote com resto, preço zero e lote próprio preservam soma e prioridade',()=>{
  const s=fresh();buy(s,hp,3,17);buy(s,hp,2,0);s.bag[hp]+=2;M.sync(s);
  assert.equal(quote(s,'bag',hp,2,40),80);assert.equal(quote(s,'bag',hp,7,40),94);
  assert.equal(P.quote(s,'bag',hp,7,40).limited,5);
  assert.deepEqual(P.purchased(3,17).map(r=>[r.n,r.basis,r.cap]),[[2,6,5],[1,5,4]]);
});
test('baú, divisão/fusão, origem de slot e remessa preservam preços após recarga e pagam uma vez',()=>{
  let s=fresh();buy(s,hp,2,60);E.dispatch(s,'v:chest:put:'+hp);s=reload(s);
  assert.equal(quote(s,'chest',hp,1),29);E.dispatch(s,'v:chest:take:'+hp);assert.equal(quote(s,'bag',hp,2),58);
  const i=s.pack.findIndex(row=>row?.id===hp);E.dispatch(s,'pack:select:'+i);E.dispatch(s,'pack:split');
  assert.equal(s.origin.slots.filter(p=>p?.id===hp).length,2);
  const other=s.pack.findIndex((row,j)=>j!==i&&row?.id===hp);E.dispatch(s,'pack:move:'+other);
  E.dispatch(s,'v:shipping:put:'+hp);E.dispatch(s,'v:shipping:put:'+hp);s=reload(s);
  const gold=s.gold;E.dispatch(s,'v:bed:sleep');assert.equal(s.gold-gold,58);assert.equal(s.village.lastReceipt,58);
  E.dispatch(s,'v:bed:sleep');assert.equal(s.gold,gold+58);
});
test('madeira, perca e couro comprados conservam teto no job, coleta e equipamento',()=>{
  for(const [input,output,recipe,n,area,station] of [[wood,timber,'recipe_pocket_processed_wood',1,'pocket',0],
    ['item_fish_river_perch','item_consumable_food_grilled_fish','recipe_grilled_fish',1,'workshop',3],
    ['item_material_leather','item_armor_light_leather','recipe_leather_armor',4,'workshop',6]]){
    let s=fresh();if(station===3)s.village.homesBuilt.push('kitchen');s.village.station=station;s.village.tier=5;s.level=55;buy(s,input,n,3*n);
    E.dispatch(s,'v:'+area+':make:'+recipe);assert.equal(s.village.jobs.length,1,recipe);s=reload(s);
    E.dispatch(s,'v:'+area+':collect:'+s.village.jobs[0].key);assert.equal(quote(s,'bag',output,1),n*2);
    if(output.includes('armor')){E.dispatch(s,'av:wear:'+output);assert.equal(quote(s,'gear',output,1),8);E.dispatch(s,'av:equipMode');E.dispatch(s,'av:takeOff:armor');assert.equal(quote(s,'bag',output,1),8);}
  }
});
test('vinho misto divide uma única vez o orçamento entre todas as garrafas e a recarga não o multiplica',()=>{
  let s=fresh();const grape='item_crop_brigandini_grape',wine='item_consumable_food_vale_wine';
  s.village.homesBuilt.push('wine');buy(s,grape,4,12);s.bag[grape]++;s.village.flags.registry=true;M.sync(s);
  E.dispatch(s,'v:workshop:process:wine');assert.ok(s.village.process.wine);s=reload(s);
  E.dispatch(s,'v:bed:sleep');E.dispatch(s,'v:bed:sleep');E.dispatch(s,'v:workshop:finish:wine');
  const normal=Math.round(require('../aldeia-dados').items[grape].value*1.12*1.05);
  assert.equal(quote(s,'bag',wine,3),8+normal);assert.equal(s.bag[wine],3);
});
test('repetir confirmação parcial não retira outra unidade, mesmo se o lote vale zero',()=>{
  for(const total of [0,30]){
    const s=fresh();V.preview(s,'shops','shop_mella');s.village.marketTab='sell';buy(s,hp,3,total);
    const row=V.actions(s,'market').find(r=>r.id==='v:market:sell:'+hp);
    const q=V.saleQuote(s,row,1),command=[row.id,1,row.sale.unit,row.sale.shop,q.token].join(':');
    const before=s.bag[hp];E.dispatch(s,command);const paid=s.gold;assert.equal(s.bag[hp],before-1);
    assert.match(E.dispatch(s,command),/mudou/);assert.equal(s.bag[hp],before-1);assert.equal(s.gold,paid);
  }
});
test('save antigo e save alterado têm resultados distintos e uma mercadoria inválida retorna da remessa',()=>{
  const s=fresh();buy(s,hp,2,60);const legacy=JSON.parse(JSON.stringify(s));delete legacy.origin;P.restore(legacy,{legacy:true});
  assert.equal(quote(legacy,'bag',hp,2,40),80);assert.equal(legacy.origin.stores.bag[hp][0].kind,'legacy');
  E.dispatch(s,'v:shipping:put:'+hp);s.origin.stores.shipment[hp][0].kind='?';assert.ok(P.restore(s));
  assert.equal(P.quote(s,'shipment',hp,1,40).invalid,true);const gold=s.gold;E.dispatch(s,'v:bed:sleep');
  assert.equal(s.gold,gold);assert.equal(s.deliveries[hp],1);E.dispatch(s,'pack:claim:'+hp);
  assert.equal(P.quote(s,'bag',hp,2,40).invalid,true);
});
test('perder a raiz na versão atual põe até os produtos pendentes em quarentena',()=>{
  const s=fresh();buy(s,wood,1,8);E.dispatch(s,'v:pocket:make:recipe_pocket_processed_wood');
  const job=s.village.jobs[0];assert.ok(job);assert.equal(job.originLots[0].cap,7);
  delete s.origin;assert.ok(P.restore(s));E.dispatch(s,'v:pocket:collect:'+job.key);
  assert.equal(s.bag[timber],1);assert.ok(P.quote(s,'bag',timber,1,40).invalid);
});
test('orçamento acima de int.MaxValue mantém os lotes originais e impede fabricação',()=>{
  const s=fresh(),fiber='item_material_fiber';buy(s,fiber,2,2147483648);
  const before=JSON.stringify(s.origin);
  assert.throws(()=>P.derive(s,{[fiber]:2},1,()=>30),{code:'ORIGIN_OVERFLOW'});
  assert.equal(JSON.stringify(s.origin),before);
  assert.match(E.dispatch(s,'v:workshop:compost'),/excede o limite/);
  assert.equal(s.bag[fiber],2);assert.equal(s.bag.fertilizer_basic,undefined);assert.equal(P.quote(s,'bag',fiber,2,1500000000).total,2147483646);
});
test('trabalho recusado por valor excessivo preserva a madeira e permite amanhecer por tempo ou cama',()=>{
  for(const clock of [true,false]){
    const s=fresh();buy(s,wood,2,2147483648);s.village.companions={npc_pip:6,npc_anya:8};
    const day=s.day,before=s.origin.stores.bag[wood].map(r=>({...r}));
    if(clock){s.hour=23;E.tempo(s,1);}else E.dispatch(s,'v:bed:sleep');
    assert.equal(s.day,day+1);assert.equal(s.bag[wood],2);assert.equal(s.bag[timber],undefined);
    assert.deepEqual(s.origin.stores.bag[wood],before);assert.equal(s.bag.item_material_stone,2);
  }
});
test('derrota, recarga, serviço de Anya e Entregas conservam o lote comprado e cobram só uma vez',()=>{
  let s=fresh();buy(s,hp,2,60);A.preset(s,'av-death');assert.equal(quote(s,'corpse',hp,2,40),58);
  E.dispatch(s,'av:respawn');s=reload(s);
  const ids=Object.keys(require('../aldeia-dados').items).filter(id=>id!==hp&&!id.startsWith('item_seed_')).slice(0,40);
  s.pack=Array(40).fill(null);s.bag=Object.fromEntries(ids.map(id=>[id,1]));M.sync(s);
  E.dispatch(s,'av:recoverPaid');assert.equal(quote(s,'deliveries',hp,2,40),58);const gold=s.gold;
  E.dispatch(s,'av:recoverPaid');assert.equal(s.gold,gold);
  const first=s.pack.find(p=>p?.id);E.dispatch(s,'v:chest:put:'+first.id);E.dispatch(s,'pack:claim:'+hp);
  s=reload(s);assert.equal(quote(s,'bag',hp,1,40),29);assert.equal(quote(s,'deliveries',hp,1,40),29);
});
test('a colheita de semente comprada continua própria',()=>{
  const s=fresh(),seed='item_seed_wheat',crop='item_crop_wheat';buy(s,seed,1,1);s.village.index=0;s.village.plots[0].tilled=true;
  const plant=V.actions(s,'plots').find(o=>o.id.includes(':seed:')&&o.id.endsWith(seed));
  assert.ok(plant);E.dispatch(s,plant.id);assert.equal(s.bag[seed],undefined);
  s.village.plots[0].age=30;E.dispatch(s,'v:plots:harvest');assert.ok(s.bag[crop]>0);
  assert.equal(P.quote(s,'bag',crop,1,12).total,12);
});
test('escudo deslocado por arma de duas mãos conserva a origem e o teto após a recarga',()=>{
  const id='item_shield_bromecian_kite';
  for(const [kind,basis,cap] of [['derived',5,4],['invalid',0,0],['legacy',0,0]]){
    const s=E.novo();
    P.give(s,'bag',id,[{kind,n:1,basis,cap}]);s.bag[id]=1;M.sync(s);
    E.dispatch(s,'av:wear:'+id);assert.equal(s.adv.worn.shield,id);
    E.dispatch(s,'av:equipMode');E.dispatch(s,'av:right:weapon_staff_apprentice');
    assert.equal(s.adv.worn.shield,undefined);assert.equal(s.bag[id],1);
    let raw;const disk={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
    assert.ok(E.salvar(s,'teste',disk));const restored=E.carregar('teste',disk);
    assert.deepEqual(restored.origin.stores.bag[id],[{kind,n:1,basis,cap}]);
    const price=P.quote(restored,'bag',id,1,500);
    assert.equal(price.total,kind==='legacy'?500:cap);assert.equal(price.invalid,kind==='invalid');
  }
});
