'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const scene=vm.createContext({ArsenalVisual:require('../arsenal-visual')});
for(const file of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado']){
  vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),scene);
}
const {GestosEquipados:G,HeroiEquipado:H}=scene,P=vm.runInContext('Piloto',scene);
const actor=()=>({clock:0,right:'weapon_sword_iron'});
function sample(a,input={}){
  const opt={id:a.right,dir:input.dir||'right'};
  const frame=H.motion(opt,{remaining:G.remaining(a),...input});
  return {opt,frame};
}
test('ameaça renova prontidão, relaxa em 4–7 s e guarda sem alterar o save',()=>{
  const a=actor();
  assert.equal(sample(a).opt.carry,'back');
  G.threat(a);
  assert.deepEqual(a,actor());
  a.clock=12;G.threat(a);
  for(const [t,value] of [[12,1],[16,1],[17.5,.5]]){
    a.clock=t;assert.equal(sample(a).opt.readiness,value);
  }
  a.clock=19.1;assert.equal(sample(a).opt.action,'store');
  G.attack(a);assert.equal(sample(a).opt.readiness,1);
  a.clock=26.6;assert.equal(sample(a).opt.carry,'back');
});
test('oito vistas preservam o ciclo da passada, a projeção da espada e os apoios no repouso',()=>{
  const a=actor();G.attack(a);
  for(const dir of P.dirs){
    const idle=P.pose(sample(a,{dir}).opt,0);
    for(let i=0;i<20;i++){
      const {opt,frame}=sample(a,{dir,walking:true,distance:3.5*i+.01});
      assert.equal(frame,i);
      const p=P.pose(opt,frame),normal=P.pose({...opt,readiness:0},frame);
      assert.ok(p.hip[1]>normal.hip[1],dir);
      assert.ok(Math.hypot(...p.blade.slice(0,2))>.65,dir+' '+i);
      if(i<12)assert.deepEqual(P.pose({...opt,action:'idle'},i).limbs.map(l=>l.foot),idle.limbs.map(l=>l.foot));
    }
  }
});
test('ações prevalecem, troca e morte limpam a pose e as famílias compartilham a prontidão',()=>{
  const a=actor();G.attack(a);
  for(const [input,action] of [[{guard:true},'guard'],[{action:'dodge'},'dodge'],[{action:'sword',recovery:.4},'light'],[{charge:{age:.2}},'heavy']]){
    const {opt}=sample(a,{age:.1,...input});
    assert.equal(opt.action,action);assert.equal(opt.readiness,action==='dodge'?1:undefined);
  }
  assert.equal(sample(a,{action:'sword',age:.41,recovery:.4}).opt.readiness,1);
  for(const id of ['weapon_sword_blackstone','weapon_bow_wood','weapon_dagger_copper']){
    a.right=id;assert.equal(G.remaining(a),-Infinity);
    G.attack(a);assert.equal(G.remaining(a),7);assert.equal(sample(a).opt.readiness,1);
  }
  a.right=actor().right;G.attack(a);a.dead=true;assert.equal(G.remaining(a),-Infinity);
});
