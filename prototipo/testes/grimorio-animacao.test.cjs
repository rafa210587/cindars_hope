'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio');
const setup=require('./grimorio-arena.cjs')(A,G);
require('../grimorio-efeitos');
require('../escolas-efeitos');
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

test('a descarga não muda entre quadros da mesma fase e termina sem anéis',()=>{
  function frame(age){
    const r=recorder();
    fx.discharge(r.ctx,11,66,158,24,age,3,true);
    r.balanced();
    assert.ok(!r.strokes.some(([op])=>op==='ellipse'));
    return r.strokes;
  }
  assert.deepEqual(frame(-1),[]);
  assert.ok(frame(25).length>frame(100).length);
  assert.deepEqual(frame(25),frame(25));
  assert.notDeepEqual(frame(25),frame(133));
  assert.deepEqual(frame(385),[]);
});
test('o segundo elo só aparece após o primeiro e não repete a descarga no conjurador',()=>{
  const ev={kind:'grimPulse',code:'chain',art:G.catalog.M10.action,step:1,x:.5,y:.5,tx:.55,ty:.5,rank:2};
  const r=recorder();
  fx.draw(r.ctx,ev,0,3072,2048);assert.equal(r.strokes.length,0);
  fx.draw(r.ctx,ev,60,3072,2048);
  assert.ok(r.strokes.some(([op,,x,y])=>op==='fillRect'&&Math.abs(x-1536)<4&&Math.abs(y-1006)<4));
  r.balanced();
});
test('Bola de Fogo espalha chamas para os dois lados e dissipa as brasas',()=>{
  const frame=(age,radius=54)=>{
    const r=recorder();
    fx.draw(r.ctx,{kind:'grimPulse',art:G.catalog.M05.action,scene:'cave',
      x:.4,y:.5,tx:.5,ty:.5,rank:2,radius},age,PisoCaverna.width,PisoCaverna.height);
    r.balanced();
    return r.strokes.map(([,ink,x])=>x-PisoCaverna.width/2);
  };
  const spread=frame(270);
  assert.ok(Math.min(...spread)<-38&&Math.max(...spread)>38);
  assert.ok(Math.max(...spread)>Math.max(...frame(270,38))+8);
  assert.ok(Math.max(...spread)>Math.max(...frame(0)));
  assert.ok(frame(650).length>0);
  assert.deepEqual(frame(900),[]);
});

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

test('Passagem de Cinza mantém brasas entre a partida e a chegada após o pulso',()=>{
  for(let dir=0;dir<8;dir++){
    const {s,d}=setup('M16',2,dir);
    const from={x:s.x,y:s.y};
    assert.equal(A.act(s,'av:slot:0'),d.name);
    for(let i=0;i<5;i++)A.tick(s,.1);
    const ev=A.effects(s).find(e=>e.kind==='grimPulse'&&e.art===d.action);
    assert.deepEqual(ev.departure,from);
    const r=recorder();
    fx.draw(r.ctx,ev,180,3072,2048);
    const dx=(ev.x-from.x)*3072,dy=(ev.y-from.y)*2048;
    assert.ok(Math.hypot(dx,dy)>50);
    assert.ok(r.strokes.some(([op,,x,y])=>op==='fillRect'&&
      Math.hypot(x-from.x*3072-dx*.43,y-from.y*2048-dy*.43+15)<16));
    r.balanced();
  }
});

for(const d of Object.values(G.actions).filter(d=>d.k===2)){
  test(d.id+' · conjuração, campo e pulsos nas patentes disponíveis',()=>{
    const gesture=d.newSkill?powers.pose(d.action).split('/')[1]:magic.bookGesture(d.i);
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
      if(['N2','N4','N7'].includes(d.id))s.adv.rites={floor:1,run:1,buffs:{},echoes:{hero:3},summons:{},zones:[]};
      assert.equal(A.act(s,'av:slot:0'),d.name);
      do{
        fx.fields(r.ctx,s,3072,2048);
        A.tick(s,.1);
        for(const ev of A.effects(s)){
          if(ev.art!==d.action||seen.has(ev))continue;
          seen.add(ev);
          for(const ms of [60,170,420,840])powers.drawEvent(r.ctx,ev,ms,3072,2048);
        }
      }while(s.adv.grimCasts&&s.adv.clock<20);
      assert.ok([...seen].some(ev=>ev.kind==='grimPulse'));
      assert.ok(r.strokes.length>0);
      r.balanced();
    }
  });
}
