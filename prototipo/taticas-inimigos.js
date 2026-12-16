// O navegador usa os IDs de EnemyMovementProfileSO. A estratégia só escolhe
// intenção. Colisão, alcance, telegraph e execução continuam em aventura.js.
(function(){
  'use strict';
  const matrix=globalThis.MatrizesInimigos||require('./matrizes-inimigos.js');
  const resistance=id=>matrix.profiles[matrix.species[id]]||{};
  const overrides={
    enemy_abyssal_hound:'pack_flanker',enemy_stone_rat:'swarm_erratic',
    enemy_drow_shadowblade:'circle_strafe',enemy_orc_nyx_stalker:'pack_flanker',
    enemy_blackroot_sprout:'protect_anchor',enemy_abyssal_riftstalker:'phase_short_blink',
    enemy_roost_cave_bat:'floating_orbit',enemy_ember_tick:'charge_line',
    enemy_orc_kaand_ashcaller:'retreat_and_call'
  };
  const profiles=new Map();
  function role(e,move){
    const key=e.type+'|'+move;
    if(!profiles.has(key))profiles.set(key,overrides[e.type]||move.replace(/^movement_/,''));
    return profiles.get(key);
  }
  const depth=e=>Math.min(100,Math.max(0,(e.level||1)-1));
  // O andar atual governa as decisões inclusive para invocações e espécies recorrentes.
  const leitura=andar=>Math.max(0,Math.min(1,((andar||1)-1)/100));
  // Crescimento adicional gradual, sem saltos na troca de bioma.
  function vitality(level){const n=depth({level});return n*(.9+.006*n)}
  function power(e){const n=depth(e);return n*(.16+(e.boss?.0004:.00115)*n)}
  function armor(e){return Math.floor(depth(e)/(e.boss?25:17))}
  function recovery(e,move,assisted,clock=0){
    const haste=1-depth(e)*(e.boss?.001:.0025);
    const combo=(assisted||e.enraged) ? .70 : 1;
    const speed=e.eliteAffix==='Frenzied'?1.3:e.frenzyUntil>clock?1.15:1;
    return Math.max(.55,move.recovery||0,(move.cd||1.2)*combo*haste/speed);
  }
  // Só observamos deslocamento dentro da mesma batalha. O aviso nunca acompanha o alvo.
  const deslocamentos=new WeakMap();
  function observar(s,dt,w,h){
    const a=s.adv,prev=deslocamentos.get(a);
    if(s.scene!=='cave'||a.festivalMatch||a.dead){deslocamentos.delete(a);return;}
    if(!prev||prev.floor!==a.floor||prev.run!==a.run){
      deslocamentos.set(a,{floor:a.floor,run:a.run,x:s.x,y:s.y,ox:s.x,oy:s.y,vx:0,vy:0,desde:a.clock});return;
    }
    if(!dt)return;
    const dx=(s.x-prev.x)*w,dy=(s.y-prev.y)*h;
    const passo=Math.hypot(dx,dy),peso=Math.min(1,dt*10);
    // Duas inversões no mesmo eixo revelam um vaivém. Ignorar tremores e saltos da esquiva.
    if(passo>dt*20&&passo<=dt*290){
      const eixo=Math.abs(dx)>Math.abs(dy)?'x':'y',sentido=Math.sign(eixo==='x'?dx:dy);
      if(prev.eixo!==eixo||a.clock-prev.ultima>1.6){
        prev.inversoes=0;prev.ultima=a.clock;
      }else if(prev.sentido!==sentido){
        prev.inversoes++;prev.ultima=a.clock;
      }
      prev.eixo=eixo;prev.sentido=sentido;
    }
    prev.vx=passo>dt*290?0:prev.vx*(1-peso)+dx/dt*peso;
    prev.vy=passo>dt*290?0:prev.vy*(1-peso)+dy/dt*peso;
    prev.x=s.x;prev.y=s.y;
    if(Math.hypot((s.x-prev.ox)*w,(s.y-prev.oy)*h)>=24){
      prev.ox=s.x;prev.oy=s.y;prev.desde=a.clock;
    }
  }
  function parado(a){
    const m=deslocamentos.get(a);
    return !!m&&a.clock-m.desde>=1.2;
  }
  function vaivem(a){
    const m=deslocamentos.get(a);
    const nivel=leitura(a.floor);
    return m?.inversoes>=(nivel<.15?3:2)&&a.clock-m.ultima<1.15+1.25*nivel?m.eixo:null;
  }
  function antecipar(a,duration,w,h){
    const m=deslocamentos.get(a);
    if(!m)return null;
    const speed=Math.hypot(m.vx,m.vy);
    if(speed<30)return null;
    const nivel=leitura(a.floor);
    const lead=Math.min((12+48*nivel)/speed,duration*(.18+.58*nivel));
    return {x:m.x+m.vx*lead/w,y:m.y+m.vy*lead/h};
  }
  // Durante a aproximação, cortar a rota pelo componente transversal da velocidade.
  // Nunca corrigir a mira depois de anunciar um golpe.
  function interceptar(a,e,intent,distance,range,ranged,w,h){
    const m=deslocamentos.get(a);
    if(!m||distance<=range||a.festivalMatch||e.pending||e.slow>a.clock)return 0;
    const perfil=intent.profile;
    if(/guard_stationary|treasure_idle_ambush|burrow_ambush|hazard_lure/.test(perfil))return 0;
    const transversal=((m.x-e.x)*w*m.vy-(m.y-e.y)*h*m.vx)/(distance*1280);
    const peso=ranged?.22:/flanker|blink|leaper|strafe|swarm/.test(perfil)?.74:
      /tank|slow|protect/.test(perfil)?.32:.50;
    return Math.max(-1,Math.min(1,transversal/120))*peso*leitura(a.floor);
  }
  function intervalo(e,action,assisted,a){
    const base=recovery(e,action,assisted,a.clock);
    if(a.festivalMatch||!e.level||e.illusion||action.kind===10||action.heavyPower)return base;
    const pesado=action.chargeWidth||action.sweep;
    const min=Math.max(action.recovery||0,pesado?1.1:e.boss?.78:.64);
    const nivel=leitura(a.floor);
    const ritmo=(parado(a)?(e.boss?.60:.53):.83)+.06-.14*nivel;
    return Math.min(base,Math.max(min,Math.min(base*ritmo,(e.boss?3:2.35)+.22-.42*nivel)));
  }
  function choose(e,move,set,actions,distance,reach){
    if(!['kite_ranged','caster_keep_away','retreat_and_call'].includes(role(e,move)))return;
    const first=actions[set[0]],shot=actions[set[1]];
    if(first?.kind!==0||!shot||![1,2].includes(shot.kind))return;
    if(distance<=Math.max(reach,.018)&&(e.uses||0)%2===0)return set[0];
    const special=set[2]&&actions[set[2]];
    if(special&&(e.uses||0)%3===2&&([1,2,4,10].includes(special.kind)||distance<=.07))return set[2];
    return set[1];
  }
  const chase=c=>[c.close?0:1,0];
  const circle=c=>[c.close?0:.85,c.side*(c.close?.36:.52)];
  const flank=c=>[c.close?0:c.near?1:.78,c.near?0:c.side*.61];
  const guard=c=>c.distance>.11&&!c.alert?[0,0]:chase(c);
  const ambush=c=>c.distance>.085&&!c.alert?[0,0]:chase(c);
  const keepAway=c=>{
    if(!c.ranged)return c.cooling&&c.acted&&c.distance<.055?[-.78,c.side*.28]:chase(c);
    const near=c.distance<Math.min(.085,c.range*.58);
    return [near?-.8:c.distance>c.range*.86?.9:0,c.side*(near?.32:.24)];
  };
  const tactics={
    ground_chase:chase,ground_patrol:chase,tank_slow_push:chase,
    guard_stationary:guard,protect_anchor:guard,treasure_idle_ambush:ambush,burrow_ambush:ambush,
    pack_flanker:flank,pack_leader:c=>c.cooling&&c.allies&&c.near?[-.45,0]:chase(c),
    circle_strafe:circle,floating_orbit:c=>c.ranged?keepAway(c):circle(c),
    floating_slow:c=>c.ranged?keepAway(c):chase(c),phase_short_blink:flank,
    swarm_erratic:c=>[c.close?0:.93,c.near?0:c.side*.48*Math.sin(c.time*4+c.seed)],
    kite_ranged:keepAway,caster_keep_away:keepAway,
    retreat_and_call:c=>c.cooling&&c.allies&&c.distance<.09?[-.65,c.side*.45]:keepAway(c),
    charge_line:chase,
    leaper:c=>c.cooling&&c.near?[-.42,c.side*.35]:flank(c),
    hazard_lure:c=>c.cooling&&c.distance<.075?[-.6,c.side*.2]:chase(c),
    boss_arena_control:chase,boss_phase_shift:chase
  };
  // Velocidade em pixels de piso por segundo. O herói sem modificadores anda a 121.
  // A carga de uma habilidade usa sua própria trajetória e janela de impacto.
  function speed(e,intent,pace,clock,pursuit){
    if(e.slow>clock)return 23*pace;
    const profile=intent.profile;
    const heavy=profile==='tank_slow_push'||profile==='floating_slow'||
      e.type==='enemy_gravedelver_artificer_lord'&&e.phase===2;
    const agile=profile==='leaper'||profile==='pack_flanker';
    const stride=heavy?56:agile?138:profile==='charge_line'?125:109;
    const supported=pursuit&&intent.allies&&!heavy;
    let speed=Math.min(agile?124:116,stride*pace*(supported?1.22:1));
    // Um impulso curto por ciclo, defasado por indivíduo e ausente durante o recuo.
    if(agile&&intent.forward>0&&e.next<=clock){
      const phase=(clock+Math.abs(intent.seed)*.37)%3.2;
      if(phase<.8)speed*=1+.28*Math.sin(Math.PI*phase/.8);
    }
    if(e.type==='enemy_meteor_ooze_king'&&e.boss)speed*=1+.15*(e.phase-1);
    return e.frenzyUntil>clock?Math.min(165,speed*1.3):speed;
  }
  function intent(e,move,distance,range,ranged,clock,group,duel=false,andar=e.level){
    const profile=role(e,move);
    let seed=0;for(const ch of e.id)seed=(seed*31+ch.charCodeAt(0))|0;
    const side=seed&1?1:-1;
    const ctx={distance,range,ranged,side,time:clock,seed:seed%17,near:distance<Math.max(.045,range*1.35),
      acted:!!e.uses,close:distance<=range*.88,cooling:e.next>clock,alert:e.provokedUntil>clock||e.uses>0&&e.next>clock,
      allies:!!e.pack&&group.some(o=>o!==e&&o.hp>0&&o.pack===e.pack)};
    if(e.gravityPullUntil>clock||!e.uses&&ctx.cooling&&distance<=range)
      return {forward:0,lateral:0,side,profile};
    const nivel=leitura(andar);
    // Assassinos saem da linha do contra-ataque e voltam pelo outro lado.
    if(!duel&&!ranged&&ctx.acted&&e.next-clock>.28&&distance<range*(1.1+.65*nivel)&&
        (profile==='circle_strafe'||profile==='phase_short_blink')){
      return {forward:-.18-.54*nivel,lateral:side*(e.uses%2?1:-1)*(.40+.38*nivel),
        side,profile,seed:ctx.seed,allies:ctx.allies,recuando:true};
    }
    // Após recuperar o equilíbrio, buscar o flanco. Encerrar a volta antes do novo golpe.
    if(duel&&!ranged&&ctx.acted&&e.next-clock>.28&&distance<range*2.4){
      const lateral=side*(e.uses%2?1:-1)*(.66+.32*nivel);
      return {forward:distance<range*.8?-.42:distance>range*1.25?.65:0,lateral,side,profile,seed:ctx.seed,allies:ctx.allies};
    }
    const [forward,lateral]=(tactics[profile]||chase)(ctx);
    return {forward,lateral,side,profile,seed:ctx.seed,allies:ctx.allies};
  }
  // Um efeito por família. Reaplicar renova o fim sem adiar o próximo pulso.
  const family=status=>/burn|fire/.test(status)?'fire':/poison|toxic/.test(status)?'poison':'bleed';
  function addDot(old,next,clock){
    if(!old)return next;
    const other=[];
    for(const effect of [old,...(old.other||[])]){
      if(effect.end<clock||!effect.status)continue;
      if(family(effect.status)===family(next.status)){
        next.next=Math.min(next.next,effect.next??next.next);next.end=Math.max(next.end,effect.end);
      }else other.push({status:effect.status,next:effect.next,end:effect.end,damage:effect.damage});
    }
    if(other.length)next.other=other;
    return next;
  }
  // Quem chega por trás abre um flanco em vez de empurrar quem já está
  // atacando. O produto vetorial escolhe a lateral mais próxima em pixels.
  function flancoLivre(e,group,hero,W,H,side){
    const dx=(hero.x-e.x)*W,dy=(hero.y-e.y)*H,d=Math.hypot(dx,dy);
    if(!d)return 0;
    let turn=0,nearest=54;
    for(const ally of group){
      if(ally===e||ally.sealed||ally.hp<=0)continue;
      const x=(ally.x-e.x)*W,y=(ally.y-e.y)*H;
      const ahead=(x*dx+y*dy)/d,offset=(y*dx-x*dy)/d;
      if(!(ahead>0&&ahead<d&&ahead<nearest)||Math.abs(offset)>=(ally.boss?38:26))continue;
      nearest=ahead;
      turn=Math.abs(offset)<1?side:-Math.sign(offset);
    }
    return turn;
  }
  // A ordem estável evita a troca de lado quando dois aliados se cruzam.
  // O defensor intercepta a aproximação ao conjurador e os flancos se revezam.
  function formation(e,group,hero,catalog,clock,range,ranged,base,W,H){
    if(!e.pack||e.boss||base.recuando||!base.allies||catalog[e.type].mini)return null;
    const peers=group.filter(o=>o.pack===e.pack&&o.hp>0&&!o.boss&&!o.sealed&&!o.illusion);
    if(peers.length<2)return null;
    const back=o=>/kite_ranged|caster_keep_away|retreat_and_call/.test(role(o,catalog[o.type].move||''));
    const tank=o=>/tank_slow_push|protect_anchor/.test(role(o,catalog[o.type].move||''));
    const line=peers.filter(o=>!back(o)).sort((a,b)=>Number(tank(b))-Number(tank(a))||(a.id<b.id?-1:a.id>b.id?1:0));
    const x=(hero.x-e.x)*W,y=(hero.y-e.y)*H,d=Math.hypot(x,y)||1;
    const slot=line.indexOf(e),reach=range*1280,nivel=leitura(hero.adv?.floor);
    if(back(e)){
      if(!line.length)return null;
      const ally=line[0],side=(ally.x-e.x)*W*y-(ally.y-e.y)*H*x>0?1:-1;
      if(d<64+38*nivel)return [-.84,side*(.34+.34*nivel)];
      if(ranged&&d<reach)return [d<reach*(.54+.20*nivel)?-.38:0,side*(.24+.32*nivel)];
      return [.94,side*.23];
    }
    if(slot<0||ranged||d<=reach*.87||base.profile==='guard_stationary')return null;
    if(slot===0&&line.length>1){
      const caster=peers.find(back);
      if(caster&&d>reach*1.2){
        const cx=(caster.x-hero.x)*W,cy=(caster.y-hero.y)*H;
        const turn=(cy*x-cx*y)/d;
        return [1,Math.max(-.65,Math.min(.65,turn/62))];
      }
      if(line.length>=3||tank(e))return [1,0];
    }
    const flank=slot%2?1:-1;
    const allyBusy=line.some(o=>o!==e&&o.pending&&o.pending.at>clock);
    const opening=allyBusy||e.next>clock;
    if(d<reach*1.24)return [opening?.2:1,opening?flank*.8:0];
    if(d>115+100*nivel)return [.92,flank*(.18+.36*nivel)];
    return [opening?.54:.84,flank*(opening?.82+.26*nivel:.38+.42*nivel)];
  }
  // Os dois focos ficam presos ao corpo do rei. Não ocupam vagas da população
  // nem geram XP, itens ou recompensas de chefe adicionais.
  function linked(e){
    return e.boss&&e.level===75&&e.type==='enemy_meteor_ooze_king';
  }
  function focusMask(e){
    if(!linked(e))return 0;
    return e.focusPhase===(e.meteorPhase||1)?e.focusMask:3;
  }
  function breakFocus(e,clock,side){
    const mask=focusMask(e);
    if(!(mask&side))return false;
    e.focusPhase=e.meteorPhase||1;
    e.focusMask=mask&~side;
    if(!e.focusMask){
      e.pending=null;e.contactAt=null;
      e.coreExposed=Math.max(e.coreExposed||0,clock+3);
      e.next=Math.max(e.next||0,e.coreExposed);
    }
    return true;
  }
  function armorScale(e,rank,clock){
    if(!e.boss||!e.level||e.level<=15)return 1;
    const target=e.level<=30?3:e.level<=45?5:e.level<=60?6:e.level<=75?8:e.level<=90?9:10;
    const gap=Math.max(0,target-rank);
    // Até +10, a recuperação do chefe é a oportunidade para alcançar
    // o mesmo dano mesmo com equipamento de uma região anterior.
    if(e.coreExposed>clock||e.recoverUntil>clock||e.postureStun>clock)return 1;
    return 1-Math.min(.36,gap*.055);
  }
  function summonRoom(enemies){
    let free=4;
    for(const foe of enemies)if(foe.hp>0&&!foe.sealed&&/-add\d+-\d+$/.test(foe.id))free--;
    return Math.max(0,free);
  }
  const api={leitura,interceptar,observar,parado,vaivem,antecipar,intervalo,formation,flancoLivre,speed,resistance,role,tactics,intent,choose,vitality,power,armor,recovery,addDot,
    focusMask,breakFocus,armorScale,summonRoom};
  globalThis.TaticasInimigos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
