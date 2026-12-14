'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),D=require('../aventura-dados'),M=require('../mochila');
require('../aldeia');
const {collect}=require('../ferramentas/caverna/fraquezas-oleos.cjs');
function strike(species,{oil=null,elapsed=0,swap=false}={}){
  const s=E.novo();A.preview(s,'enemies',species);const a=s.adv;
  a.world='oleos-r19';a.critRolls=0;
  const e=a.visited[a.run+'-'+a.floor].enemies.find(x=>x.type===species);
  // Uma reserva ampla evita que o teto de vida esconda diferenças do primeiro golpe.
  e.hp=e.maxHp=500;s.x=e.x-.004;s.y=e.y;a.target=e.id;
  if(oil){
    const id='item_consumable_oil_'+oil;s.bag[id]=1;M.act(s,'pack:food:'+id);
    assert.equal(a.coating.weapon,a.right);assert.equal(a.coating.until,a.clock+180);
  }
  if(swap){A.act(s,'av:right:weapon_staff_apprentice');assert.equal(a.right,'weapon_staff_apprentice');}
  a.clock+=elapsed;ateImpacto(s,'av:light');const damage=e.maxHp-e.hp;assert.ok(damage>0);
  return damage;
}
test('as fraquezas dos quatro óleos acompanham os perfis Unity das 178 criaturas e suas exceções',()=>{
  assert.deepEqual(D.oilVulnerabilities,collect(Object.keys(D.enemies)));
  assert.ok(D.oilVulnerabilities.fire.includes('enemy_oathless_shade'));
  assert.ok(D.oilVulnerabilities.fire.includes('enemy_frostshard_wisp'));
  assert.ok(!D.oilVulnerabilities.frost.includes('enemy_frost_wisp'));
});
test('óleo amplia dano à Sombra do Juramento e mantém o dano contra goblin neutro',()=>{
  const normal=strike('enemy_oathless_shade'),buffed=strike('enemy_oathless_shade',{oil:'fire'});
  assert.ok(Math.abs(buffed-normal*1.25)<=2);
  assert.equal(strike('enemy_goblin_shaman',{oil:'poison'}),strike('enemy_goblin_shaman'));
});
test('cobertura de outra arma e cobertura expirada deixam de beneficiar o ataque',()=>{
  const species='enemy_oathless_shade';
  assert.equal(strike(species,{oil:'fire',swap:true}),strike(species,{swap:true}));
  assert.equal(strike(species,{oil:'fire',elapsed:180}),strike(species,{elapsed:180}));
  assert.ok(strike(species,{oil:'fire',elapsed:179.9})>strike(species));
});
test('fraqueza própria de 35% do Shambler vale uma vez quando o óleo fornece fogo',()=>{
  const base=strike('enemy_undead_shambler'),fire=strike('enemy_undead_shambler',{oil:'fire'});
  assert.ok(Math.abs(fire-base*1.35)<=2);
});
