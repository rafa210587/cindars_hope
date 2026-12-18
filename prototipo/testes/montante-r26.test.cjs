'use strict';
const {width:caveWidth}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
function trial(type,response){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5,energy:100,hp:100,mana:70});
  Object.assign(a,{clock:12,world:41,run:1,floor:88,heading:'right',grace:0});
  const e={id:'1-88-e2',type,level:88,x:.5+32/caveWidth,y:.5,hp:300,maxHp:300,phase:1,next:12,uses:1};
  a.visited['1-88']={depth:88,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  A.tick(s,.025);assert.ok(e.pending);const windup=e.pending.duration;
  const hits=[],releases=[],seen=new WeakSet();let reacted=false;
  for(let i=0;i<100;i++){
    if(!reacted&&e.pending){
      if(response==='fora'){s.x=e.x-64/caveWidth;reacted=true;}
      if(response==='costasDoAlvo'){s.x=e.x+24/caveWidth;reacted=true;}
      if(response==='guardar'&&e.pending.at-a.clock<.45){A.act(s,'av:block');A.holdGuard(s);reacted=true;}
      if(response==='guardarDeCostas'&&e.pending.at-a.clock<.45){a.heading='left';A.act(s,'av:block');A.holdGuard(s);reacted=true;}
      if(response==='apósPrimeiro'&&releases.length){s.x=e.x+24/caveWidth;reacted=true;}
    }
    A.tick(s,.025);
    for(const ev of A.effects(s)){
      if(ev.actor!==e.id||seen.has(ev))continue;
      seen.add(ev);
      if(ev.kind==='release')releases.push({t:a.clock,art:ev.art});
      if(ev.kind==='impact')hits.push(ev.amount);
    }
    if(!e.pending&&releases.length)break;
  }
  return {hits,releases,windup,corruption:a.corruption||0,hp:s.hp};
}
module.exports={trial};
for(const type of ['enemy_ninrorin_void_knight','enemy_veilkin_voidknight']){
  test(type+' respeita os dois cortes do montante, seu alcance e sua direção',()=>{
    const still=trial(type,'parado'),back=trial(type,'costasDoAlvo'),out=trial(type,'fora'),one=trial(type,'apósPrimeiro');
    assert.equal(still.releases.length,2);assert.equal(still.hits.length,2);
    assert.deepEqual(out.hits,[]);assert.deepEqual(back.hits,[]);
    assert.equal(one.hits.length,1);assert.ok(one.hp>still.hp);
    assert.ok(still.windup>=.7);assert.ok(still.hp<=45&&still.hp>0);
    assert.equal(still.corruption,1);assert.equal(one.corruption,0);
    assert.deepEqual(trial(type,'guardarDeCostas').hits,still.hits);
    assert.ok(trial(type,'guardar').hp>still.hp);
  });
}
