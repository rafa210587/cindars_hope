'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const id='enemy_cindershard_wyrm';
function setup(){
  const s=E.novo();A.preview(s,'enemies',id);
  const f=s.adv.visited[s.adv.run+'-50'],e=f.enemies[0];f.trap=false;
  assert.equal(e.maxHp,909);
  s.adv.grace=0;s.x=e.x-.011;s.y=e.y;s.adv.target=e.id;
  return {s,e};
}
function pulse(s,count){for(let i=0;i<count;i++)A.tick(s,.1);}
function restore(s){
  let raw;assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
  return E.carregar('teste',{getItem:()=>raw});
}
test('Wyrm preserva um snapshot antigo de 124 PV e ajusta somente o guardião recém-gerado',()=>{
  const {s,e}=setup();e.hp=62;e.maxHp=124;const copy=restore(s);
  assert.deepEqual(A.view(copy).enemies.filter(x=>x.type===id).map(x=>[x.hp,x.maxHp]),[[62,124]]);
});
test('vida dos guardiões cresce a cada marco entre a Rainha e o Ancião',()=>{
  const s=E.novo();s.scene='cave';
  let last=0;
  for(let floor=10;floor<=100;floor+=10){
    s.adv.floor=floor;const guardian=A.view(s).enemies.find(e=>e.boss);
    assert.ok(guardian&&guardian.maxHp>last,'marco '+floor);
    if(floor===10)assert.equal(guardian.maxHp,185);
    last=guardian.maxHp;
  }
  assert.equal(last,1814);
});
test('bando perto do jogador não suspende o guardião visível nem interrompe preparações já iniciadas',()=>{
  const {s,e}=setup(),a=s.adv,f=a.visited[a.run+'-50'];
  for(let i=0;i<9;i++)f.enemies.push({id:'vigia-'+i,type:'enemy_kobold_sentry',phase:1,next:a.clock+20,hp:50,maxHp:50,x:s.x+.001,y:s.y});
  const before=f.enemies[1];before.pending={id:'action_kobold_sentry_melee',at:a.clock+.2,duration:.2,x:s.x,y:s.y};
  pulse(s,1);assert.equal(e.pending?.id,'wyrmRoar');assert.ok(before.pending);
  pulse(s,12);assert.ok(e.roared);assert.equal(before.uses,1);
});
test('Wyrm resiste a fogo e queimadura antiga, gelo ainda causa dano',()=>{
  const {s,e}=setup(),hp=e.hp;
  e.periodic={status_burn:{remaining:3,damage:4,next:0}};
  s.adv.spell='spell_fireball';A.act(s,'av:magic');pulse(s,5);
  assert.equal(e.hp,hp);assert.ok(!e.periodic);
  assert.ok(A.effects(s).some(ev=>ev.kind==='deflect'&&ev.target===e.id));
  s.adv.spell='spell_ice_nova';A.act(s,'av:magic');pulse(s,5);
  assert.ok(e.hp<hp);
});
test('a carga usada distingue uma bomba incendiária de uma física contra a serpe',()=>{
  for(const family of ['fire','physical']){
    const {s,e}=setup(),item='item_consumable_bomb_'+family,hp=e.hp;
    s.bag[item]=1;s.adv.slots[0]='skill_crafting_bomba_improvisada';
    A.act(s,'av:slot:0');assert.ok(!s.bag[item]);
    if(family==='fire')assert.equal(e.hp,hp);else assert.ok(e.hp<hp);
  }
});
test('primeiro rugido do Wyrm anuncia o medo; sopro atinge o cone travado e permite sair pelo flanco',()=>{
  for(const evade of [false,true]){
    const {s,e}=setup();pulse(s,1);assert.equal(e.pending?.id,'wyrmRoar');assert.ok(!s.adv.fearUntil);
    pulse(s,14);assert.ok(e.roared);assert.ok(s.adv.fearUntil>s.adv.clock);
    const hp=s.hp;e.hp=Math.floor(e.maxHp*.64);
    for(let i=0;i<35&&!e.pending;i++)pulse(s,1);
    assert.equal(e.phase,2);assert.ok(e.airborneUntil>s.adv.clock);
    assert.equal(e.pending.id,'action_cindershard_wyrm_special');assert.ok(e.pending.conePx>0);
    if(evade)s.y+=.035;
    const end=e.pending.at;while(s.adv.clock<end)pulse(s,1);
    if(evade)assert.equal(s.hp,hp);else assert.ok(s.hp<hp);
  }
});
test('pouso do Wyrm abre quatro segundos de núcleo vulnerável e conserva o prazo após salvar',()=>{
  const {s,e}=setup();e.hp=Math.floor(e.maxHp*.30);e.roared=true;pulse(s,1);
  assert.equal(e.phase,3);assert.equal(e.coreExposed,e.landedUntil);
  const first=s.adv.clock;assert.equal(e.landedUntil,first+4);assert.equal(e.nextLanding,first+20);
  const copy=restore(s),enemy=copy.adv.visited[copy.adv.run+'-50'].enemies[0];
  pulse(copy,37);assert.ok(!enemy.pending);assert.equal(enemy.coreExposed,e.coreExposed);
  pulse(copy,5);assert.ok(enemy.coreExposed<copy.adv.clock);
});
test('atravessar 33% de vida não apaga um sopro cuja preparação já está visível',()=>{
  const {s,e}=setup();e.hp=Math.floor(e.maxHp*.6);e.roared=true;
  for(let i=0;i<30&&!e.pending;i++)pulse(s,1);
  assert.equal(e.pending.id,'action_cindershard_wyrm_special');
  e.hp=Math.floor(e.maxHp*.32);const at=e.pending.at,hp=s.hp;
  while(s.adv.clock<at)pulse(s,1);
  assert.ok(s.hp<hp);assert.equal(e.uses,1);pulse(s,1);
  assert.ok(e.landedUntil>s.adv.clock);
});
