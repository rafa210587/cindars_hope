'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../pastagem'),R=require('../rebanho'),F=require('../fazenda-visual');
require('../fazenda-componentes');require('../arvores-rurais');require('../aldeia');
const E=require('../estado'),M=require('../mochila');
const state=()=>({x:0,y:0,day:1,hour:8,village:{herd:{animal_cow:{},animal_chicken:{}},homesBuilt:['expansion']}});
const fence=(s,x,y)=>P.preview(s,'fence',x,y,()=>true);
function add(s,x,y){
  const q=fence(s,x,y);assert.equal(q.reason,'');
  P.apply(s,'fence',x,y);return q.wood;
}
test('cerca só cresce por aresta, preserva passagem e cobra apenas novos trechos',()=>{
  const s=state(),before=P.revision(s);
  assert.ok(fence(s,224,528).reason);
  assert.ok(P.preview(s,'fence',256,528,()=>false).reason);
  assert.equal(add(s,256,528),3);
  assert.equal(P.blocked(s,256,516),true);
  assert.ok(P.opening(s,256,548)&&!P.opening(s,288,548));
  assert.equal(add(s,288,528),2);
  assert.ok(!P.blocked(s,272,528)&&!P.blocked(s,272,548));
  assert.equal(add(s,288,504),3);
  assert.ok(fence(s,288,528).reason);
  assert.equal(P.revision(s),P.revision(JSON.parse(JSON.stringify(s))));
  assert.equal(add(s,288,504),1);
  assert.equal(add(s,288,528),1);
  assert.equal(add(s,256,528),0);
  assert.equal(P.revision(s),before);
  for(const x of [256,224,192])add(s,x,528);
  for(const x of [256,192])add(s,x,504);
  for(const x of [256,192])add(s,x,480);
  assert.match(fence(s,224,480).reason,/passagem/);
});
test('perímetro não captura o jogador nem fecha o portão original',()=>{
  const s=state();s.x=240/1500;s.y=528/1000;
  assert.match(fence(s,256,528).reason,/Afaste/);
  s.x=256/1500;add(s,256,528);
  assert.ok(fence(s,256,528).reason);
  assert.equal(P.blocked(s,403,650),false);
  assert.equal(F.clearance(403/1500,650/1000,false,7,s),true);
});
test('pasto recupera em uma noite sob Alihana forte e em duas depois, sem consumir com ração, aves ou premium',()=>{
  const s=state();
  assert.ok(P.preview(s,'grass',256,528).reason);
  assert.equal(P.preview(s,'grass',224,624).energy,2);
  P.apply(s,'grass',224,624);
  P.apply(s,'grass',352,624);
  const next=()=>{s.day++;return [...P.dawn(s)];};
  assert.deepEqual(next(),[]);assert.deepEqual(next(),[]);
  assert.equal(P.covered(s,'animal_cow'),true);
  assert.equal(P.covered(s,'animal_chicken'),false);
  s.village.herd.animal_cow.fed=s.day;
  assert.deepEqual(next(),[]);
  s.village.pastureUntil=5;
  assert.ok(P.covered(s,'animal_chicken'));
  assert.deepEqual(next(),[]);
  assert.deepEqual(next(),['animal_cow']);
  assert.deepEqual([...P.dawn(s)],['animal_cow']);
  assert.equal(s.day,6);
  assert.equal(P.covered(s,'animal_cow'),true);
  for(let day=6;day<=8;day++)assert.deepEqual(next(),['animal_cow']);
  assert.equal(P.covered(s,'animal_cow'),false);
  assert.deepEqual(next(),[]);
  assert.deepEqual(next(),['animal_cow']);
});
test('o save preserva cerca, capim e a transição visual depois da alimentação',()=>{
  const s=E.novo();s.village.homesBuilt.push('expansion');
  s.village.herd.animal_cow={fed:0,stock:0,bond:0,neglect:0,days:0};
  add(s,256,528);P.apply(s,'grass',256,528);P.apply(s,'grass',224,624);s.day=3;
  let raw;
  const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
  assert.ok(E.salvar(s,'pasto',storage));
  const loaded=E.carregar('pasto',storage);
  assert.equal(P.revision(loaded),P.revision(s));
  const draw=()=>{
    const colors=new Set(),ctx={save(){},restore(){},fillRect(){colors.add(this.fillStyle);}};
    P.draw(ctx,loaded,0);return colors;
  };
  const tall=draw();
  assert.ok(P.covered(loaded,'animal_cow'));
  const feed=loaded.bag.item_animal_feed;
  E.dispatch(loaded,'v:animals:feed:animal_cow');
  assert.equal(loaded.bag.item_animal_feed,feed);
  E.dispatch(loaded,'v:bed:sleep');
  assert.equal(loaded.village.herd.animal_cow.stock,1);
  assert.ok(draw().size<tall.size);
  E.dispatch(loaded,'v:bed:sleep');
  const silver=draw();
  assert.ok(tall.delete('#f4d36b'));
  assert.ok(silver.delete('#c2ecf7')&&silver.delete('#edffff'));
  assert.deepEqual(silver,tall);
});
test('a vaca pisa na extensão e volta sem saltos ou cruzamento de cercas',()=>{
  const s=state();add(s,256,528);add(s,256,504);add(s,224,504);
  P.apply(s,'grass',224,504);P.apply(s,'grass',256,504);s.day=3;
  let last,arrived=false,returned=false;
  const initial=JSON.stringify(s);
  for(let i=0;i<600;i++){
    const [a]=R.field(s,i/10,(key,kind,p)=>({key,kind,...p}));
    const x=a.x*1500/1536,y=a.y*1000/1024;
    assert.ok(F.animalClear(a.x/1536,a.y/1024,a,s),[x,y].join(','));
    if(last)assert.ok(Math.hypot(x-last.x,y-last.y)<.81);
    if(x===224&&y===504){
      arrived=true;assert.ok(fence(s,224,504).reason);
    }
    if(arrived&&y>610)returned=true;
    last={x,y};
  }
  assert.ok(arrived&&returned);
  assert.equal(JSON.stringify(s),initial);
});
test('despacho recusa cerca sem recursos, protege o solo e desconta uma vez',()=>{
  const s=E.novo();s.scene='farm';s.x=256/1500;s.y=.558;
  const fence=()=>E.dispatch(s,'v:land:fence:256:528');
  const wood='item_material_wood';
  s.bag[wood]=2;M.sync(s);
  assert.match(fence(),/expansão/);
  s.village.homesBuilt.push('expansion');
  assert.match(fence(),/madeiras/);assert.equal(s.energy,100);
  s.bag[wood]=3;M.sync(s);s.energy=2;
  assert.match(fence(),/Vigor/);assert.equal(s.bag[wood],3);
  s.energy=3;assert.match(fence(),/ampliado/);assert.equal(s.energy,0);
  assert.ok(!s.bag[wood]);
  s.energy=20;assert.match(E.dispatch(s,'v:land:hoe:256:528'),/ocupado/);
  assert.match(E.dispatch(s,'v:land:grass:256:528'),/semeado/);
  assert.equal(s.energy,18);
});
