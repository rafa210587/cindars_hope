const {test}=require('node:test'),assert=require('node:assert/strict');
const {sample}=require('./ossos-r29.cjs');
test('fragmento anuncia dois ossos rachados e preserva os pontos do chamado ao reabrir',()=>{
  const result=sample();
  assert.deepEqual(result.adds.map(o=>o.type),['enemy_cracked_bone','enemy_cracked_bone']);
  assert.deepEqual(result.adds.map(({x,y})=>({x,y})),result.signal.bonePads);
  assert.deepEqual(sample({reopen:true}),result);
});
test('ocupar um ponto de invocação impede que o osso nasça sobre a personagem',()=>{
  const result=sample({occupy:true});
  assert.equal(result.adds.length,1);
  const {x,y}=result.adds[0];assert.deepEqual({x,y},result.signal.bonePads[1]);
});
test('com só uma vaga o fragmento anuncia um osso; com a população cheia lança o projétil',()=>{
  const one=sample({available:1});assert.equal(one.signal.bonePads.length,1);assert.equal(one.adds.length,1);
  const full=sample({available:0});assert.equal(full.signal.id,'action_corrupted_lich_shard_void_shard');
  assert.equal(full.adds.length,0);
});
