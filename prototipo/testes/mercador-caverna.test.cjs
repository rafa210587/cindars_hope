const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia'),M=require('../mercador-caverna');
const start=()=>structuredClone(require('../evidencia/pos-correcoes/campanha-45-r9/partida-final.json'));
function floor(s,depth){s.adv.floor=depth;A.view(s);return s.adv.visited[s.adv.run+'-'+depth];}
const offers=s=>V.actions(s,'wanderingMerchant').filter(o=>o.id.includes(':merchant'));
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
