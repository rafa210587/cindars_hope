const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),data=require('../aventura-dados.js'),survival=require('../sobrevivencia-visual.js');
require('../personagem-quadros.js');require('../arsenal-visual.js');require('../poderes-visuais.js');
const actor=require('../personagem-animado.js');
test('os seis encaixes de sobrevivência usam os gestos e guardam o item ao recuperar a postura',()=>{
  const ids=Object.keys(data.skills).filter(id=>id.startsWith('skill_survival'));
  assert.deepEqual(ids.sort(),Object.keys(survival.moves).sort());
  for(const id of ids){
    const action=actor.activity('av:slot:0',{adv:{slots:[id]}}),m=survival.moves[id];
    for(const dir of ['up','upright','right','downright','down','downleft','left','upleft']){
      const input={dir,distance:0,walking:false,idleTime:0,action};
      const p=actor.pose({...input,age:m.contact/1000});
      assert.equal(p.survival,id);assert.ok(p.key.startsWith('gesture_'+m.gesture));
      assert.ok(p.hand.every(Number.isFinite));
      assert.ok(actor.pose({...input,age:(m.end+1)/1000}).key.startsWith('idle/'));
    }
  }
});
test('a isca sai do jogador na direção da criatura distraída',()=>{
  const s={scene:'cave',day:1,hour:10,gold:100,hp:60,energy:100,mana:100,level:100,xp:0,x:.45,y:.6,bag:{}};
  av.init(s);av.preview(s,'enemies','enemy_goblin_scrounger');
  const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
  s.x=e.x-.04;s.y=e.y;a.target=e.id;a.slots[0]='skill_survival_isca_improvisada';
  s.bag.item_consumable_improvised_lure=1;av.act(s,'av:slot:0');
  const cast=av.effects(s).find(ev=>ev.art===a.slots[0]);
  assert.equal(cast.target,e.id);assert.equal(cast.tx,e.x);assert.notEqual(cast.tx,cast.x);
  assert.ok(e.distracted>a.clock);
});
