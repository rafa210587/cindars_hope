const test=require('node:test'),assert=require('node:assert/strict');
const {enemies}=require('../aventura-dados'),{altura}=require('../escala-criaturas');

test('as seis classes de porte estão representadas e a silhueta cresce com a idade do dragão',()=>{
  const heights=new Map();
  for(const [id,enemy] of Object.entries(enemies)){
    const h=altura(id);
    assert.ok(Number.isInteger(h)&&h>0,id);
    if(!heights.has(enemy.size))heights.set(enemy.size,new Set());
    heights.get(enemy.size).add(h);
  }
  for(const [size,h] of Object.entries({tiny:25,small:33,medium:39,large:53,huge:70,boss:138}))
    assert.ok(heights.get('size_'+size)?.has(h),size);
  const dragon=['enemy_draconic_wyrmling','enemy_blackstone_wyvern','enemy_draconic_elder','boss_ithryndor'].map(altura);
  assert.ok(dragon[0]>42&&dragon.every((h,i)=>!i||h>dragon[i-1]));
});
