'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),P=require('../pomar-rural');
const act=(s,id)=>E.dispatch(s,'v:'+id);
const use=(s,tool,x=80,y=492,item='')=>act(s,'land:'+tool+':'+x+':'+y+':'+item);
function sleep(s,n=1){
  for(let i=0;i<n;i++){const d=s.day;act(s,'bed:sleep');assert.equal(s.day,d+1);}
}
function near(s,x=80,y=492,area='south'){
  s.village.farmArea=area;s.x=x/1500;s.y=(y+24)/1000;
}
const slots=new WeakMap();
function reload(s){
  let raw=slots.get(s);const storage={getItem:()=>raw,setItem:(_,val)=>{raw=val;}};
  assert.ok(E.salvar(s,'teste',storage));
  const restored=E.carregar('teste',storage);slots.set(restored,raw);return restored;
}
test('pereira madura no dia 15, colheita única após recarga e estoque limitado',()=>{
  let s=E.novo();near(s);
  assert.match(use(s,'sapling',80,492,'pear'),/ouro/);assert.equal(s.energy,100);
  s.gold=180;use(s,'sapling',80,492,'pear');
  assert.equal(s.gold,0);assert.equal(s.energy,97);
  assert.ok(P.blocked(s.village,80,492,'south'));assert.equal(P.blocked(s.village,112,492,'south'),false);
  const count=()=>s.village.fruitTrees['south-80-492'].fruit;
  sleep(s,14);assert.equal(count(),0);
  sleep(s,2);assert.equal(count(),1);
  sleep(s,4);assert.equal(count(),3);
  sleep(s,4);assert.equal(count(),3);
  s=reload(s);near(s);use(s,'harvest');
  assert.equal(s.bag.item_fruit_pear,3);assert.equal(count(),0);
  s=reload(s);near(s);use(s,'harvest');assert.equal(s.bag.item_fruit_pear,3);
  sleep(s);assert.equal(count(),0);
});
test('copa reservada, pá cancela crescimento e corte preserva espécie na rebrota',()=>{
  const s=E.novo();s.gold=1200;
  for(const [x,kind] of [[80,'pear'],[176,'apple'],[272,'amber_plum'],[368,'pear']]){
    near(s,x);use(s,'sapling',x,492,kind);
    assert.equal(s.village.fruitTrees['south-'+x+'-492'].kind,kind);
  }
  near(s,112);const gold=s.gold;
  assert.match(use(s,'sapling',112,492,'apple'),/3 × 3/);assert.equal(s.gold,gold);
  near(s);use(s,'axe');assert.ok(!s.bag.item_material_wood);
  use(s,'shovel');assert.ok(!s.village.fruitTrees['south-80-492']);assert.equal(s.gold,gold);
  sleep(s,18);near(s,176);use(s,'axe',176);use(s,'axe',176);
  assert.equal(s.bag.item_material_wood,4);
  sleep(s,7);near(s,176);use(s,'axe',176);
  assert.equal(s.village.fruitTrees['south-176-492'].kind,'apple');
  assert.equal(s.bag.item_material_wood,8);
});
test('macieira nativa preserva remoção e não rende fruta retroativa',()=>{
  let s=E.novo();near(s,451,440,'farm');
  use(s,'axe',451,440);use(s,'shovel',451,440);
  assert.equal(s.village.orchard['macieira-noroeste'].removed,true);
  sleep(s,58);s=reload(s);
  assert.ok(!s.village.fruitTrees['macieira-noroeste']);
  assert.equal(s.village.fruitTrees['macieira-nordeste'].fruit,1);
  near(s,516,439,'farm');use(s,'harvest',516,439);assert.equal(s.bag.item_fruit_apple,1);
  use(s,'axe',516,439);assert.equal(s.bag.item_material_wood,8);
});
function flower(){
  const s=E.novo(),v=s.village;
  v.homesBuilt.push('apiary#1','apiary#2');
  v.plots.push({x:80,y:324,area:'south',zone:'free',tilled:true,seed:'item_seed_sunbell',age:4,watered:true,fert:false});
  return s;
}
test('a colmeia em mudança libera a flor e só volta a produzir depois da entrega',()=>{
  const s=flower(),v=s.village,dest={c:7,r:14};
  s.bag.item_material_wood=4;M.sync(s);
  const answer=MudancasRurais.apply(s,'apiary#1',dest);
  assert.equal(v.construction?.move,'apiary#1',answer);
  assert.deepEqual([...P.flowers(v,s.day).keys()],['apiary#2']);
  sleep(s);
  assert.deepEqual(v.layout['apiary#1'],dest);assert.equal(v.hives['apiary#1']?.nights||0,0);
  assert.equal(v.hives['apiary#2'].flowers,1);
  sleep(s);assert.equal(v.hives['apiary#1'].nights,1);
});
test('duas caixas e uma flor produzem 54 + 36, pausam até retirada e respeitam a mochila',()=>{
  let s=flower();sleep(s,4);s=reload(s);
  const output=k=>s.village.stationJobs['apiary#'+k+':0'].output;
  assert.equal(AldeiaDados.items[output(1)].value,54);assert.equal(AldeiaDados.items[output(2)].value,36);
  sleep(s,5);assert.equal(s.village.hives['apiary#1'].nights,0);
  near(s,80,276);const cmd='orchard:honey:apiary#1';
  s.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(s);
  assert.match(act(s,cmd),/cheia/);assert.equal(output(1),'item_artisan_honey_floral');
  s.bag={};M.sync(s);act(s,cmd);act(s,cmd);assert.equal(s.bag.item_artisan_honey_floral,1);
  assert.equal(s.gold,100);assert.ok(A.shipmentQuote(s,'item_artisan_honey_floral',1));
});
test('flor colhida na terceira tarde não concede bônus e Gelo pausa produção',()=>{
  const s=flower();sleep(s,2);near(s,80,324);use(s,'harvest',80,324);
  assert.equal(s.bag.item_crop_sunbell,2);
  sleep(s,2);const v=s.village;
  for(const item of Object.values(v.stationJobs))assert.equal(item.output,'item_artisan_honey');
  near(s,80,276);act(s,'orchard:honey:apiary#1');
  s.day=85;v.lastDay=85;sleep(s,4);
  assert.equal(v.hives['apiary#1'].nights,0);
  assert.ok(!v.stationJobs['apiary#1:0']);
});
