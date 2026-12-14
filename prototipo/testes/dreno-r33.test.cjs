const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');

function drain({distance=24,side=0,shield=0,hp=100,enemyHp=50,affix}={}){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp});
  Object.assign(a,{world:99,run:1,floor:70,clock:6,grace:0,barrier:shield});
  const e={id:'1-70-e1',type:'enemy_oathless_shade',level:70,x:s.x-distance/3072,y:s.y,hp:enemyHp,maxHp:100,phase:1,uses:1,next:6,eliteAffix:affix};
  a.visited['1-70']={depth:70,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);assert.equal(e.pending?.id,'oathDrain');
  s.y+=side/2048;
  while(e.pending)A.tick(s,.025);
  return {dealt:hp-s.hp,healed:e.hp-enemyHp,fear:a.fearUntil>a.clock};
}
test('Dreno de Juramento recupera metade da vida retirada sem exceder a vida máxima',()=>{
  const hit=drain();
  assert.ok(hit.dealt>0);assert.equal(hit.healed,Math.round(hit.dealt*.5));assert.equal(hit.fear,false);
  assert.equal(drain({enemyHp:99}).healed,1);assert.equal(drain({hp:2}).healed,1);
});
test('Dreno absorvido ou fora do arco não cura e respeita o afixo vampírico quando presente',()=>{
  for(const t of [drain({side:65}),drain({shield:100})]){assert.equal(t.healed,0);assert.equal(t.dealt,0);}
  const elite=drain({affix:'Vampiric'});assert.equal(elite.healed,Math.round(elite.dealt*.25)+Math.round(elite.dealt*.5));
});
