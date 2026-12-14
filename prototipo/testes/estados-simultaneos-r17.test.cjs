'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),{setup,enemies}=require('./arco-carga-r16.cjs');
const bleed='skill_ranged_bleeding_arrow',fire='spell_flame_cone';
function fight(){
  const s=setup();s.adv.slots[0]=bleed;s.adv.ranks.ranged_bleeding_arrow=1;s.adv.grimoire.push(fire);s.adv.spell=fire;
  const [foe,other]=enemies(s);other.sealed=true;foe.next=1e7;s.adv.grace=1e7;return {s,foe};
}
const step=(s,n)=>{for(let i=0;i<n;i++)A.tick(s,.25);};
function pulses(s){return A.effects(s).filter(e=>e.kind==='impact'&&e.art==='periodic').length;}
test('a flecha sangrante produz cinco pulsos e a mesma flecha reaplicada apenas renova a duração',()=>{
  const {s}=fight();A.act(s,'av:slot:0');step(s,5);
  s.adv.cooldowns[bleed]=0;A.act(s,'av:slot:0');step(s,22);
  assert.equal(pulses(s),6);
});
test('a queimadura do cone e a hemorragia da flecha transcorrem separadamente',()=>{
  const {s}=fight();A.act(s,'av:slot:0');A.act(s,'av:magic');step(s,24);assert.equal(pulses(s),9);
});
test('efeito anterior à atualização mantém dano, prazo inicial e pulsos restantes',()=>{
  const {s,foe}=fight();Object.assign(foe,{burn:2,burnAt:s.adv.clock+.5,dotDamage:4,dotStatus:'status_burn'});
  step(s,1);assert.equal(pulses(s),0);step(s,1);assert.equal(pulses(s),1);step(s,8);assert.equal(pulses(s),2);
});

test('a recarga conserva separadamente os relógios ativos de sangramento e queimadura',()=>{
  const E=require('../estado'),{s,foe}=fight();A.act(s,'av:slot:0');A.act(s,'av:magic');step(s,3);
  const before=JSON.parse(JSON.stringify(foe.periodic)),store={};
  assert.deepEqual(Object.keys(before).sort(),['status_bleed','status_burn']);
  assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(k,v)=>{store[k]=v;}}));
  const restored=E.carregar('teste',{getItem:k=>store[k]});
  const enemy=enemies(restored)[0];assert.deepEqual(enemy.periodic,before);
  const startHealth=enemy.hp;step(restored,24);assert.ok(enemy.hp<startHealth);assert.equal(enemy.periodic,undefined);
});
