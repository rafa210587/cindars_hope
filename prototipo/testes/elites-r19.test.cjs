'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
const runKey='1-80',assassin='enemy_veilkin_voidassassin',orc='enemy_corrupted_orc_champion';
const blink='action_veilkin_voidassassin_special';

function arena(type=orc,affix=null){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.4,y:.45,hp:100,energy:100,mana:100});
  Object.assign(a,{floor:80,run:1,world:41,clock:3,grace:0,barrier:0,heading:'right',worn:{},conflict:null});
  const e={id:'1-80-e3',type,level:80,x:s.x+36/require('../piso-caverna').width,y:s.y,hp:1000,maxHp:1000,phase:1,next:0};
  if(affix)e.eliteAffix=affix;
  a.visited[runKey]={depth:80,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.target=e.id;
  return {s,a,e,f:a.visited[runKey]};
}
function advance(s,t){for(let i=0;i<Math.round(t/.025);i++)A.tick(s,.025);}
function reload(s){
  let raw;assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
  return E.carregar('teste',{getItem:()=>raw});
}
function generated(floor,seed,run=1){
  const s=E.novo();s.scene='cave';Object.assign(s.adv,{world:seed,run,floor});A.view(s);
  return s;
}

test('elites das vagas usam hash canônico, um afixo e +25% PV, apenas na primeira geração a partir do 6',()=>{
  let eligible=0,rolled=0;const appeared=new Set();
  for(const depth of [5,6,18,65,80])for(let seed=1;seed<=8;seed++){
    const s=generated(depth,seed),f=s.adv.visited['1-'+depth];
    for(const e of f.enemies){
      const slot=e.id.match(/-e(\d+)$/);if(!slot||depth<6){assert.equal(e.eliteAffix,undefined);continue;}
      const input=seed+'|1|'+depth+'|'+slot[1]+'|'+e.type+'|elite';
      let hash=2166136261;
      for(let i=0;i<input.length;i++)hash=Math.imul(hash^input.charCodeAt(i),16777619);
      hash=hash===-2147483648?0:hash>>>0;
      const entry=D.enemies[e.type],common=12+Math.sqrt(entry.hp||60)*2;
      const baseHp=Math.round(Math.round(Math.max(common,entry.elite?entry.hp:0)+(depth-1)*(.9+.006*(depth-1)))*D.commonPacks.hp);
      const scaled=hp=>Math.round(hp*require('../pressao-escolas').factors(e,depth).hp);eligible++;
      if(hash%10000<800){
        const expected=['Frenzied','Armored','Vampiric','Volatile','Warded'][Math.floor(hash/10000)%5];
        assert.equal(e.eliteAffix,expected);assert.equal(e.maxHp,scaled(Math.round(baseHp*1.25)));appeared.add(expected);rolled++;
      }else{assert.equal(e.eliteAffix,undefined);assert.equal(e.maxHp,scaled(baseHp));}
    }
  }
  assert.equal(appeared.size,5);assert.ok(rolled/eligible>.06&&rolled/eligible<.10);
  const old=arena();old.e.hp=81;const saved=JSON.parse(JSON.stringify(old.f.enemies));
  A.view(old.s);const loaded=reload(old.s);A.view(loaded);
  assert.deepEqual(loaded.adv.visited[runKey].enemies,saved);
});

test('Frenético reduz preparação e intervalo em 1,30; Vampírico recupera 25% do dano realmente perdido',()=>{
  for(const affix of ['Frenzied','Vampiric']){
    const r=arena(orc,affix),base=arena();r.e.hp=base.e.hp=400;
    A.tick(r.s,.025);A.tick(base.s,.025);
    if(affix==='Frenzied')assert.ok(Math.abs(r.e.pending.duration*1.3-base.e.pending.duration)<1e-8);
    for(const q of [r,base])while(q.e.pending)A.tick(q.s,.025);
    if(affix==='Frenzied')assert.ok(Math.abs((r.e.next-r.a.clock)*1.3-(base.e.next-base.a.clock))<1e-7);
    else{assert.ok(r.s.hp<100);assert.equal(r.e.hp,400+Math.round((100-r.s.hp)*.25));}
  }
  const shield=arena(orc,'Vampiric');shield.a.barrier=1000;shield.e.hp=400;
  advance(shield.s,1.5);assert.equal(shield.s.hp,100);assert.equal(shield.e.hp,400);
});

test('Blindado tem 50% de postura adicional e defesa calculada a partir da ficha da criatura',()=>{
  const normal=arena(),armor=arena(orc,'Armored');
  for(const q of [normal,armor]){ateImpacto(q.s,'av:heavy');assert.ok(q.e.hp<1000);}
  assert.ok(armor.e.hp>normal.e.hp);assert.equal(armor.e.posture-normal.e.posture,60);
});

test('Protegido resiste a um status; recarregar preserva a proteção já gasta',()=>{
  const q=arena(orc,'Warded'),control=arena(orc);
  // Na semente 4, a primeira e a segunda Nova aplicam frio sem a proteção.
  for(const trial of [q,control]){
    trial.a.world=4;trial.e.next=trial.a.clock+100;trial.a.spell='spell_ice_nova';trial.a.grimoire.push(trial.a.spell);
    A.act(trial.s,'av:magic');advance(trial.s,.55);
  }
  assert.ok(control.e.slow>control.a.clock);
  assert.ok(q.e.hp<1000);assert.equal(q.e.wardSpent,true);assert.ok(!q.e.slow);
  const loaded=reload(q.s),e=loaded.adv.visited[runKey].enemies[0];advance(loaded,3.15);
  A.act(loaded,'av:magic');advance(loaded,.55);assert.ok(e.slow>loaded.adv.clock);
});

test('Volátil telegrafa 0,8 s após morrer; detona uma vez, conserva o prazo no save e permite sair do raio',()=>{
  const q=arena(orc,'Volatile');q.e.hp=1;
  ateImpacto(q.s,'av:light');assert.equal(q.e.hp,0);assert.equal(A.view(q.s).blasts.length,1);
  advance(q.s,.3);const s=reload(q.s);assert.equal(s.hp,100);
  advance(s,.475);assert.equal(s.hp,100);advance(s,.05);assert.ok(s.hp<100&&s.hp>=75);
  const remaining=s.hp;advance(s,1);assert.equal(s.hp,remaining);assert.deepEqual(A.view(s).blasts,[]);
  q.s.x-=120/require('../piso-caverna').width;advance(q.s,.55);assert.equal(q.s.hp,100);
});

test('o flanco do assassino fixa a posição ao anunciar; golpe pelas costas silencia durante dois segundos',()=>{
  const q=arena(assassin);A.tick(q.s,.025);
  assert.equal(q.e.pending.id,blink);assert.ok(q.e.pending.x<q.s.x);
  const landing={x:q.e.pending.x,y:q.e.pending.y};
  const s=reload(q.s),e=s.adv.visited[runKey].enemies[0];
  while(e.pending)A.tick(s,.025);
  assert.equal(e.x,landing.x);assert.equal(e.y,landing.y);assert.ok(s.hp<100);assert.ok(s.adv.silenceUntil>s.adv.clock);
  const mana=s.mana;assert.equal(A.act(s,'av:magic'),'Silêncio impede a conjuração');assert.equal(s.mana,mana);
  ateImpacto(s,'av:light');assert.ok(e.hp<1000);
  advance(s,2.05);A.act(s,'av:magic');assert.ok(s.mana<mana);
});
test('virar para o assassino evita silêncio; esquivar durante o sinal evita dano',()=>{
  const turn=arena(assassin);A.tick(turn.s,.025);turn.a.heading='left';
  while(turn.e.pending)A.tick(turn.s,.025);
  assert.ok(turn.s.hp<100);assert.ok(!turn.a.silenceUntil);
  const dodge=arena(assassin);A.tick(dodge.s,.025);
  const landing=dodge.e.pending.x;dodge.a.heading='up';A.act(dodge.s,'av:dodge');
  while(dodge.e.pending)A.tick(dodge.s,.025);
  assert.equal(dodge.s.hp,100);assert.equal(dodge.e.x,landing);
});

test('acertar Nova de Gelo no assassino interrompe o blink e bloqueia outro por três segundos',()=>{
  const q=arena(assassin);q.a.spell='spell_ice_nova';q.a.grimoire.push(q.a.spell);
  A.act(q.s,'av:magic');A.tick(q.s,.025);assert.equal(q.e.pending.id,blink);
  advance(q.s,.5);assert.ok(q.e.blinkBlockedUntil-q.a.clock>2.8);assert.notEqual(q.e.pending?.id,blink);
  assert.equal(q.s.hp,100);
});
test('o flanco previamente marcado fica bloqueado se outra criatura ocupa o destino',()=>{
  const q=arena(assassin);A.tick(q.s,.025);const from={x:q.e.x,y:q.e.y};
  q.f.enemies.push({...q.e,id:'blocker',x:q.e.pending.x,y:q.e.pending.y,pending:null,next:1000,type:'enemy_rot_beetle',postureStun:1000});
  while(q.e.pending)A.tick(q.s,.025);
  assert.ok(q.e.x>=q.s.x);assert.ok(Math.abs(q.e.x-from.x)<.002);
  assert.equal(q.s.hp,100);assert.ok(!q.a.silenceUntil);
});
test('vaga afixada recebe a rolagem adicional de essência da família, uma vez e sem perder a matéria-prima',()=>{
  let extra=0;const essence='item_essence_lightning';
  for(let seed=1;seed<=512;seed++){
    const plain=arena('enemy_puzzle_golem'),named=arena('enemy_puzzle_golem','Armored');
    for(const q of [plain,named]){
      q.a.world=seed;q.e.hp=1;ateImpacto(q.s,'av:light');
      assert.equal(q.e.hp,0);assert.ok(q.s.bag.item_material_gears>=1);
      const n=q.s.bag[essence]||0;ateImpacto(q.s,'av:light');assert.equal(q.s.bag[essence]||0,n);
    }
    const normal=plain.s.bag[essence]||0,improved=named.s.bag[essence]||0;
    assert.ok(improved>=normal);
    if(improved>normal)extra++;
  }
  assert.ok(extra>0&&extra<24);
});
test('derrota do Volátil por um rival arma a mesma explosão e não credita abate ao herói',()=>{
  const q=arena(orc,'Volatile');q.e.hp=1;
  const attacker={...q.e,id:'rival',type:'enemy_runic_warbeast',eliteAffix:null,hp:80,maxHp:80,x:q.e.x+.006,next:1000};
  q.f.enemies.unshift(attacker);q.a.conflict={pair:[attacker.type,orc],next:q.a.clock};
  A.tick(q.s,.025);assert.equal(q.e.hp,0);assert.equal(q.f.blasts?.length,1);assert.equal(q.a.kills[orc],undefined);
  advance(q.s,.85);assert.ok(!q.f.blasts);assert.ok(q.s.hp<100);
});
