'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const cases=[
  ['enemy_cave_mite_queen',10,'miteBrood','enemy_cave_mite',110],
  ['enemy_fungal_patriarch',20,'action_fungal_patriarch_special','enemy_spore_crawler',218]
];
for(const [boss,floor,move,ally,hp] of cases){
  test('abertura de '+boss+' sinaliza no chefe, preserva a remessa de lacaios ao recarregar e não atinge o jogador',()=>{
    const s=E.novo();A.preview(s,'enemies',boss);const key=s.adv.run+'-'+floor,f=s.adv.visited[key],e=f.enemies[0];
    assert.equal(e.maxHp,hp);f.trap=false;s.adv.grace=0;s.x=e.x-.17;s.y=e.y;
    A.tick(s,.1);assert.ok(!e.pending);
    s.x=e.x-.035;s.y=e.y;A.tick(s,.1);assert.equal(e.pending.id,move);assert.ok(e.pending.duration>=.7);
    assert.equal(e.pending.x,e.x);assert.equal(e.pending.y,e.y);assert.equal(e.pending.broodOpening,true);assert.equal(f.enemies.length,1);
    const before=s.hp,release=e.pending.at;let raw;
    assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>raw=v}));
    const copy=E.carregar('teste',{getItem:()=>raw}),arena=copy.adv.visited[key],restored=arena.enemies[0];
    assert.equal(restored.pending.at,release);assert.equal(restored.hp,hp);
    while(copy.adv.clock<release)A.tick(copy,.05);
    assert.equal(copy.hp,before);assert.equal(restored.uses,1);assert.deepEqual(arena.enemies.slice(1).map(e=>e.type),[ally,ally]);
    for(let i=0;i<4;i++)A.tick(copy,.05);
    assert.equal(arena.enemies.length,3);assert.equal(restored.uses,1);
  });
}
