'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const trees=require('../arvores-rurais'),pieces=require('../fazenda-componentes');
const E=require('../estado'),M=require('../mochila');
require('../aldeia');require('../fazenda-visual');
const wood='item_material_wood';
const act=(s,tool,x,y)=>E.dispatch(s,'v:land:'+tool+':'+x+':'+y);
function near(x,y){
  const s=E.novo();s.x=x/1500;s.y=(y+18)/1000;return s;
}
function saveSlot(){
  let raw;
  const slot={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  return s=>{assert.ok(E.salvar(s,'teste',slot));return E.carregar('teste',slot);};
}
function sleep(s,n=1){
  for(let i=0;i<n;i++)E.dispatch(s,'v:bed:sleep');
}
test('mapa preserva dez árvores e três tocos, com dois exemplares de borda sem corte',()=>{
  const s=E.novo(),targets=pieces.catalogo.filter(p=>['arvore','toco'].includes(p.tipo));
  assert.equal(targets.length,13);
  let woods=0,stumps=0;
  for(const p of targets){
    const x=p.x+p.cx,y=p.pe,t=trees.target(s,x,y);
    assert.equal(t.id,p.id);
    assert.equal(t.stage,p.tipo==='toco'?'stump':'adult');
    assert.ok(trees.blocked(s,x,y));
    const tool=t.stage==='adult'?'axe':'shovel';
    if(!trees.preview(s,tool,x,y).reason){if(tool==='axe')woods++;else stumps++;}
  }
  assert.deepEqual([woods,stumps],[8,3]);
});
test('o menu e o machado compartilham os três prazos legados, inclusive ao remover um toco',()=>{
  const s=near(365,449),v=s.village;
  delete v.orchard;
  v.trees=[4,0,0];
  assert.equal(trees.target(s,365,449).stage,'stump');
  assert.equal(trees.available(s),1);
  assert.equal(trees.chop(s,0),false);
  E.dispatch(s,'v:forest:tree');
  assert.equal(trees.target(s,413,492).stage,'stump');
  assert.equal(v.trees[1],8);
  assert.equal(s.bag[wood],4);
  act(s,'shovel',365,449);
  assert.equal(trees.available(s),2);
  assert.equal(trees.chop(s,2),true);
  assert.equal(trees.available(s),-1);
  const copy=saveSlot()(s);sleep(copy,8);
  assert.equal(trees.available(copy),1);
  assert.equal(trees.target(copy,365,449),null);
  assert.equal(trees.target(copy,413,492).stage,'adult');
  assert.equal(copy.bag[wood],4);
});
test('machado entrega uma vez, encolhe colisão, muda só a campanha e rebrota no sétimo amanhecer',()=>{
  const s=near(451,440),revision=trees.revision(s),base=pieces.revisao;
  assert.ok(trees.blocked(s,459,440));
  act(s,'axe',451,440);act(s,'axe',451,440);
  assert.equal(s.energy,94);assert.equal(s.bag[wood],4);
  assert.ok(trees.hidden(s).has('macieira-noroeste'));
  assert.ok(trees.blocked(s,451,440));assert.ok(!trees.blocked(s,459,440));
  assert.notEqual(trees.revision(s),revision);
  assert.equal(pieces.revisao,base);
  assert.ok(!trees.hidden(E.novo()).has('macieira-noroeste'));
  sleep(s,6);assert.equal(trees.target(s,451,440).stage,'stump');
  sleep(s);assert.equal(trees.target(s,451,440).stage,'adult');
  assert.ok(trees.blocked(s,459,440));assert.equal(s.bag[wood],4);
});
test('plantio pago, reserva de copa, recarga durante crescimento, remoção e replantio',()=>{
  const reload=saveSlot(),x=672,y=288;let s=near(x,y);
  act(s,'sapling',x,y);act(s,'sapling',x,y);act(s,'axe',x,y);
  assert.equal(s.gold,88);assert.equal(s.energy,97);
  assert.ok(trees.blocked(s,x,y));assert.ok(!s.bag[wood]);
  assert.equal(trees.target(s,x,y).stage,'sprout');
  assert.match(trees.preview(s,'sapling',x+32,y,()=>true).reason,/copa/);
  sleep(s,3);s=reload(s);
  assert.equal(trees.target(s,x,y).stage,'young');
  sleep(s,4);assert.equal(trees.target(s,x,y).stage,'adult');
  act(s,'axe',x,y);act(s,'shovel',x,y);act(s,'shovel',x,y);
  assert.equal(s.bag[wood],4);assert.ok(!trees.blocked(s,x,y));
  s=reload(s);sleep(s,8);assert.equal(trees.target(s,x,y),null);
  act(s,'sapling',x,y);assert.equal(trees.target(s,x,y).stage,'sprout');
  assert.equal(s.gold,76);
});
test('distância, saldo, energia e mochila cheia não cobram nem removem a árvore',()=>{
  const s=near(672,288);
  act(s,'axe',451,440);assert.equal(s.energy,100);assert.ok(!s.bag[wood]);
  s.gold=11;act(s,'sapling',672,288);assert.equal(s.gold,11);assert.equal(s.energy,100);
  s.gold=100;s.energy=2;act(s,'sapling',672,288);assert.equal(s.gold,100);assert.equal(s.energy,2);
  assert.equal(trees.target(s,672,288),null);
  const full=near(451,440);
  full.bag={item_seed_wheat:40*M.stackLimit('item_seed_wheat')};M.sync(full);
  assert.match(act(full,'axe',451,440),/Mochila cheia/);
  assert.equal(full.energy,100);assert.ok(!full.bag[wood]);
  assert.equal(trees.target(full,451,440).stage,'adult');
});
test('uma muda em Semeio se paga no primeiro corte e gera 24 de saldo sem capital extra',()=>{
  const s=near(672,288),receipts=[];
  let spent=0;
  for(let day=1;day<=28;day++){
    const start=s.energy;
    if(day===1)act(s,'sapling',672,288);
    if(trees.target(s,672,288).stage==='adult'){
      act(s,'axe',672,288);
      assert.equal(s.bag[wood],4);
      for(let i=0;i<4;i++)E.dispatch(s,'v:shipping:put:'+wood);
    }
    spent+=start-s.energy;
    sleep(s);
    if(s.village.lastReceipt)receipts.push([s.day,s.gold]);
  }
  assert.deepEqual(receipts,[[9,100],[16,112],[23,124]]);
  assert.equal(spent,21);
  assert.equal(s.day,29);assert.equal(trees.target(s,672,288).stage,'adult');
});
test('o desenho de queda se encerra sem apagar o toco e a pá libera o chão da campanha',()=>{
  require('../mundo-dados');require('../pastagem');
  const world=require('../mundo');
  const s=near(451,440),cam={left:0,right:1536,top:0,bottom:1024};
  const nav=world.farmNav(s),foot={x:451/1500,y:.44};
  const destination=()=>world.path(nav,s,foot).at(-1);
  assert.notDeepEqual(destination(),foot);
  const draws=[],ctx=new Proxy({
    rotate:r=>draws.push(r),drawImage:()=>draws.push('copa')
  },{get:(obj,key)=>obj[key]??(()=>{})});
  const draw=t=>{
    draws.length=0;
    const actors=trees.actors(s,cam,()=>({}),t);
    for(const actor of actors)actor.draw(ctx);
    return actors.length;
  };
  act(s,'axe',451,440);
  const t=performance.now()/1000;
  assert.equal(draw(t+.2),2);
  assert.equal(Math.abs(draws[0]),0,'a copa permanece de pé até o contato');
  assert.equal(draw(t+.68),2);
  assert.ok(Math.abs(draws[0])>.3);assert.equal(draws[1],'copa');
  assert.equal(draw(t+1.08),2);
  assert.equal(draws.length,4,'quatro toras, sem copa');
  assert.ok(draws.every(Number.isFinite));
  assert.equal(draw(t+1.8),1);assert.deepEqual(draws,[]);
  assert.notDeepEqual(destination(),foot);
  act(s,'shovel',451,440);assert.equal(draw(t+1.8),0);
  assert.deepEqual(destination(),foot);
  act(s,'sapling',448,432);
  assert.equal(trees.target(s,448,432).stage,'sprout');
  assert.ok(!world.collision(nav,448/1500,.432));
});
