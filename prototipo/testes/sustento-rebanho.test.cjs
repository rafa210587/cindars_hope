'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const comparar=require('./sustento-anual.cjs');
const feed='item_animal_feed',act=(s,id)=>Estado.dispatch(s,'v:'+id);

test('receitas e compras usam o mesmo estoque sem permitir arbitragem',()=>{
 const s=Estado.novo();
 for(const [id,n] of Object.entries({wheat:4,carrot:5,frost_turnip:6})){
   const key='item_crop_'+id,before=s.bag[feed],energy=s.energy;
   s.bag[key]=1;
   act(s,'animals:mix:'+id);act(s,'hay:mix:'+id);
   assert.equal(s.bag[key],undefined);
   assert.equal(s.bag[feed],before+n);assert.equal(s.energy,energy-2);
 }
 act(s,'hay:feed:1');act(s,'animals:supply:1');
 assert.equal(s.gold,70);assert.equal(s.bag[feed],26);
 act(s,'animals:supply:50');assert.equal(s.gold,70);assert.equal(s.bag[feed],26);
 assert.ok(Aldeia.shipmentQuote(s,feed,26).total<=26);
});
test('sem espaço, a compra e o preparo devolvem ouro, trigo e vigor',()=>{
 const s=Estado.novo();s.bag.item_crop_wheat=2;Mochila.sync(s);
 s.bag[feed]+=Mochila.roomFor(s,feed);Mochila.sync(s);
 const n=s.bag[feed];
 assert.match(act(s,'animals:feedbag'),/Mochila cheia/);
 assert.match(act(s,'hay:mix:wheat'),/Mochila cheia/);
 assert.equal(s.bag[feed],n);assert.equal(s.bag.item_crop_wheat,2);
 assert.equal(s.gold,100);assert.equal(s.energy,100);
});
test('pasto contratado inclui somente o grupo pago, preservando contratos antigos',()=>{
 const v=Estado.novo().village;
 v.herd={animal_chicken:{uid:1},animal_cow:{uid:2}};v.pastureUntil=4;
 assert.equal(Pastagem.boarded(v,'animal_cow',3),true);
 v.hay.eiranUid=1;
 assert.equal(Pastagem.boarded(v,'animal_cow',3),false);
 assert.equal(Pastagem.boarded(v,'animal_chicken',3),true);
 assert.equal(Pastagem.boarded(v,'animal_chicken',4),false);
});
test('fechamento usa porções inteiras e não desconta duas vezes',()=>{
 const s=Estado.novo(),v=s.village;s.day=86;
 v.herd={animal_cow:{fed:0},animal_goat:{fed:0},animal_chicken:{fed:0},animal_duck:{fed:0}};
 v.buildingLevels={barn:3,coop:3};Object.assign(v.hay,{capacity:60,n:1,auto:true,autoCoop:true});
 s.bag[feed]=4;
 assert.equal(ReservaFeno.needs(v),8);
 const served=new Set();
 ReservaFeno.feed(s,served);ReservaFeno.feed(s,served);
 assert.deepEqual([...served],['animal_cow','animal_goat','animal_chicken']);
 assert.equal(v.hay.n,0);assert.equal(s.bag[feed],undefined);
});
test('112 dias com compra, mistura ou produção e pastos de três tamanhos',()=>{
 const {galinhas,vacas,margens}=comparar(),[c,m,p]=galinhas;
 for(const r of galinhas){
   assert.equal(r.ouroInicial,100);
   assert.deepEqual(r.diasAdocao,c.diasAdocao);
   assert.equal(r.compras+r.producao+5,r.consumo+r.estoque);
   assert.equal(r.consumo,c.consumo);
   assert.equal(r.ouroFinal,r.ouroInicial+r.remessa-r.custos);
 }
 assert.equal(p.compras,0);assert.equal(c.producao,0);
 assert.ok(m.compras&&m.producao&&p.remessaSacrificada>0);
 assert.ok(p.ouroFinal>m.ouroFinal&&m.ouroFinal>c.ouroFinal);
 assert.ok(p.vigor>m.vigor&&m.vigor>c.vigor);
 const [sem,parcial,cheio]=vacas;
 assert.ok(sem.racao>parcial.racao&&parcial.racao>cheio.racao);
 assert.equal(cheio.racoes,56);assert.ok(cheio.ouroFinal>sem.ouroFinal);
 assert.equal(margens.length,7);
 for(const r of margens)assert.ok(r.margem>0,r.id);
});
