'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
const source=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r10/partida-final.json','utf8');
function restore(raw){const s=E.carregar('campanha',{getItem:()=>raw});assert.ok(s);return s;}
function clone(s){
  let raw=null;
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  // Slot novo e independente da revisão já aberta por este objeto.
  const independent=JSON.parse(JSON.stringify(s));
  assert.ok(E.salvar(independent,'teste',storage),'gravação da cópia');
  return restore(raw);
}
const bosses=s=>A.view(s).enemies.filter(e=>e.boss).map(e=>e.type);
const floor=s=>s.adv.visited[s.adv.run+'-'+s.adv.floor];
function enter(s,n){s.scene='cave';s.adv.floor=n-1;A.act(s,'av:down');assert.equal(s.adv.floor,n);}
const down=s=>!A.actions(s,'descent').find(r=>r.id==='av:down').disabled;
const D=require('../aventura-dados'),responses=[];
function react(s,type){
  const a=s.adv,e=floor(s).enemies.find(e=>e.type===type&&e.hp>0);
  a.grace=a.clock;
  if(s.energy<A.dodgeCost(s)+4)A.act(s,'av:breathe');
  for(let i=0;i<300&&!a.dead;i++){
    const telegraph=A.view(s).enemies.find(foe=>foe.id===e.id)?.pending;
    if(telegraph&&telegraph.at-a.clock<=.32&&telegraph.at>a.clock){
      a.heading=e.x>s.x?'left':'right';
      const answer=A.act(s,'av:dodge');
      assert.ok(a.grace>a.clock,type+' · '+answer);
      const pv=s.hp,remaining=telegraph.at-a.clock;
      for(let t=0;t<remaining+.05;t+=.05)A.tick(s,.05);
      assert.ok(!a.dead,type+' · resposta ao aviso');
      assert.equal(s.hp,pv,type+' · PV durante a liberação');
      responses.push({type,move:telegraph.id,answer,remainingSeconds:+remaining.toFixed(2),hpBefore:pv,hpAfter:s.hp});
      return;
    }
    if(i%16===0&&s.energy>=A.dodgeCost(s)+4)A.act(s,'av:light');
    A.tick(s,.05);
  }
  assert.fail('Nenhum aviso com oportunidade de resposta · '+type);
}
function fight(s,type){
  const a=s.adv,f=floor(s),e=f.enemies.find(v=>v.type===type&&v.hp>0&&!v.sealed);
  assert.ok(e,'oponente aberto '+type);
  for(const v of f.enemies)if(!v.boss)v.sealed=true;
  s.x=e.x;s.y=e.y;a.target=e.id;a.right='weapon_sword_mithril';
  assert.ok(A.sight(s,s,e),'posição do chefe acessível '+type);
  react(clone(s),type);
  // Desfecho isolado: o dano e a distribuição de recompensas passam pelo combate público.
  // A prova de reação acima começa com os PV reais do chefe em outra cópia.
  e.hp=1;
  const priorKills=a.kills[type]||0;
  for(let i=0;i<960&&e.hp>0&&!a.dead;i++){
    if(i%4===0){if(type!=='enemy_draconic_elder')A.act(s,'av:magic');A.act(s,'av:light');}
    if(s.energy<10)A.act(s,'av:breathe');
    A.tick(s,.125);
  }
  assert.equal(e.hp,0,type);assert.equal(a.kills[type],priorKills+1);return e;
}
const s=restore(source);enter(s,95);assert.equal(bosses(s).length,0);assert.ok(s.adv.checkpoints.includes(95)&&down(s));
enter(s,100);const elder='enemy_draconic_elder';assert.deepEqual(bosses(s),[elder]);assert.equal(down(s),false);
const xp=s.xp,level=s.level,scales=s.bag.item_material_wyrmling_scale||0;
const enemyLevel=floor(s).enemies.find(e=>e.type===elder).level;
const expectedXp=Math.round(D.enemies[elder].xp*Math.max(.25,Math.min(2,1+.08*(enemyLevel-level)))*(1+(s.adv.meals?.xp?.value||0)));
fight(s,elder);
const credited=s.xp-xp+Array.from({length:s.level-level},(_,i)=>A.nextXp(level+i)).reduce((a,b)=>a+b,0);
assert.equal(credited,expectedXp);assert.equal(s.bag.item_material_wyrmling_scale-scales,1);
assert.ok(s.adv.gate&&s.village.unlocks.recipe_unlock_meteoric_work&&down(s));
const missing=clone(s);missing.adv.fragments=missing.adv.fragments.filter(v=>v!=='life');assert.equal(down(missing),false);
A.act(missing,'av:down');assert.equal(missing.adv.floor,100);
A.act(s,'av:down');assert.deepEqual(bosses(s),['boss_vel_karaum']);
const revisit=clone(s),victoryTotals=t=>[t.level,t.xp,t.adv.points,t.bag.item_material_wyrmling_scale,t.adv.kills[elder]];
A.act(revisit,'av:up');assert.equal(revisit.adv.floor,100);assert.equal(floor(revisit).enemies.find(e=>e.type===elder).hp,0);
A.act(revisit,'av:down');assert.equal(revisit.adv.floor,101);assert.deepEqual(victoryTotals(revisit),victoryTotals(s));
const oldLeader=JSON.parse(JSON.stringify(floor(s).enemies.find(v=>v.type==='boss_vel_karaum')));
fight(s,'boss_vel_karaum');assert.deepEqual(bosses(s),['boss_cindrathel']);
const cindrathel=floor(s).enemies.find(e=>e.type==='boss_cindrathel');
assert.ok(cindrathel.next<=s.adv.clock||cindrathel.pending,'Cindrathel pode iniciar a preparação ao ser liberado');
const mirror=cindrathel.mirrorBuild;assert.ok(mirror);
const retry=clone(s);retry.adv.dead=true;A.act(retry,'av:respawn');
retry.scene='cave';
A.act(retry,'av:check:101');assert.deepEqual(bosses(retry),['boss_cindrathel']);
s.adv.slots.fill(null);s.adv.right='weapon_bow_basic';assert.deepEqual(floor(clone(s)).enemies.find(e=>e.type==='boss_cindrathel').mirrorBuild,mirror);
fight(s,'boss_cindrathel');assert.deepEqual(bosses(s),['boss_archivist_of_silence']);
const blind=clone(s);floor(blind).enemies.find(v=>v.type==='boss_archivist_of_silence').phase=3;
assert.deepEqual(A.view(blind).hiddenHUD,['minimap','bossHp','damage']);blind.adv.dead=true;assert.deepEqual(A.view(blind).hiddenHUD,[]);
fight(s,'boss_archivist_of_silence');assert.deepEqual(bosses(s),[]);assert.deepEqual(s.adv.carried,['hope']);
s.scene='town';A.act(s,'av:integrate:hope');assert.ok(s.adv.fragments.includes('hope'));
const outcomes=[];
for(const choice of ['protect','seal','use']){
  const t=clone(s),a=t.adv,points=a.points;
  A.act(t,'av:ending:'+choice);assert.ok(!a.ending);A.act(t,'av:confirmEnding');assert.equal(a.ending,choice);assert.equal(a.points,points+1);
  A.act(t,'av:confirmEnding');assert.equal(a.points,points+1);
  a.dead=true;A.act(t,'av:respawn');A.act(t,'av:ithryndor');
  if(choice==='protect'){assert.ok(a.branchDone);t.scene='cave';A.act(t,'av:check:101');assert.equal(a.floor,101);assert.deepEqual(bosses(t),[]);}
  else {
    assert.deepEqual(bosses(t),['boss_ithryndor']);
    const legacy=clone(t);floor(legacy).enemies.push({...oldLeader,id:'old-active-prelude',hp:17});
    const migrated=clone(legacy);assert.deepEqual(bosses(migrated),['boss_ithryndor']);
    assert.equal(floor(migrated).enemies.find(v=>v.id==='old-active-prelude').hp,17);
    const final=fight(t,'boss_ithryndor');assert.ok(a.branchDone);assert.deepEqual(bosses(t),[]);if(choice==='seal')assert.equal(final.phase,1);
  }
  const resumed=clone(t);assert.ok(resumed.adv.branchDone&&resumed.adv.ending===choice);assert.deepEqual(bosses(resumed),[]);
  outcomes.push({choice,completed:true,repeatedPrelude:false});
}
console.log(JSON.stringify({source:'R10/partida-final',combat:'Reação em cópia com PV integrais; golpe final em cópia separada com chefe a 1 PV.',responses,floor95:{guardian:false,checkpoint:true},floor100:{level,enemyLevel,baseXp:D.enemies[elder].xp,expectedXp,credited,scales:1,forge:true,lockedWithoutLife:true,revisitPaidAgain:false},sequence:['Vel-Karaum','Cindrathel','Archivist'],mirror,hudRestoredOnKO:true,outcomes},null,2));
