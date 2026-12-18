const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');
function sopro(forward,side,type='enemy_corrupted_draconic_spawn'){
  const s=E.novo();Object.assign(s,{scene:'cave',x:.5+40/caveWidth,y:.5,hp:100});
  const a=s.adv;Object.assign(a,{run:1,floor:99,clock:5,world:12,grace:0});
  const e={id:'1-99-e1',type,hp:130,maxHp:130,x:.5,y:.5,next:5,uses:1,phase:1,level:99};
  a.visited['1-99']={depth:99,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  A.tick(s,.025);const signal={...e.pending};
  s.x=e.x+forward/caveWidth;s.y=e.y+side/caveHeight;
  for(let i=0;i<100&&e.pending;i++)A.tick(s,.025);
  return {signal,hp:s.hp,status:a.dot?.status||null};
}
test('sopro da ninhada fixa um cone tóxico curto; sair pela lateral, por trás ou pela ponta evita o acerto',()=>{
  const hit=sopro(40,0);assert.equal(hit.signal.id,'toxicBroodBreath');assert.equal(hit.signal.conePx,64);
  assert.equal(hit.signal.element,'poison');assert.ok(hit.hp<100);
  assert.equal(sopro(40,20).hp,hit.hp);
  for(const [x,y] of [[40,22],[-6,0],[65,0]]){
    const miss=sopro(x,y);assert.equal(miss.hp,100);assert.equal(miss.status,null);
  }
  assert.equal(sopro(40,0,'enemy_draconic_wyrmling').signal.element,'fire');
});
