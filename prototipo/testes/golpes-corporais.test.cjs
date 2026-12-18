const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),data=require('../aventura-dados.js'),moves=require('../golpes-corporais.js');
require('../personagem-quadros.js');require('../arsenal-visual.js');
const actor=require('../personagem-animado.js');
test('a campanha alinha a reação e a chegada ao contato de cada habilidade corporal',()=>{
  const skills=Object.keys(data.skills).filter(id=>id.startsWith('skill_melee'));
  assert.deepEqual(Object.keys(moves.moves).sort(),skills.sort());
  for(const id of skills){
    const s={scene:'cave',day:1,hour:10,gold:100,hp:80,energy:100,mana:100,level:100,xp:0,x:.45,y:.6,bag:{}};
    av.init(s);av.preview(s,'enemies','enemy_goblin_scrounger');
    const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];s.x=e.x-32/require('../piso-caverna').width;s.y=e.y;
    e.hp=e.maxHp=200;a.slots[0]=id;a.heading='right';
    const w=/grito_desafio|leap_attack|investida_quebra_guarda/.test(id)?'weapon_hammer_iron':'weapon_dagger_copper';
    s.bag['item_'+w]=1;av.act(s,'av:equipRight:item_'+w);
    assert.equal(a.right,w);assert.equal(a.left,null);
    av.act(s,'av:slot:0');
    const events=av.effects(s),cast=events.find(ev=>ev.kind==='magic'),impact=events.find(ev=>ev.kind==='impact');
    if(id==='skill_melee_grito_desafio'){
      assert.equal(impact,undefined);assert.equal(e.hp,200);assert.ok(e.provokedUntil>a.clock);assert.ok(a.stableUntil>a.clock);
    }else assert.equal(impact.delay,Math.round(moves.moves[id].contact*1000),id);
    if(moves.travel(id))assert.deepEqual(cast.landing,{x:s.x,y:s.y},id);
    assert.equal(moves.sample(id,0).travel,0);assert.equal(moves.sample(id,moves.moves[id].contact).travel,1);
  }
});
test('o salto sai do chão e pousa; o giro percorre oito rumos e o grito tem apoio próprio',()=>{
  const pose=(skill,age,dir='right')=>actor.pose({skill,age,dir,action:'sword',weapon:'weapon_sword_iron',equipment:{right:'weapon_sword_iron'},distance:0,walking:false,idleTime:0});
  const leap='skill_melee_leap_attack';
  assert.equal(pose(leap,0).lift,0);assert.ok(pose(leap,.34).lift>=24);assert.ok(pose(leap,.52).lift<.001);
  assert.ok(pose(leap,.52).bend>.15);assert.equal(pose('skill_melee_grito_desafio',.22).action,'challenge');
  const turns=new Set();for(let i=0;i<60;i++)turns.add(pose('skill_melee_whirl_cut',i*.01,'left').dir);
  assert.equal(turns.size,8);
});
