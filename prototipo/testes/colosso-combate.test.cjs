'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),T=require('../taticas-inimigos');
const {partida}=require('./duelos-recomendados.cjs');

function pancada(armor,wear=0,hp=120){
  const {s,e}=partida(30),a=s.adv;
  const id='item_armor_'+armor;
  a.worn=armor?{armor:id}:{};
  a.protectionWear={[id]:wear};
  s.hp=hp;s.x=e.x-18/3072;
  e.next=0;e.pressureReady=100;
  A.tick(s,.03);
  assert.equal(e.pending.id,'action_rimelock_colossus_melee');
  while(s.hp===hp&&a.clock<2)A.tick(s,.03);
  return hp-s.hp;
}

test('Colosso contra nível 23 • pancada desconta defesa e preserva o saldo de PV',()=>{
  assert.deepEqual(['','light_leather','medium_iron','heavy_steel'].map(id=>pancada(id)),[35,25,18,10]);
  assert.equal(pancada('medium_iron',0,53),18);
  const gasto=pancada('medium_iron',100);
  assert.ok(gasto>18&&gasto<35);
});

test('a esquiva em sequência cobra o custo exibido, limita a fadiga e descansa',()=>{
  const {s}=partida(30),a=s.adv;
  const base=A.dodgeCost(s);
  const step=.25*(1-.30*(a.attributes.breath*.005/.19));
  for(const fator of [1,1+step,1+2*step,1+2*step]){
    const energia=s.energy;
    assert.equal(A.dodgeCost(s),base*fator);
    A.act(s,'av:dodge');
    assert.ok(Math.abs(energia-s.energy-base*fator)<1e-8);
    a.clock=a.cooldowns.dodge+.01;
  }
  a.clock+=2.01;assert.equal(A.dodgeCost(s),base);
});

test('o Colosso antecipa um vaivém, fixa o aviso e oferece saída após a segunda área',()=>{
  const {s,e}=partida(30),a=s.adv;
  e.pressureReady=1;e.next=5;
  for(const dy of [0,8,8,-8,-8,8,8,8,8,8,8]){
    s.y+=dy/2048;A.tick(s,.1);
  }
  assert.equal(T.vaivem(a),'y');
  assert.ok(e.pending.encadear);
  const pontos=structuredClone(e.pending.areas);
  assert.ok(pontos.every(p=>p.x===pontos[0].x));
  a.grace=10;
  s.y-=8/2048;A.tick(s,.05);
  assert.deepEqual(e.pending.areas,pontos);
  while(a.clock<4&&!e.riposte)A.tick(s,.05);
  assert.ok(e.riposte);
  while(a.clock<6&&e.riposte)A.tick(s,.05);
  assert.ok(e.coreExposed>a.clock&&!e.riposte);
});
