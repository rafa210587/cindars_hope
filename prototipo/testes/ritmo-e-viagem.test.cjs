'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),V=require('../arsenal-visual');
require('../aldeia');
require('../mundo-dados');
const M=require('../mundo');

test('cinco ataques com alvo respeitam o mesmo intervalo e só gastam vigor no comando aceito',()=>{
  for(const [weapon,ms] of [['sword_iron',320],['dagger_copper',219],['bow_basic',608],['wand_fire',356],['staff_meteoric',404]]){
    const s=E.novo();A.preset(s,'av-cave');
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies[0];
    f.enemies=[e];a.target=e.id;a.heading='right';
    a.right='weapon_'+weapon;a.durability[a.right]=80;
    a.ranks.ranged_quick_nock=3;s.bag.item_ammo_arrow_wood=12;
    Object.assign(e,{x:s.x+.008,y:s.y,hp:500,maxHp:500,next:20});
    for(let i=0;i<5;i++){
      const hp=e.hp,energy=s.energy;
      ateImpacto(s,'av:light');
      assert.ok(e.hp<hp,weapon);assert.ok(s.energy<energy);
      assert.equal(Math.round(1000*(a.cooldowns.weapon-a.clock)),ms,weapon);
      const after=s.energy;
      a.clock=a.cooldowns.weapon-.002;ateImpacto(s,'av:light');assert.equal(s.energy,after);
      a.clock=a.cooldowns.weapon+.001;
    }
  }
});

test('a cadência combina Destreza e duas lâminas uma vez e preserva o custo por ataque',()=>{
  for(const [dex,rank,offhand,bonus] of [[0,0,false,0],[10,0,false,.05],[30,3,true,.42],[60,3,true,.472],[0,3,false,0]]){
    const s=E.novo();A.preset(s,'av-cave');const a=s.adv;
    a.attributes={dexterity:dex};a.ranks.melee_dual_wield_flow=rank;
    if(offhand){a.left='weapon_sword_steel';a.durability[a.left]=50;}
    const cost=s.energy;
    ateImpacto(s,'av:light');
    const hit=A.effects(s).find(e=>e.kind==='light');
    assert.ok(Math.abs(hit.recovery-.32/(1+bonus))<1e-6);
    assert.equal(a.cooldowns.weapon,a.clock+hit.recovery);
    assert.equal(cost-s.energy,8);
    assert.ok(Math.abs(V.weapon(hit.art).recover/V.swingRate(hit)-hit.recovery)<1e-6);
    ateImpacto(s,'av:light');assert.equal(cost-s.energy,8);
  }
});
test('as chegadas por estrada ficam em trechos livres, com espaço para caminhar de volta',()=>{
  for(let i=0;i<=12;i++){
    assert.ok(M.collision('farm',(1336+5*i)/1500,.446));
    assert.ok(M.collision('town',.505,.848+.005*i));
  }
});
