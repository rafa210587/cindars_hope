'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),P=require('../piso-caverna');
const arena=require('./grimorio-arena.cjs')(A,G);
const tick=(s,n)=>{for(let i=0;i<n;i++)A.tick(s,.05)};
const cast=s=>A.act(s,'av:slot:0');
for(const id of ['J1','J2','J3','J4','N4'])test(id+' · imune a flechas, vulnerável a magia e morte sem transferir dano',()=>{
 const {s,e,p}=arena(id,2);e.postureStun=100;cast(s);
 const m=p.rites.summons.hero,hp=m.hp,hero=s.hp,f=p.visited['1-1'];
 assert.ok(hp>10);
 const shoot=(element,magic,damage)=>{
   m.x=s.x+48/P.width;m.y=s.y;
   // A guarda de água (J2) acompanha a posição do herói a cada passo.
   const at=id==='J2'?s.x:m.x;
   f.shots=[{id:e.id,x:at+12/P.width,y:m.y,dx:-1,dy:0,left:100,speed:480,damage,element,magic,statuses:[]}];
   tick(s,1);
 };
 shoot('physical',false,1000);shoot('poison',false,1000);assert.equal(m.hp,hp);
 shoot('ice',true,8);assert.equal(m.hp,hp-8);assert.equal(f.shots.length,0);
 const loaded=JSON.parse(JSON.stringify(s));A.init(loaded);tick(loaded,1);
 assert.equal(loaded.adv.rites.summons.hero.hp,hp-8);
 shoot('arcane',true,hp);assert.equal(p.rites.summons.hero,undefined);
 assert.equal(s.hp,hero);
});
test('meteoro atinge o familiar fora do alcance do herói e vínculo antigo recebe PV',()=>{
 const {s,e,p}=arena('J1',3);e.postureStun=100;cast(s);
 const m=p.rites.summons.hero,hp=m.hp,hero=s.hp;
 delete m.hp;tick(s,1);assert.equal(m.hp,hp);
 m.x=s.x+50/P.width;m.y=s.y;
 p.visited['1-1'].blasts=[{kind:'meteor',remaining:.01,x:m.x,y:m.y,radiusPx:32,damage:18,element:'arcane'}];
 tick(s,1);assert.equal(m.hp,hp-18);assert.equal(s.hp,hero);
});
const gap=(s,m)=>Math.hypot((s.x-m.x)*P.width,(s.y-m.y)*P.height);
for(const [id,duration] of Object.entries({J1:9,J2:10,J3:10,J4:8,N4:9})){
 for(let rank=1;rank<=3;rank++)test(id+' '+rank+' · nova presa, sequência, retorno e expiração',()=>{
   const {s,e,p,d}=arena(id,rank),floor=p.visited['1-1'];
   e.hp=1;e.postureStun=100;
   const next={...e,id:'second',hp:10000,x:e.x+35/P.width};
   floor.enemies.push(next);
   assert.equal(cast(s),d.name);
   const m=p.rites.summons.hero,seconds=duration+2*(rank-1);
   assert.equal(m.until-p.clock,seconds);
   let hits=0;
   for(let i=0;i<100;i++){
     const before=next.hp;tick(s,1);
     if(next.hp<before)hits++;
   }
   assert.ok(e.hp<=0);assert.ok(hits>=2,'acertos na segunda presa: '+hits);
   assert.equal(G.practice(p,id),1);
   const previous=next.hp;
   s.x-=175/P.width;
   tick(s,32);
   assert.ok(gap(s,m)<=45,'distância após recuar: '+gap(s,m));
   assert.equal(next.hp,previous);
   floor.enemies=[];
   for(let i=0;i<16;i++){s.y+=6/P.height;tick(s,1)}
   assert.ok(gap(s,m)<=45);
   tick(s,seconds*20-149);assert.ok(p.rites.summons.hero);
   tick(s,2);assert.ok(!p.rites.summons.hero);
 });
}
test('o Vigia esgota as defesas, segue atacando e só deixa a poça no fim',()=>{
 const {s,p,e}=arena('J2',3);e.postureStun=100;cast(s);
 const m=p.rites.summons.hero;
 for(let i=0;i<2;i++){
   p.visited['1-1'].shots=[{id:e.id,x:s.x,y:s.y,dx:-1,dy:0,left:100,speed:80,damage:5,element:'physical',statuses:[]}];
   tick(s,2);
 }
 assert.equal(m.hits,0);assert.equal(p.rites.summons.hero,m);
 const hp=e.hp;tick(s,40);assert.ok(e.hp<hp);assert.equal(p.rites.zones.length,0);
 tick(s,238);assert.ok(p.rites.zones.some(z=>z.id==='J2'));
});
test('a passiva prolonga o vínculo e recarregar não reinicia duração nem concede golpe grátis',()=>{
 const {s,p,e}=arena('J1',2);e.postureStun=100;p.ranks[G.catalog.JP1.storage]=2;cast(s);tick(s,20);
 const m=p.rites.summons.hero;assert.equal(m.until,13);
 const copy=JSON.parse(JSON.stringify(s));A.init(copy);tick(copy,1);
 const loaded=copy.adv.rites.summons.hero;
 assert.equal(loaded.until,m.until);assert.equal(loaded.next,m.next);
 assert.equal(copy.adv.visited['1-1'].enemies[0].hp,e.hp);
});
