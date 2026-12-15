'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),P=require('../procedencia'),V=require('../aventura');
const copper='item_material_copper_ore',water='item_material_water',charge='recipe_irrigator_charges';
function station(id=charge){
  const s=E.novo();V.init(s);const r=AldeiaDados.recipes[id];
  if(r.station===3)s.village.homesBuilt.push('kitchen');
  s.village.station=r.station;s.village.tier=5;s.village.unlocks[r.unlock]=true;
  s.bag=Object.fromEntries(Object.entries(r.ingredients).map(([k,n])=>[k,10*n]));s.pack=Array(40).fill(null);P.create(s);M.sync(s);return s;
}
test('mostra o déficit real, recusa quantidades inválidas e não fabrica com cotação obsoleta',()=>{
  const s=station();s.bag[water]=1;M.sync(s);const before=JSON.stringify([s.bag,s.energy,s.village.jobs]);
  for(const n of [0,-1,1.1,NaN,Infinity])assert.equal(A.reviewCraft(s,'workshop',charge,n),null);
  const short=A.reviewCraft(s,'workshop',charge,4);assert.equal(short.token,null);
  assert.match(short.blocked,/3 ×/);assert.deepEqual(short.rows.find(r=>r.id===water),{id:water,available:1,required:4,missing:3,left:0});
  assert.equal(JSON.stringify([s.bag,s.energy,s.village.jobs]),before);
  const q=A.reviewCraft(s,'workshop',charge,1);s.energy-=1;const next=JSON.stringify([s.bag,s.energy,s.village.jobs]);
  assert.match(A.act(s,'v:workshop:batch:'+q.token),/mudou/);assert.equal(JSON.stringify([s.bag,s.energy,s.village.jobs]),next);
});
test('o lote de peixe usa as espécies mostradas pelo custo; Forja Viva só consome o benefício uma vez',()=>{
  const fish='recipe_grilled_fish',s=station(fish),a='item_fish_amber_trout',b='item_fish_void_angler';s.bag={[a]:1,[b]:3};P.create(s);M.sync(s);
  const q=A.reviewCraft(s,'workshop',fish,3);assert.deepEqual(q.ingredients,{[a]:1,[b]:2});assert.ok(q.token);E.dispatch(s,'v:workshop:batch:'+q.token);assert.equal(s.bag[a],undefined);assert.equal(s.bag[b],1);
  const forge=station();forge.adv.ranks.crafting_capstone_master_artisan=1;forge.adv.forge='material';forge.adv.forgeDay=0;
  assert.match(A.reviewCraft(forge,'workshop',charge,2).blocked,/Forja Viva/);
  const one=A.reviewCraft(forge,'workshop',charge,1);assert.ok(one.token);E.dispatch(forge,'v:workshop:batch:'+one.token);assert.equal(forge.adv.forgeDay,forge.day);assert.ok(!forge.adv.forge);
});
test('uma encomenda não ocupa a estação com saída maior que a capacidade total de recolhimento',()=>{
  const s=station(),id=AldeiaDados.recipes[charge].output,limit=M.stackLimit(id)*s.pack.length;
  assert.match(A.reviewCraft(s,'workshop',charge,Math.floor(limit/2)+1).blocked,/capacidade/);assert.equal(s.village.jobs.length,0);
});
test('lotes de oficina preservam a origem e o valor de revenda de cada fabricação, inclusive atravessando lotes ou espécies',()=>{
  for(const grilled of [false,true]){
    const id=grilled?'recipe_grilled_fish':'recipe_workbench_processed_wood',s=station(id);
    const wood='item_material_wood',trout='item_fish_amber_trout',angler='item_fish_void_angler';
    s.bag=grilled?{[trout]:2,[angler]:1}:{[wood]:6};s.pack=Array(40).fill(null);P.create(s);
    if(grilled){
      s.origin.stores.bag[trout]=[...P.plain('earned',1),...P.purchased(1,2)];
      s.origin.stores.bag[angler]=P.purchased(1,5);
    }else s.origin.stores.bag[wood]=[...P.plain('earned',3),...P.purchased(3,9)];
    M.sync(s);const singles=structuredClone(s);P.restore(singles);
    const review=A.reviewCraft(s,'workshop',id,3);assert.ok(review.token);
    E.dispatch(s,'v:workshop:batch:'+review.token);
    const actual=s.village.jobs[0].originLots,expected=[];
    for(let i=0;i<3;i++){
      E.dispatch(singles,'v:workshop:make:'+id);
      P.append(expected,singles.village.jobs[0].originLots);singles.village.jobs=[];
    }
    assert.deepEqual(actual,expected);assert.equal(actual[0].kind,'earned');assert.ok(actual.some(lot=>lot.kind==='derived'));
    assert.equal(P.priceLots(actual,999).total,P.priceLots(expected,999).total);
    assert.deepEqual(s.bag,singles.bag);
  }
});
test('origens uniformes de um lote grande são agrupadas sem criar uma linha por fabricação',()=>{
  const s=station();s.bag={[copper]:10000000,[water]:10000000};P.create(s);
  const output=P.deriveCraft(s,{ingredients:{[copper]:10000000,[water]:10000000},qty:20000000,batches:10000000},()=>2);
  assert.deepEqual(output,P.plain('earned',20000000));
});
