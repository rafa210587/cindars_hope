const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');
function charge(side){
  const s=E.novo(),a=s.adv;Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100});
  Object.assign(a,{run:1,floor:92,clock:6,grace:0});
  const e={id:'1-92-e1',type:'enemy_reality_render',level:92,x:s.x-55/caveWidth,y:s.y,hp:200,maxHp:200,phase:1,uses:1,next:6};
  a.visited['1-92']={depth:92,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);const signal={...e.pending};s.y+=side/caveHeight;
  for(let i=0;i<80&&e.pending;i++)A.tick(s,.025);
  return {s,e,signal};
}
test('Rasgo de Fase fixa a trajetória e o impacto bloqueia as ações equipadas por dois segundos',()=>{
  const {s,e,signal}=charge(0),a=s.adv;
  assert.equal(signal.chargeWidth,16);assert.ok(s.hp<100);assert.ok(a.silenceUntil>a.clock);
  const mana=s.mana;assert.equal(A.act(s,'av:magic'),'Silêncio impede a conjuração');assert.equal(s.mana,mana);
  a.slots[0]='skill_melee_whirl_cut';assert.match(A.act(s,'av:slot:0'),/Silêncio/);
  assert.doesNotMatch(A.act(s,'av:light'),/Silêncio/);
  e.sealed=true;for(let i=0;i<82;i++)A.tick(s,.025);
  assert.doesNotMatch(A.act(s,'av:magic'),/Silêncio/);
});
test('deslocamento lateral durante o aviso evita dano e silêncio',()=>{
  const {s,signal}=charge(36);assert.equal(signal.id,'action_reality_render_special');
  assert.equal(s.hp,100);assert.ok(!(s.adv.silenceUntil>s.adv.clock));
});
