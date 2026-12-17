'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const scene=vm.createContext({ArsenalVisual:require('../arsenal-visual'),CorpoGolpes:require('../golpes-corporais')});
for(const file of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado'])
  vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),scene);
const P=vm.runInContext('Piloto',scene);
test('os pés passam sobre o ombro só no rolamento e voltam ao chão em oito rumos',()=>{
  for(const before of P.dirs)for(const aim of P.dirs)for(const freeDash of [true,false]){
    for(let f=0;f<16;f++){
      const opt={id:'weapon_sword_iron',dir:before,shield:true};
      const frame=scene.HeroiEquipado.motion(opt,{before,aim,freeDash,action:'dodge',remaining:7,age:.31*(f+.1)/16});
      const p=P.pose(opt,frame);
      assert.ok(p.buckler&&p.armed);
      for(const leg of p.limbs){
        assert.ok(Number.isFinite(p.headTilt));
        if(f===7||f===8)assert.equal(leg.foot[1]<p.head[1],!freeDash);
        if(f===0||f===15)assert.ok(leg.foot[1]>p.hip[1]&&p.head[1]<p.chest[1]);
      }
    }
  }
});
test('bola de fogo anima a mão e o projétil sem selo no chão',()=>{
  const art=require('../poderes-visuais'),magic=require('../magias-visuais');
  const ev={art:'spell_fireball',x:.5,y:.5,tx:.7,ty:.5};
  const release=magic.spells[ev.art][2];
  const ctx={globalAlpha:1,save(){},restore(){},fillRect(){pixels++;}};
  const tools={palette:{fire:['red','orange','yellow']},stroke(c,color,w,pts){if(w===1&&pts.length===6)arcs++;}};
  let arcs=0,pixels=0;
  for(const age of [release-80,release,release+80,release+175]){
    arcs=pixels=0;art.draw(ctx,ev,age,500,500,tools);
    assert.equal(arcs,0);assert.ok(pixels>0);
  }
});
