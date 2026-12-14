'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),state=require('../estado');require('../aldeia');require('../mochila');
const raw=JSON.stringify(require('../evidencia/pos-correcoes/campanha-45-r15/partida-final.json'));
function fixture(){
  const s=state.carregar('campanha',{getItem:()=>raw});s.adv.floor=99;s.scene='cave';av.act(s,'av:down');
  const floor=s.adv.visited[s.adv.run+'-100'],e=floor.enemies.find(x=>x.type==='enemy_draconic_elder');
  for(const other of floor.enemies)if(other!==e)other.sealed=true;
  floor.trap=false;s.x=e.x-.008;s.y=e.y;s.adv.grace=s.adv.clock+100;s.adv.target=e.id;s.adv.conflict=null;
  return {s,e,floor};
}
function tick(s,t){for(let i=0;i<Math.round(t/.05);i++)av.tick(s,.05);}
function reopen(s){
  let json;const storage={setItem:(k,t)=>json=t,getItem:()=>json??null};assert.ok(state.salvar(s,'teste',storage));return state.carregar('teste',storage);
}
test('andar 100 novo tem três fases, mergulho e pouso vulnerável sem repetir a invocação ao reabrir',()=>{
  const {s,e,floor}=fixture();assert.equal(e.maxHp,830);assert.equal(e.elderPhase,1);
  const activeAdds=()=>floor.enemies.filter(o=>o.id.startsWith(e.id+'-add'));
  e.hp=Math.ceil(e.maxHp*.66)+1;ateImpacto(s,'av:light');assert.equal(e.elderPhase,2);
  tick(s,.9);assert.ok(!e.pending);tick(s,.25);assert.equal(e.pending?.id,'pounce');
  tick(s,1.1);assert.ok(e.uses>=1);assert.equal(activeAdds().length,0);
  e.hp=Math.ceil(e.maxHp*.33)+1;s.adv.cooldowns.weapon=0;ateImpacto(s,'av:light');assert.equal(e.elderPhase,3);
  for(let i=0;i<70&&!e.landedUntil;i++)av.tick(s,.05);
  assert.equal(activeAdds().length,2);assert.ok(activeAdds().every(o=>o.type==='enemy_draconic_wyrmling'));
  assert.ok(Math.abs(e.landedUntil-s.adv.clock-5)<1e-8);assert.equal(e.coreExposed,e.landedUntil);
  const restored=reopen(s);tick(restored,2);
  const loaded=restored.adv.visited[restored.adv.run+'-100'],same=loaded.enemies.find(o=>o.id===e.id);
  assert.equal(same.elderPhase,3);assert.equal(same.landedUntil,e.landedUntil);assert.equal(same.pending,null);
  assert.equal(loaded.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length,2);
});
test('andar 100 previamente observado conserva PV, fase e criatura sem a nova máquina de fases',()=>{
  const {s,e}=fixture();delete e.elderPhase;e.maxHp=291;e.hp=116;e.phase=3;
  const restored=reopen(s);av.view(restored);const saved=restored.adv.visited[s.adv.run+'-100'].enemies.find(o=>o.id===e.id);
  assert.equal(saved.hp,116);assert.equal(saved.maxHp,291);assert.equal(saved.phase,3);assert.equal(saved.elderPhase,undefined);
});
