const test=require('node:test'),assert=require('node:assert/strict');
const {encounters}=require('./resumo-campanha.cjs');
test('a contagem e o tempo do jogador excluem mortes por rivais e ilusões mesmo sob observação duplicada',()=>{
  const base={species:'enemy_drow_arcane_adept',floor:79,maxHp:100,startHp:100,wallMs:12000,gameMs:10000,hits:3};
  const samples=['player','rival-snapshot','rival-trace','illusion','player'].map(id=>({...base,id}));
  samples[2].defeatedByRival='attacker';samples[3].illusion=true;
  const result=encounters(samples,new Set(),new Map([['rival-snapshot','other']]));
  assert.equal(result.observedDeaths,4);assert.equal(result.illusions,1);assert.equal(result.duplicates,1);
  assert.equal(result.captured,1);assert.equal(result.eligible.samples,1);assert.equal(result.rivalDeaths.length,2);
});
