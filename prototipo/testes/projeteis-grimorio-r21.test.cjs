'use strict';
const {width:caveWidth}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),E=require('../estado');
require('../mochila');require('../aldeia');

function launch(id,weapon,distance){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,mana:100});
  Object.assign(a,{heading:'right',right:weapon,spell:id,grimoire:[id],target:'',clock:10,grace:30});
  a.durability[weapon]=80;a.wandCharges={[weapon]:8};
  const foe={id:'alvo',type:'enemy_kobold_sentry',hp:500,maxHp:500,x:s.x+(distance||0)/caveWidth,y:s.y,next:100,postureStun:100,phase:1};
  a.visited['1-1']={depth:1,enemies:distance?[foe]:[],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  if(distance)a.target=foe.id;
  A.act(s,'av:magic');
  const mana=100-s.mana;
  for(let i=0;i<10;i++)A.tick(s,.05);
  const cast=A.effects(s).find(ev=>ev.kind==='magic'&&ev.art===id);
  assert.ok(cast);
  return {damage:500-foe.hp,mana,charges:a.wandCharges[weapon],contacts:cast.contacts.length,
    reach:cast.reachPx,travel:Math.round((cast.tx-cast.x)*caveWidth)};
}

for(const [id,tiles,wand,chargeCost] of [
  ['arcane_projectile',5,'weapon_wand_simple',4],
  ['spell_fireball',7,'weapon_wand_fire',5],
  ['spell_ice_spike',7,'weapon_wand_frost',5]
]){
  for(const weapon of ['weapon_staff_meteoric',wand])test(id+' · alcance, alvo e lançamento livre com '+weapon,()=>{
    const pixels=tiles*32;
    assert.equal(D.spells[id].range,tiles);
    for(const distance of [pixels+1,pixels-1,197.38,null]){
      const cast=launch(id,weapon,distance);
      const hit=distance!==null&&distance<=pixels;
      assert.equal(cast.damage>0,hit,'dano a '+distance+' px');
      assert.equal(cast.contacts,Number(hit));
      assert.equal(cast.reach,pixels);
      assert.equal(cast.travel,hit?Math.round(distance):pixels);
      assert.equal(cast.charges,weapon===wand?7:8);
      assert.equal(cast.mana,weapon===wand?chargeCost:D.spells[id].mana);
    }
  });
}
