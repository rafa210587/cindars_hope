'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),Piso=require('../piso-caverna');
require('../aldeia');require('../mochila');
const raw=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r11/partida-final.json','utf8');
const ids=['enemy_draconic_elder','boss_vel_karaum','boss_cindrathel','boss_archivist_of_silence'];
const W=1536*Piso.escala,H=1024*Piso.escala,dt=.05;
function compare(index,startPixels,inputSeconds,recoverySeconds=0,scenario=null){
  const s=E.carregar('campanha',{getItem:()=>scenario?.raw||raw}),a=s.adv,depth=index===0?100:101;
  const initialLevel=s.level;
  if(scenario){
    a.world=scenario.seed;delete a.visited[a.run+'-'+depth];
    a.fragments=a.fragments.filter(id=>id!=='hope');a.carried=a.carried.filter(id=>id!=='hope');
    a.ending=null;a.branchDone=false;for(const id of ids)delete a.kills[id];
  }
  s.scene='cave';a.floor=depth-1;
  if(index){a.gate=true;a.checkpoints.push(101);for(const previous of ids.slice(1,index))a.kills[previous]=1;}
  // Só o cenário de acesso é preparado. O gerador produz o chefe e o kit, incluindo o espelho.
  A.act(s,index?'av:check:101':'av:down');assert.equal(a.floor,depth);
  const f=a.visited[a.run+'-'+depth],e=f.enemies.find(v=>v.type===ids[index]&&!v.sealed);
  assert.ok(e);assert.equal(e.hp,e.maxHp);
  for(const bystander of f.enemies)if(bystander!==e)bystander.sealed=true;
  f.trap=false;
  const start=Array.from({length:32},(_,k)=>({x:e.x+Math.cos(k*Math.PI/16)*startPixels/W,y:e.y+Math.sin(k*Math.PI/16)*startPixels/H})).find(p=>Piso.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
  assert.ok(start);Object.assign(s,start);
  const max=A.limits(s);s.hp=max.hp;s.energy=max.energy;s.mana=max.mana;
  a.grace=a.clock;a.barrier=0;a.guard=0;a.cooldowns={};a.target=e.id;a.conflict=null;
  e.next=a.clock+recoverySeconds;
  const startDurability=a.durability[a.right];let previous=e.hp,first=null,last=null,hits=0,damageTaken=0;
  const started=a.clock,phases=new Set([e.phase]),telegraphs=[];
  for(let i=0;i<1200&&e.hp>0&&!a.dead;i++){
    const dx=(e.x-s.x)*W,dy=(e.y-s.y)*H,d=Math.hypot(dx,dy);
    if(d>30){const step=Math.min(d-30,110*dt);Piso.move(s,s.x+dx/d*step/W,s.y+dy/d*step/H,f.nodes);}
    a.target=e.id;
    const hp=s.hp;
    if(scenario?.defend&&e.pending&&e.pending.at>=a.clock&&e.pending.at-a.clock<=.12&&a.guard<=a.clock){
      A.act(s,'av:block');
    }
    if(i%Math.round(inputSeconds/dt)===0){A.act(s,'av:magic');A.act(s,'av:light');}
    const wasPending=e.pending;
    A.tick(s,dt);
    phases.add(e.phase);if(e.pending&&e.pending!==wasPending)telegraphs.push(e.pending.id);
    damageTaken+=Math.max(0,hp-s.hp);
    if(e.hp<previous){hits++;first??=a.clock;last=a.clock;previous=e.hp;}
  }
  const seconds=n=>Number(n.toFixed(3));
  return {id:e.type,startPixels,inputSeconds,recoverySeconds,maxHp:e.maxHp,levelAtStart:initialLevel,build:[a.right,a.spell],startDurability,elapsed:seconds(a.clock-started),firstDamageToDeath:e.hp===0&&first!==null?seconds(last-first):null,damageObservations:hits,phases:[...phases],telegraphs,damageTaken,remainingBossHp:e.hp,playerDefeated:a.dead};
}
module.exports={compare};
if(require.main===module){
const trials=[.05,.5].flatMap(cadence=>[36,96].flatMap(p=>ids.map((_,index)=>compare(index,p,cadence))));
// Na cadeia real, o próximo guardião recebe dois segundos antes do seu primeiro ataque.
const chainedOpening=[2,3].map(index=>compare(index,36,.5,2));
assert.ok([...trials,...chainedOpening].every(r=>r.damageObservations>=1&&(r.firstDamageToDeath!==null||r.playerDefeated||r.elapsed>=59.9)));
console.log(JSON.stringify({method:'Simulação local em passos de 50 ms. Cópias independentes do mesmo save N56, chefe à vida cheia, mesmos equipamento, recursos e comandos. Posição inicial com visão; aproximação a 110 px/s até 30 px, magia e ataque leve quando disponíveis. Sem pausar, guardar, esquivar ou usar itens; demais criaturas iniciais isoladas, armadilha desabilitada, invocações permitidas. Tempos em segundos simulados.',trials,chainedOpening},null,2));
}
