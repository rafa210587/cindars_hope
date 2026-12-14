'use strict';

// Executado no navegador de teste. Só observa o mesmo tick e os impactos usados pelo jogo.
module.exports=function observe(minimumFloor=80){
  const tick=Aventura.tick,seen=new WeakSet(),rows=[];
  let lastKey='',nextSample=0,watchedKey='',lastBossHp=null;
  globalThis.pressureRows=rows;
  Aventura.tick=function(state,dt){
    const pending=state.adv?.pendingSpell,manaBefore=state.mana;
    const result=tick.call(this,state,dt),a=state.adv;
    if(state.scene!=='cave'||a.floor<minimumFloor)return result;
    const key=a.run+'-'+a.floor,foes=a.visited[key]?.enemies||[],boss=foes.find(e=>e.boss&&!e.sealed);
    if(key!==watchedKey){watchedKey=key;lastBossHp=null;}
    if(boss?.hp===0&&lastBossHp>0&&!a.dead&&!globalThis.escapeCheckpoint){
      globalThis.escapeCheckpoint={key,weapon:a.right,save:JSON.stringify(state)};
    }
    lastBossHp=boss?.hp??null;
    const row=()=>({run:a.run,floor:a.floor,clock:a.clock,hp:state.hp,vigor:state.energy,
      x:state.x,y:state.y,gHP:boss?.hp??null,weapon:a.right,dead:a.dead});
    if(pending&&AventuraDados.spells[pending.id]?.shape===2&&!a.pendingSpell){
      rows.push({...row(),kind:'fim da conjuração radial',art:pending.id,manaBefore,manaAfter:state.mana,
        reserved:pending.mana,origin:pending.origin});
    }
    if(key!==lastKey||a.clock>=nextSample){
      lastKey=key;nextSample=a.clock+1;
      const stairs=PisoCaverna.patamar('descent'),distance=e=>Math.hypot((e.x-state.x)*3072,(e.y-state.y)*2048);
      const close=foes.filter(e=>e.hp>0&&!e.sealed&&!e.neutral&&distance(e)<=160&&Aventura.sight(state,state,e));
      rows.push({...row(),kind:'posição',stairs:Math.round(distance(stairs)),near:close.length,pending:close.filter(e=>e.pending).length});
    }
    for(const ev of Aventura.effects(state)){
      if(seen.has(ev)||ev.scene!==state.scene||ev.floor!==a.floor||ev.run!==a.run)continue;
      if(ev.kind==='impact'&&ev.actor==='player'&&AventuraDados.spells[ev.art]?.shape===2){
        seen.add(ev);rows.push({...row(),kind:'impacto radial',art:ev.art,target:ev.target,damage:ev.amount});
      }
      if((ev.kind==='windup'||ev.kind==='release')&&ev.actor!=='player'){
        const foe=foes.find(e=>e.id===ev.actor);
        const mini=foe&&AventuraDados.enemies[foe.type]?.mini;
        if(foe&&(mini||ev.kind==='windup'&&(foe.boss||foe.type==='enemy_runic_warbeast'||foe.type==='enemy_construct_sentry'))){
          seen.add(ev);
          rows.push({...row(),kind:ev.kind,actor:ev.actor,creature:foe.type,art:ev.art,duration:ev.duration,enemyHP:foe.hp,
            distance:Math.hypot((ev.x-state.x)*3072,(ev.y-state.y)*2048)});
        }
      }
      if(!seen.has(ev)&&ev.kind==='release'&&ev.art==='action_ember_tick_death_pop'){
        seen.add(ev);rows.push({...row(),kind:ev.kind,art:ev.art,creature:ev.creature,actor:ev.actor,
          radius:ev.radiusPx,distance:Math.hypot((ev.x-state.x)*3072,(ev.y-state.y)*2048)});
      }
      if(seen.has(ev)||ev.target!=='player'||!['impact','deflect'].includes(ev.kind))continue;
      seen.add(ev);rows.push({...row(),kind:ev.kind,creature:ev.creature||null,actor:ev.actor,art:ev.art,damage:ev.amount||0,guarded:!!ev.guarded});
    }
    return result;
  };
};
