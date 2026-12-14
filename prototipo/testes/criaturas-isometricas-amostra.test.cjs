const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const iso=require('../criaturas-isometricas.js');
const fix=iso;
const assets=path.resolve(__dirname,'../arte/lotes-iso');

const pairs=[
  ['enemy_orc_grunt','action_orc_grunt_melee'],
  ['enemy_orc_grunt','action_orc_grunt_special'],
  ['enemy_goblin_shredder','action_goblin_shredder_melee'],
  ['enemy_goblin_shredder','action_goblin_shredder_special'],
  ['enemy_drow_shadowblade','action_veilkin_skirmisher_melee'],
  ['enemy_drow_shadowblade','action_veilkin_skirmisher_special'],
  ['enemy_drow_shadowblade','shadowDance'],
  ['enemy_abyssal_hound','action_abyssal_hound_melee'],
  ['enemy_abyssal_hound','action_abyssal_hound_special'],
  ['enemy_cave_stalker_cat','action_cave_stalker_cat_melee'],
  ['enemy_cave_stalker_cat','action_cave_stalker_cat_special'],
  ['enemy_blackstone_wyvern','action_cindershard_wyrm_melee'],
  ['enemy_blackstone_wyvern','action_cindershard_wyrm_special'],
  ['enemy_blackstone_wyvern','wyvernBarbedSting'],
  ['enemy_ember_scorpion','action_ember_scorpion_melee'],
  ['enemy_ember_scorpion','action_ember_scorpion_special'],
  ['boss_ithryndor','claw'],['boss_ithryndor','breath'],
  ['boss_ithryndor','pounce'],['boss_ithryndor','quake']
];

test('Índice externo reserva offset 1000 e endereça as cinco células do gesto',()=>{
  assert.equal(fix.fixOffset,1000);
  for(const [id,action] of pairs){
    const front=[0,7,8,11,15].map(k=>fix.index(id,[5,k],'downRight',action));
    assert.equal(new Set(front).size,5,`${id} ${action}`);
    assert.ok(front.every(n=>n>=1000));
    assert.equal(fix.fixIndex(id,[3,8],'downRight',action),null,`${id} ${action} não usa suplemento em idle/walk`);
    assert.equal((fix.index(id,[5,8],'downRight',action)-fix.fixOffset)%5,2);
    assert.equal(fix.index(id,[5,0],'upRight',action)-fix.index(id,[5,0],'downRight',action),25);
    assert.equal(fix.index(id,[5,8],'downRight',action),fix.index(id,[5,8],'downRight',action,{}));
  }
});

test('Cada ação/etapa ocupa linha reservada dentro das dez linhas do atlas',()=>{
  for(const [id,actions] of Object.entries(fix.fixGestures)){
    const starts=[];
    for(const action of Object.keys(actions)){
      const rows=action.includes('special')||action==='shadowDance'?[
        fix.fixIndex(id,[5,0],'downRight',action,{step:0}),
        fix.fixIndex(id,[5,0],'downRight',action,{step:1}),
        fix.fixIndex(id,[5,0],'downRight',action,{step:2})
      ]:[fix.fixIndex(id,[5,0],'downRight',action)];
      starts.push(...rows.map(n=>Math.floor((n-fix.fixOffset)/5)));
    }
    assert.ok(starts.every(n=>n>=0&&n<5),id);
    assert.equal(fix.index(id,[5,0],'upRight',Object.keys(actions)[0])-
      fix.index(id,[5,0],'downRight',Object.keys(actions)[0]),25,id);
  }
  assert.equal(fix.index('enemy_orc_grunt',[1,0],'down'),300);
  assert.equal(iso.index('enemy_orc_grunt',[1,0],'down'),300);
  assert.equal(iso.index('enemy_ember_scorpion',[5,0],'down','unknown'),
    iso.legacyIndex('enemy_ember_scorpion',[5,0],'down','unknown'));
});

test('Pranchas escolhem frente/costas por direção; facing é espelhado pelo renderer',()=>{
  for(const [id,action] of pairs){
    assert.equal(fix.index(id,[4,8],'down',action),fix.index(id,[4,8],'downRight',action));
    assert.equal(fix.index(id,[4,8],'up',action),fix.index(id,[4,8],'upRight',action));
    assert.equal(fix.index(id,[4,8],'upRight',action)-fix.index(id,[4,8],'downRight',action),25);
  }
});

test('Goblin e drow mapeiam cada etapa do combo para uma linha própria',()=>{
  for(const [id,action] of [['enemy_goblin_shredder','action_goblin_shredder_special'],
    ['enemy_drow_shadowblade','action_veilkin_skirmisher_special'],['enemy_drow_shadowblade','shadowDance']]){
    const rows=[0,1,2].map(step=>Math.floor((fix.index(id,[5,8],'downRight',action,{step})-fix.fixOffset)/5));
    assert.equal(new Set(rows).size,3,id+' '+action);
  }
});

test('As oito pranchas da amostra têm dez linhas de 128 px e cinco colunas',()=>{
  for(const id of ['enemy_orc_grunt','enemy_goblin_shredder','enemy_drow_shadowblade',
    'enemy_abyssal_hound','enemy_cave_stalker_cat','enemy_blackstone_wyvern',
    'enemy_ember_scorpion','boss_ithryndor']){
    const file=path.join(assets,'fix-'+id+'.webp');
    const bytes=fs.readFileSync(file);
    assert.equal(bytes.toString('ascii',12,16),'VP8X',id);
    assert.equal(bytes.readUIntLE(24,3)+1,640,id+' width');
    assert.equal(bytes.readUIntLE(27,3)+1,1280,id+' height');
  }
});
