'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura'),piso=require('../piso-caverna'),rolls=require('../encontros-caverna');
function generate(depth,world){
  const s={scene:'cave',hp:100};
  av.init(s);Object.assign(s.adv,{floor:depth,world,run:1});av.view(s);
  return {s,f:s.adv.visited['1-'+depth]};
}
test('eixos e larguras crescem juntos, preservando a planta normalizada e o alcance físico',()=>{
  assert.ok(Math.abs(piso.width/(1536*2.3)-1.15)<1e-9);
  assert.ok(Math.abs(piso.height/(1024*2.3)-1.15)<1e-9);
  assert.equal(piso.combatTile,32);
  const {f}=generate(1,713);
  assert.equal(f.layout,39638177);
  assert.equal(f.terrain.mine.cell,16);
});
test('100 mil layouts com rolagens independentes, sem altar repetido nem piso mínimo de extras',t=>{
  const expected={lake:12,camp:12,anvil:9.6,pack:12,vein:12,garden:14.4,wall:16,crystal:9.6,remains:9.6,
    cart:8,spring:12,cursed:6.4,nest:9.6,eggs:8,statue:6.4,unstable:9.6,tomb:4.8,spores:12,oil:8};
  const counts={},altars=[0,0,0],gods={};
  let empty=0;
  for(let layout=0;layout<100000;layout++){
    const items=rolls.discoveries(layout,'stone');
    if(!items.length)empty++;
    const seen=new Set();
    let extras=0;
    for(const {type,god} of items){
      if(type==='altar'){
        assert.ok(god!=='Anya'&&!seen.has(god));
        seen.add(god);gods[god]=(gods[god]||0)+1;
      }else{
        if(type!=='lake')extras++;
        counts[type]=(counts[type]||0)+1;
      }
    }
    assert.ok(extras<=4&&seen.size<=2);
    altars[seen.size]++;
  }
  assert.ok(empty>0&&Object.keys(gods).length===11&&gods.Thoren>1.6*gods.Selen);
  for(const [i,n] of [40,42,18].entries())assert.ok(Math.abs(altars[i]/1000-n)<.5);
  // O teto compartilhado de quatro reduz levemente as frequências finais.
  for(const [type,chance] of Object.entries(expected))assert.ok(Math.abs(counts[type]/1000-chance)<.65,type);
  t.diagnostic(JSON.stringify({altars,counts,empty}));
});
test('descobertas e atalhos nascem em solo livre e persistem sem recomposição',()=>{
  let walls=0;
  // No andar 11 deste mundo a primeira base da parede cortaria o corredor.
  const narrow=249778665;
  for(const depth of [1,11,26,41,56,71,73,86,100,101])for(const world of depth===11?[45,713,narrow]:[45,713]){
    const {s,f}=generate(depth,world);
    if(world===narrow){
      const wall=f.discoveries.find(p=>p.type==='wall');
      assert.ok(wall,'atalho ausente no corredor estreito');
      assert.deepEqual([wall.x*1536,wall.y*1024],[1284,552],'a parede deve usar a posição alternativa');
    }
    const expected=depth>=100||f.enemies.some(e=>e.boss)?[]:rolls.discoveries(f.layout,f.terrain.mine.theme);
    assert.deepEqual(f.discoveries.map(({type})=>type),expected.map(p=>p.type));
    for(const p of f.discoveries){
      assert.equal(p.kind,'discovery');assert.equal(p.used,false);
      assert.equal(piso.clear(p.x,p.y,f.nodes),!piso.footprint(p),p.type);
      assert.ok(piso.clear(p.x,p.y+42/piso.height,f.nodes),p.type);
      assert.ok(piso.escadas.every(q=>Math.hypot((p.x-q.x)*piso.width,(p.y-q.y)*piso.height)>240));
      if(p.type==='wall'){
        walls++;
        assert.ok(piso.clear(p.dest.x,p.dest.y,f.nodes));
        assert.equal(rolls.visible(f.terrain.mine,p,p.dest),false);
      }
      p.used=true;
    }
    const saved=JSON.parse(JSON.stringify(s));
    av.view(saved);
    assert.deepEqual(saved.adv.visited['1-'+depth].discoveries,f.discoveries);
    delete f.discoveries;
    av.view(s);assert.equal(f.discoveries,undefined);
  }
  assert.ok(walls>0);
});
