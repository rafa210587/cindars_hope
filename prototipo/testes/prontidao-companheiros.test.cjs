'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const noop=()=>{},ctx=new Proxy({},{get:()=>noop});
const env=vm.createContext({
  PisoCaverna:require('../piso-caverna'),document:{createElement:()=>({getContext:()=>ctx})},
  ArsenalVisual:require('../arsenal-visual'),Grimorio:{allyLevel:()=>1}
});
for(const file of ['aldeia-dados','rotinas-cidade','piloto-catalogo','piloto-tecnicas','piloto-corpo','piloto-elementos','manequim','piloto-arte','elenco-articulado','habitantes-animados','gestos-equipados','grupo-campanha']){
  vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),env);
}
const G=env.GrupoCampanha,P=vm.runInContext('Piloto',env);
let sample;
vm.runInContext('Oficina',env).paint=(_,base,opt,frame)=>{sample={opt,frameIndex:frame,pose:P.pose(opt,frame)};};
function campaign(key){
  return {scene:'cave',x:.5,y:.5,village:{party:[key]},adv:{run:1,floor:1,clock:0}};
}
function frame(s){
  G.draw(ctx,G.members(s)[0],320,200,1,()=>({naturalWidth:96}),s.adv.clock);
  return sample;
}
const tick=(s,foes=[])=>G.advance(s,.04,1,()=>true,{foes,visible:()=>true,hit:()=>''});
test('aliados mantêm a identidade e a prontidão entre golpes nas oito direções',()=>{
  for(const key of Object.keys(G.pilots)){
    const s=campaign(key),m=G.members(s)[0];
    tick(s);
    const initial=frame(s).opt;
    assert.equal(initial.readiness,0);
    const foe={id:'bat',x:m.x+.01,y:m.y,hp:12};
    tick(s,[foe]);
    assert.ok(m.attack);
    assert.equal(frame(s).opt.readiness,undefined);
    s.adv.clock=1;tick(s,[foe]);
    assert.equal(m.attack,null);
    for(const walk of [false,true])for(let dir=0;dir<8;dir++){
      Object.assign(m,{walk,dir,stride:16});
      const {opt,pose,frameIndex}=frame(s);
      assert.equal(opt.action,walk?'walk':'idle');
      assert.equal(opt.readiness,1);
      assert.equal(opt.inHand,true);
      assert.equal(opt.id,initial.id);
      assert.equal(opt.shield,initial.shield);
      assert.ok(pose.limbs.every(l=>l.hand.every(Number.isFinite)));
      assert.notDeepEqual(pose.limbs.map(l=>l.foot),P.pose({...opt,readiness:0},frameIndex).limbs.map(l=>l.foot));
    }
    s.adv.clock=6.5;tick(s);assert.equal(frame(s).opt.readiness,.5);
    s.adv.clock=8;tick(s);assert.equal(frame(s).opt.readiness,0);
  }
});
test('aproximação, troca de andar e proteção usam o estado local de cada aliado',()=>{
  const s=campaign('npc_alaric'),other=campaign('npc_alaric');
  tick(s,[{id:'bat',x:.59,y:.5,hp:20}]);
  assert.equal(frame(s).opt.action,'walk');
  assert.equal(frame(s).opt.readiness,1);
  assert.equal(frame(other).opt.readiness,0);
  s.adv.floor++;tick(s);
  assert.equal(frame(s).opt.readiness,0);
  assert.ok(G.order(s,'protect'));
  assert.ok(G.intercept(s,20)<20);
  assert.equal(frame(s).opt.readiness,1);
  assert.equal(JSON.stringify(s).includes('lastCombat'),false);
});
