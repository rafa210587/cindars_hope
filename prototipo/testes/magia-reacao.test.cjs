'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),village=require('../aldeia'),state=require('../estado'),D=require('../aventura-dados');
const spells=['spell_counterspell','spell_mirror_image','spell_haste','spell_drain_life'];
function game(id,hp=100){
  const s={scene:'cave',day:1,hour:9,gold:100,hp:20,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  const a=s.adv;
  const e={id:'bat',type:'enemy_cave_bat',hp,maxHp:hp,x:.505,y:.60,phase:1,next:9999,distracted:9999};
  a.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  a.grimoire.push(id);av.act(s,'av:spell:'+id);a.grace=0;
  return s;
}
function shoot(s,element){
  const f=s.adv.visited['1-1'];
  f.shots=[{x:s.x,y:s.y,dx:1,dy:0,left:32,speed:120,element,damage:7,id:'bat',creature:'enemy_cave_bat',statuses:[]}];
  const before=s.hp;
  av.tick(s,.01);
  return before-s.hp;
}
test('quatro aulas de Thalindra, uma cobrança por magia, nenhuma patente',()=>{
  const s=state.novo();village.preview(s,'shops','shop_thalindra');s.gold=24;
  av.act(s,'av:learn:'+spells[0]);assert.equal(s.gold,24);
  s.gold=100;
  for(const id of spells){
    const before=s.gold;
    av.act(s,'av:learn:'+id);av.act(s,'av:learn:'+id);
    assert.equal(s.gold,before-25);
    assert.equal(s.adv.grimoire.filter(x=>x===id).length,1);
  }
});
test('silêncio, mana e recarga impedem uma segunda cobrança',()=>{
  for(const id of spells){
    const s=game(id),a=s.adv;
    a.silenceUntil=1;av.act(s,'av:magic');assert.equal(s.mana,100);
    a.silenceUntil=0;s.mana=0;av.act(s,'av:magic');assert.equal(s.mana,0);assert.ok(!a.cooldowns[id]);
    s.mana=100;av.act(s,'av:magic');av.act(s,'av:magic');assert.equal(s.mana,100-D.spells[id].mana);
  }
});
test('contramágica deixa passar físico e anula um único projétil elemental antes de expirar',()=>{
  const s=game(spells[0]);av.act(s,'av:magic');
  assert.ok(shoot(s,'physical')>0);assert.equal(shoot(s,'fire'),0);assert.ok(shoot(s,'fire')>0);
  const t=game(spells[0]);av.act(t,'av:magic');t.adv.clock+=1.51;assert.ok(shoot(t,'ice')>0);
});
test('duas imagens absorvem dois impactos, a esquiva preserva as imagens',()=>{
  const s=game(spells[1]);av.act(s,'av:magic');av.tick(s,.2);av.tick(s,.11);
  s.adv.grace=s.adv.clock+.015;assert.equal(shoot(s,'fire'),0);
  assert.equal(shoot(s,'physical'),0);assert.equal(shoot(s,'ice'),0);assert.ok(shoot(s,'physical')>0);
});
test('aceleração respeita raiz, andar e duração',()=>{
  const s=game(spells[2]),base=av.speed(s);av.act(s,'av:magic');av.tick(s,.2);av.tick(s,.2);
  assert.equal(av.speed(s),base*1.3);
  s.adv.rootUntil=1;assert.equal(av.speed(s),0);s.adv.clock=1;
  s.adv.floor=2;assert.equal(av.speed(s),base);
  s.adv.floor=1;s.adv.clock=7;assert.equal(av.speed(s),base);
});
test('drenar vida limita cura aos PV efetivamente removidos',()=>{
  const s=game(spells[3],4);av.act(s,'av:magic');av.tick(s,.2);av.tick(s,.2);
  assert.equal(s.hp,22);
  const t=game(spells[3]);t.adv.visited['1-1'].enemies=[];av.act(t,'av:magic');av.tick(t,.2);av.tick(t,.2);
  assert.equal(t.hp,20);
});
test('veneno periódico ignora proteções e queda ou saída remove as cargas',()=>{
  for(const fatal of [true,false]){
    const s=game(spells[0]),a=s.adv;av.act(s,'av:magic');
    a.dot={end:1,next:0,damage:fatal?200:5};av.tick(s,.01);
    if(fatal)assert.ok(a.dead);
    else{
      assert.ok(s.hp<20);assert.equal(a.reactions.counter.hits,1);
      Object.assign(s,require('../piso-caverna').patamar('ascent'));av.act(s,'av:surface');assert.equal(s.scene,'farm');
    }
    assert.equal(a.reactions,undefined);
  }
});
