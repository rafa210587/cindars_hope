'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio');
const setup=require('./grimorio-arena.cjs')(A,G);
require('../grimorio-efeitos');
const fx=globalThis.GrimorioEfeitos;
const magic=require('../magias-visuais'),powers=require('../poderes-visuais');

function recorder(){
  const strokes=[];
  let depth=0;
  const ctx=new Proxy({
    globalAlpha:1,
    save(){depth++},restore(){assert.ok(--depth>=0)},
    createRadialGradient(){return {addColorStop(){}}}
  },{get(o,k){
    if(k in o)return o[k];
    return (...args)=>{
      for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),k);
      if(k==='ellipse'||k==='fillRect')strokes.push([k,typeof o.fillStyle==='string'?o.fillStyle:'halo',
        ...args.map(x=>typeof x==='number'?+x.toFixed(6):x)]);
    };
  }});
  return {ctx,strokes,balanced(){assert.equal(depth,0)}};
}

test('Fagulha Ígnea usa o mesmo rastro e explosão da prévia',()=>{
  const ev={art:G.catalog.M01.action,x:.5,y:.5,tx:.5625,ty:.5,rank:1,scene:'cave'};
  for(const [kind,age,time] of [['grim',160,.89],['grimPulse',120,1.27]]){
    const preview=recorder(),world=recorder();
    fx.magic(preview.ctx,{n:1,rank:1,hx:1536,hy:1024,x:1728,y:1024,hand:[1549,997],a:0,time});
    fx.draw(world.ctx,{...ev,kind},age,3072,2048);
    assert.ok(preview.strokes.length>10);
    assert.deepEqual(world.strokes,preview.strokes);
    preview.balanced();world.balanced();
  }
});

for(const d of Object.values(G.actions).filter(d=>d.k===2)){
  test(d.id+' · conjuração, campo e pulsos nas patentes disponíveis',()=>{
    const gesture=magic.bookGesture(d.i);
    assert.ok(magic.spells[gesture]);
    assert.equal(powers.pose(d.action),'arcana/'+gesture);
    const old=G.aliases[d.action];
    if(old){
      const r=recorder(),[,,release,impact,end]=magic.spells[old];
      for(const ms of [(release+impact)/2,(impact+end)/2]){
        magic.draw(r.ctx,{art:old,x:.5,y:.5,tx:.55,ty:.54},ms,3072,2048);
      }
      assert.ok(r.strokes.length>0);
      r.balanced();
    }
    for(let rank=1;rank<=d.maxRank;rank++){
      const {s}=setup(d.id,rank,5),seen=new Set(),r=recorder();
      assert.equal(A.act(s,'av:slot:0'),d.name);
      do{
        fx.fields(r.ctx,s,3072,2048);
        A.tick(s,.1);
        for(const ev of A.effects(s)){
          if(ev.art!==d.action||seen.has(ev))continue;
          seen.add(ev);
          for(const ms of [60,170,420,840])fx.draw(r.ctx,ev,ms,3072,2048);
        }
      }while(s.adv.grimCasts&&s.adv.clock<20);
      assert.ok([...seen].some(ev=>ev.kind==='grimPulse'));
      assert.ok(r.strokes.length>0);
      r.balanced();
    }
  });
}
