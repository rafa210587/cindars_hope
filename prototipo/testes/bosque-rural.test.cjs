'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aldeia'),E=require('../estado'),M=require('../mochila'),T=require('../arvores-rurais');
const wood='item_material_wood',pine='pinheiro-leste';
const dispatch=(s,id)=>E.dispatch(s,'v:'+id);
function use(s,tool,x,y,item=''){
  s.x=x/1500;s.y=(y-24)/1000;
  return dispatch(s,['land',tool,x,y,item].join(':'));
}
const saves=new WeakMap();
function reload(s){
  let raw=saves.get(s);const storage={getItem:()=>raw,setItem:(_,val)=>{raw=val;}};
  assert.ok(E.salvar(s,'teste',storage));
  const copy=E.carregar('teste',storage);
  assert.ok(copy);saves.set(copy,raw);return copy;
}
function sleep(s,n=1){
  for(let i=0;i<n;i++){const d=s.day;dispatch(s,'bed:sleep');assert.equal(s.day,d+1);}
}
test('B1 · 28 madeiras avulsas por semana e no máximo dez coletas diárias',()=>{
  let s=E.novo();
  for(let d=1;d<=7;d++){
    dispatch(s,'forest:wood');s=reload(s);dispatch(s,'forest:wood');
    const e=s.energy;
    assert.match(dispatch(s,'forest:wood'),/amanhã/);
    assert.equal(s.energy,e);assert.equal(s.village.resourceUses,2);
    for(let i=0;i<9;i++)dispatch(s,'forest:forage');
    assert.equal(s.village.resourceUses,10);
    sleep(s);
  }
  assert.equal(s.bag[wood],28);assert.equal(s.bag.item_material_fiber,56);assert.equal(s.day,8);
});
test('B1/B2 · o menu e o machado usam os mesmos cinco custos e o mesmo primeiro corte',()=>{
  for(const [nivel,custo] of [6,5,4,3,3].entries())for(const menu of [true,false]){
    const s=E.novo();s.village.tools.axe=nivel;
    assert.match(menu?dispatch(s,'forest:tree'):use(s,'axe',365,449),/1 pinha/);
    assert.equal(s.energy,100-custo);assert.equal(s.bag[wood],4);assert.equal(s.bag[T.cone],1);
    use(s,'axe',365,449);assert.equal(s.village.treeHarvest[pine],1);
    use(s,'shovel',365,449);sleep(s,7);assert.equal(T.target(s,365,449),null);
  }
});
test('B2 · espaço para madeira apenas, mochila cheia e cobrança recusada sem perder o bônus',()=>{
  for(const [slots,grade] of [[39,0],[40,0],[40,4]]){
    let s=E.novo();s.village.tools.axe=grade;s.bag={item_seed_wheat:slots*99};M.sync(s);
    const result=dispatch(s,'forest:tree');
    if(slots===40&&!grade){
      assert.match(result,/Mochila cheia/);assert.equal(s.energy,100);assert.deepEqual(s.village.treeHarvest,{});
      assert.equal(T.target(s,365,449).stage,'adult');continue;
    }
    assert.match(result,/Entregas/);s=reload(s);
    assert.equal(s.deliveries[T.cone],1);assert.equal((grade?s.village.chest:s.bag)[wood],4);
    assert.equal(s.village.treeHarvest[pine],1);
  }
});
test('B2 · campanha antiga, rebrota, recargas e ordem dos demais cortes não alteram o sorteio',()=>{
  const old=E.novo();delete old.village.treeSeed;delete old.village.treeHarvest;
  const s=reload(old);assert.equal(s.village.treeSeed,0);assert.deepEqual(s.village.treeHarvest,{});
  dispatch(s,'forest:tree');sleep(s,7);
  const other=reload(s);
  use(s,'axe',451,440);
  const first=dispatch(s,'forest:tree'),second=use(other,'axe',365,449);
  assert.equal(first,second);assert.equal(other.village.treeHarvest[pine],2);
  assert.equal(other.bag[T.cone],s.bag[T.cone]);
});
test('B2/B3 · dias 1 a 15, plantar os dois itens, sem ouro, colher e respeitar o tempo do pomar',()=>{
  let s=E.novo();s.village.treeSeed=7;s.gold=0;
  use(s,'axe',365,449);
  s.village.fruitTrees['macieira-noroeste'].fruit=2;
  use(s,'harvest',451,440);assert.equal(s.bag.item_fruit_apple,2);
  assert.match(use(s,'axe',451,440),/1 semente de maçã/);
  assert.match(use(s,'sapling',448,432,T.appleSeed),/3 × 3/);
  use(s,'shovel',451,440);
  const e=s.energy;
  use(s,'sapling',672,288,T.cone);use(s,'sapling',448,432,T.appleSeed);
  assert.equal(s.gold,0);assert.equal(s.energy,e-6);assert.ok(!s.bag[T.cone]&&!s.bag[T.appleSeed]);
  assert.equal(T.target(s,672,288).stage,'sprout');
  assert.equal(s.village.fruitTrees['farm-448-432'].kind,'apple');
  sleep(s,6);s=reload(s);const tired=s.energy;
  use(s,'axe',672,288);assert.equal(s.energy,tired);
  sleep(s);assert.equal(T.target(s,672,288).stage,'adult');assert.equal(T.target(s,365,449).stage,'adult');
  use(s,'axe',672,288);assert.equal(s.bag[wood],12);
  sleep(s,6);s=reload(s);const before=s.energy;
  use(s,'axe',448,432);assert.equal(s.energy,before);assert.equal(s.day,14);
  sleep(s);use(s,'axe',448,432);assert.equal(s.day,15);assert.equal(s.bag[wood],16);
  assert.equal(s.village.treeHarvest['farm-448-432'],1);
  assert.equal(s.village.fruitTrees['farm-448-432'].ready,22);
  assert.equal(T.target(s,672,288).stage,'adult');
});
test('B3 · água, passagem, saídas, lotes ocupados, vigor e falta de insumo recusam sem custo',()=>{
  const s=E.novo();s.bag[T.cone]=1;s.bag[T.appleSeed]=1;s.gold=500;
  for(const item of [T.cone,T.appleSeed,'apple'])assert.match(use(s,'sapling',640,312,item),/passagem/);
  for(const [x,y] of [[672,288],[576,576],[448,576],[704,480],[960,456],[32,24],[672,528]])use(s,'sapling',x,y,T.appleSeed);
  for(const [x,y] of [[608,456],[672,456],[768,456],[448,576],[704,480],[960,456],[32,24],[672,528]])use(s,'sapling',x,y,T.cone);
  assert.equal(s.energy,100);assert.equal(s.gold,500);
  assert.equal(s.bag[T.appleSeed],1);assert.equal(s.bag[T.cone],1);
  s.energy=2;use(s,'sapling',640,312,T.appleSeed);use(s,'sapling',672,288,T.cone);
  assert.equal(s.energy,2);assert.equal(s.bag[T.cone],1);assert.equal(s.bag[T.appleSeed],1);
  s.energy=100;delete s.bag[T.cone];delete s.bag[T.appleSeed];
  use(s,'sapling',672,288,T.cone);use(s,'sapling',640,312,T.appleSeed);
  assert.equal(s.gold,500);assert.equal(s.energy,100);
  assert.ok(A.actions(s,'forest').some(p=>p.id==='v:forest:wood'));
});
