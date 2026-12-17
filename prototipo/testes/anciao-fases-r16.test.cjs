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
test('escamas do Ancião protegem a guarda fechada, sem consultar o nível do herói',()=>{
  const {s,e}=fixture();
  s.level=57;
  const closed=av.depthDefense(s,e),normal=av.depthDefense(s,{...e,elderPhase:undefined});
  assert.ok(closed<normal);
  s.level=80;
  assert.equal(av.depthDefense(s,e),closed);
  e.coreExposed=s.adv.clock+5;
  assert.equal(av.depthDefense(s,e),av.depthDefense(s,{...e,elderPhase:undefined}));
  assert.ok(av.depthDefense(s,e)>normal);
});
test('dormir restaura só a fase corrente do Ancião vivo da expedição ativa',()=>{
  const {s,e}=fixture(),v=require('../aldeia');
  s.scene='farm';
  for(const [phase,hp,cap] of [[1,600,e.maxHp],[2,320,Math.floor(e.maxHp*.66)],[3,45,Math.floor(e.maxHp*.33)],[3,0,0]]){
    e.phase=e.elderPhase=phase;e.hp=hp;
    const bed=v.actions(s,'bed').find(o=>o.id==='v:bed:sleep');
    assert.equal(bed.detail.includes('Ancião'),hp>0);
    assert.equal(e.hp,hp);
    const msg=v.act(s,'v:bed:sleep');
    assert.equal(msg.includes('Ancião'),hp>0);
    assert.equal(e.hp,cap);
    assert.equal(e.elderPhase,phase);
  }
  delete e.elderPhase;e.hp=12;
  assert.equal(av.restElder(s.adv),false);assert.equal(e.hp,12);
});
test('Renko vende três doses médias por dia, cada uma recupera 60% da vida máxima',()=>{
  const s=state.novo(),v=require('../aldeia'),pack=require('../mochila'),id='item_consumable_potion_hp_medium';
  s.scene='town';s.hour=11;s.gold=300;s.village.shop='shop_general_store';s.village.marketTab='buy';
  const buy=()=>v.act(s,'v:market:buy:'+id);
  for(let n=0;n<3;n++)assert.match(buy(),/Compra concluída/);
  assert.match(buy(),/esgotado/);assert.equal(s.gold,90);
  s.hp=10;pack.act(s,'pack:food:'+id);
  assert.equal(s.hp,10+Math.round(av.limits(s).hp*.60));assert.equal(s.bag[id],2);
  s.scene='farm';v.act(s,'v:bed:sleep');s.scene='town';s.hour=11;
  assert.match(buy(),/Compra concluída/);
});
function reopen(s){
  let json;const storage={setItem:(k,t)=>json=t,getItem:()=>json??null};assert.ok(state.salvar(s,'teste',storage));return state.carregar('teste',storage);
}
test('andar 100 novo tem três fases, mergulho e pouso vulnerável sem repetir a invocação ao reabrir',()=>{
  const {s,e,floor}=fixture();assert.equal(e.maxHp,1814);assert.equal(e.elderPhase,1);
  const activeAdds=()=>floor.enemies.filter(o=>o.id.startsWith(e.id+'-add'));
  e.hp=Math.floor(e.maxHp*.66)+1;ateImpacto(s,'av:light');assert.equal(e.elderPhase,2);
  tick(s,.9);assert.ok(!e.pending);tick(s,.25);assert.equal(e.pending?.id,'pounce');
  tick(s,1.1);assert.ok(e.uses>=1);assert.equal(activeAdds().length,0);
  e.hp=Math.floor(e.maxHp*.33)+1;s.adv.cooldowns.weapon=0;ateImpacto(s,'av:light');assert.equal(e.elderPhase,3);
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

test('o salto do Ancião avisa por 1,02 s e prolonga o intervalo após o pouso',()=>{
  const {s,e}=fixture();
  e.phase=e.elderPhase=2;e.hp=Math.floor(e.maxHp*.6);
  const a=s.adv;
  for(let i=0;i<60&&!e.pending;i++)av.tick(s,.05);
  assert.equal(e.pending.id,'pounce');
  assert.ok(Math.abs(e.pending.duration-.85*1.2)<1e-8);
  for(let i=0;i<30&&e.pending;i++)av.tick(s,.05);
  assert.ok(!e.pending);
  const interval=require('../taticas-inimigos').intervalo(e,{name:'Salto ancestral',kind:6,windup:.85,cd:2.6},false,a);
  assert.ok(Math.abs(e.next-a.clock-Math.max(1.05,interval)*1.15)<1e-8,JSON.stringify({interval,next:e.next-a.clock}));
});
