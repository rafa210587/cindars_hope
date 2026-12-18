'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const D=require('../aventura-dados'),A=require('../arsenal-visual');
const scene=vm.createContext({ArsenalVisual:A,CorpoGolpes:require('../golpes-corporais')});
for(const file of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado'])
  vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),scene);
const [P,T,H]=vm.runInContext('[Piloto,Tecnica,HeroiEquipado]',scene);
test('corte leve e retorno cruzam a mira no mesmo quadro por lados opostos',()=>{
  for(const dir of P.dirs){
    const opt={id:'weapon_sword_iron',dir,action:'light',contactPhase:.43};
    const frame=Math.floor(P.frames('light',opt.id)*opt.contactPhase);
    const turns=[1,2].map(comboStep=>{
      const sample=k=>P.pose({...opt,comboStep},k);
      const {dx,dy,blade}=sample(frame);
      assert.ok(dx*blade[0]+dy*blade[1]>.999);
      const side=k=>dx*sample(k).blade[1]-dy*sample(k).blade[0];
      assert.ok(side(frame-2)*side(frame+2)<0);
      return side(frame-2);
    });
    assert.ok(turns[0]*turns[1]<0);
  }
});
test('as doze famílias mudam de pose sem perder apoio, direção ou fase de contato',()=>{
  const seen=new Set();
  for(const id of Object.keys(D.weapons)){
    const family=T.family(id),keys=D.combos[family]?.keys;if(!keys)continue;
    seen.add(family);
    for(const dir of P.dirs)for(let i=1;i<keys.length;i++){
      const heavy=keys[i]==='Q',action=heavy?'heavy':'sword',comboStep=i+1,finisher=comboStep===keys.length;
      const opt={id,dir},input={action,comboStep,finisher,age:.4,recovery:1,aim:dir};
      const number=H.motion(opt,input);
      assert.equal(opt.comboStep,comboStep);assert.equal(opt.finisher,finisher);
      assert.equal(number,H.motion({id,dir},{...input,comboStep:1,finisher:false}));
      const n=P.frames(opt.action,id);
      let different=false;
      for(let frame=0;frame<n;frame++){
        const pose=P.pose(opt,frame),regular=P.pose({id,dir,action:opt.action},frame);
        for(const arm of pose.limbs){
          assert.ok(arm.hand.every(Number.isFinite),id);
          for(const end of [arm.socket,arm.wrist])
            assert.ok(Math.abs(Math.hypot(...end.map((v,j)=>v-arm.joint[j]))-10)<.001,id);
        }
        if(pose.joined){
          const [a,b]=pose.limbs;
          assert.ok(Math.abs(Math.hypot(...a.wrist.map((x,k)=>x-b.wrist[k]))-pose.gripDistance)<.001,id);
        }
        if(frame===0||frame===n-1)assert.deepEqual(pose.hip,regular.hip);
        if(pose.chest.some((x,k)=>Math.abs(x-regular.chest[k])>=2))different=true;
        const geo=H.geometry({art:id,kind:heavy?'heavy':'light',x:.5,y:.5,comboStep,finisher},dir,(frame+.1)/n,1280,720);
        const step=P.rootStep(opt,frame);
        assert.equal(geo.x,640+(pose.limbs[1].hand[0]+step[0])*(42/66));
      }
      assert.ok(different,id+' '+dir);
    }
  }
  assert.equal(seen.size,12);
});
test('cancelamento não desenha rastro nem flecha',()=>{
  for(const projectile of [true,false])A.trail(null,{cancelled:true,projectile,flight:{}},100,1280,720);
});

