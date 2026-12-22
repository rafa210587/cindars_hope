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

test('Sael e Gurd conservam as costuras civis na marcha armada e acertam uma vez por ataque',t=>{
  const previous=env.Grimorio;
  env.Grimorio=require('../grimorio');
  t.after(()=>{env.Grimorio=previous;});
  const H=env.HabitantesAnimados;
  for(const key of ['npc_sael','npc_gurd'])for(let dir=0;dir<8;dir++){
    const s=campaign(key),m=G.members(s)[0],theta=dir*Math.PI/4;
    tick(s);
    for(let n=0;n<20;n++){
      const actor=H.body(key,'npc',{x:0,y:0,dx:Math.cos(theta),dy:Math.sin(theta),moving:true,distance:n},H.porte(key,'town'),n/20);
      if(key==='npc_sael')actor.previewRig={study:env.SaelCamadas};
      const {opt}=env.ElencoArticulado.options(actor,null,{},()=>null);
      const raw=P.pose(opt,n),civil=actor.previewRig?env.SaelCamadas.attach(raw,actor,null):raw;
      Object.assign(m,{walk:true,dir,stride:38*(n+.5)/20,lastCombat:0});
      const armed=frame(s);
      assert.equal(armed.frameIndex,n);
      const seams=p=>Array.from(p.limbs,l=>[l.shoulder[0]-p.chest[0],l.shoulder[1]-p.chest[1]]);
      assert.deepEqual(seams(armed.pose),seams(civil),key+' '+dir+' '+n);
    }
    const bow=key==='npc_sael',r=bow?85:22;
    const foe={id:'bat',x:m.x+r*Math.cos(theta)/1536,y:m.y+r*Math.sin(theta)/1024,hp:200};
    let hits=0;
    for(let n=0;n<26;n++){
      s.adv.clock=n*.04;
      G.advance(s,.04,1,()=>true,{foes:[foe],visible:()=>true,hit:()=>{hits++;return '';}});
      if(!m.attack)continue;
      const {opt,pose}=frame(s);
      assert.equal(m.dir,dir);
      assert.equal(opt.action,bow?'shot':'light');
      assert.equal(opt.id,bow?'weapon_bow_steel':'weapon_hammer_steel');
      assert.ok(pose.limbs.every(l=>[l.hand,l.elbow,l.shoulder,l.foot].flat().every(Number.isFinite)));
    }
    assert.equal(hits,1);
  }
});
