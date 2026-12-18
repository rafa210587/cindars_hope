const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');
const sting='wyvernBarbedSting';
function trial(lateral=0,reload=false,type='enemy_blackstone_wyvern',longitudinal=0){
  let s=E.novo();Object.assign(s,{scene:'cave',hp:100,x:.5,y:.5});
  let a=s.adv;Object.assign(a,{run:1,floor:98,clock:4,world:124,grace:0});
  let e={type,id:'1-98-e1',level:98,hp:120,maxHp:120,x:.5+68/caveWidth,y:.5,phase:1,next:4,uses:2};
  a.visited['1-98']={depth:98,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine:{cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}}}};
  for(let i=0;i<100&&!e.pending;i++)A.tick(s,.025);
  const signal={...e.pending};assert.ok(signal.id);
  if(reload){
    const store={setItem(k,v){this.raw=v},getItem(){return this.raw}};
    assert.ok(E.salvar(s,'teste',store));s=E.carregar('teste',store);a=s.adv;e=a.visited['1-98'].enemies[0];
    assert.deepEqual(e.pending,signal);
  }
  s.y+=lateral/caveHeight;s.x+=longitudinal/caveWidth;
  for(let i=0;i<100&&e.pending;i++)A.tick(s,.025);
  return {signal,hp:s.hp,status:a.dot?.status,opening:(e.recoverUntil||0)-a.clock,corruption:a.corruption||0};
}
test('Ferrão Farpado trava o pouso, envenena no contato e expõe a wyvern quando erra',()=>{
  const hit=trial();assert.equal(hit.signal.id,sting);assert.equal(hit.signal.radiusPx,24);
  assert.equal(hit.signal.x,.5);assert.equal(hit.signal.y,.5);assert.ok(hit.signal.duration>=.8);
  assert.ok(hit.hp<75);assert.equal(hit.status,'status_poison');
  assert.deepEqual(trial(0,true),hit);
  const miss=trial(36);assert.equal(miss.hp,100);assert.equal(miss.status,undefined);assert.ok(miss.opening>=1.4);
  assert.notEqual(trial(0,false,'enemy_cindershard_wyrm').signal.id,sting);
});
test('sopro-vazio percorre a faixa anunciada de seis tiles e só corrompe no acerto',()=>{
  const wyrm='enemy_draconic_void_wyrm';
  const hit=trial(0,false,wyrm);assert.equal(hit.signal.id,'voidWyrmBreathBeam');
  assert.equal(hit.signal.beamWidth,12);assert.equal(hit.corruption,1);
  assert.ok(hit.hp<80);assert.ok(Math.abs((.5+68/caveWidth-hit.signal.x)*caveWidth-192)<.01);
  assert.equal(trial(11.9,false,wyrm).hp,hit.hp);
  const side=trial(12.1,false,wyrm);assert.equal(side.hp,100);assert.equal(side.corruption,0);
  assert.equal(trial(0,false,wyrm,-140).hp,100);
  assert.deepEqual(trial(0,true,wyrm),hit);
});
