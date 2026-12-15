'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
const orc='enemy_orc_warlord',charge='action_orc_warlord_special';
function setup({crowded=false,offset=.039}={}){
  const s=E.novo();
  // A investida precisa da mesma galeria livre em cada comparacao.
  const seed=test.mock.method(Math,'random',()=>.5);
  try{A.preview(s,'enemies',orc);}finally{seed.mock.restore();}
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(e=>e.type===orc);
  s.x=e.x-offset;s.y=e.y;a.grace=0;f.trap=false;a.fonteExposure=null;
  assert.ok(A.sight(s,s,e));
  if(crowded)for(let i=0;i<9;i++)f.enemies.push({
    id:'escolta-'+i,type:'enemy_kobold_sentry',phase:1,next:a.clock,
    hp:50,maxHp:50,x:s.x+.001,y:s.y
  });
  return {s,a,e,f};
}
function tick(s,count){for(let i=0;i<count;i++)A.tick(s,.05);}
test('minichefe a curta distância recebe turno mesmo entre nove escoltas prontas para atacar',()=>{
  const base=setup({offset:.010}),group=setup({offset:.010,crowded:true});
  tick(base.s,1);tick(group.s,1);
  assert.ok(base.e.pending);assert.equal(group.e.pending?.id,base.e.pending.id);
  assert.ok(group.f.enemies.some(other=>other!==group.e&&other.pending));
});
test('investida do Senhor da Guerra avisa antes de avançar de quatro tiles',()=>{
  const {s,e}=setup();
  tick(s,1);assert.equal(e.pending?.id,charge);
  assert.ok(e.pending.duration>=.8);
  const hp=s.hp;assert.ok(e.pending.at>s.adv.clock);
  for(let i=0;i<40&&!e.uses;i++)tick(s,1);
  assert.equal(e.uses,1);
  assert.ok(s.hp<hp);
});
test('esquiva lateral evita a investida e abre 3,5 s para punir o Senhor da Guerra',()=>{
  const {s,a,e}=setup();
  tick(s,1);assert.equal(e.pending?.id,charge);
  s.y+=.065;
  const hp=s.hp;
  for(let i=0;i<40&&!e.uses;i++)tick(s,1);
  assert.equal(e.uses,1);
  assert.equal(s.hp,hp);assert.equal(e.pending,null);
  assert.equal(e.recoverUntil,a.clock+3.5);
  const at={x:e.x,y:e.y};tick(s,36);
  assert.deepEqual({x:e.x,y:e.y},at);assert.ok(!e.pending);
});

test('Executar dobra o dano bruto quando a vida fica abaixo de 30% e o corte é avisado',()=>{
  function strike(startHp,releaseHp){
    const {s,e}=setup({offset:.010});s.hp=startHp;
    // A barreira deve comportar o golpe dobrado depois do bônus de profundidade.
    const barrier=120;s.adv.barrier=barrier;
    tick(s,1);
    const telegraphed=!!e.pending?.execution;
    if(releaseHp!==undefined)s.hp=releaseHp;
    for(let i=0;i<40&&!e.uses;i++)tick(s,1);
    assert.equal(e.uses,1);
    const effect=A.effects(s).find(event=>event.kind==='release'&&event.actor===e.id);
    assert.equal(!!effect.execution,telegraphed);
    return {telegraphed,absorbed:barrier-s.adv.barrier};
  }
  const safe=strike(30),low=strike(29),lateWound=strike(30,29),healed=strike(29,35);
  assert.equal(safe.telegraphed,false);assert.equal(low.telegraphed,true);
  assert.ok(low.absorbed>=safe.absorbed*2-1);
  assert.equal(lateWound.absorbed,safe.absorbed);assert.equal(healed.absorbed,safe.absorbed);
});
