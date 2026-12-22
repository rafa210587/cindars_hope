'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const {revisit,source}=require('./artifice-r22.cjs'),{prepare}=require('./duelos-r22.cjs');
const id='enemy_gravedelver_artificer_lord';
function setup(hp,distance){
  const clean=revisit(source,E,A),state=prepare(JSON.stringify(clean),60,id,0,'parado',E,A,P,distance);
  // Preserva a fração de vida do encontro original de 483 PV em cada fase.
  state.e.hp=Math.round(state.e.maxHp*hp/483);state.e.next=state.s.adv.clock;state.e.phase=hp<=159?3:hp<=318?2:1;
  return state;
}
function advance(s,seconds){for(let i=0;i<Math.ceil(seconds/.025);i++)A.tick(s,.025);}
test('o artífice chama duas sentinelas na abertura ao ver o arqueiro a 224 px',()=>{
  const {s,e}=setup(483,224);advance(s,.125);
  assert.equal(e.pending.id,'action_gravedelver_artificer_lord_special');
  advance(s,1);const f=s.adv.visited['122-60'];assert.equal(f.enemies.filter(x=>x.id.startsWith(e.id+'-add')).length,2);
});
test('a exo-armadura da fase dois absorve o dobro de dano de postura na mesma pancada',()=>{
  const costs=[483,290].map(hp=>{
    const {s,e}=setup(hp,22);const a=s.adv;
    a.right='weapon_sword_iron';a.durability[a.right]=100;a.cooldowns.weapon=0;e.posture=180;e.postureHit=a.clock;
    const before=e.hp;
    ateImpacto(s,'av:heavy');assert.ok(e.hp<before);return 180-e.posture;
  });
  assert.ok(costs[1]>0);assert.equal(costs[0],2*costs[1]);
});
test('fase três mantém as faixas fixas após recarga, com corredores seguros e núcleo exposto no disparo',()=>{
  for(const offset of [0,24,48]){
    const q=setup(138,80);A.tick(q.s,.001);
    assert.equal(q.e.pending.id,'artificerOverload');assert.equal(q.e.pending.lanes.length,3);
    let save;assert.ok(E.salvar(q.s,'copia',{getItem:()=>null,setItem:(_,v)=>{save=v;}}));
    const s=E.carregar('copia',{getItem:()=>save}),f=s.adv.visited['122-60'],e=f.enemies.find(x=>x.boss);
    assert.deepEqual(e.pending.lanes,q.e.pending.lanes);
    P.move(s,s.x,s.y+(q.key==='w'?-1:1)*offset/require('../piso-caverna').height,f.nodes,[e]);
    const target=e.pending.at;advance(s,target-s.adv.clock+.04);
    assert.equal(e.uses,1);assert.equal(e.pending,null);assert.ok(e.coreExposed-s.adv.clock>1.4);
    assert.equal(A.effects(s).some(ev=>ev.actor===e.id&&ev.art==='artificerOverload'&&ev.kind==='impact'&&ev.amount>0),offset!==24);
  }
});
