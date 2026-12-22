'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),M=require('../mochila'),C=require('../criacao-rural');
const act=(s,id)=>E.dispatch(s,'v:'+id);
const sleep=s=>act(s,'bed:sleep');
const buy=(s,k='animal_cow')=>act(s,'animals:buy:'+k);
function fixture(){
  const s=E.novo();s.gold=4000;s.village.homesBuilt=['coop','barn'];
  s.village.buildingLevels={coop:2,barn:2};s.bag.item_animal_feed=50;M.sync(s);
  return s;
}
function reload(s){
  let raw;
  const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
  assert.ok(E.salvar(s,'teste',storage));return E.carregar('teste',storage);
}
test('legadoSemDuplicacao e estoque de primeira preservado',()=>{
  const s=fixture(),v=s.village;
  delete v.husbandry;v.herd.animal_cow={stock:4,premium:2,bond:6,fed:1,days:0,neglect:0};
  C.prepare(s);C.prepare(s);const p=v.herd.animal_cow;
  assert.equal(p.uid,1);assert.equal(p.born,undefined);assert.equal(p.affection,20);
  sleep(s);assert.equal(p.stock,5);assert.equal(p.premium,3);
  C.feedDay(s,new Set(),()=>0);assert.equal(p.stock,5);
  buy(s);v.herd['animal_cow#2'].uid=1;assert.equal(C.valid(v),false);
  v.herd['animal_cow#2'].uid=2;p.premium=6;assert.equal(C.valid(v),false);
});
test('cuidadoUnico, limite diário e primeiraProducao',()=>{
  const s=fixture();buy(s);const p=s.village.herd.animal_cow;
  act(s,'care:rename:animal_cow:'+encodeURIComponent('Flor de Mel'));
  act(s,'care:rename:animal_cow:%3Ci%3E');assert.equal(p.name,'Flor de Mel');
  s.bag.item_crop_wheat=1;
  act(s,'care:buy:brush');
  for(let i=0;i<2;i++)for(const a of ['pet','brush','treat'])act(s,'care:'+a+':animal_cow');
  assert.equal(p.affection,24);assert.equal(s.energy,99);assert.notEqual(p.fed,s.day);
  for(let i=0;i<6;i++){
    act(s,'animals:feed:animal_cow');sleep(s);assert.equal(p.stock,i===5?1:0);
    if(!i)assert.equal(p.affection,24);
  }
});
test('saidaComEstoque, saque integral e UID não reutilizado',()=>{
  const s=fixture();buy(s);
  const v=s.village,p=v.herd.animal_cow;
  p.stock=3;p.premium=1;
  for(let i=1;i<=7;i++){
    sleep(s);if(i===6)assert.match(C.warning(v),/Vaca 1/);
  }
  assert.ok(!v.herd.animal_cow);
  s.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(s);
  const take='care:take:item_animal_cow_milk';
  assert.match(act(s,take),/cheia/);assert.equal(v.husbandry.stored.item_animal_cow_milk,2);
  s.bag={};M.sync(s);act(s,take);act(s,take);act(s,take+'_premium');
  assert.equal(s.bag.item_animal_cow_milk,2);assert.equal(s.bag.item_animal_cow_milk_premium,1);
  buy(s);assert.notEqual(v.herd.animal_cow.uid,p.uid);
});
test('vagaReservada inclui o ovo, impede adoção e produz uma cria após reload',()=>{
  let s=fixture();for(let i=0;i<7;i++)buy(s,'animal_chicken');
  s.bag.item_animal_egg=1;const gold=s.gold;
  act(s,'care:egg:animal_chicken');act(s,'care:egg:animal_chicken');
  assert.equal(s.gold,gold-20);
  assert.match(buy(s,'animal_chicken'),/lotado/);
  for(let i=0;i<3;i++)sleep(s);
  s=reload(s);sleep(s);C.dawn(s);
  assert.equal(Object.keys(s.village.herd).length,8);assert.equal(C.reserved(s.village,'coop'),0);
  const chick=s.village.herd['animal_chicken#8'];
  assert.equal(chick.fromEgg,true);assert.equal(chick.born,5);assert.equal(chick.growing,3);
});
test('maeEmRecuperacao pausa gestação e avança após duas refeições sem segunda cobrança',()=>{
  const s=fixture();buy(s);
  const v=s.village,mother=v.herd.animal_cow;
  mother.growing=0;mother.affection=60;
  const start=s.gold;act(s,'care:breed:animal_cow');
  sleep(s);sleep(s);assert.ok(mother.tired);
  for(let i=0;i<9;i++){
    act(s,'care:pet:animal_cow');
    act(s,'animals:feed:animal_cow');sleep(s);
    if(!i)assert.equal(v.husbandry.breeding.barn.left,8);
  }
  assert.equal(v.herd['animal_cow#2'].motherUid,mother.uid);
  assert.match(act(s,'care:breed:animal_cow'),/recuperação/);
  assert.equal(start-s.gold,104);
});
test('porco precisa de um dia sem tempestade e fora do Gelo, pato e coelho usam o galinheiro',()=>{
  const s=fixture(),v=s.village;
  for(const type of ['duck','rabbit','pig'])buy(s,'animal_'+type);
  assert.equal(C.profile('animal_duck').shelter,'coop');assert.equal(C.profile('animal_rabbit').shelter,'coop');
  const pig=v.herd.animal_pig;pig.growing=0;pig.days=2;
  for(const [day,weather] of [[1,'Tempestade'],[85,'Sol'],[113,'Sol']]){
    s.day=day+1;pig.fed=day;C.feedDay(s,new Set(),()=>0,weather);
    assert.equal(pig.stock,day===113?1:0);
  }
  assert.equal(A.animalCycles.animal_pig,3);
});

test('trato manual custa um vigor por animal e preserva estoque e vigor nas recusas',()=>{
  require('../aventura');
  let s=fixture();buy(s);buy(s,'animal_chicken');s.energy=1;
  const hay=require('../reserva-feno');
  assert.match(hay.budget(s).join(' '),/16,80 por dia.*2 de vigor/);
  act(s,'animals:feed:animal_cow');
  assert.equal(s.energy,0);assert.equal(s.bag.item_animal_feed,47);
  assert.equal(s.adv.surfaceVigorReady,s.adv.clock+AventuraDados.surfaceStamina.fieldDelay);
  s=reload(s);act(s,'animals:feed:animal_chicken');
  assert.equal(s.bag.item_animal_feed,47);assert.equal(s.energy,0);
  assert.match(hay.budget(s).join(' '),/1 de vigor/);
  s.energy=2;act(s,'animals:feed:animal_cow');
  assert.equal(s.energy,2);assert.equal(s.bag.item_animal_feed,47);
  act(s,'animals:feed:animal_chicken');assert.equal(s.energy,1);
  assert.match(hay.budget(s).join(' '),/0 de vigor/);
});
test('feno reservado cobre o trato sem cobrar vigor nem ração da mochila',()=>{
  const s=fixture();buy(s);s.village.hay.capacity=60;s.village.hay.n=2;
  act(s,'hay:reserve:2');const before=s.energy;
  assert.match(require('../reserva-feno').budget(s).join(' '),/0 de vigor/);
  act(s,'animals:feed:animal_cow');assert.equal(s.energy,before);
  sleep(s);assert.equal(s.bag.item_animal_feed,50);
  assert.equal(s.village.herd.animal_cow.bond,1);assert.equal(s.village.hay.n,0);
});

test('manutenção preserva quatro vagas familiares, escala e é cobrada só uma vez por dia',()=>{
  const s=fixture(),hay=require('../reserva-feno');
  for(let i=0;i<4;i++)buy(s,'animal_chicken');
  assert.equal(hay.upkeep(s.village),0);
  for(const id of ['animal_goat','animal_goat','animal_sheep','animal_sheep','animal_cow','animal_cow'])buy(s,id);
  assert.equal(hay.upkeep(s.village),60);
  assert.match(A.info(s,'bed').join(' '),/Manutenção.*60 ouro/);
  const before=s.gold;
  assert.match(sleep(s),/Manutenção.*60 ouro/);
  const next=reload(s);assert.equal(next.gold,before-60);
  A.advanceHours(next,24-next.hour);assert.equal(next.gold,before-120);
});
test('a remessa paga a manutenção antes do teto de caixa, sem dívida ou cobrança no reload',()=>{
  const s=fixture();
  for(let i=0;i<5;i++)buy(s,'animal_chicken');
  s.gold=0;s.bag.item_crop_wheat=1;M.sync(s);
  act(s,'shipping:put:item_crop_wheat');
  const due=A.pendingShipment(s);assert.ok(due>10);
  sleep(s);assert.equal(s.gold,due-10);
  const available=s.gold;assert.ok(available<10);
  assert.ok(sleep(s).includes('−'+available+' ouro'));assert.equal(reload(s).gold,0);
});
