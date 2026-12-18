const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');
function prepare(type,distance=30){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100,energy:90});
  Object.assign(a,{world:91,run:1,floor:75,clock:6,grace:0,heading:'right'});
  const e={id:'1-75-e1',type,level:75,x:s.x-distance/caveWidth,y:s.y,hp:150,maxHp:150,phase:1,uses:1,next:6};
  const f=a.visited['1-75']={depth:75,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);return {s,a,e,f};
}
function release({s,e}){
  for(let i=0;i<80&&e.pending;i++)A.tick(s,.025);
}
test('agarrar de sombra escurece por dois segundos ao tocar; o alvo pode sair do arco',()=>{
  for(const side of [0,64]){
    const t=prepare('enemy_nyx_shade_elemental');assert.equal(t.e.pending?.id,'shadeGrasp');
    t.s.y+=side/caveHeight;release(t);
    if(side){assert.equal(t.s.hp,100);assert.ok(!(t.a.shadowBlindUntil>t.a.clock));}
    else{assert.ok(t.s.hp<100);assert.equal(t.a.shadowBlindUntil-t.a.clock,2);assert.equal(t.a.confusedUntil-t.a.clock,2);}
  }
});
test('bote do rift fixa o destino e sangra em contato; esquiva e pouso ocupado são seguros',()=>{
  for(const response of ['parado','sair','ocupar']){
    const t=prepare('enemy_abyssal_riftstalker',65),mark=t.e.pending,oldX=t.e.x;
    assert.equal(mark?.id,'riftPounce');assert.ok(mark.flank);
    if(response==='sair')t.s.y+=76/caveHeight;
    if(response==='ocupar')t.f.enemies.push({...t.e,id:'blocker',pending:null,distracted:50,x:mark.x,y:mark.y});
    release(t);
    if(response==='parado'){
      assert.equal(t.e.x,mark.x);assert.equal(t.a.dot?.status,'status_bleed');
      assert.ok(!(t.a.silenceUntil>t.a.clock));assert.ok(!(t.a.rootUntil>t.a.clock));
    }else{assert.equal(t.s.hp,100);assert.ok(!t.a.dot);if(response==='ocupar')assert.equal(t.e.x,oldX);}
  }
});

test('Passo-Fase premia virar, sair do selo e bloquear o destino',()=>{
  const losses={};
  for(const response of ['costas','frente','sair','ocupar']){
    const t=prepare('enemy_ninrorin_phasewalker',60),mark=t.e.pending;
    assert.equal(mark?.id,'phaseBackstab');assert.ok(mark.flank);
    if(response==='frente')t.a.heading='left';
    if(response==='sair')t.s.y+=76/caveHeight;
    if(response==='ocupar')t.f.enemies.push({...t.e,id:'blocker',pending:null,distracted:50,x:mark.x,y:mark.y});
    release(t);
    losses[response]=100-t.s.hp;assert.ok(!t.a.dot);assert.ok(!(t.a.silenceUntil>t.a.clock));
  }
  assert.equal(losses.sair,0);assert.equal(losses.ocupar,0);
  assert.ok(losses.frente>0);assert.ok(losses.costas>=losses.frente*1.45);
});

test('Lamento conserva o centro, respeita o limite de 2,5 tiles e o toque aplica frio',()=>{
  for(const gap of [79,81]){
    const t=prepare('enemy_ninrorin_echo_shade',70),mark=t.e.pending;
    assert.equal(mark?.id,'echoWail');assert.equal(mark.x,t.e.x);assert.equal(mark.radiusPx,80);
    t.s.x=t.e.x+gap/caveWidth;
    const x=t.s.x;release(t);assert.equal(t.s.x,x);
    assert.equal(t.s.hp<100,gap===79);
    if(gap===79)assert.equal(t.a.fearUntil-t.a.clock,2);
    else assert.ok(!(t.a.fearUntil>t.a.clock));
  }
  const t=prepare('enemy_ninrorin_echo_shade',26);
  t.e.pending=null;t.e.uses=0;t.e.next=t.a.clock;A.tick(t.s,.025);
  assert.equal(t.e.pending?.id,'echoTouch');release(t);assert.ok(t.a.chillUntil>t.a.clock);
});
test('Encontrão acerta em cone, empurra três tiles e para antes do próximo corpo',()=>{
  for(const response of ['livre','ocupado','lateral']){
    const t=prepare('enemy_drow_shadow_warden',36);
    assert.equal(t.e.pending?.id,'wardenBash');
    if(response==='ocupado')t.f.enemies.push({...t.e, id:'aliado',pending:null,distracted:50,x:t.s.x+40/caveWidth});
    if(response==='lateral')t.s.y+=38/caveHeight;
    const x=t.s.x;release(t);
    const dx=(t.s.x-x)*caveWidth;
    if(response==='livre')assert.ok(Math.abs(dx-96)<.01);
    if(response==='ocupado')assert.ok(dx>0&&dx<=24.01);
    if(response==='lateral'){assert.equal(dx,0);assert.equal(t.s.hp,100);}
    else assert.equal(t.a.staggerUntil-t.a.clock,.5);
  }
});

test('pulso e hino ficam presos à criatura e param na borda anunciada',()=>{
  for(const [type,id,uses,radius] of [['enemy_void_husk','huskPulse',1,64],['enemy_dread_chorister','dreadHymn',2,80]]){
    for(const gap of [radius-1,radius+1]){
      const t=prepare(type,radius-8);
      t.e.pending=null;t.e.uses=uses;t.e.next=t.a.clock;A.tick(t.s,.025);
      const mark=t.e.pending;
      assert.equal(mark?.id,id);assert.equal(mark.x,t.e.x);assert.equal(mark.y,t.e.y);assert.equal(mark.radiusPx,radius);
      const copy=E.carregar('teste',{getItem:()=>JSON.stringify(t.s)}),enemy=copy.adv.visited['1-75'].enemies[0];
      copy.x=enemy.x+gap/caveWidth;
      release({s:copy,e:enemy});
      assert.equal(copy.hp<100,gap<radius);
      if(id==='huskPulse')assert.equal(copy.adv.corruption||0,gap<radius?1:0);
      else assert.equal(copy.adv.fearUntil>copy.adv.clock,gap<radius);
    }
  }
});

test('Verso usa o trio original e perde uma voz por aliado derrotado, inclusive após reabrir',()=>{
  const damage=[];
  for(let deaths=0;deaths<=2;deaths++){
    const t=prepare('enemy_dread_choir',26);
    t.e.pack='coro';t.e.pending=null;t.e.uses=2;t.e.next=t.a.clock;
    for(let i=1;i<5;i++)t.f.enemies.push({...t.e,id:'voz-'+i,x:.55+i*.01,distracted:200});
    A.tick(t.s,.025);
    assert.equal(t.e.pending.id,'doomVerse');assert.equal(t.e.pending.duration,2);
    assert.deepEqual(t.e.pending.voices,[t.e.id,'voz-1','voz-2']);
    for(let i=1;i<=deaths;i++)t.f.enemies[i].hp=0;
    const s=E.carregar('teste',{getItem:()=>JSON.stringify(t.s)});
    const e=s.adv.visited['1-75'].enemies[0];
    for(let i=0;i<90&&e.pending;i++)A.tick(s,.025);
    damage.push(100-s.hp);
    assert.equal(s.adv.corruption,1);assert.ok(s.adv.fearUntil>s.adv.clock);
  }
  assert.ok(damage[2]>0);
  assert.ok(damage[0]>damage[1]&&damage[1]>damage[2]);
  assert.ok(Math.abs((damage[0]-damage[1])-(damage[1]-damage[2]))<=1);
});

test('sopro do filhote fixa o cone e abre dois segundos para contra-ataque após acertar ou errar',()=>{
  for(const evade of [false,true]){
    const t=prepare('enemy_draconic_wyrmling',45);
    assert.equal(t.e.pending?.id,'sparkBreath');
    assert.equal(t.e.pending.conePx,64);
    if(evade)t.s.y+=42/caveHeight;
    release(t);
    assert.equal(t.s.hp<100,!evade);
    assert.equal(t.e.breathRestUntil-t.a.clock,2);
    assert.equal(t.e.recoverUntil,t.e.breathRestUntil);
    const copy=E.carregar('teste',{getItem:()=>JSON.stringify(t.s)});
    const e=copy.adv.visited['1-75'].enemies[0],pos=[e.x,e.y];
    copy.x+=90/caveWidth;
    for(let i=0;i<75;i++)A.tick(copy,.025);
    assert.deepEqual([e.x,e.y],pos);assert.ok(!e.pending);
    for(let i=0;i<20;i++)A.tick(copy,.025);
    assert.notDeepEqual([e.x,e.y],pos);
  }
});
