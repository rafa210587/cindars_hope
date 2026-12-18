const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia'),M=require('../mercador-caverna');
const start=()=>structuredClone(require('../evidencia/pos-correcoes/campanha-45-r9/partida-final.json'));
function floor(s,depth){s.adv.floor=depth;A.view(s);return s.adv.visited[s.adv.run+'-'+depth];}
const offers=s=>V.actions(s,'wanderingMerchant').filter(o=>o.id.includes(':merchant'));
test('mercador caminha pelo piso, espera o cliente e conserva posição e estoque',()=>{
  const P=require('../piso-caverna'),s=start(),f=floor(s,26),m=f.merchant;
  const estoque=structuredClone(m.offers),inicio={...m};
  s.x=.1;s.y=.85;
  const distancia=p=>Math.hypot((p.x-m.x)*caveWidth,(p.y-m.y)*caveHeight);
  A.tick(s,.1);
  assert.ok(M.pose(m).moving&&Math.abs(distancia(inicio)-2.2)<.01);
  let caminho=0;
  for(let i=0;i<600;i++){
    const antes={...m};
    M.caminhar(s,f,.1,P);
    assert.ok(P.clear(m.x,m.y,f.nodes)&&distancia(antes)<=2.201);
    caminho+=distancia(antes);
  }
  assert.ok(caminho>1000);
  assert.ok(Math.abs(M.pose(m).distance-caminho-2.2)<.01);
  s.x=m.x;s.y=m.y;
  const pausa=structuredClone(m);
  M.caminhar(s,f,.2,P);
  assert.equal(M.pose(m).moving,false);assert.deepEqual(m,pausa);
  assert.deepEqual(m.offers,estoque);
  floor(s,27);const volta=JSON.parse(JSON.stringify(s));
  assert.deepEqual(floor(volta,26).merchant,pausa);
  volta.x=.1;volta.y=.85;
  M.caminhar(volta,floor(volta,26),.1,P);
  assert.ok(M.pose(M.current(volta)).moving);
});
test('mercador sorteado só na primeira visita, três ofertas da banda e pagamento no próprio encontro',()=>{
  const s=start(),old=structuredClone(s.adv.visited['18-84']);floor(s,84);
  assert.deepEqual(s.adv.visited['18-84'],old);assert.equal(M.current(s).legacy,true);
  const f=floor(s,26),snapshot=JSON.stringify(f.merchant),index=f.merchant.offers.findIndex(([id])=>id==='item_consumable_potion_hp_small');
  assert.ok(index>=0);assert.equal(f.merchant.offers.length,3);assert.equal(offers(s).length,0);
  s.x=f.merchant.x;s.y=f.merchant.y;const buy=offers(s).find(o=>o.id.endsWith(':'+index));
  assert.match(buy.detail,/2 × Poção de vida · 60 ouro/);const gold=s.gold,n=s.bag.item_consumable_potion_hp_small;
  E.dispatch(s,buy.id);assert.equal(s.gold,gold-60);assert.equal(s.bag.item_consumable_potion_hp_small,n+2);
  s.scene='farm';assert.equal(offers(s).length,0);s.scene='cave';floor(s,27);assert.equal(M.current(s),null);
  const loaded=JSON.parse(JSON.stringify(s));floor(loaded,26);assert.equal(JSON.stringify(M.current(loaded)),snapshot);
});
test('listas mantêm a sequência na recarga, desconto permanente e reabertura só na próxima incursão',()=>{
  const s=start();s.adv.world=35;s.adv.run=1;const f=floor(s,12);assert.equal(f.merchant.secret,true);
  Object.assign(s,{x:f.merchant.x,y:f.merchant.y});s.bag.item_material_glowcap=10;
  const pay='v:wanderingMerchant:scq_merchant_list_1';E.dispatch(s,pay);assert.equal(s.bag.item_material_glowcap,5);
  const loaded=JSON.parse(JSON.stringify(s));E.dispatch(loaded,pay);assert.equal(loaded.bag.item_material_glowcap,5);
  assert.equal(loaded.village.flags.merchant_discount_10,true);
  loaded.adv.run=2;loaded.adv.visited['2-12']={enemies:[],merchant:structuredClone(f.merchant)};
  E.dispatch(loaded,pay);assert.equal(loaded.bag.item_material_glowcap,undefined);
  assert.equal(loaded.village.merchantLists.done,1);assert.equal(loaded.village.flags.merchant_discount_10,true);
});
