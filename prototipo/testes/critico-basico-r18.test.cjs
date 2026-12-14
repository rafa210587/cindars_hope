'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
function arena(seed){
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=seed;
  const foes=[.008,.016].map((delta,i)=>({id:'alvo'+i,type:'enemy_kobold_sentry',x:s.x+delta,y:s.y,hp:200,maxHp:200,next:1000,phase:1}));
  a.visited['1-1']={depth:1,enemies:foes,nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.target=foes[0].id;a.spell='spell_ice_nova';a.grimoire.push(a.spell);return s;
}
function action(s,command){
  ateImpacto(s,command);if(command==='av:magic'){A.tick(s,.25);A.tick(s,.25);}
  return A.effects(s).filter(e=>e.kind==='impact'&&e.actor==='player');
}
test('espada e grimório usam o crítico básico; uma Nova compartilha a rolagem entre os dois alvos',()=>{
  let critical=0;
  for(let seed=1;seed<=128;seed++){
    const melee=arena(seed),magic=arena(seed);
    const hit=action(melee,'av:light'),nova=action(magic,'av:magic');
    assert.equal(hit.length,1);assert.equal(nova.length,2);
    assert.equal(melee.adv.critRolls,1);assert.equal(magic.adv.critRolls,1);
    assert.equal(hit[0].critical,nova[0].critical);assert.equal(nova[0].critical,nova[1].critical);
    if(hit[0].critical)critical++;
  }
  assert.ok(critical>=2&&critical<=15,'críticos entre 128 sementes: '+critical);
});
test('reabrir a campanha não repete nem troca a próxima rolagem de crítico',()=>{
  const s=arena(713);action(s,'av:light');let save;
  assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>save=v}));
  const resumed=E.carregar('teste',{getItem:()=>save});assert.equal(resumed.adv.critRolls,1);
  const expected=action(s,'av:magic').map(e=>e.critical);
  assert.deepEqual(action(resumed,'av:magic').map(e=>e.critical),expected.slice(-2));
  assert.equal(s.adv.critRolls,resumed.adv.critRolls);
});
test('Domínio do Raio adiciona um ponto por patente somente ao Projétil Arcano',()=>{
  const s=arena(713),a=s.adv,damage=()=>A.stats(s).find(row=>row.id==='spellDamage').value;
  a.ranks.magic_arcane_edge=4;a.spell='arcane_projectile';
  const initial=damage();a.ranks.magic_arcane_bolt_mastery=5;assert.equal(damage(),initial+5);
  a.spell='spell_ice_nova';const ice=damage();a.ranks.magic_arcane_bolt_mastery=0;assert.equal(damage(),ice);
});
