'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
// Bancada do bestiário. Isole o primeiro ataque normal, sem a ação de área do bando.
function setup(type,A,E){
  const s=E.novo();A.preview(s,'enemies',type);
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies[0];
  f.trap=false;a.grace=0;a.heading='right';a.conflict=null;
  Object.assign(e,{x:s.x+18/3072,y:s.y,next:0,pressureReady:1e5});
  A.tick(s,.05);
  return {s,a,e};
}
function trial(type,cmd,remaining,heading='right'){
  const {s,a,e}=setup(type,A,E),hp=s.hp,end=e.pending.at;
  assert.ok(e.pending.sweepPx>=18&&e.pending.duration>=.68);
  for(let i=0;i<200&&end-a.clock>remaining+.001;i++)A.tick(s,.01);
  a.heading=heading;
  if(cmd==='inPlace'){
    // Isolar a janela de proteção mantendo o alvo no arco do golpe.
    const {x,y}=s;
    assert.match(A.act(s,'av:dodge'),/Esquiva/);
    Object.assign(s,{x,y});
  }else if(cmd==='back')s.x=e.x+18/3072;
  else if(cmd)A.act(s,'av:'+cmd);
  for(let i=0;i<200&&!a.dead&&a.clock<end+.02;i++)A.tick(s,.01);
  assert.ok(e.uses);
  return {loss:hp-s.hp,opening:e.recoverUntil-a.clock};
}
for(const type of ['enemy_goblin_warchief','enemy_rimelock_colossus','enemy_draconic_elder']){
  test(type+' · guarda frontal, aparo, esquiva e saída do arco',()=>{
    const hit=trial(type,'',0),early=trial(type,'block',.4),perfect=trial(type,'block',.10);
    assert.ok(hit.loss>early.loss&&early.loss>0);
    assert.equal(perfect.loss,0);assert.ok(perfect.opening>early.opening+.35);
    assert.equal(trial(type,'block',.10,'left').loss,hit.loss);
    assert.equal(trial(type,'inPlace',.55).loss,hit.loss);
    assert.equal(trial(type,'inPlace',.15).loss,0);
    assert.equal(trial(type,'dodge',.55).loss,0);
    assert.equal(trial(type,'dodge',.15).loss,0);
    assert.equal(trial(type,'back',.20).loss,0);
  });
}
test('o chefe mantém os pés durante o golpe e a recuperação e então circula',()=>{
  const {s,a,e}=setup('enemy_draconic_elder',A,E),{x,y}=e;
  a.grace=10;
  for(let i=0;i<13;i++)A.tick(s,.1);
  assert.ok(e.recoverUntil>a.clock);assert.deepEqual([e.x,e.y],[x,y]);
  for(let i=0;i<4;i++)A.tick(s,.1);
  assert.ok(Math.abs(e.y-y)*2048>3);assert.ok(e.next>a.clock);
});
test('cada chefe e minichefe anuncia a primeira ação antes de resolver o contato',()=>{
  for(const [type,d] of Object.entries(require('../aventura-dados').enemies)){
    if(!d.boss&&!d.mini)continue;
    const {s,a,e}=setup(type,A,E),p=e.pending;
    assert.ok(p&&p.at-a.clock>=.35,type);
    if(p.form===0||p.id==='echoBlade')assert.ok(p.sweepPx>=18,type);
    assert.equal(s.hp,100,type);
  }
});
module.exports.browser=async({click,until,load,evaluate,errors,capture})=>{
  await load();
  await evaluate(`(()=>{
    const {s}= (${setup.toString()})('enemy_goblin_warchief',Aventura,Estado);
    s.intro=-1;s.tutorial=false;Estado.salvar(s,'campanha');
    window.advanceDuel=Aventura.tick;
    Aventura.tick=s=>{window.duelState=s;return ''};
  })()`);
  await click('#start');await until('!!window.duelState');
  for(const [name,steps] of [['aviso',0],['esquiva',9],['aparo',2],['abertura',4]]){
    await evaluate(`(()=>{for(let i=0;i<${steps};i++)advanceDuel(duelState,.05)})()`);
    await capture('duelo-'+name,'png');
    if(name==='aparo')await evaluate("Aventura.act(duelState,'av:block')");
  }
  assert.equal(await evaluate('duelState.hp'),100);
  assert.ok(await evaluate('(()=>{const a=duelState.adv;return a.visited[a.run+"-"+a.floor].enemies[0].recoverUntil-a.clock>1})()'));
  assert.deepEqual(errors,[]);
};
