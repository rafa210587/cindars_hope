'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),T=require('../arvores-rurais'),P=require('../pastagem'),C=require('../criacao-rural');
require('../aldeia');require('../fazenda-visual');
const act=(s,id)=>E.dispatch(s,'v:'+id);
function sleep(s,n=1){
  for(let i=0;i<n;i++){
    const before=s.day;act(s,'bed:sleep');assert.equal(s.day,before+1);
  }
}
function reload(s){
  let raw;
  const slot={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  assert.ok(E.salvar(s,'teste',slot));
  return E.carregar('teste',slot);
}
test('Alihana adianta o corte do pinheiro e a primeira pera inclusive ao recarregar',()=>{
  let s=E.novo();sleep(s,4);
  act(s,'forest:tree');assert.equal(s.village.trees[0],11);
  s.x=672/1500;s.y=306/1000;
  act(s,'land:sapling:672:288');
  s.village.farmArea='south';s.x=80/1500;s.y=516/1000;s.gold=180;
  act(s,'land:sapling:80:492:pear');
  s=reload(s);
  sleep(s,5);assert.equal(T.target(s,672,288).stage,'young');
  assert.equal(T.target(s,365,449).stage,'stump');
  sleep(s);assert.equal(T.target(s,672,288).stage,'adult');
  assert.equal(T.target(s,365,449).stage,'adult');
  sleep(s,8);assert.equal(s.village.fruitTrees['south-80-492'].fruit,0);
  sleep(s);assert.equal(s.village.fruitTrees['south-80-492'].fruit,1);
});
test('janela de Alihana acelera o capim em três estações e preserva o repouso no Gelo',()=>{
  for(const start of [0,28,56,84,112])for(const offset of [4,5,6,7,8]){
    const s=E.novo();s.day=start+offset;
    P.apply(s,'grass',224,624);
    const nights=start!==84&&offset>=5&&offset<=7?1:2;
    assert.equal(s.village.paddock.grass[0].ready,s.day+nights);
    assert.equal(T.nights(s.day),offset>=5&&offset<=7?6:7);
  }
});
test('forragem do Vale Sul cresce e rebrota em uma noite sob Alihana sem duplicar feno',()=>{
  const s=E.novo(),v=s.village;sleep(s,4);v.hay.capacity=60;
  const near=()=>{v.farmArea='south';s.x=624/1500;s.y=.276;};
  near();act(s,'land:grass:624:276');assert.equal(v.forage[0].ready,6);
  for(let day=6;day<=8;day++){
    sleep(s);near();act(s,'south:cut');act(s,'south:cut');
    assert.equal(v.hay.n,day-5);
    assert.equal(v.forage[0].ready,day+(day===8?2:1));
  }
});
test('Senya usa uma sequência de refeições, preserva a fração e fecha cada noite uma única vez',()=>{
  let s=E.novo();
  s.village.herd.animal_cow={fed:0,stock:0,bond:0,neglect:0,days:0};
  s.village.pastureUntil=15;
  sleep(s,12);assert.equal(s.village.herd.animal_cow.remainder,.25);
  s=reload(s);sleep(s);assert.equal(s.village.herd.animal_cow.remainder,.5);
  sleep(s);const cow=s.village.herd.animal_cow;
  assert.equal(cow.stock,15);assert.equal(cow.premium,8);assert.equal(cow.remainder,0);
  C.feedDay(s,new Set(),()=>0,'Sol');assert.equal(cow.stock,15);
});
test('animal antigo que passou fome e filhote alimentado não recebem o bônus de adulto',()=>{
  const s=E.novo(),v=s.village;
  v.herd.animal_cow={fed:0,stock:0,bond:0,neglect:0,days:0};
  v.pastureUntil=11;sleep(s,11);
  assert.equal(v.herd.animal_cow.bond,0);
  v.herd.animal_goat={fed:0,stock:0,bond:6,neglect:0,days:0,growing:3};
  v.pastureUntil=15;sleep(s,3);
  assert.equal(v.herd.animal_cow.bond,3);
  assert.equal(v.herd.animal_goat.growing,0);
  assert.equal(v.herd.animal_goat.stock,0);
  for(const p of Object.values(v.herd))assert.equal(p.remainder||0,0);
});
