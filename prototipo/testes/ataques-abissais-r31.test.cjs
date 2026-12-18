const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');
require('../aldeia');

function encounter(type,offset=0){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,hp:100});
  Object.assign(a,{run:1,floor:85,clock:6,grace:0});
  const e={id:'1-85-e1',type,level:85,x:s.x-38/caveWidth,y:s.y,hp:250,maxHp:250,phase:1,uses:1,next:6};
  const f=a.visited['1-85']={depth:85,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);assert.ok(e.pending);
  s.y+=offset/caveHeight;
  const blows=[];
  for(let i=0;i<180&&e.pending;i++){
    const oldHp=s.hp;
    A.tick(s,.025);
    if(s.hp!==oldHp)blows.push({damage:oldHp-s.hp,dot:a.dot?.status||null});
  }
  return {s,e,f,blows};
}
test('Rasgo do ceifador abissal investe e desorienta por dois segundos sem invocar criaturas',()=>{
  const {s,f,blows}=encounter('enemy_abyssal_void_reaver');
  assert.equal(f.enemies.length,1,'o ceifador usa a própria investida');
  assert.equal(blows.length,1);
  assert.equal(s.adv.confusedUntil-s.adv.clock,2);
  const missed=encounter('enemy_abyssal_void_reaver',40);
  assert.equal(missed.f.enemies.length,1);
  assert.equal(missed.s.hp,100);
  assert.ok(!(missed.s.adv.confusedUntil>missed.s.adv.clock));
});
test('Dança das Sombras aplica sangramento somente ao contato do terceiro corte',()=>{
  const {blows}=encounter('enemy_drow_shadowblade');
  assert.deepEqual(blows.map(b=>b.dot),[null,null,'status_bleed']);
  assert.equal(encounter('enemy_drow_shadowblade',68).s.hp,100);
});
