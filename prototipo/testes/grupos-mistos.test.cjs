'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),catalog=require('../aventura-dados').enemies;
const {formations}=require('../encontros-caverna');
const {orcamento}=require('../populacao-caverna');
const signature=types=>[...new Set(types)].sort().join('/');
function generate(depth,world=713){
  const s={scene:'cave',hp:100};
  av.init(s);Object.assign(s.adv,{floor:depth,world,run:1});av.view(s);
  return s.adv.visited['1-'+depth];
}
test('cada formação mista reúne nativos com profundidades compatíveis e sem chefes',()=>{
  const seen=new Set();
  for(const row of formations){
    const key=signature(Object.keys(row));
    assert(!seen.has(key),key);seen.add(key);
    const species=Object.keys(row).map(id=>catalog['enemy_'+id]);
    assert(species.length>=2&&species.every(e=>e&&!e.mini&&!e.boss&&e.band===species[0].band),key);
    assert(Math.max(...species.map(e=>e.min||1))<=Math.min(...species.map(e=>e.max||101)),key);
    if(row.corrupted_lich_shard)assert.deepEqual(row.corrupted_lich_shard,[1,1]);
  }
  assert(seen.size>=54);
});
test('101 pisos com patrulhas distintas, sem mudar a lotação e com composição reproduzível',t=>{
  let mixed=0,total=0,groups=0;
  const observed=new Set();
  for(let d=1;d<=101;d++){
    const floor=generate(d),packs=new Map(),seen=new Set();
    assert.equal(floor.enemies.length,orcamento(d,floor.enemies.filter(e=>e.boss).length));
    if(d%15===1)assert.deepEqual(floor.enemies,generate(d).enemies);
    for(const e of floor.enemies){
      if(e.boss||catalog[e.type].mini||e.id.includes('-guarda-'))continue;
      total++;
      if(!e.pack)continue;
      if(!packs.has(e.pack))packs.set(e.pack,[]);
      packs.get(e.pack).push(e.type);
    }
    for(const members of packs.values()){
      if(new Set(members).size<2)continue;
      const key=signature(members);
      assert(!seen.has(key),key);seen.add(key);observed.add(key);
      mixed+=members.length;groups++;
    }
    assert(seen.size>=2,'andar '+d);
  }
  t.diagnostic(groups+' grupos mistos, '+observed.size+' formações, '+mixed+' de '+total+' comuns');
  assert(observed.size>=40&&mixed/total>.20&&mixed/total<.45);
});
