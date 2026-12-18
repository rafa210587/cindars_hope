'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),D=require('../aventura-dados');
const setup=require('./grimorio-arena.cjs')(A,G);
const {width}=require('../piso-caverna');
function arena(god,id='C01'){
  const state=setup(id);
  if(god)state.p.blessing={god,until:120};
  return state;
}
function strike(god,hp=10000,world=713){
  const state=arena(god),{s,p,e}=state;
  s.hp=40;e.hp=hp;e.eliteAffix='Volatile';p.world=world;
  A.act(s,'av:light');A.advanceWeapons(s,1);
  return {...state,damage:hp-e.hp,cost:100-s.energy,wear:40-p.durability[p.right]};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' ≠ '+b);
test('97 ativas com recarga positiva em todas as patentes, inclusive sob Selen',()=>{
  assert.equal(Object.keys(G.actions).length,97);
  for(const d of Object.values(G.actions))for(const rank of [1,2,3]){
    const {s,p}=setup(d.id,rank);
    const base=A.grimProfile(s,d.id,rank).cd;
    p.blessing={god:'Selen',until:p.clock+120};
    const reduced=A.grimProfile(s,d.id,rank).cd;
    assert.ok(base>0&&reduced>0,d.name);
    near(reduced,Math.round(base*800)/1000);
  }
  for(const d of [...Object.values(D.skills),...Object.values(D.spells)])assert.ok(d.cd>0,d.name);
});
test('Fagulha e projéteis têm CDs individuais além da cadência compartilhada',()=>{
  const {s,p,d}=arena('Selen','M01');
  for(const [id,base] of Object.entries({arcane_projectile:1.2,spell_fireball:2.5,spell_ice_spike:2}))near(A.spellCost(s,id).cooldown,base*.8);
  assert.equal(D.skills.skill_magic_fire_spark.cd,2);
  assert.equal(A.act(s,'av:slot:0'),d.name);
  assert.equal(p.cooldowns[d.action],1.6);
  assert.equal(p.grimReady,.48);
  assert.match(A.act(s,'av:magic'),/recarga/);
  p.clock=.48;assert.match(A.act(s,'av:slot:0'),/recarga/);assert.match(A.act(s,'av:magic'),/conjurando/);
  near(p.cooldowns.arcane_projectile,1.44);
  assert.equal(p.grimReady,.96);
});
test('Selen altera o custo e a recarga pagos, com expiração no relógio ativo',()=>{
  const {s,p,d}=arena('Selen','M05');
  const base=A.grimProfile(arena(null,'M05').s,'M05',1);
  assert.deepEqual(A.spellCost(s,'spell_arcane_barrier'),{mana:17,cooldown:4.8});
  A.act(s,'av:slot:0');
  near(p.cooldowns[d.action],base.cd*.8);
  assert.equal(100-s.mana,Math.round(base.mana*.85));
  p.clock=120;
  assert.deepEqual(A.spellCost(s,'spell_arcane_barrier'),{mana:20,cooldown:6});
});
test('Kaand, Thoren, Telisandra e Nyx afetam o golpe e o abate reais',()=>{
  const base=strike(),kaand=strike('Kaand');
  near(kaand.cost,base.cost*.9);assert.ok(kaand.damage>base.damage);
  near(strike('Thoren').wear,base.wear*.5);
  near(strike('Telisandra').p.cooldowns.weapon,base.p.cooldowns.weapon/1.15);
  assert.equal(strike('Telisandra',3500).damage,base.damage);
  assert.ok(strike('Telisandra',3499).damage>base.damage);
  assert.ok(strike('Nyx').damage>base.damage);
  assert.equal(strike('Nyx',1).s.hp,43);
});
test('Senya repete metade do impacto uma única vez e preserva custo e desgaste',()=>{
  let count=0;
  for(let i=1;i<=100;i++){
    const plain=strike(null,10000,i),echo=strike('Senya',10000,i);
    if(echo.damage===plain.damage)continue;
    assert.equal(echo.damage,plain.damage+Math.round(plain.damage*.5));
    assert.equal(echo.cost,plain.cost);assert.equal(echo.wear,plain.wear);count++;
  }
  assert.ok(count>8&&count<35,count);
});
test('Merithus acelera o movimento e poupa impulso, Kanthor reduz o custo da guarda',()=>{
  const base=arena().s,fast=arena('Merithus').s;
  near(A.speed(fast),A.speed(base)*1.2);
  for(const s of [base,fast])A.act(s,'av:dash');
  near(100-fast.energy,(100-base.energy)*.8);
  const cost=god=>{const {s}=arena(god);A.act(s,'av:block');A.tick(s,.1);return 100-s.energy;};
  near(cost('Kanthor'),cost()*.75);
});
test('Thandra multiplica recuperação de vigor e mana incluindo fração',()=>{
  function regen(god){
    const {s,p}=arena(god);s.energy=60;s.mana=50;
    for(let i=0;i<10;i++)A.tick(s,.1);
    return [s.energy-60,s.mana-50+p.manaCarry];
  }
  const plain=regen();regen('Thandra').forEach((n,i)=>near(n,plain[i]*1.35));
});
test('Alihana reduz a distância de detecção sem tornar o herói invisível',()=>{
  function approaches(god,px){
    const {s,e}=arena(god);e.stun=0;e.next=0;
    const x=e.x=s.x+px/width;A.tick(s,.1);return e.x<x;
  }
  assert.ok(approaches(null,312));assert.ok(!approaches('Alihana',312));assert.ok(approaches('Alihana',220));
});
test('Finan preserva frações do bônus de ouro',()=>{
  const {s,p}=arena('Finan');
  p.visited['1-1'].sites=[{kind:'treasure',x:s.x,y:s.y}];
  A.act(s,'av:caveChest');near(s.gold-100+p.goldRemainder,8*1.2);
});
test('Thoren aumenta o rendimento médio, com o mesmo resultado após recarregar o veio',()=>{
  let count=0;
  for(let i=0;i<200;i++){
    const {s,p}=arena('Thoren'),id='veio'+i;
    p.pick=5;
    p.visited['1-1'].nodes=[{type:'resnode_ore_arcane_crystal_b4',x:s.x,y:s.y,id,remaining:1}];
    const copy=JSON.parse(JSON.stringify(s));
    for(const state of [s,copy])A.act(state,'av:mine:'+id);
    assert.equal(s.bag.item_material_arcane_crystal,copy.bag.item_material_arcane_crystal);
    count+=s.bag.item_material_arcane_crystal;
  }
  assert.ok(count>220&&count<260,count);
});
test('Finan amplia a chance de saque raro mantendo os acertos originais',()=>{
  function rare(god,seed){
    const {s,p,e}=arena(god);
    e.level=s.level;e.hp=1;p.world=seed;
    A.act(s,'av:light');A.advanceWeapons(s,1);
    return s.bag.item_material_white_pelt||0;
  }
  let base=0,boosted=0;
  for(let i=0;i<5000;i++){
    const a=rare(null,i),b=rare('Finan',i);
    assert.ok(b>=a);
    base+=a;boosted+=b;
  }
  assert.ok(boosted>base*1.1&&boosted<base*1.55,[base,boosted].join('/'));
});
