'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');require('../aldeia');
const base='prototipo/evidencia/pos-correcoes/campanha-45-r6/partida-final.json';
function stage(floor){
  const s=JSON.parse(fs.readFileSync(base,'utf8'));s.scene='cave';s.adv.floor=floor-1;A.act(s,'av:down');
  assert.equal(s.adv.floor,floor);
  const f=s.adv.visited[s.adv.run+'-'+floor],e=f.enemies.find(foe=>foe.boss);
  f.enemies.forEach(foe=>{if(foe!==e)foe.sealed=true;});
  s.x=e.x-.01;s.y=e.y;s.adv.target=e.id;return {s,f,e};
}
function support(withAlly,outOfRange=false){
  const {s,f,e}=stage(70);const ally=f.enemies.find(v=>v!==e);
  ally.sealed=!withAlly;ally.x=e.x+(outOfRange?.30:0);ally.y=e.y;ally.next=s.adv.clock+40;ally.hp=Math.ceil(ally.maxHp*.5);
  e.hp-=30;e.uses=1;e.next=s.adv.clock;s.adv.grace=s.adv.clock+30;
  const hpBefore=e.hp;
  for(let i=0;i<15;i++)A.tick(s,.05);
  assert.ok(A.effects(s).some(v=>v.kind==='release'&&v.art==='action_draconic_guardian_special'));
  return {withAlly,outOfRange,hpBefore,hpAfter:e.hp,allyFrenzy:ally.frenzyUntil>s.adv.clock};
}
const supportResults=[support(false),support(true),support(true,true)];
for(const r of supportResults){assert.equal(r.hpAfter,r.hpBefore);assert.equal(r.allyFrenzy,r.withAlly&&!r.outOfRange);}
function phaseCheck(){
  let {s,e,f}=stage(75);const phases=[];
  function step(n){for(let i=0;i<n;i++)A.tick(s,.125);}
  s.adv.grace=s.adv.clock+40;
  for(const fraction of [1,.65,.32]){
    e.hp=Math.floor(e.maxHp*fraction);e.next=s.adv.clock;e.uses=0;
    step(1);
    const phase=e.phase;
    if(phase>1){
      assert.equal(e.pending,null);assert.ok(e.phaseReady>s.adv.clock);
      step(7);assert.ok(!e.pending);step(1);
      assert.equal(e.phaseExposedUntil-s.adv.clock,phase===2?1.5:2);
    }
    assert.equal(e.pending.id,['','action_stone_rat_melee','action_cracked_bone_bone_swing','action_furnace_warden_thermal_pulse'][phase]);
    phases.push({phase,hp:e.hp,action:e.pending.id});
  }
  assert.equal(f.enemies.filter(v=>v.type==='enemy_cave_mite'&&v.id.startsWith(e.id+'-mite-')).length,2);
  s=JSON.parse(JSON.stringify(s));f=s.adv.visited[s.adv.run+'-75'];e=f.enemies.find(v=>v.boss);e.hp=e.maxHp;
  step(20);assert.equal(e.phase,3);assert.equal(f.enemies.filter(v=>v.id.startsWith(e.id+'-mite-')).length,2);
  return phases;
}
function unarmedMeteor(){
  const {s,e,f}=stage(75);
  s.adv.right=null;s.adv.left=null;s.adv.grace=s.adv.clock+30;
  const hits=[];
  for(let i=0;i<160&&e.hp>0;i++){
    if(i%32===0){
      s.adv.target=e.id;const hp=e.hp;
      A.act(s,'av:light');
      if(e.hp<hp)hits.push({before:hp,after:e.hp,phase:e.phase});
    }
    A.tick(s,.125);
  }
  assert.equal(e.hp,0);assert.ok(hits.some(h=>h.after>0&&h.phase===2));assert.ok(hits.some(h=>h.after>0&&h.phase===3));
  const mites=f.enemies.filter(v=>v.id.startsWith(e.id+'-mite-')).length;
  assert.equal(mites,2);return {hits,mites};
}
function win(floor){
  const {s,e}=stage(floor),xp=s.xp,loot=e.type==='enemy_draconic_guardian'?D.enemies[e.type].drop:null;
  const checkpointAtEntry=s.adv.checkpoints.includes(floor);
  assert.equal(checkpointAtEntry,floor===70);
  const before=s.bag[loot]||0,previousKills=s.adv.kills[e.type]||0;
  const down=()=>A.actions(s,'descent').find(v=>v.id==='av:down');
  assert.ok(down().disabled);
  for(let i=0;i<180&&e.hp>0;i++){
    if(i%4===0)A.act(s,'av:light');
    A.tick(s,.125);
  }
  assert.equal(e.hp,0);assert.ok(!down().disabled);assert.equal(s.adv.kills[e.type],previousKills+1);
  assert.equal(s.adv.checkpoints.filter(v=>v===floor).length,1);
  if(loot)assert.equal(s.bag[loot],before+1);
  if(floor===75){assert.equal(s.adv.carried.filter(v=>v==='life').length,1);assert.ok(s.village.unlocks.recipe_unlock_bromecian_work);}
  const beforeRestore={carried:s.adv.carried.slice(),bag:{...s.bag},xp:s.xp,kills:s.adv.kills[e.type]};
  A.act(s,'av:down');A.act(s,'av:up');const copy=JSON.parse(JSON.stringify(s));A.view(copy);
  assert.equal(copy.adv.visited[copy.adv.run+'-'+floor].enemies.find(v=>v.id===e.id).hp,0);
  assert.deepEqual({carried:copy.adv.carried,bag:copy.bag,xp:copy.xp,kills:copy.adv.kills[e.type]},beforeRestore);
  return {floor,boss:e.type,hp:e.maxHp,xpDelta:s.xp-xp,loot:loot&&s.bag[loot]-before,carried:s.adv.carried,
    checkpointAtEntry,checkpointOnReload:copy.adv.checkpoints.includes(floor),
    gateOpen:true,forgeGranted:!!s.village.unlocks.recipe_unlock_bromecian_work,reloadAndRevisit:true};
}
console.log(JSON.stringify({supportResults,meteorPhases:phaseCheck(),unarmedMeteor:unarmedMeteor(),encounters:[win(70),win(75)]},null,2));
