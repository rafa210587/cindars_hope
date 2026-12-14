'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
const checkpoint=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r12/antes-da-escolha.json','utf8');
const restore=raw=>E.carregar('campanha',{getItem:()=>raw});
function reload(state){
  let raw;assert.ok(E.salvar(JSON.parse(JSON.stringify(state)),'teste',{getItem:()=>null,setItem:(_,v)=>{raw=v;}}));
  return restore(raw);
}
const floor=(s,n)=>s.adv.visited[s.adv.run+'-'+n];
let s=restore(checkpoint);
assert.ok(!s.adv.ending);
E.dispatch(s,'av:ending:seal');E.dispatch(s,'av:confirmEnding');
const msg=E.dispatch(s,'av:ithryndor');
assert.match(msg,/cerimonial/);
const e=floor(s,101).enemies.find(v=>v.type==='boss_ithryndor');
assert.equal(e.maxHp,32);assert.ok(!s.adv.branchDone);
s.x=e.x;s.y=e.y;s.adv.target=e.id;
const phases=new Set();
for(let i=0;i<100&&e.hp>0;i++){A.tick(s,.1);phases.add(e.phase||1);A.act(s,'av:light');}
assert.equal(e.hp,0);assert.ok(s.adv.branchDone);assert.deepEqual([...phases],[1]);
s=reload(s);assert.ok(s.adv.branchDone);
const base=s.adv.barrier;
s.scene='town';const victoryXp=s.xp;
assert.equal(A.actions(s,'shrine').some(v=>v.id==='av:ithryndor'),false);
E.dispatch(s,'av:ithryndor');assert.equal(s.scene,'town');assert.equal(s.xp,victoryXp);
s.scene='town';E.dispatch(s,'av:aftermath');
assert.equal(s.adv.barrier,base+30);assert.ok(s.adv.sealNext);
s=reload(s);E.dispatch(s,'av:aftermath');assert.equal(s.adv.barrier,base+30);
function enter(n){s.scene='cave';E.dispatch(s,'av:check:'+n);assert.equal(s.adv.floor,n);}
assert.equal(floor(s,90).trap,false);enter(90);
assert.ok(s.adv.sealNext,'o andar já desarmado não pode gastar a neutralização');
s=reload(s);assert.ok(s.adv.sealNext);
assert.equal(floor(s,95).trap,true);enter(95);assert.equal(floor(s,95).trap,false);assert.equal(s.adv.sealNext,false);
function stepOnMechanism(){
  const trap=A.view(s).trap;assert.ok(trap,'mecanismo físico no snapshot');
  s.x=trap.x;s.y=trap.y;s.adv.grace=s.adv.clock;
  return A.stepTrap(s);
}
const shield=s.adv.barrier;assert.equal(stepOnMechanism(),'');assert.equal(s.adv.barrier,shield);
assert.equal(floor(s,85).trap,true);enter(85);assert.equal(floor(s,85).trap,true);
const hp=s.hp;assert.match(stepOnMechanism(),/disparou/);assert.equal(s.hp,hp);
const absorbed=shield-s.adv.barrier;assert.ok(absorbed>0);
enter(95);assert.equal(floor(s,95).trap,false);
s.scene='farm';const day=s.day;E.dispatch(s,'v:bed:sleep');assert.equal(s.day,day+1);
s.scene='town';E.dispatch(s,'av:aftermath');assert.ok(s.adv.sealNext);assert.equal(s.adv.barrier,base+60-absorbed);
console.log(JSON.stringify({scenario:'Checkpoint real antes da escolha, transições por ações do domínio em cópia',ceremonialHp:e.maxHp,phases:[...phases],branchRestored:true,barrierPerDay:30,sameDaySecondGrant:0,spentOnDisarmed90:false,disarmed95:true,steppingOn95DidDamage:false,unaffected85:true,steppingOn85SpentBarrier:absorbed,steppingOn85DidHpDamage:false,reloadedCharge:true,nextDayRenewed:true},null,2));
