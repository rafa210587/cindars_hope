'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const A=require('../aventura'),E=require('../estado'),D=require('../aventura-dados');require('../aldeia');require('../mochila');
const node='ranged_capstone_eagle_focus',prey='skill_ranged_marked_prey',bow='weapon_bow_basic';
const encounter=s=>s.adv.visited['1-1'];
function fight(variant,rank,adjacent=false){
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=713;a.variants={ranged:variant};a.ranks[node]=rank;a.ranks.ranged_marked_prey=1;
  a.slots[0]=prey;a.right=bow;a.durability[bow]=80;s.bag.item_ammo_arrow_wood=80;
  const foe={id:'primeiro',type:'enemy_kobold_sentry',hp:2000,maxHp:2000,x:s.x+.015,y:s.y,next:1000,phase:1};
  const second={...foe,id:'segundo',x:foe.x+(adjacent?.01:.06)};
  a.visited['1-1']={depth:1,enemies:[foe,second],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  a.target=foe.id;return s;
}
function mark(s){A.act(s,'av:slot:0');assert.ok(encounter(s).enemies.find(e=>e.id===s.adv.target).markedUntil>s.adv.clock);}
const reach=s=>A.stats(s).find(v=>v.id==='reach').value;
function shoot(s){
  const e=encounter(s).enemies.find(v=>v.id===s.adv.target),hp=e.hp,prior=A.effects(s).length;
  ateImpacto(s,'av:light');const events=A.effects(s).slice(prior);assert.ok(e.hp<hp);
  return {events,damage:hp-e.hp,flight:events.find(v=>v.kind==='light').flightSpeed};
}
function reload(s){let raw;assert.ok(E.salvar(JSON.parse(JSON.stringify(s)),'teste',{getItem:()=>null,setItem:(_,v)=>{raw=v;}}));return E.carregar('teste',{getItem:()=>raw});}
test('Bola de Fogo grava a afinidade de Senya, e o Wyrm rejeita o feitiço e o eco de fogo da flecha',()=>{
  for(const immune of [false,true]){
    const s=fight('senya',3),foe=encounter(s).enemies[0],hp=foe.hp;
    if(immune)foe.type='enemy_cindershard_wyrm';
    s.adv.spell='spell_fireball';s.adv.grimoire.push(s.adv.spell);
    A.act(s,'av:magic');assert.equal(s.adv.lastOffensiveElement,'fire');assert.equal(s.mana,75);
    assert.equal(foe.hp,hp);A.tick(s,.22);A.tick(s,.22);assert.equal(foe.hp===hp,immune);
    mark(s);const {events}=shoot(s),echo=events.filter(e=>e.art==='ranged_lunar_senya');
    assert.deepEqual(echo.map(e=>e.element),immune?[]:['fire']);
  }
});
test('catálogo local acompanha R1–R3 do asset, com custo de um ponto e afinidade exclusiva',()=>{
  const asset=fs.readFileSync('Assets/_Game/Data/Skills/Nodes/SkillNode_'+node+'.asset','utf8');
  assert.equal(D.nodes[node].rank,Number(asset.match(/AuthoredMaxRank: (\d+)/)[1]));
  let s=E.novo();A.preview(s,'nodes',node);const before=s.adv.points;
  for(let i=1;i<=3;i++){A.act(s,'av:buy:'+node);assert.equal(s.adv.ranks[node],i);if(i===1)A.act(s,'av:variant:alihana');}
  A.act(s,'av:variant:nyx');A.act(s,'av:buy:'+node);s=reload(s);
  assert.equal(s.adv.ranks[node],3);assert.equal(s.adv.variants.ranged,'alihana');assert.equal(s.adv.points,before-3);
});
test('Alihana dura 6/8/10s com bônus no primeiro alvo, velocidade de projétil só no R3',()=>{
  for(const rank of [1,2,3]){
    let s=fight('alihana',rank);const baseline=reach(s);mark(s);assert.ok(Math.abs(reach(s)-baseline*(1+[0,.08,.12,.16][rank]))<.02);
    assert.equal(shoot(s).flight,rank===3?1.15:1);s=reload(s);
    const duration=[0,6,8,10][rank];for(let i=0;i<duration*4-1;i++)A.tick(s,.25);assert.ok(reach(s)>baseline);A.tick(s,.25);assert.equal(reach(s),baseline);
    s.x=encounter(s).enemies[1].x;s.y=encounter(s).enemies[1].y;s.adv.target='segundo';s.adv.cooldowns[prey]=0;mark(s);assert.equal(reach(s),baseline);
  }
});
test('morte da presa ou respec não liberam um segundo foco no mesmo combate',()=>{
  let s=fight('alihana',3);const baseline=reach(s);mark(s);
  encounter(s).enemies[0].hp=0;assert.equal(reach(s),baseline);A.tick(s,.01);
  s.adv.fragments=['water','memory'];A.act(s,'av:respec');A.act(s,'av:refund');
  s=reload(s);assert.equal(s.adv.lunarEncounter.target,'primeiro');
  s.adv.ranks[node]=3;s.adv.ranks.ranged_marked_prey=1;s.adv.slots[0]=prey;s.adv.variants.ranged='alihana';
  s.x=encounter(s).enemies[1].x;s.y=encounter(s).enemies[1].y;s.adv.target='segundo';s.adv.cooldowns[prey]=0;mark(s);assert.equal(reach(s),baseline);
  s.x=.05;s.y=.05;for(let i=0;i<34;i++)A.tick(s,.25);assert.equal(s.adv.lunarEncounter,undefined);
});
test('Senya usa somente o último elemento ofensivo confirmado e não produz queimadura secundária',()=>{
  const none=fight('senya',3);mark(none);assert.ok(!shoot(none).events.some(v=>v.art==='ranged_lunar_senya'));
  for(const rank of [1,2,3]){
    const s=fight('senya',rank);s.adv.spell='spell_flame_cone';s.adv.grimoire.push(s.adv.spell);
    A.act(s,'av:magic');assert.equal(s.adv.lastOffensiveElement,undefined);A.tick(s,.25);A.tick(s,.25);assert.equal(s.adv.lastOffensiveElement,'fire');
    s.adv.spell='spell_ice_nova';s.adv.grimoire.push(s.adv.spell);A.act(s,'av:magic');A.cancelSpell(s);
    assert.equal(s.adv.lastOffensiveElement,'fire');
    const foe=encounter(s).enemies[0];delete foe.periodic;mark(s);
    const {events}=shoot(s),echo=events.filter(v=>v.art==='ranged_lunar_senya'),primary=events.find(v=>v.kind==='impact'&&v.art===bow);
    assert.equal(echo.length,1);assert.equal(echo[0].amount,Math.ceil(primary.amount*[0,.08,.12,.16][rank]));
    assert.equal(echo[0].element,'fire');assert.equal(foe.periodic?.status_burn,undefined);
  }
});
test('Nyx faz uma única rolagem por impacto e só beneficia a presa isolada',()=>{
  for(const rank of [1,2,3]){
    let extra=0,boosted=0;
    for(let seed=1;seed<=110;seed++){
      const solo=fight('nyx',rank),pack=fight('nyx',rank,true);solo.adv.world=pack.adv.world=seed;
      mark(solo);mark(pack);const a=shoot(solo),b=shoot(pack);
      assert.equal(solo.adv.critRolls,1);assert.equal(pack.adv.critRolls,1);
      if(a.damage>b.damage){extra++;if(a.damage>=Math.round(1.65*b.damage))boosted++;}
    }
    assert.ok(extra>0);if(rank===3)assert.ok(boosted>0);
  }
});
