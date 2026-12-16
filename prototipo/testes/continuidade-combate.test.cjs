'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const data=require('../aventura-dados'),moves=require('../golpes-corporais');
const scene=vm.createContext({ArsenalVisual:require('../arsenal-visual'),CorpoGolpes:moves});
for(const file of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado'])
  vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),scene);
const {GestosEquipados:G,HeroiEquipado:H}=scene;
const [P,catalog]=vm.runInContext('[Piloto,Mostruario.slots.weapons]',scene);
const weapons=Object.keys(data.weapons).filter(id=>id!=='weapon_tool_shovel');
function sample(id,dir,input={}){
  const opt={id,dir,shield:true};
  const frame=H.motion(opt,{remaining:7,...input});
  return [opt,P.pose(opt,frame)];
}
function check(id,p){
  assert.ok(p.armed||p.handCarry,id);
  assert.equal(!!p.buckler,!catalog[id].two,id);
  assert.ok(!p.block&&!p.shot&&!p.aim,id);
  const [l,r]=p.limbs;
  for(const arm of p.limbs){
    assert.ok(arm.hand.every(Number.isFinite));
    for(const pt of [arm.socket,arm.wrist])
      assert.ok(Math.abs(Math.hypot(...pt.map((v,i)=>v-arm.joint[i]))-10)<.001,id);
  }
  if(catalog[id].two&&!p.dual&&!p.bow){
    assert.ok(p.joined,id);
    assert.ok(Math.abs(Math.hypot(...l.wrist.map((v,i)=>v-r.wrist[i]))-p.gripDistance)<.001,id);
  }
  if(p.cross){
    assert.ok(p.bolt);
    assert.ok(Math.abs(l.hand[0]-p.stockGap*p.dx-r.hand[0])<=1.01);
    assert.ok(Math.abs(l.hand[1]-p.stockGap*(p.dy*.55+p.stockPitch)-r.hand[1])<=1.01);
  }
}
test('porte equipado em cada quadro de impulso e das quatro esquivas, oito rumos',()=>{
  assert.deepEqual(Object.keys(catalog).sort(),weapons.slice().sort());
  for(const id of weapons)for(const [i,dir] of P.dirs.entries()){
    const actor={right:id,clock:0};G.threat(actor);assert.equal(G.remaining(actor),7);
    for(const turn of [-1,0,2,4,6])for(let f=0;f<16;f++){
      const [o,p]=sample(id,dir,{action:'dodge',age:.31*(f+.1)/16,freeDash:turn<0,
        aim:P.dirs[(i+Math.max(0,turn))%8],before:dir});
      assert.ok(P.evasions[o.action]);check(id,p);
    }
    const [,civil]=sample(id,dir,{action:'dodge',age:.1,remaining:-Infinity});
    assert.ok(!civil.armed&&!civil.handCarry);
  }
});
test('pulo livre, salto, arrancada e giro mantêm os apoios sem guarda ou disparo indevido',()=>{
  for(const id of weapons)for(const dir of P.dirs){
    for(const jumpPhase of [0,.16,.49,.82,1]){
      const [o,p]=sample(id,dir,{jumpPhase});check(id,p);
      if(jumpPhase===.49)assert.ok(o.lift>23);
      if(jumpPhase===0||jumpPhase===1)assert.equal(o.lift,0);
    }
    for(const key of ['leap_attack','battle_dash','whirl_cut']){
      const skill='skill_melee_'+key,m=moves.moves[skill];
      for(const age of [0,m.prep,(m.prep+m.contact)/2,m.contact,m.end-.01,m.end]){
        const [o,p]=sample(id,dir,{skill,age,pose:{dir}});check(id,p);
        if(key==='leap_attack'&&age===(m.prep+m.contact)/2)assert.ok(o.lift>28);
        if(age===m.end)assert.equal(o.readiness,1);
      }
    }
  }
  const tool={right:'weapon_tool_shovel',clock:1};G.threat(tool);assert.equal(G.remaining(tool),-Infinity);
});
