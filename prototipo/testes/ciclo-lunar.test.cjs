'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aldeia'),E=require('../estado'),V=require('../aventura'),C=require('../ciclo-lunar'),D=require('../demanda-rural');
require('../mochila');
const act=(s,k)=>E.dispatch(s,'v:'+k);
const stores=new WeakMap();
function reload(s){
  let raw;const store=stores.get(s)||{getItem:()=>raw,setItem:(_,x)=>raw=x};
  assert.ok(E.salvar(s,'teste',store));const next=E.carregar('teste',store);
  stores.set(s,store);stores.set(next,store);return next;
}
function plant(s,i,age,watered=true){
  return Object.assign(s.village.plots[i],{seed:'item_seed_wheat',age,tilled:true,watered});
}
test('picos repetem no ano seguinte e Alihana só avança terra regada',()=>{
  for(let start=0;start<=112;start+=28)
    assert.deepEqual([7,14,21,28,29].map(d=>C.name(d+start)),['Alihana','Senya','Nyx','Convergência','']);
  const s=E.novo();s.day=6;
  const a=plant(s,0,0),b=plant(s,1,0,false);
  act(s,'bed:sleep');assert.deepEqual([s.day,a.age,b.age],[7,2,0]);
});
test('Senya conserva a mutação da véspera ao inventário, com pedido semanal e infusão',()=>{
  assert.deepEqual([0,.00199,.002,.02199,.022,.10199,.102].map(C.grade),[3,3,2,2,1,1,0]);
  let s=E.novo();s.day=13;s.village.index=1;plant(s,1,2);
  const other=reload(s);
  for(const game of [s,other]){
    act(game,'bed:sleep');assert.equal(game.village.plots[1].mutation,1);
  }
  s=reload(s);const id='item_crop_wheat_senya1';
  act(s,'plots:harvest');assert.equal(s.bag[id],2);assert.equal(s.village.plots[1].mutation,undefined);
  const before=s.gold;
  act(s,'ruralOrders:senya:'+id);assert.equal(s.gold,before+33);
  s=reload(s);act(s,'ruralOrders:senya:'+id);assert.equal(s.bag[id],1);
  s.bag.item_material_water=1;act(s,'lunar:infuse:'+id);
  assert.equal(s.bag[id],undefined);assert.equal(reload(s).village.lunar.tea,2);
});
test('especialidades sazonais, preços de fechamento e saturação por cultura',()=>{
  let s=E.novo();const v=s.village;
  for(const [i,key] of ['sunbell','sunpepper','vale_pumpkin','frost_turnip'].entries()){
    const id='item_crop_'+key;s.day=i*28+15;
    assert.equal(D.quote(s,id).rate,1.1);
    assert.equal(require('../feira-rural').offers(s,i*4+3)[0].item,id);
    s.day+=13;assert.equal(D.quote(s,id).rate,1.25);
  }
  const k='item_crop_frost_turnip';
  s.bag[k]=1;act(s,'shipping:put:'+k);
  const quote=A.pendingShipment(s),gold=s.gold;assert.ok(quote>=22);
  act(s,'bed:sleep');assert.equal(s.gold,gold+quote);assert.equal(v.cropSales[0].day,112);
  D.record(v,112,k+'_gold',23);assert.equal(D.quote(s,k).discount,5);
  D.record(v,113,k+'_senya2',90);assert.equal(D.quote(s,k).discount,5);
  s.day++;assert.equal(D.quote(s,k).discount,20);assert.equal(D.quote(s,k).bonus,12);
  s=reload(s);s.day=121;assert.equal(D.quote(s,k).discount,0);
  s.village.cropSales[0].sold[k]=-1;assert.equal(D.valid(s.village),false);
  delete s.village.cropSales;s.village.plots[0].mutation=4;assert.equal(D.valid(s.village),false);
});
test('perseguição muda na caverna sem substituir o andar nem acelerar chefes',()=>{
  function step(day,boss=false){
    const s=E.novo(),a=s.adv;
    Object.assign(s,{day,scene:'cave',x:.5,y:.5});
    Object.assign(a,{world:91,run:1,floor:1,clock:6,grace:0});
    const x=.5-95/3072,e={id:'1-1-e1',type:'enemy_cave_bat',level:1,boss,x,y:.5,hp:100,maxHp:100,phase:1,uses:1,next:10};
    const f=a.visited['1-1']={depth:1,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
    V.tick(s,.025);assert.equal(a.visited['1-1'],f);return e.x-x;
  }
  const normal=step(1);assert.ok(normal>0);
  for(const [d,factor] of [[7,.94],[14,1.06],[21,1.12],[28,1.04]])
    assert.ok(Math.abs(step(d)/normal-factor)<1e-8);
  assert.equal(step(21,true),step(1,true));
});

test('V20 · a estação da rega vale na virada, a estufa mantém base estável',()=>{
  for(const [i,rate] of [120,100,115,90].entries()){
    assert.equal(C.advance(16+i*28),rate);
    assert.equal(C.advance(16+i*28,true),100);
    assert.equal(C.advance(29+i*28),rate+10);
  }
  assert.deepEqual([2,5,7].map(d=>C.advance(d,true)),[110,125,200]);
  assert.deepEqual([22,26,28].map(d=>C.advance(d,true)),[105,110,115]);
});
test('V20 · progresso parcial de Gelo persiste, congela sem água e some na maturação',()=>{
  let s=E.novo();s.village.lastDay=s.day=99;
  const p=plant(s,0,0);p.seed='item_seed_snow_radish';
  act(s,'bed:sleep');s=reload(s);const crop=s.village.plots[0];
  assert.deepEqual([crop.age,crop.progress],[0,90]);
  crop.watered=false;act(s,'bed:sleep');assert.equal(crop.progress,90);
  for(let i=0;i<3;i++){crop.watered=true;act(s,'bed:sleep');}
  assert.equal(crop.age,3);assert.equal(crop.progress,undefined);
  crop.progress=100;assert.equal(D.valid(s.village),false);
});
