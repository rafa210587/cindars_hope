'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),g=require('../grimorio.js');
const setup=require('./grimorio-arena.cjs')(av,g);
const cast=s=>av.act(s,'av:slot:0');
function tick(s,n=10){for(let i=0;i<n;i++)av.tick(s,.1)}

test('prática só libera compra nos dois limiares, persiste em reembolso e não rebaixa save antigo',()=>{
 const {s,p}=setup('M01');p.points=2;
 for(const [r,n] of [[1,40],[2,100]]){
   p.grimPractice={M01:n-1};
   assert.match(g.buy(s,'M01',r),/Prática/);
   assert.equal(p.points,3-r);
   p.grimPractice.M01++;
   g.buy(s,'M01',r);
   assert.equal(g.rank(p,'M01'),r+1);
   assert.equal(p.points,2-r);
 }
 p.fragments=['water','memory'];av.act(s,'av:respec');av.act(s,'av:refund');
 assert.equal(g.practice(p,'M01'),100);
 assert.equal(g.rank(p,'M01'),0);
 assert.equal(g.rank(setup('M01',2).p,'M01'),2);
 for(const id of ['S18','S24','O24'])assert.deepEqual([1,2].map(r=>g.threshold(id,r)),[3,8]);
 for(const d of Object.values(g.catalog).filter(d=>!d.fx))assert.equal(g.threshold(d.id,1),0);
});

test('chuva com múltiplos alvos e pulsos só conta uma vez, mesmo recarregando em voo',()=>{
 const {s,p,e}=setup('M18');e.postureStun=10;
 p.visited['1-1'].enemies.push({...e,id:'second'});
 cast(s);tick(s,4);
 assert.equal(g.practice(p,'M18'),1);
 const restored=JSON.parse(JSON.stringify(s));av.init(restored);tick(restored,20);
 assert.equal(g.practice(restored.adv,'M18'),1);
 const empty=setup('M01');empty.e.hp=0;cast(empty.s);tick(empty.s);
 assert.equal(g.practice(empty.p,'M01'),0);
});

test('cura, barreira e movimento só contam com efeito útil, aliados não dão prática',()=>{
 for(const hp of [60,100]){
   const {s,p}=setup('M15');s.hp=hp;cast(s);
   assert.equal(g.practice(p,'M15'),Number(hp<100));
 }
 const {s,p}=setup('C03');cast(s);
 assert.equal(g.practice(p,'C03'),0);
 g.absorb(p,2);g.absorb(p,3);assert.equal(g.practice(p,'C03'),1);
 g.credit(p,{id:'C03',ally:'npc_pip'});assert.equal(g.practice(p,'C03'),1);
 for(const nearby of [true,false]){
   const m=setup('M16');if(!nearby)m.e.x=.8;
   cast(m.s);assert.equal(g.practice(m.p,'M16'),Number(nearby));
 }
});

test('magias preparadas ganham prática apenas na resolução e exibem a patente já obtida',()=>{
 for(const id of ['anya_echo','senya_rupture'])for(const [count,rank] of [[9,1],[10,2],[24,2],[25,3]]){
   const {s,p,e}=setup();s.hp=30;p.grimoire.push(id);p.spell=id;e.x=.51;
   p.grimPractice={[id]:count};
   av.act(s,'av:magic');
   assert.equal(av.effects(s).find(ev=>ev.art===id).rank,rank);
   assert.equal(g.practice(p,id),count);
   tick(s,12);assert.equal(g.practice(p,id),Math.min(25,count+1));
 }
});

test('devolução combinada respeita 75% e Equilíbrio Térmico conta só uma reação por alvo',()=>{
 for(const n of [1,3,6])for(const passives of [false,true]){
   const {s,p,e}=setup('M18',2,0,50);s.mana=40;e.wetUntil=5;e.postureStun=10;
   if(passives)for(const id of ['M19','M22'])p.ranks[g.catalog[id].storage]=2;
   for(let i=1;i<n;i++)p.visited['1-1'].enemies.push({...e,id:'bat'+i});
   cast(s);tick(s,30);
   assert.equal(s.mana,34+(passives?(n===1?2:9):0));
 }
});

test('treinos anteriores respeitam a prática das ativas compartilhadas no save real',()=>{
 const E=require('../estado.js'),s=E.novo();av.init(s);
 const p=s.adv;p.points=10;p.tree='magic';p.ranks.magic_fire_spark=1;p.ranks.magic_arcane_edge=2;s.level=50;
 av.act(s,'av:node:magic_fire_spark');
 p.grimPractice={M01:39};
 assert.match(av.actions(s,'skills').find(x=>x.id==='av:buy:magic_fire_spark').disabled,/Pratique/);
 av.act(s,'av:buy:magic_fire_spark');
 assert.equal(g.rank(p,'M01'),1);
 p.grimPractice.M01++;
 let value;
 const storage={getItem:()=>value,setItem:(_,data)=>value=data};
 assert.ok(E.salvar(s,'test',storage));
 const restored=E.carregar('test',storage);
 assert.equal(g.practice(restored.adv,'M01'),40);
 av.act(restored,'av:node:magic_fire_spark');av.act(restored,'av:buy:magic_fire_spark');
 assert.equal(g.rank(restored.adv,'M01'),2);
});
