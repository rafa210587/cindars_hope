'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {takeDrop}=require('./essencias-r19.cjs');
const mob='enemy_ember_tick';
test('o abate usa nível real da criatura em relação ao herói antes do prêmio e mostra o ganho recebido',()=>{
  // A ficha do carrapato de brasa vale 179 XP; o nível real pode divergir do andar.
  for(const [enemyLevel,expected] of [[45,45],[54,45],[55,50],[63,165],[64,179],[65,193],[76,351],[77,358],[80,358]]){
    const {s,message}=takeDrop(mob,713,{floor:45,enemyLevel,playerLevel:64});
    assert.equal(s.xp,expected);assert.ok(message.includes('+'+expected+' XP'));
  }
  const up=takeDrop(mob,713,{floor:45,enemyLevel:77,playerLevel:64,initialXp:30719,mealBonus:.1});
  assert.ok(up.message.includes('+394 XP'));assert.equal(up.s.level,65);assert.equal(up.s.xp,393);
});
test('quinze níveis abaixo impede sorteio raro básico e extra, mantendo comuns e recompensas de missão',()=>{
  const rare='item_material_magma_chitin';let eligible=0;
  for(let seed=1;seed<=80;seed++){
    const options={floor:49,playerLevel:64,lootRing:true};
    const low=takeDrop(mob,seed,options),close=takeDrop(mob,seed,{...options,floor:50});
    assert.equal(low.gains[rare],undefined);assert.ok(Object.keys(low.gains).length);
    if(close.gains[rare])eligible++;
  }
  assert.ok(eligible>0,'com diferença de 14 níveis a mesma tabela ainda sorteia raros');
  const keeper=takeDrop('enemy_glacier_maw',713,{floor:40,playerLevel:64});
  assert.equal(keeper.gains.item_quest_glacier_hide,1);assert.equal(keeper.gains.item_essence_ice,2);
});
