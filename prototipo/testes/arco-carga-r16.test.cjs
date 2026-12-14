'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {charge,marks}=require('./arco-carga-r16.cjs');
test('Disparo Carregado interpola custo e alcance e consome uma flecha ao soltar',()=>{
  for(const [time,energy,pixels] of [[.2,12,160],[.65,19,224],[1.1,26,288]]){
    const shot=charge(time,100);
    assert.equal(shot.billed,energy);assert.ok(Math.abs(shot.reach-pixels)<1e-8);
    assert.equal(shot.arrows,1);assert.equal(shot.held,false);assert.equal(shot.cooldown,true);
  }
});
test('soltura precoce e vigor insuficiente cancelam sem consumir recursos',()=>{
  for(const shot of [charge(.1,100),charge(1.1,18)]){
    assert.equal(shot.billed,0);assert.equal(shot.damage,0);assert.equal(shot.arrows,0);
    assert.equal(shot.cooldown,false);assert.equal(shot.held,false);
  }
});
test('Presa Marcada escolhe o mais próximo e transfere a marca com duração e bônus por patente',()=>{
  for(const [rank,bonus] of [[1,.08],[2,.12],[3,.16]]){
    const mark=marks(rank);assert.deepEqual(mark.first,['perto']);assert.deepEqual(mark.after,['longe']);
    assert.equal(mark.duration,4+rank*2);assert.equal(mark.shots.marked,Math.round(mark.shots.control*(1+bonus)));
  }
});
