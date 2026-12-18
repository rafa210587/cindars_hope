'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const player=require('./reacao-combate.cjs');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');

test('o mesmo aviso gera o mesmo comando sem consultar o instante de impacto',()=>{
  const trace=(seed,slow)=>{
    const read=player(seed,slow).encounter();
    const cue={kind:'windup',art:'claw',shape:0,
      get duration(){throw Error('duração oculta')},get at(){throw Error('contato oculto')}};
    return Array.from({length:12},(_,t)=>read(t,t?[]:[cue])).indexOf('block');
  };
  for(const slow of [false,true]){
    const times=Array.from({length:128},(_,i)=>trace(i*7919,slow));
    assert.ok(times.includes(-1));
    assert.ok(times.every(t=>t===-1||t>=(slow?3:2)));
    assert.ok(new Set(times).size>=4);
    assert.deepEqual(Array.from({length:128},(_,i)=>trace(i*7919,slow)),times);
  }
});
test('um ataque já observado pode ser antecipado e um comando tardio ainda custa tempo',()=>{
  const p=player(192),first=p.encounter();
  const cue={kind:'windup',art:'onda',shape:3};
  first(0,[cue]);first(1,[{...cue,kind:'release'}]);
  assert.equal(p.stats.late,1);
  const later=p.encounter();
  const times=fn=>Array.from({length:12},(_,i)=>fn(i+2,i?[]:[cue])).indexOf('dodge');
  const learned=times(later);
  assert.ok(learned>=2&&learned<times(player(192).encounter()));
});
test('recuperar fôlego não cria outro ataque durante a preparação ou recuperação do alvo',()=>{
  for(const state of ['pending','recoverUntil','postureStun','ready']){
    const s=E.novo();A.preview(s,'enemies','enemy_goblin_warchief');
    const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
    a.grace=0;s.energy=30;
    Object.assign(e,{x:s.x+18/caveWidth,y:s.y});
    if(state==='pending')e.pending={id:'attack',at:1};
    else if(state!=='ready')e[state]=1;
    A.act(s,'av:breathe');
    assert.equal(s.energy,46);
    assert.equal(s.hp<100,state==='ready',state);
  }
});
test('Guarda Elemental II aumenta a absorção indicada sem reduzir o custo ou a recarga',()=>{
  const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
  for(const rank of [1,2]){
    const {s,p}=setup('M06',rank,0,10),profile=A.grimProfile(s,'M06',rank);
    assert.equal(profile.heal,rank===1?22:37);
    A.act(s,'av:slot:0');
    assert.equal(p.barrier,profile.heal);
    assert.equal(p.cooldowns[p.slots[0]],6);
    assert.equal(s.mana,92);
  }
});
for(const [phase,uses,radius] of [[1,2,48],[2,2,48],[2,3,76]])test('Ancião · área de '+radius+' px da fase '+phase+' coincide com o impacto',()=>{
  function contact(offset){
    const s=E.novo();A.preview(s,'enemies','enemy_draconic_elder');
    const a=s.adv,room=a.visited[a.run+'-100'],e=room.enemies[0];
    // Uma armadilha aleatória no ponto de medição não faz parte do golpe.
    room.trap=false;
    Object.assign(e,{elderPhase:phase,phase,uses,x:s.x+36/caveWidth,y:s.y,pressureReady:999});
    a.grace=0;A.tick(s,.05);
    const p=e.pending;
    assert.equal(p.id,phase===2?'pounce':'action_draconic_elder_kin_elder_breath');
    assert.equal(p.radiusPx,radius);
    const protectedFactor=A.depthDefense(s,e);
    s.y+=offset/caveHeight;
    for(let i=0;i<40&&e.pending===p&&!a.dead;i++)A.tick(s,.05);
    assert.notEqual(e.pending,p,'O golpe anunciado deve ser resolvido em até 2 s');
    if(phase===2&&offset>radius){
      assert.ok(e.recoverUntil>a.clock+.8);
      assert.ok(A.depthDefense(s,e)>protectedFactor);
    }
    return s.hp;
  }
  assert.ok(contact(radius-1)<100);
  assert.equal(contact(radius+1),100);
});
