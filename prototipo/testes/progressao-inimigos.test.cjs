'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('../taticas-inimigos'),D=require('../aventura-dados'),G=require('../golpes-corporais');

function corrida(floor){
  const a={clock:0,run:1,floor},s={scene:'cave',adv:a,x:.5,y:.5};
  T.observar(s,.1,3072,2048);
  s.y+=12/2048;a.clock+=.1;T.observar(s,.1,3072,2048);
  return s;
}
test('a mesma criatura prevê mais movimento e dá menos tempo entre ataques a cada andar',()=>{
  const e={level:30,x:.45,y:.5},move={cd:2,recovery:.6};
  let prev=null;
  for(let andar=1;andar<=101;andar++){
    const s=corrida(andar),a=s.adv;
    const mira=(T.antecipar(a,.9,3072,2048).y-s.y)*2048;
    const corte=T.interceptar(a,e,{profile:'pack_flanker'},.12,.025,false,3072,2048);
    const intervalo=T.intervalo(e,move,false,a);
    if(prev){
      assert.ok(mira>prev.mira&&corte>prev.corte&&intervalo<prev.intervalo);
      assert.ok(mira-prev.mira<1);
    }
    assert.ok(mira<=60.01&&intervalo>=move.recovery);
    prev={mira,corte,intervalo};
  }
});
test('todos os perfis conservam decisões finitas e deixam de interceptar durante um aviso',()=>{
  for(const floor of [1,30,60,101]){
    const s=corrida(floor);
    for(const [type,d] of Object.entries(D.enemies)){
      const e={id:type,type,level:floor,x:.45,y:.5,next:0,boss:d.boss};
      const profile=T.role(e,d.move);
      assert.equal(typeof T.tactics[profile],'function',type);
      const intent=T.intent(e,d.move,.12,.025,false,.1,[e],d.boss||d.mini);
      assert.ok([intent.forward,intent.lateral,T.interceptar(s.adv,e,intent,.12,.025,false,3072,2048)].every(Number.isFinite),type);
      e.pending={at:1};assert.equal(T.interceptar(s.adv,e,intent,.12,.025,false,3072,2048),0);
    }
  }
});
test('assassino recua mais no fundo e alterna o flanco sem abandonar a investida seguinte',()=>{
  const e={id:'a',type:'enemy_drow_shadowblade',level:30,next:2,uses:1};
  const passo=(andar,tempo)=>T.intent(e,D.enemies[e.type].move,.03,.03,false,tempo,[e],false,andar);
  const perto=passo(1,1),fundo=passo(90,1);
  assert.ok(fundo.forward<perto.forward&&perto.forward<0);
  e.uses++;
  assert.equal(passo(90,1).lateral,-fundo.lateral);
  assert.ok(passo(90,2).forward>0);
});
test('impulso parte do apoio e termina antes da recuperação, sem ultrapassar o destino',()=>{
  assert.equal(G.impulso(0),0);assert.equal(G.impulso(.08),0);
  assert.ok(G.impulso(.4)>.45&&G.impulso(.4)<.55);
  assert.equal(G.impulso(.75),1);assert.equal(G.impulso(1),1);
  assert.equal(D.skills.skill_melee_battle_dash.energy,16);
});
