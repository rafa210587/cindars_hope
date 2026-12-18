'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),setup=require('./grimorio-arena.cjs')(av,g);
const choose=(s,t,k,v)=>av.act(s,'av:choose:'+t+':'+k+':'+v);
function spend(p,tree,total,first){
 const ids=tree.rows.flat().filter(id=>id!==first);
 p.ranks={};
 for(const id of [first,...ids]){
   const d=g.catalog[id],n=Math.min(total,d.maxRank);
   p.ranks[d.storage]=n;total-=n;if(!total)break;
 }
}
test('27 especializações, limite local de quinze, trocar, limpar e preservar pontos',()=>{
 const ids=new Set();
 for(const tree of g.schools){
   const options=g.specialties[tree.id],first=tree.rows[0][0];
   assert.equal(options.length,3);
   const {p,s}=setup(first,3);s.scene='farm';p.points=8;
   spend(p,tree,14,first);
   assert.match(choose(s,'spec',tree.id,options[0].id),/15/);
   assert.ok(!p.specializations);
   spend(p,tree,15,first);
   for(const {id,name} of options){
     ids.add(id);
     assert.ok(choose(s,'spec',tree.id,id).startsWith(name));
     assert.equal(g.specialty(p,tree.id),id);
     assert.equal(av.grimProfile(s,first,3).spec,id);
     assert.equal(p.points,8);
   }
   choose(s,'spec',tree.id,'none');assert.equal(g.specialty(p,tree.id),null);
 }
 assert.equal(ids.size,27);
});
test('bloqueia em luta, recusa dados inválidos e preserva prática no reembolso',()=>{
 const {s,p}=setup('M05',2);p.grimPractice={M05:100};
 assert.match(choose(s,'evo','M05','b'),/III/);
 spend(p,g.schools.find(t=>t.id==='evocation'),15,'M05');
 assert.match(choose(s,'spec','evocation','pyro'),/combate/);
 assert.match(choose(s,'evo','M05','a'),/combate/);
 assert.match(choose(s,'spec','__proto__','none'),/inválida/);
 assert.match(choose(s,'spec','evocation','smith'),/inválida/);
 s.scene='farm';choose(s,'spec','evocation','pyro');choose(s,'evo','M05','a');
 const saved=JSON.parse(JSON.stringify(s));av.init(saved);
 assert.equal(av.grimProfile(saved,'M05',3).spec,'pyro');
 assert.equal(av.grimProfile(saved,'M05',3).evolution,'a');
 saved.scene='cave';saved.adv.fragments=['water','memory'];
 av.act(saved,'av:respec');av.act(saved,'av:refund');
 assert.equal(g.practice(saved.adv,'M05'),100);
 assert.ok(!saved.adv.evolutions&&!saved.adv.specializations);
});
test('afinidades em técnicas e limites de cura e barreira',()=>{
 const {s,p}=setup('L2',3);
 for(const [id,expected] of Object.entries({
   hammer_iron:{strength:1},axe_iron:{strength:.85,constitution:.15},
   sword_blackstone:{strength:.65,dexterity:.35},sword_iron:{dexterity:.65,strength:.35},
   dagger_steel:{dexterity:1},bow_basic:{dexterity:.9,strength:.1},
   staff_oak:{intelligence:.8,willpower:.2},wand_simple:{intelligence:1}
 })){
   p.right='weapon_'+id;p.durability[p.right]=80;
   const code=/wand|staff/.test(id)?'M05':id.includes('bow')?'D08':'L2';
   assert.deepEqual(av.grimProfile(s,code,3).weights,expected,id);
 }
 const barrier=()=>av.grimProfile(s,'M06',3).heal;
 p.attributes={};const base=barrier();
 p.attributes={constitution:40,willpower:40};assert.ok(barrier()>base);
 p.attributes={constitution:99,willpower:99};assert.ok(barrier()<=base+30);
});
test('o custo de sangue só é pago na confirmação e não causa morte',()=>{
 const {s,p}=setup('P1',3);
 spend(p,g.schools[0],15,'P1');p.specializations={heavy:'blood'};
 const start=s.hp,cost=av.grimProfile(s,'P1',3).bloodCost;
 s.energy=0;av.act(s,'av:slot:0');assert.equal(s.hp,start);
 s.energy=100;av.act(s,'av:slot:0');assert.equal(s.hp,start-cost);
 s.hp=1;assert.ok(!av.grimProfile(s,'P1',3).bloodCost);
});
test('especialização e evolução não alteram o ataque do companheiro',()=>{
 const {s,p}=setup('M05',3),key=Array.from(g.kits.keys())[0];
 const ally={key,gear:{id:'weapon_staff_oak'}};
 const before=av.grimProfile(s,'M05',3,ally);
 spend(p,g.schools.find(t=>t.id==='evocation'),15,'M05');
 p.evolutions={M05:'a'};p.specializations={evocation:'pyro'};
 const after=av.grimProfile(s,'M05',3,ally);
 assert.equal(after.power,before.power);assert.equal(after.radius,before.radius);
 assert.ok(!after.spec&&!after.evolution);
});

test('Duelista e Alquimista poupam vigor, Espadachim usa a arma sem aplicar o bônus a cajados',()=>{
 for(const [id,choice] of [['M21','blade'],['L1','duelist'],['O11','alchemist']]){
   const {s,p,d}=setup(id,3);
   spend(p,g.schools.find(t=>t.id===d.school),15,id);
   p.right='weapon_sword_steel';p.durability[p.right]=100;
   const before=av.grimProfile(s,id,3);p.specializations={[d.school]:choice};
   const after=av.grimProfile(s,id,3);
   if(choice==='blade'){
     assert(after.power>before.power);
     p.right='weapon_staff_oak';p.durability[p.right]=100;
     const normal=av.grimProfile(s,id,3).power;
     delete p.specializations;
     assert.equal(av.grimProfile(s,id,3).power,normal);
   }else assert.equal(after.energy,Math.round(before.energy*.8));
 }
});
