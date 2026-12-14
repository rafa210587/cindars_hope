'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
const goal='enemy_draconic_elder',root='prototipo/evidencia/pos-correcoes/campanha-45-r',seeds=[1492271417,1377371928,1933287346,900624490];
const profiles=[{round:15,style:'espada'},{round:9,style:'arco'},{round:12,style:'magia'},{round:8,style:'híbrido'},
  {round:9,style:'arco e gelo',guard:true},{round:9,style:'gelo',guard:true},{round:12,style:'grimório e corrente',guard:true}];
function duel(profile,seed,opening){
  const raw=fs.readFileSync(root+profile.round+'/partida-final.json','utf8'),s=E.carregar('campanha',{getItem:()=>raw});
  const a=s.adv;a.world=seed;a.floor=99;s.scene='cave';delete a.visited[a.run+'-100'];A.act(s,'av:down');
  const f=a.visited[a.run+'-100'],boss=f.enemies.find(e=>e.type===goal);assert.ok(boss);
  if(process.argv.includes('--snapshot-antigo')){
    // Reproduz o contrato gravado antes da atualização, inclusive ausência do seletor de fases.
    const old=require('../evidencia/pos-correcoes/campanha-45-r16/anciao-antes.json').trials[0];
    delete boss.elderPhase;boss.hp=boss.maxHp=old.baseHp;
  }
  for(const e of f.enemies)if(e!==boss)e.sealed=true;
  const kit=profile.style==='grimório e corrente',spells=kit||['magia','gelo'].includes(profile.style),ranged=spells||profile.style.startsWith('arco');
  const distance=ranged?190:36,W=3072,H=2048;
  const start=Array.from({length:32},(_,i)=>({x:boss.x+distance*Math.cos(i*Math.PI/16)/W,y:boss.y+distance*Math.sin(i*Math.PI/16)/H})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,boss));assert.ok(start);
  Object.assign(s,start);const max=A.limits(s);s.hp=max.hp;s.energy=max.energy;s.mana=max.mana;
  a.target=boss.id;a.grace=a.clock;a.barrier=0;a.guard=0;a.cooldowns={};a.conflict=null;f.trap=false;boss.next=a.clock+opening;
  const phaseMoves=[],vitals={level:s.level,weapon:a.right,spell:a.spell,durability:a.durability[a.right],arrows:s.bag.item_ammo_arrow_wood||0};
  const began=a.clock;let first=null,health=boss.hp,phases=new Set(),starts=0,completed=0,damage=0;
  for(let i=0;i<1500&&boss.hp>0&&!a.dead;i++){
    const dx=(boss.x-s.x)*W,dy=(boss.y-s.y)*H,d=Math.hypot(dx,dy);
    if(d>distance&&d>0){const step=Math.min(d-distance,110*.05);P.move(s,s.x+step*dx/(d*W),s.y+step*dy/(d*H),f.nodes);}
    if(i%10===0){
      if(kit){
        if(!a.pendingSpell){
          A.act(s,'av:slot:0');
          for(const id of [boss.phase===2?'spell_ice_spike':'spell_fireball','spell_ice_spike','arcane_projectile']){
            if(!a.grimoire.includes(id)||(a.cooldowns[id]||0)>a.clock||s.mana<A.spellCost(s,id).mana)continue;
            A.act(s,'av:spell:'+id);A.act(s,'av:magic');break;
          }
        }
      }else if(spells||profile.style==='híbrido'||profile.style==='arco e gelo')A.act(s,'av:magic');
      if(!spells)A.act(s,'av:light');
    }
    const prev=boss.pending,phase=boss.phase,pv=s.hp;
    if(profile.guard&&prev&&prev.at>=a.clock&&prev.at-a.clock<=.12&&a.guard<=a.clock)A.act(s,'av:block');
    A.tick(s,.05);phases.add(boss.phase);
    if(boss.pending&&boss.pending!==prev){starts++;phaseMoves.push({stage:'preparo',phase:boss.phase,id:boss.pending.id,time:+(a.clock-began).toFixed(2)});}
    if(prev&&prev!==boss.pending&&a.clock>=prev.at&&boss.hp>0){completed++;phaseMoves.push({stage:'resolução',phase,id:prev.id,time:+(a.clock-began).toFixed(2)});}
    damage+=Math.max(0,pv-s.hp);if(boss.hp<health){first??=a.clock;health=boss.hp;}
  }
  return {...profile,seed,opening,...vitals,baseHp:boss.maxHp,won:boss.hp===0,dead:a.dead,time:+(a.clock-began).toFixed(2),ttk:!boss.hp?+(a.clock-first).toFixed(2):null,hpLeft:boss.hp,phases:[...phases],starts,completed,phaseMoves,damage};
}
const trials=profiles.flatMap(p=>seeds.flatMap(seed=>[0,1].map(delay=>duel(p,seed,delay))));
const summary=profiles.map(({style})=>{const t=trials.filter(x=>x.style===style),wins=t.filter(x=>x.won);
  return {style,total:t.length,wins:wins.length,kos:t.filter(x=>x.dead).length,ttk:wins.length?[Math.min(...wins.map(x=>x.ttk)),Math.max(...wins.map(x=>x.ttk))]:null,
    resolutions:[Math.min(...t.map(x=>x.completed)),Math.max(...t.map(x=>x.completed))],resolvedPhase:[...new Set(t.flatMap(x=>x.phaseMoves.filter(i=>i.stage==='resolução').map(i=>i.phase)))].sort()};});
console.log(JSON.stringify({method:'Bancada determinística isolada. Saves reais de R8/9/12/15. Quatro sementes, aberturas 0 e 1 s, entrada de ataque a cada 0,5 s e cap de 75 s. Vigor/mana/PV cheios. Arco e magia começam a 190 px; espada e híbrido a 36. Sem outros habitantes iniciais, armadilha, esquiva, bloqueio, regeneração de recursos ou consumível artificial; invocações do chefe preservadas.',summary,trials},null,2));
