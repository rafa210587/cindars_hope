'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),setup=require('./grimorio-arena.cjs')(av,g);
const cast=(s,n=0)=>av.act(s,'av:slot:'+n);
test('técnicas leves aceitam adagas e espada, riposta exige uma única arma',()=>{
 for(const id of ['L1','L2','L3','L4'])for(const name of ['dagger_copper','dagger_steel','dagger_mithril','sword_iron','sword_blackstone','hammer_iron']){
   const {s,p,d}=setup(id,3);
   p.right='weapon_'+name;p.durability[p.right]=100;
   const before=s.energy,result=cast(s);
   if(name.startsWith('dagger')&&id!=='L1'||name==='sword_iron')assert.equal(result,d.name,id+' '+name);
   else {assert.match(result,/Requer arma leve/);assert.equal(s.energy,before)}
 }
});
function tick(s,n=6){for(let i=0;i<n;i++)av.tick(s,.1)}
function add(p,id,n=1,r=3){const d=g.catalog[id];p.ranks[d.storage]=r;p.slots[n]=d.action}
test('152 nós em nove árvores, prática de todas as 97 ativas, sem IDs duplicados',()=>{
 const ids=g.schools.flatMap(t=>t.rows.flat());
 assert.equal(g.schools.length,9);assert.equal(ids.length,152);assert.equal(new Set(ids).size,152);
 const active=ids.filter(id=>g.catalog[id].fx);assert.equal(active.length,97);
 for(const id of active){
   const {p,s}=setup(id);p.points=2;
   for(const r of [1,2]){
     const n=g.threshold(id,r);p.grimPractice={[id]:n-1};
     assert.match(g.buy(s,id,r),/Prática/);p.grimPractice[id]++;
     g.buy(s,id,r);assert.equal(g.rank(p,id),r+1,id);
   }
 }
});
test('ecos só no contato, custo na confirmação e sem segunda cobrança pela ordem',()=>{
 const {s,p,e}=setup('N1',3);add(p,'N4');const mana=s.mana;
 assert.match(cast(s,1),/eco/);assert.equal(s.mana,mana);
 e.postureStun=100;cast(s);tick(s);assert.equal(p.rites.echoes.hero,1);
 assert.equal(cast(s,1),g.catalog.N4.name);tick(s);
 assert.equal(p.rites.echoes.hero,0);const before=s.mana;
 assert.match(cast(s,1),/Ordem/);assert.equal(s.mana,before);
 assert.ok(g.rites.buff(p,'N4'));assert.ok(!p.rites.summons.hero);
});
test('um vínculo por conjurador, persiste no save e termina na saída',()=>{
 const {s,p}=setup('J1',3);add(p,'J3');cast(s);tick(s);
 const copy=JSON.parse(JSON.stringify(s));av.init(copy);tick(copy);
 assert.equal(copy.adv.rites.summons.hero.id,'J1');
 assert.equal(cast(copy,1),g.catalog.J3.name);
 assert.deepEqual(Object.keys(copy.adv.rites.summons),['hero']);
 assert.equal(copy.adv.rites.summons.hero.id,'J3');
 copy.scene='farm';g.advance(copy,{});assert.ok(!copy.adv.rites);
});
test('o retorno de Cinza respeita uma janela, sem mana ou prática extra',()=>{
 const {s,p}=setup('M16',3);const x=s.x;cast(s);tick(s);
 assert.notEqual(x,s.x);const mana=s.mana;
 assert.equal(cast(s),'Retorno de Cinza');assert.equal(s.mana,mana);
 assert.ok(Math.abs(s.x-x)<.001);assert.match(cast(s),/recarga/);
});
for(const {from,to,name} of g.duos.slice(0,8))test(name+' exige dois atalhos e perde o preparo ao desequipar',()=>{
 const {s,p,e}=setup(from,3);add(p,to);e.postureStun=30;
 e.x=s.x+32/3072;
 assert.equal(cast(s),g.catalog[from].name);
 if(['L1','A1','J2'].includes(from))p.visited['1-1'].shots=[{id:e.id,x:s.x,y:s.y,dx:-1,dy:0,left:100,speed:80,damage:5,element:'physical',statuses:[]}];
 tick(s);
 assert.ok(g.ready(p,to),from);
 p.slots[1]=null;g.pruneDuos(p);add(p,to);assert.ok(!g.ready(p,to));
});

test('dano inicial e brasas contam uma vez mesmo retomando o save',()=>{
 const {s,p,e}=setup('M05',3);e.postureStun=100;
 cast(s);tick(s,5);assert.equal(g.practice(p,'M05'),1);
 const copy=JSON.parse(JSON.stringify(s));av.init(copy);
 const foe=copy.adv.visited['1-1'].enemies[0],hp=foe.hp;
 tick(copy,20);assert.ok(foe.hp<hp);assert.equal(g.practice(copy.adv,'M05'),1);
});
test('a poça congelada retarda a travessia, sem ficar na sala seguinte',()=>{
 const {s,p,e}=setup('J2',3);add(p,'M03');e.postureStun=100;
 cast(s);p.visited['1-1'].shots=[{id:e.id,x:s.x,y:s.y,dx:-1,dy:0,left:100,speed:80,damage:5,element:'physical',statuses:[]}];
 tick(s);cast(s,1);tick(s);
 const z=p.rites.zones.find(z=>z.id==='frost');assert.ok(z);
 const other={...e,id:'viajante',x:z.x,y:z.y,slow:0};
 p.visited['1-1'].enemies.push(other);tick(s,1);assert.ok(other.slow>p.clock);
 p.floor++;g.advance(s,{});assert.ok(!p.rites);
});
