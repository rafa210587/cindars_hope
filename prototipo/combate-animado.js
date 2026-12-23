/* Apresentação em coordenadas do mundo. A física, seleção de alvo e dano pertencem à Aventura. */
(function () {
  'use strict';
  const escala=globalThis.EscalaCriaturas||(typeof require==='function'?require('./escala-criaturas.js'):null);
  const hostile=globalThis.PoderesMonstros||(typeof require==='function'?require('./poderes-monstros.js'):null);
  const TAU = Math.PI * 2;
  const sat = n => Math.max(0,Math.min(1,n));
  const lerp = (a,b,t) => a+(b-a)*t;
  const ease = t => 1-(1-t)**3;
  const palette = {
    steel:['#71534e','#d19f71','#fff1b8'],fire:['#991f31','#fa6525','#ffdf78'],
    ice:['#31598a','#63c7df','#e4ffff'],storm:['#6555a0','#a9a8ff','#fffacc'],
    venom:['#455c36','#9bb94e','#d9ed81'],arcane:['#5c408c','#af75ed','#f8d7ff'],
    life:['#337866','#7ddcb1','#f5ffbd'],ward:['#325991','#76b5dd','#d5f5fe'],
    shadow:['#3e304b','#916394','#dbc3da'],blood:['#6f243b','#df6571','#ffe4ca'],
    earth:['#755237','#ba9259','#eed49a']
  };
  const motifs=['fire','ice','storm','venom','arcane','life','shadow','earth','steel','blood','ward','shield-front','shield-side','shield-back','summon'];
  const fxTexture=typeof Image==='function'?new Image():null;
  if(fxTexture)fxTexture.src='arte/combate-efeitos.png';
  function stamp(ctx,kind,x,y,size,phase){
    const row=motifs.indexOf(kind);
    if(row<0||!fxTexture?.complete||!fxTexture.naturalWidth)return false;
    const i=Math.min(5,Math.floor(sat(phase)*6)),w=Math.round(size);
    ctx.drawImage(fxTexture,i*32,row*32,32,32,Math.round(x-w/2),Math.round(y-w/2),w,w);
    return true;
  }
  function drawShield(ctx,dir,progress){
    const face=dir.includes('up')?'shield-back':dir.includes('down')?'shield-front':'shield-side';
    return stamp(ctx,face,6,1,24,Math.min(1,progress*9));
  }
  function element(art='',native=''){
    const key=(art+' '+native).toLowerCase();
    if(art==='voidWyrmBreathBeam')return 'shadow';
    if(/lightning|shock|thunder|electric|storm/.test(key))return 'storm';
    if(/ice|gelo|gelid|frost|chill|freeze|cold/.test(key))return 'ice';
    if(/fire|flame|chama|burn|senya|ember|lava/.test(key))return 'fire';
    if(/poison|toxic|spore|venom|slowing_sigils/.test(key))return 'venom';
    if(/heal|cura|anya|kit_emergencia|breath|camp|irrigador/.test(key))return 'life';
    if(/ward|barrier|guard|block|deflect/.test(key))return 'ward';
    if(/blood|bleed|wound/.test(key))return 'blood';
    if(/shadow|void|abyss|silence/.test(key))return 'shadow';
    if(/arcane|magic|rupture|spell|wand|staff/.test(key))return 'arcane';
    if(/stone|mine|physical_bomb|bomba|earth/.test(key))return 'earth';
    return 'steel';
  }
  function shape(art='',native){
    if(/chain|lightning/.test(art))return 'chain';
    if(/toxic_cloud|slowing_sigils|campo_seguro/.test(art))return 'field';
    if(/barrier|ward/.test(art))return 'ward';
    if(/heal|anya_echo|kit_emergencia|last_breath/.test(art))return 'heal';
    if(/nova|rupture|whirl|grito/.test(art)||native===2)return 'nova';
    if(/cone|chama_breve/.test(art)||native===1)return 'cone';
    if(/rajada|multishot/.test(art))return 'fan';
    if(/bow|ranged|arrow/.test(art))return 'arrow';
    if(/campo|survival|crafting|repair|marked_prey/.test(art)&&!/bomba/.test(art))return 'rune';
    if(/spear/.test(art))return 'thrust';
    if(/hammer|shovel/.test(art))return 'crush';
    if(/melee|axe|sword|dagger|unarmed/.test(art))return 'slash';
    return 'bolt';
  }
  function stroke(ctx,color,width,points){
    if(!points.length)return;
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.stroke();
  }
  function poly(ctx,color,points){
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();ctx.fill();
  }
  function oval(ctx,x,y,rx,ry,color,width=0){
    ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);
    if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
    else{ctx.fillStyle=color;ctx.fill();}
  }
  function diamond(ctx,x,y,size,color){
    poly(ctx,color,[[x,y-size],[x+size*.56,y],[x,y+size],[x-size*.56,y]]);
  }
  function burst(ctx,x,y,p,cols,spread=24,seed=0){
    const r=ease(p)*spread;ctx.save();ctx.globalAlpha*=1-p;
    for(let i=0;i<8;i++){
      const a=i*TAU/8+.15*Math.sin(i*3+seed),dx=Math.cos(a),dy=Math.sin(a)*.82;
      const size=(i%3+1)*(1-p)+1;
      stroke(ctx,cols[i%2+1],size,[[x+dx*(r-3),y+dy*(r-3)],[x+dx*(r+3),y+dy*(r+3)]]);
    }
    ctx.restore();
  }
  const byState=new WeakMap();
  function longEffect(ev){
    return ev.projectile||ev.art==='spell_minor_heal'||ev.evolution==='pierce';
  }
  function frame(s,time){
    let f=byState.get(s.adv);
    if(!f){f={time:-1,events:[],motion:new Map()};byState.set(s.adv,f);}
    if(f.time===time)return f;
    const now=Date.now();f.time=time;f.now=now;
    if(f.sample!==s.adv.clock){f.sample=s.adv.clock;f.sampleAt=now;}
    f.clock=s.adv.clock+Math.min(.15,Math.max(0,(now-f.sampleAt)/1000));
    f.events=(globalThis.Aventura?.effects(s)||[]).filter(ev=>!ev.cancelled&&ev.scene===s.scene&&ev.floor===s.adv.floor&&ev.run===s.adv.run&&now-ev.at<(longEffect(ev)?3500:1400));
    if(f.scope!==s.adv.run+'-'+s.adv.floor){f.motion.clear();f.scope=s.adv.run+'-'+s.adv.floor;}
    return f;
  }
  const attackTypes = [['slash','bite','claw','slam','thrust'],['bow','throw','whip'],['cast','nova'],['nova','scream','slam'],['buff','rise'],['rise','slam'],['leap','claw'],['blink','slash'],['cleave','slash','bite'],['slam','nova'],['summon','cast'],['charge','thrust'],['cast','whip']];
  const fallback=[
    [/dragon|wyvern|wyrm/,'gen_dragon_elder'],[/archivist|lich/,'gen_lich'],[/ooze|slime/,'gen_slime_green'],
    [/construct|golem|sentinel/,'gen_stone_golem'],[/skeleton|undead|bone/,'gen_skeleton_knight'],
    [/fung|spore|plant/,'gen_mushroom_bulwark'],[/insect|mite|larv|beetle/,'gen_beetle'],
    [/bat|moth/,'gen_cave_bat'],[/abyss|void|aberr/,'gen_void_aberration'],
    [/goblin|ogre|orc/,'gen_goblin'],[/beast|wolf|hound/,'gen_dark_hound'],[/spirit|wraith/,'gen_wraith']
  ];
  function artBase(e,atlas){
    const stem=e.sprite?.split('/').pop().replace(/\.png$/,'')||e.type.replace(/^(enemy_|boss_)/,'');
    const base='foe/'+stem;
    if(atlas[base]||atlas[base+'_idle']||atlas[base+'_walk'])return base;
    const relative={enemy_draconic_ashspitter:'foe/sulfur_wyrmling',enemy_draconic_void_wyrm:'foe/corrupt_pseudowyrm'}[e.type];
    if(relative&&atlas[relative])return relative;
    const tag=stem+' '+(globalThis.AventuraDados?.enemies[e.type]?.faction||'');
    return 'foe/'+(fallback.find(([pattern])=>pattern.test(tag))?.[1]||(e.boss?'gen_cave_troll':'gen_bandit'));
  }
  function attackPose(atlas,base,action,kind,first){
    const exact=/atk_(\w+)/.exec(action?.name||'')?.[1];
    const options=[exact,...(attackTypes[kind]||attackTypes[0])];
    for(const suffix of options){if(suffix&&atlas[base+'_atk_'+suffix])return base+'_atk_'+suffix;}
    return first[base]||null;
  }
  // Atlas horizontal de quatro células, com o mesmo pivô nas poses da mordida.
  const biteTexture=typeof Image==='function'?new Image():null;
  if(biteTexture)biteTexture.src='arte/rot-beetle-mordida.png';
  const monsterNames=['ember_hound','crystal_hound','abyssal_hound','cave_bat','roost_cave_bat','nyx_moth','gloom_moth','icebound_sentinel','drow_shadow_warden'];
  const monsterTexture=typeof Image==='function'?new Image():null;
  if(monsterTexture)monsterTexture.src='arte/combate-monstros.png';
  function biteFrame(preparing,phase){
    if(preparing)return phase<.24?0:1;
    return phase<.32?2:phase<.83?3:0;
  }
  function footprint(form,ex,ey,tx,ty,W,H){
    if(form===4||form===10)return null;
    const destination=[1,2,3,5,6,7,9,11].includes(form),radius=form===9?.11:.075;
    return {x:(destination?tx:ex)*W,y:(destination?ty:ey)*H,rx:radius*1280,ry:radius*1280};
  }
  const warningFinal='#fff4bd';
  function projectileGuide(ctx,s,e,W,H,p,urgent,action){
    const q=e.pending,x=e.x*W,y=e.y*H,dx=q.x*W-x,dy=q.y*H-y;
    const aim=Math.atan2(dy,dx),reach=Math.max(140,Math.hypot(dx,dy)+48);
    const count=action.projectiles||1,spread=(count-(q.remaining??count)-(count-1)/2)*.09;
    for(const offset of q.volley||[spread]){
      const ux=Math.cos(aim+offset),uy=Math.sin(aim+offset);
      let len=reach;
      const sight=globalThis.Aventura?.sight;
      if(sight&&!sight(s,e,{x:(x+ux*reach)/W,y:(y+uy*reach)/H})){
        let lo=0,hi=reach;
        for(let i=0;i<6;i++){
          const mid=(lo+hi)/2;
          if(sight(s,e,{x:(x+ux*mid)/W,y:(y+uy*mid)/H}))lo=mid;else hi=mid;
        }
        len=lo;
      }
      const tx=x+ux*len,ty=y+uy*len;
      hostile.trail(ctx,x,y,tx,ty,p,0,urgent,hostile.style(q.id,q.element,e.type).colors);
    }
  }
  function groundSeal(ctx,area,progress,color,active,urgent=false){
    if(!area)return;
    const {x,y,rx,ry}=area;
    hostile.boundary(ctx,x,y,rx,ry,sat(progress),active?color+'80':color,urgent);
  }
  function drawBeam(ctx,x,y,tx,ty,width,progress,voidBreath=false,urgent=false){
    hostile.trail(ctx,x,y,tx,ty,progress,width,urgent,hostile.style(voidBreath?'void':'steel').colors);
  }
  function phaseRend(ctx,x,y,tx,ty,width,p,active){
    const dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1;
    const point=(along,across)=>[x+dx*along-dy/len*across,y+dy*along+dx/len*across];
    ctx.save();if(active)ctx.globalAlpha*=1-p;
    const strip=[point(0,width),point(1,width),point(1,-width),point(0,-width)];
    poly(ctx,'#71479742',strip);stroke(ctx,'#bfa2d9',1,[...strip,strip[0]]);
    const tip=active?1:.15+.85*p;
    const split=[point(0,0),point(.34*tip,-width*.25),point(.47*tip,width*.2),point(.76*tip,-width*.16),point(tip,0)];
    stroke(ctx,'#432658',active?7:4,split);stroke(ctx,active?'#fff0ff':'#dcaff8',active?3:1.5,split);
    ctx.restore();
  }
  function tentacle(ctx,x,y,tx,ty,width,p,active){
    const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy)||1;
    const nx=-dy/length,ny=dx/length;
    drawBeam(ctx,x,y,tx,ty,width,p,true);
    const reach=active?Math.min(1,(1-p)*1.4):.15+.12*p;
    const points=[];
    for(let i=0;i<=10;i++){
      const t=i/10;
      const bend=Math.sin(t*Math.PI*2+p*3)*Math.sin(t*Math.PI)*width*.52;
      points.push([x+dx*t*reach+nx*bend,y+dy*t*reach+ny*bend]);
    }
    stroke(ctx,'#30243c',7,points);stroke(ctx,'#ad7aa6',4,points);
    for(let i=2;i<points.length;i+=2){
      const [cx,cy]=points[i];
      ctx.fillStyle='#f5c5cd';ctx.fillRect(Math.round(cx+nx),Math.round(cy+ny),2,2);
    }
  }
  function groundCone(ctx,x,y,dx,dy,range,color,progress,urgent){
    const length=Math.hypot(dx,dy)||1,ux=dx/length,uy=dy/length;
    const pt=(forward,side)=>[x+ux*forward-uy*side,y+uy*forward+ux*side];
    const far=8+.32*range;
    if(progress==null)progress=1;
    for(const side of [-1,1])hostile.trail(ctx,...pt(0,side*8),...pt(range,side*far),progress,0,urgent,hostile.style(color==='#a8ce73'?'poison':'fire').colors);
    hostile.trail(ctx,...pt(range,-far),...pt(range,far),progress,0,urgent);
  }
  function swordArc(ctx,x,y,tx,ty,radius,progress,reverse,urgent=false){
    const aim=Math.atan2(ty-y,tx-x);
    for(let j=0;j<=12;j++){
      const a=aim+Math.PI*(j/12-.5)*(reverse?-1:1);
      ctx.fillStyle=urgent?warningFinal:j/12<progress?'#eacbff':'#a693bd';
      ctx.fillRect(Math.round(x+Math.cos(a)*radius),Math.round(y+Math.sin(a)*radius),3,2);
    }
  }
  function rootTendrils(ctx,x,y,progress,gripped){
    const reach=gripped?8:22-11*progress;
    const curl=gripped?2+Math.sin(progress)*1.5:progress*5;
    for(const side of [-1,1]){
      const points=[[x+side*(reach+6),y+3],[x+side*(reach+2),y+2],[x+side*reach,y-1],[x+side*(reach-3),y-1-curl]];
      stroke(ctx,'#463124',4,points);stroke(ctx,'#b59252',2,points);
      stroke(ctx,'#8faa52',2,[[x+side*(reach+2),y+2],[x+side*(reach+5),y-2]]);
    }
  }
  function litanySeal(ctx,x,y,r,p,active){
    groundSeal(ctx,{x,y,rx:r,ry:r},p,'#b791dc',active);
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2+Math.PI/4,ux=Math.cos(angle),uy=Math.sin(angle);
      const inset=active?r*(1-p)*.6:r*.63;
      const cx=x+ux*inset,cy=y+uy*inset;
      stroke(ctx,p*4>=i?'#f5e6ff':'#806e93',2,[[cx-3*uy,cy+3*ux],[cx+3*ux,cy+3*uy],[cx+3*uy,cy-3*ux]]);
    }
  }
  // A criatura já saiu da lista de vivos. O aviso e o evento de explosão
  // são as únicas fontes deste desenho, sem criar outro inimigo no mapa.
  const tickBlast='action_ember_tick_death_pop';
  function drawDeathBurst(ctx,x,y,released,p,art,motion,ratio){
    const spores=art==='sporeCrawlerPop';
    const tick=art===tickBlast,id=spores?'enemy_spore_crawler':tick?'enemy_ember_tick':'enemy_blackstone_thrall';
    const pose=[tick||spores?5:6,released?8:0],look=tick||spores?motion?.look:null;
    const tex=globalThis.LotesIso?.tile(id,pose,look?.dir||'downRight',art,{progress:p});
    if(!tex)return;
    ctx.save();ctx.translate(x,y);
    if(released)ctx.globalAlpha*=Math.min(1,(1-p)*3);
    globalThis.CriaturasAnimadas.draw(ctx,tex,id,pose,look?.facing??1,escala.altura(id)*ratio);
    ctx.restore();
  }
  function flameWall(ctx,line,W,H,t){
    const x=line.x*W,y=line.y*H,tx=line.tx*W,ty=line.ty*H;
    const n=Math.ceil(Math.hypot(tx-x,ty-y)/6)||1;
    ctx.save();ctx.globalAlpha*=sat((line.end-t)*4);

    for(let i=0;i<=n;i++){
      const u=i/n,a=x+(tx-x)*u,b=y+(ty-y)*u;
      const phase=Math.floor(t*10)*.63+i*1.7,h=16+6*Math.sin(phase),lean=4*Math.cos(phase*.7);
      poly(ctx,'#e65324cc',[[a-5,b+2],[a+lean,b-h],[a+4,b+2]]);
      diamond(ctx,a,b-h*.26,h*.42,'#ffce5a');
      if((i+Math.floor(t*7))%4===0)diamond(ctx,a-lean,b-h-4,2,'#fff4ab');
    }
    ctx.restore();
  }
  function drawGuardians(ctx,s,t,W,H,height=42){
    globalThis.EscolasEfeitos?.drawFamiliars?.(ctx,s,W,H);
    if(!s.adv||s.adv.dead)return;
    const f=frame(s,t);
    for(const ev of f.events){
      if(!ev.ally&&ev.rank>=2&&(ev.kind==='grim'||ev.kind==='magic')){
        const id=ev.kind==='grim'?globalThis.Grimorio?.actions?.[ev.art]?.id:ev.art;
        if(id&&(ev.kind==='grim'||globalThis.AparicoesVaalara?.gods[id]))
          globalThis.AparicoesVaalara?.draw(ctx,id,s.x*W,s.y*H,f.now-ev.at,height,ev.rank);
      }
      if(ev.rank===3&&!ev.ally)continue;
      if(ev.kind!=='grimPulse'||ev.code!=='C24'||ev.ally&&ev.ally!==s.village?.party?.[0])continue;
      const owner=ev.ally?ev:s;
      globalThis.GrimorioEfeitos?.guardianBehind(ctx,owner.x*W,owner.y*H,f.now-ev.at,ev.rank||1);
    }
  }
  // drawGround roda após os atores. Os pilares devem ficar sob o elenco inteiro.
  function drawPillars(ctx,s,t,W,H){
    const f=frame(s,t);
    for(const ev of f.events)if(ev.kind==='release'&&ev.art==='action_mirror_golem_melee'){
      hostile.release(ctx,ev,f.now-ev.at,W,H);
    }
  }
  function drawGround(ctx,s,v,t,W,H){
    if(!s.adv)return;
    const f=frame(s,t),catalog=globalThis.AventuraDados;
    ctx.save();
    if(s.adv.rootUntil>f.clock)rootTendrils(ctx,s.x*W,s.y*H,f.clock*7,true);
    for(const line of v?.hazards||[])if(line.art==='pyromancerWall'&&line.end>f.clock)
      flameWall(ctx,line,W,H,f.clock);
    for(const e of v?.enemies||[])if(e.gravityPullUntil>f.clock&&e.gravityRadiusPx){
      const x=e.x*W,y=e.y*H,r=e.gravityRadiusPx;
      hostile.boundary(ctx,x,y,r,r,.5,'#b098ee');
      for(let i=0;i<18;i++){
        const q=1-(f.clock*1.3+i/18)%1,a=i*2.4+f.clock*3;
        diamond(ctx,x+Math.cos(a)*q*r,y+Math.sin(a)*q*r,2+q,i%2?'#e2caff':'#a286f4');
      }
    }
    for(const blast of v?.blasts||[]){
      if(blast.kind==='meteor'){
        const h=100*sat(blast.remaining/(blast.duration||.8));
        stroke(ctx,'#be88f7',4,[[blast.x*W+h*.4+9,blast.y*H-h-22],[blast.x*W+h*.4,blast.y*H-h]]);
        diamond(ctx,blast.x*W+h*.4,blast.y*H-h,8,'#fff2d1');
      }
      const radius=blast.radiusPx||v.blastRadius;
      if(blast.art==='blackstoneBurst'||blast.art===tickBlast||blast.art==='sporeCrawlerPop')
        drawDeathBurst(ctx,blast.x*W,blast.y*H,false,sat(1-blast.remaining/blast.duration),blast.art,f.motion.get(blast.id),v.actorRatio||1);
      const urgent=blast.remaining<=.18;
      ctx.save();ctx.globalAlpha*=urgent?.68:.39;
      groundSeal(ctx,{x:blast.x*W,y:blast.y*H,rx:radius,ry:radius},1-blast.remaining/(blast.duration||.8),blast.art==='sporeCrawlerPop'?'#a4ea76':blast.art==='blackstoneBurst'?'#d293ee':'#ff9962',false,urgent);
      ctx.restore();
    }
    for(const ev of f.events){
      if(ev.kind!=='release'||(ev.art!=='blackstoneBurst'&&ev.art!==tickBlast&&ev.art!=='sporeCrawlerPop'))continue;
      const p=(f.now-ev.at)/(ev.art===tickBlast?globalThis.LotesIso?.duration('enemy_ember_tick',ev.art)||285:450);
      if(p>=0&&p<1)drawDeathBurst(ctx,ev.x*W,ev.y*H,true,p,ev.art,f.motion.get(ev.actor),v?.actorRatio||1);
    }
    for(const e of v?.enemies||[]){
      if(!e.pending||e.pending.cancelled||e.pending.at<s.adv.clock)continue;
      const action=catalog?.enemyActions[e.pending.id]||{},kind=e.pending.form??action.kind??0;
      const duration=e.pending.duration||Math.max(.25,Math.min(2,action.windup||.5)),p=sat(1-(e.pending.at-f.clock)/duration);
      const urgent=e.pending.at-f.clock<=Math.min(.18,duration*.4);
      ctx.save();ctx.globalAlpha*=urgent?.68:.39;
      const ox=e.x*W,oy=e.y*H;

      if(action.debuff?.includes('root')||Array.isArray(action.statuses)&&action.statuses.some(id=>id.includes('root')))
        rootTendrils(ctx,e.x*W,e.y*H,p,false);
      const area=footprint(kind,e.x,e.y,e.pending.x,e.pending.y,W,H);
      if(e.pending.areas?.length){
        const tint=palette[e.pending.element]||palette.steel;
        for(const a of e.pending.areas){
          const x=a.x*W,y=a.y*H,r=a.radiusPx;
          groundSeal(ctx,{x,y,rx:r,ry:r},p,e.pending.pressure?tint[1]:'#cc9af9',false,urgent);
        }
        ctx.restore();continue;
      }
      if(e.pending.bonePads){
        for(const pad of e.pending.bonePads){
          const x=pad.x*W,y=pad.y*H;
          hostile.glyph(ctx,hostile.style('bone'),x,y-4);
          for(const side of [-1,1]){
            const px=x+side*3;
            stroke(ctx,'#e6dcc6',2,[[px+side*2,y],[px,y-2-5*p]]);
          }
        }
      }else if(e.pending.broodOpening){
        const x=e.x*W,y=e.y*H,r=15+14*ease(p);
        const color=e.type==='enemy_fungal_patriarch'?'#ede7bb':'#e0e5a1';
        hostile.boundary(ctx,x,y,r,r*.46,p,color,urgent);
        for(const side of [-1,1]){
          const px=Math.round(x+side*r*.86),py=Math.round(y-r*.28-4*p);
          ctx.fillStyle=color;ctx.fillRect(px,py,2,2);
        }
      }else if(e.pending.volley){
        projectileGuide(ctx,s,e,W,H,p,urgent,action);
      }else if(e.pending.id==='riftPounce'||e.pending.id==='phaseBackstab'){
        const x=e.pending.x*W,y=e.pending.y*H,r=e.pending.radiusPx;
        groundSeal(ctx,{x,y,rx:r,ry:r},p,e.pending.id==='phaseBackstab'?'#a7dbe5':'#cc8dc7',false);
        const h=5+8*p;
        stroke(ctx,'#352640',5,[[x-3,y-h],[x+2,y-2],[x-2,y+2],[x+3,y+h]]);
        stroke(ctx,'#e7b5e6',2,[[x-3,y-h],[x+2,y-2],[x-2,y+2],[x+3,y+h]]);
      }else if(e.pending.id==='doomVerse'){
        const x=e.pending.x*W,y=e.pending.y*H,r=e.pending.radiusPx;
        groundSeal(ctx,{x,y,rx:r,ry:r},p,'#d29ee6',false);
        for(const [i,id] of e.pending.voices.entries()){
          if(!v.enemies.some(voice=>voice.id===id))continue;
          const angle=(i/3-.25)*TAU;
          diamond(ctx,x+Math.cos(angle)*r*.68,y+Math.sin(angle)*r*.68,2+2*p,'#edd4ed');
        }
      }else if(e.pending.id==='dreadHymn'||e.pending.id==='huskPulse'){
        const x=e.pending.x*W,y=e.pending.y*H,r=e.pending.radiusPx;
        const hymn=e.pending.id==='dreadHymn',color=hymn?'#a8c6e7':'#cf9acb';
        groundSeal(ctx,{x,y,rx:r,ry:r},p,color,false);
        if(!hymn){
          for(let i=0;i<6;i++){
            const a=i*TAU/6,inside=r*(.65-.43*p),dx=Math.cos(a),dy=Math.sin(a);
            stroke(ctx,color,2,[[x+dx*r,y+dy*r],[x+dx*inside-dy*4,y+dy*inside+dx*4]]);
          }
        }
      }else if(e.pending.id==='echoWail'){
        const x=e.pending.x*W,y=e.pending.y*H,r=e.pending.radiusPx;
        groundSeal(ctx,{x,y,rx:r,ry:r},p,'#a9cee8',false,urgent);
      }else if(e.pending.id==='acolyteVoidLitany'){
        litanySeal(ctx,e.pending.x*W,e.pending.y*H,e.pending.radiusPx,p,false);
      }else if(e.pending.id==='lurkerGrasp'){
        tentacle(ctx,e.x*W,e.y*H,e.pending.x*W,e.pending.y*H,e.pending.beamWidth,p,false);
      }else if(e.pending.id==='reaverPhaseRend'){
        phaseRend(ctx,e.x*W,e.y*H,e.pending.x*W,e.pending.y*H,e.pending.chargeWidth,p,false);
      }else if(e.pending.lanes){
        for(const line of e.pending.lanes)drawBeam(ctx,line.x*W,line.y*H,line.tx*W,line.ty*H,e.pending.beamWidth||8,p,false,urgent);
      }else if(e.pending.beamWidth||e.pending.chargeWidth){
        drawBeam(ctx,ox,oy,e.pending.x*W,e.pending.y*H,e.pending.beamWidth||e.pending.chargeWidth,p,e.pending.id==='voidWyrmBreathBeam',urgent);
      }else if(e.pending.radiusPx){
        const {x,y,radiusPx}=e.pending;
        if(e.pending.safeRadiusPx){
          const safe=e.pending.safeRadiusPx;
          hostile.boundary(ctx,x*W,y*H,safe,safe,p,'#97eed0');
          hostile.boundary(ctx,x*W,y*H,radiusPx,radiusPx,p,'#ab82cd',urgent);
          for(let i=0;i<8;i++){
            const a=TAU*i/8,r=radiusPx-(radiusPx-safe)*p,dx=Math.cos(a),dy=Math.sin(a);
            const end=Math.max(safe,r-6);
            stroke(ctx,'#cbb3e7',2,[[x*W+dx*r,y*H+dy*r],[x*W+dx*end,y*H+dy*end]]);
          }
        }else if(e.pending.id?.startsWith('school_')){
          const mark=hostile.style(e.pending.id,e.pending.element,e.type);
          ctx.save();ctx.globalAlpha=Math.min(1,ctx.globalAlpha*1.85);
          hostile.boundary(ctx,x*W,y*H,radiusPx,radiusPx,p,mark.colors[3],urgent);
          for(let i=0;i<4;i++){
            const a=i*TAU/4+Math.PI/4;
            const d=radiusPx*(.51+.13*Math.sin(p*9+i));
            hostile.glyph(ctx,mark,x*W+d*Math.cos(a),y*H+d*Math.sin(a),1,0,i%2);
          }
          ctx.restore();
        }else groundSeal(ctx,{x:x*W,y:y*H,rx:radiusPx,ry:radiusPx},p,e.pending.gatePhase?'#ad88d9':'#d9b59e',false,urgent);
        if(e.pending.landing){
          const dest=e.pending.landing;
          hostile.trail(ctx,x*W,y*H,dest.x*W,dest.y*H,p,0,urgent,hostile.style('echo').colors);
          hostile.boundary(ctx,dest.x*W,dest.y*H,16+p*2,8+p,p,'#98e1d3');
        }
        if(e.pending.id==='heraldRift'){
          const cx=x*W,cy=y*H,r=radiusPx*(.38+.58*p);
          const seam=[[cx-r*.64,cy+r*.70],[cx-r*.24,cy+r*.12],[cx-r*.04,cy+r*.22],
            [cx+r*.08,cy-r*.18],[cx+r*.31,cy-r*.07],[cx+r*.62,cy-r*.72]];
          stroke(ctx,'#291a40',4+p*2,seam);stroke(ctx,'#daa3fa',1.5,seam);
        }else if(e.pending.id==='gateTentacles'){
          for(let i=0;i<4;i++){
            const a=i*TAU/4+.35,dx=Math.cos(a),dy=Math.sin(a),cx=x*W,cy=y*H,r=radiusPx;
            stroke(ctx,'#b795cd',2,[[cx+dx*r,cy+dy*r],[cx+dx*r*.66-dy*5,cy+dy*r*.66+dx*5],
              [cx+dx*r*(.52-.3*p),cy+dy*r*(.52-.3*p)]]);
          }
        }else if(e.pending.id==='heraldInversion'){
          for(let i=0;i<4;i++){
            const a=i*TAU/4+p,dx=Math.cos(a),dy=Math.sin(a),cx=x*W+dx*radiusPx*.73,cy=y*H+dy*radiusPx*.73;
            stroke(ctx,'#bdabe2',2,[[cx+dx*4+dy*5,cy+dy*4-dx*5],[cx,cy],[cx-dx*4+dy*5,cy-dy*4-dx*5]]);
          }
        }
        if(e.pending.id==='ashStorm'){
          for(let i=0;i<10;i++){
            const angle=i*2.4+p*1.8,r=radiusPx*(.25+(i%4)*.18);
            ctx.fillStyle=i%2?'#af9580':'#e1c5a6';
            ctx.fillRect(Math.round(x*W+r*Math.cos(angle)),Math.round(y*H+r*Math.sin(angle)-p*6),3,2);
          }
        }
      }else if(e.pending.sweepPx)swordArc(ctx,ox,oy,e.pending.x*W,e.pending.y*H,e.pending.sweepPx,p,e.pending.id==='shadowDance'?e.pending.returnSwing:e.pending.follow,urgent);
      else if(e.pending.conePx)groundCone(ctx,ox,oy,(e.pending.x-e.x)*W,(e.pending.y-e.y)*H,e.pending.conePx,e.pending.element==='poison'?'#a8ce73':'#ffb36f',p,urgent);
      else if(kind===1||kind===2)projectileGuide(ctx,s,e,W,H,p,urgent,action);
      else if((kind===0&&action.range>0)||kind===8){
        // A mordida e a sequência acertam em torno da criatura, inclusive atrás.
        const r=kind===0?action.range*(globalThis.PisoCaverna?.combatTile||32)*1.2:.075*1280;
        const a=Math.atan2(e.pending.y*H-oy,e.pending.x*W-ox);
        hostile.trail(ctx,ox,oy,ox+Math.cos(a)*r,oy+Math.sin(a)*r,p,0,urgent);
      }
      else if([3,5,6,7,9,11].includes(kind))groundSeal(ctx,area,p,palette[element(e.pending.id,action.element)][1],false,urgent);
      if(!e.pending.volley&&!e.pending.beamWidth&&!e.pending.chargeWidth&&[5,6,7,11].includes(kind)){
        hostile.trail(ctx,ox,oy,e.pending.x*W,e.pending.y*H,p,0,urgent);
      }
      ctx.restore();
    }
    for(const ev of f.events){
      const age=f.now-ev.at;if(age<0||age>420)continue;
      const col=palette[element(ev.art,ev.element)],p=age/420;
      if(ev.kind==='release'){
        const area=footprint(ev.form,ev.x,ev.y,ev.tx,ev.ty,W,H);
        if(ev.radiusPx&&area)area.rx=area.ry=ev.radiusPx;
        if(ev.art==='riftPounce'||ev.art==='phaseBackstab')groundSeal(ctx,{x:ev.tx*W,y:ev.ty*H,rx:ev.radiusPx,ry:ev.radiusPx},p,'#cc8dc7',true);
        else if(ev.art==='echoWail')groundSeal(ctx,area,p,'#a9cee8',true);
        else if(ev.art==='acolyteVoidLitany')litanySeal(ctx,ev.tx*W,ev.ty*H,ev.radiusPx,p,true);
        else if(ev.art==='lurkerGrasp')tentacle(ctx,ev.x*W,ev.y*H,ev.tx*W,ev.ty*H,ev.beamWidth,p,true);
        else if(ev.art==='reaverPhaseRend')phaseRend(ctx,ev.x*W,ev.y*H,ev.tx*W,ev.ty*H,ev.chargeWidth,p,true);
        else if(ev.lanes||ev.beamWidth||ev.chargeWidth||ev.sweepPx)continue;
        else if(ev.art==='sparkBreath'){
          const angle=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W),ux=Math.cos(angle),uy=Math.sin(angle);

          for(let i=0;i<9;i++){
            const forward=ev.conePx*Math.min(1,p*1.8)*(.45+.55*((i*7)%9)/8);
            const side=(i%3-1)*(.7+.2*(i%2))*(8+.32*forward);
            diamond(ctx,ev.x*W+ux*forward-uy*side,ev.y*H+uy*forward+ux*side,Math.max(1,3*(1-p)),i%2?'#ffe19a':'#ed914d');
          }
        }else if(ev.conePx)continue;
        else if([3,5,6,7,9,11].includes(ev.form))groundSeal(ctx,area,p,col[1],true);
      }else if(ev.kind==='magic'){
        const release=globalThis.MagiasVisuais?.spells[ev.art]?.[2]||0;
        if(age<release)continue;
        const type=powers?.profiles[ev.art]?.motion||shape(ev.art,ev.form),d=catalog?.spells[ev.art]||catalog?.skills[ev.art]||{};
        if(type==='nova'||type==='rupture'){
          const radius=ev.radiusPx??Math.max(.13,(d.radius||1)*.06)*1280;
          groundSeal(ctx,{x:ev.x*W,y:ev.y*H,rx:radius,ry:radius},p,col[1],true);
        }else if(type==='cone'){
          // Igual à seleção do feitiço: projeção positiva e meia-largura crescente.
          groundCone(ctx,ev.x*W,ev.y*H,(ev.tx-ev.x)*W,(ev.ty-ev.y)*H,ev.reachPx||(d.range||4)*.07*1280,col[1]);
        }
      }
    }
    for(let zone=s.adv.zone;zone;zone=zone.parallel){
      if(zone.floor!==s.adv.floor||zone.end<s.adv.clock)continue;
      const p=1-sat(zone.next-s.adv.clock),status=zone.art&&powers?.profiles[zone.art]?.family||element(zone.status||'poison');
      groundSeal(ctx,{x:zone.x*W,y:zone.y*H,rx:zone.radius*1280,ry:zone.radius*1280},p,palette[status][1],true);
    }
    ctx.restore();
  }
  function effectDelay(events,ev){
    if(ev.resolved||ev.delay||ev.kind!=='impact'||ev.actor!=='player'||!globalThis.ArsenalVisual)return ev.delay||0;
    if(!ev.art?.startsWith('weapon_')&&ev.art!=='unarmed')return 0;
    const swing=events.findLast(hit=>(hit.kind==='heavy'||hit.kind==='light')&&hit.art===ev.art&&hit.target===ev.target&&Math.abs(hit.at-ev.at)<40);
    if(!swing)return 0;
    const arsenal=globalThis.ArsenalVisual;
    return arsenal.impactTime(ev.art,swing.kind==='heavy',swing.fromDraw,swing.flightSpeed)/arsenal.swingRate(swing);
  }
  // O pivô das duas silhuetas fica nos pés. A linha visual é menor que o
  // alcance de um ataque e não interfere na seleção, na IA ou no movimento.
  function overlap(s,e,W,H,height){
    if(s.scene!=='cave'||s.hp<=0||e.dead||e.neutral)return false;
    const dy=(e.y-s.y)*H;
    return dy>-36&&dy<height*.9&&Math.abs((e.x-s.x)*W)<8+height*.34;
  }
  function rim(ctx,color,scale=1){
    // A sombra do Canvas segue o alfa do quadro final. O raio é em pixels
    // de tela, inclusive quando a câmera usa zoom fracionário.
    const zoom=Math.abs(ctx.getTransform?.()?.a||1)/scale;
    ctx.shadowColor=color;
    ctx.shadowBlur=Math.max(2,Math.min(7,zoom*2.6));
    ctx.shadowOffsetX=ctx.shadowOffsetY=0;
  }
  function heroRim(ctx,s,v,W,H){
    if(!v?.enemies?.some(e=>overlap(s,e,W,H,escala.altura(e.type))))return false;
    ctx.save();rim(ctx,'#ffefb4',W/1536);
    return true;
  }
  function footArc(ctx,x,y,r,color){
    ctx.beginPath();ctx.ellipse(x,y+.5,r,r*.32,0,.24,Math.PI-.24);
    ctx.strokeStyle='#150f21cc';ctx.lineWidth=2.5;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
  }
  // Acentos locais de leitura no piso de cada bioma. Flash e execução têm prioridade.
  const clarosNoSolo=new Set(['enemy_kobold_scout','enemy_verdant_mite','enemy_spore_imp','enemy_mycobulwark','enemy_mirrorfin_shoal']);
  const escurosNoSolo=new Set(['enemy_abyssal_hound','enemy_abyssal_riftstalker','enemy_nyx_shade_elemental','enemy_corrupted_lich_shard','enemy_void_husk']);
  // Espaço para a oscilação acima do pivô, sem mover a barra a cada quadro.
  const elevacaoExtra={enemy_nyx_shade_elemental:8,enemy_corrupt_pseudowyrm:8,enemy_corrupted_lich_shard:6,enemy_draconic_void_wyrm:6};
  let ampliador;
  function acabamento(ctx,f,id,tex,height){
    if(f.study)return tex;
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='low';
    if(!ctx.filter||ctx.filter==='none'){
      if(escurosNoSolo.has(id))ctx.filter='brightness(1.16) saturate(1.06)';
      else if(clarosNoSolo.has(id))ctx.filter='contrast(1.14)';
    }
    // Uma superfície reutilizada, sem ler os pixels da GPU. Só ampliar quando
    // o zoom final exceder a resolução da pose individual de 160 × 160.
    if(tex?.width!==160||typeof document==='undefined')return tex;
    const reference=tex.bodyHeight||globalThis.FichasCriaturas?.[id]?.[1];
    const m=ctx.getTransform?.();
    if(!reference||!m||height*Math.hypot(m.c,m.d)<2.30*reference)return tex;
    if(!ampliador){
      const cv=document.createElement('canvas');cv.width=cv.height=320;
      ampliador=cv.getContext('2d');ampliador.imageSmoothingEnabled=false;
    }
    ampliador.clearRect(0,0,320,320);ampliador.drawImage(tex,0,0,320,320);
    const frame=ampliador.canvas;
    frame.bodyHeight=reference;frame.singlePose=true;frame.authoredSides=tex.authoredSides;
    return frame;
  }
  // Sopro em pixels locais. O tempo do release move o fogo mesmo quando
  // a pose da boca é mantida. A frente alcança o alvo no primeiro contato.
  const flames=[];
  function drawBreath(ctx,unit,distance,progress){
    const frame=Math.min(47,Math.floor(48*sat(progress)));
    let c=flames[frame];
    if(!c){
      c=document.createElement('canvas');c.width=68;c.height=40;
      const g=c.getContext('2d'),p=frame/48;
      const colors=['#b93518','#e24a0a','#ff7913','#ffaf18','#ffdb36','#fff882','#ffffd8'];
      const tail=Math.max(0,(p-.70)*260);
      const heat=Math.max(0,1-Math.max(0,p-.69)*4.1);
      for(let x=0;x<62&&heat>0;x++){
        const u=x/60,phase=x*.29-frame*.84;
        const bend=u*(2*Math.sin(phase*.61)+Math.sin(phase*1.45));
        const wave=Math.sin(phase)+.53*Math.sin(phase*1.83);
        const radius=(2+u*(10+wave*2.7+2*Math.sin(frame*.87)))*Math.min(1,(62-x)/9)*heat;
        const center=20+bend;
        for(let y=Math.floor(center-radius-3);y<=center+radius+3;y++){
          const ridge=Math.sin(y*1.7+phase*.78)*u;
          const front=tail+ridge*6;
          if(x<front)continue;
          const v=Math.abs(y-center+ridge)/(radius+.1)+u*.12;
          const q=Math.floor(6.9-6.6*v+.65*Math.sin(phase+y*.7)-Math.max(0,p-.68)*7);
          if(q<0)continue;
          g.fillStyle=colors[Math.min(q,6)];g.fillRect(x,y,1,1);
        }
      }
      // Faíscas ultrapassam a língua principal e esfriam separadamente.
      for(let i=0;i<24;i++){
        const age=(frame+i*7)%15;
        if(frame-age>31||age>frame+4)continue;
        const x=8+(i*13%28)+age*(2+i%3);
        const y=20+(i%2?1:-1)*(3+(i*17%8)+age*.45)+Math.sin(age+i)*2;
        g.fillStyle=colors[Math.max(0,5-Math.floor(age*.4))];
        g.fillRect(x,Math.round(y),age<7?2:1,1);
      }
      flames[frame]=c;
    }
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(c,0,-20*unit,68*Math.min(2.2*unit,distance/58),40*unit);
  }
  function drawEnemy(ctx,s,v,t,e,x,y,height,W,H,atlas,first,drawSprite,shadow){
    const f=frame(s,t),now=f.now,base=artBase(e,atlas),mode=globalThis.AventuraDados?.enemies[e.type]?.move||'';
    if(f.study)t/=1000;
    let m=f.motion.get(e.id);
    if(!m){m={x:e.x,y:e.y,facingX:e.x,lastMove:-100,stride:0,facing:e.x>s.x?-1:1,phase:Math.abs(e.id.length*7+Math.floor(e.x*17))};f.motion.set(e.id,m);}
    if(Math.abs(m.x-e.x)+Math.abs(m.y-e.y)>.00002){
      m.travelLook=globalThis.CriaturasAnimadas?.direction?.((e.x-m.x)*W,(e.y-m.y)*H,m.travelLook);
      const travel=Math.hypot((e.x-m.x)*W,(e.y-m.y)*H);
      if(t>m.lastMove&&t-m.lastMove<.13){
        m.speed=.7*(m.speed||0)+.3*travel/(t-m.lastMove);
      }else m.speed=0;
      m.lastMove=t;
      m.stride+=travel;
      if(Math.abs(e.x-m.facingX)*W>=1){m.facing=e.x>m.facingX?1:-1;m.facingX=e.x;}
      m.x=e.x;m.y=e.y;
    }
    // A animação de caminhada permanece durante o intervalo entre atualizações
    // discretas da posição; evita alternar para repouso a cada outro quadro.
    const moving=t-m.lastMove<.13,release=f.events.findLast(ev=>ev.actor===e.id&&ev.kind==='release'&&now-ev.at<(globalThis.IsoCriaturas?.duration(e.type,ev.art)??(ev.art==='mirrorRiposte'||ev.art==='mirrorReturn'?200:(globalThis.ArsenalVisual?.enemyDuration(globalThis.AventuraDados?.enemyActions?.[ev.art])||400))));
    const impact=f.events.findLast(ev=>ev.target===e.id&&ev.kind==='impact'&&now-ev.at>=effectDelay(f.events,ev)&&now-ev.at-effectDelay(f.events,ev)<270);
    const iso=globalThis.IsoCriaturas,profile=iso?.rhythm(e.type);
    const chain=profile&&e.pending?.follow&&release?.art===e.pending.id&&now-release.at<Math.min(90,e.pending.duration*300);
    const warning=chain?null:e.pending,attackId=warning?.id||release?.art;
    if(e.type==='enemy_deep_angler'&&!warning&&!release&&!impact&&!(e.lureReady>f.clock||e.lureRevealedUntil>f.clock||e.provokedUntil>f.clock)){
      const d=Math.hypot((e.x-s.x)*W,(e.y-s.y)*H);
      if(d>80){
        const side=s.x<e.x?-1:1,px=Math.round(x+side*height*.22),py=Math.round(y-height*.3);
        // A antena sinaliza a isca sem substituir o corpo da criatura.
        const pulse=(t*1.1+m.phase)%1;
        ctx.save();ctx.globalAlpha*=.48;
        oval(ctx,x,y-height*.15,height*.28,height*.13,'#24292c');
        stroke(ctx,'#5c5342',2,[[x,y-height*.2],[px-side*3,py-3],[px,py]]);ctx.restore();
        const flash=pulse<.13||pulse>.28&&pulse<.38;
        diamond(ctx,px,py,flash?5:3,'#9c6938');diamond(ctx,px,py,flash?3:2,flash?'#fff4a1':'#e2ab4c');
      }
    }
    const action=globalThis.AventuraDados?.enemyActions[attackId];
    const player=globalThis.CriaturasAnimadas;
    const mirrorMove=attackId==='mirrorRiposte'||attackId==='mirrorReturn';
    if(e.type==='enemy_undead_shambler'&&e.reassembleAt>f.clock){
      const prone=iso?.tile(e.type,[6,8],m.look?.dir||'downRight','shamblerRise',{progress:0});
      if(prone){
        ctx.save();ctx.translate(x,y);player.draw(ctx,acabamento(ctx,f,e.type,prone,height),e.type,[6,8],m.look?.facing??1,height);ctx.restore();
        return;
      }
    }
    const massive=globalThis.AventuraDados?.massive?.(e)??e.boss;
    const framePose=player?.sequence(e.type,{pending:warning,release,impact:massive&&!iso?.trio2D?.includes(e.type)?null:impact,
      impactAge:impact?now-impact.at-effectDelay(f.events,impact):0,now,clock:f.clock,time:t,motion:m,moving,
      duration:warning?(warning.duration||action?.windup||.5):mirrorMove?200:(iso?.duration(e.type,attackId)||globalThis.ArsenalVisual?.enemyDuration(action)||400)});
    // Um evento sem pose de ataque não deve virar uma passada contra o deslocamento.
    if(framePose?.[0]===1&&moving&&m.travelLook)m.look=m.travelLook;
    else if(warning||release||!m.look){
      m.look=player?.direction?.(((warning?.x??release?.tx??s.x)-e.x)*W,((warning?.y??release?.ty??s.y)-e.y)*H,m.look);
    }
    if(e.type==='enemy_crystal_leaper'&&(moving||warning||release||impact))m.lastActive=t;
    const brokenVerse=e.type==='enemy_dread_choir'&&f.events.findLast(ev=>
      ev.actor===e.id&&ev.kind==='deflect'&&ev.art==='doomVerse'&&now-ev.at<850);
    const phase=profile?{
      // Apenas a aparência da invocação muda com a vida. A IA continua decidindo o golpe.
      seated:e.type==='enemy_scrounger_king'&&e.neutral,
      stage:e.type==='enemy_void_herald'?e.phase:e.type==='enemy_rimelock_colossus'?(e.hp<=e.maxHp*.33?3:e.hp<=e.maxHp*.66?2:1):e.meteorPhase,
      transition:e.meteorPhase&&e.phaseReady>f.clock?sat(1-(e.phaseReady-f.clock)):undefined,
      vulnerable:e.meteorPhase&&e.phaseExposedUntil>f.clock?sat(1-(e.phaseExposedUntil-f.clock)/(e.meteorPhase===2?1.5:2)):undefined,
      sibling:e.type==='enemy_gravelborn_twins'&&e.id.endsWith('gravelborn_twins1'),
      steam:e.type==='enemy_gravedelver_artificer_lord'&&e.phase===2?(t/profile[1])%1:undefined,
      exposed:e.type==='enemy_gravedelver_artificer_lord'&&e.phase===3&&e.coreExposed>f.clock?sat(1-(e.coreExposed-f.clock)/1.5):undefined,
      heat:e.type==='enemy_gnome_wargolem'&&e.overheatedUntil>f.clock?sat(1-(e.overheatedUntil-f.clock)/4):undefined,
      bloom:e.type==='enemy_fungal_patriarch'?(e.hp<=e.maxHp*.33?3:e.hp<=e.maxHp*.66?2:1):undefined,
      interrupted:brokenVerse?sat((now-brokenVerse.at)/850):undefined,
      sparkRest:e.type==='enemy_draconic_wyrmling'&&e.breathRestUntil>f.clock?
        sat(1-(e.breathRestUntil-f.clock)/(2-iso.duration(e.type,'sparkBreath')/1000)):undefined,
      facing:m.look?.facing??m.facing,
      fold:e.type==='enemy_crystal_leaper'?sat((t-(m.lastActive??-100)-.25)/.55):undefined,
      rebuild:e.type==='enemy_cracked_bone'&&e.reassembleAt>f.clock?sat(1-(e.reassembleAt-f.clock)/2):undefined,
      wing:(e.type==='enemy_draconic_wyrmling'||e.type==='enemy_cave_bat'||e.type==='enemy_corrupt_pseudowyrm'||e.type==='enemy_corrupted_draconic_spawn')?(t/profile[1]+m.phase/16)%1:undefined,
      // Desconte o pouso já desenhado na soltura para preservar a primeira pose de recuperação.
      execution:warning?.execution??release?.execution,
      missed:e.type==='enemy_orc_warlord'&&e.chargeMissUntil>f.clock?
        sat(1-(e.chargeMissUntil-f.clock)/(3.5-iso.duration(e.type,'action_orc_warlord_special')/1000)):
        e.type==='enemy_deep_angler'&&e.chargeMissUntil>f.clock?
        sat(1-(e.chargeMissUntil-f.clock)/(1.65-iso.duration(e.type,'action_deep_angler_special')/1000)):
        e.type==='enemy_cave_leaper'&&e.chargeMissUntil>f.clock?
        sat(1-(e.chargeMissUntil-f.clock)/(1.5-iso.duration(e.type,'action_cave_leaper_special')/1000)):undefined,
      guard:e.phase===1||e.phase===2&&e.guardianStance!=='offense',
      thrustRest:e.type==='enemy_draconic_guardian'&&e.coreExposed>f.clock&&e.coreExposed===e.recoverUntil?
        sat(1-(e.coreExposed-f.clock)/(1.45-iso.duration(e.type,'guardianThrust')/1000)):undefined,
      landing:e.type==='enemy_draconic_elder'&&e.landedUntil>f.clock?sat(1-(e.landedUntil-f.clock)/5):
        e.type==='enemy_ashwing_matriarch'&&e.landedUntil>f.clock?sat(1-(e.landedUntil-f.clock)/3):undefined,
      flight:e.type==='enemy_draconic_elder'&&e.elderPhase===2?(t/1.18+m.phase/16)%1:
        e.type==='enemy_cindershard_wyrm'&&e.airborneUntil>f.clock?(t/1.1+m.phase/16)%1:undefined,
      grounded:e.type==='enemy_cindershard_wyrm'&&e.landedUntil>f.clock?sat(1-(e.landedUntil-f.clock)/4):undefined,
      running:m.speed>profile[0]*2.6,
      step:warning?(warning.follow?Math.max(0,(attackId==='action_veilkin_blademaster_special'&&warning.sweepPx?4:attackId==='shadowDance'?3:attackId==='echoBlade'?2:action?.combo||action?.projectiles||1)-warning.remaining):0):release?.step,
      progress:warning?sat(1-(warning.at-f.clock)/(warning.duration||.5)):release?sat((now-release.at)/iso.duration(e.type,attackId)):undefined,
      exposed:e.coreExposed>f.clock?sat(1-(e.coreExposed-f.clock)/2.7):undefined
    }:undefined;
    if(phase&&attackId==='action_veilkin_blademaster_special'){
      // Entre dois contatos, 90 ms de retorno e 230 ms de preparo.
      if(chain)phase.progress=sat((now-release.at)/90);
      else if(warning?.follow)phase.progress=sat(1-(warning.at-f.clock)/Math.max(.01,warning.duration-.09));
    }
    const tex=player?.texture(e.type,framePose,m.look?.dir,m.look?.facing,attackId,phase),painted=tex&&framePose;
    const bite=attackId==='action_rot_beetle_melee'&&biteTexture?.complete&&biteTexture.naturalWidth>0;
    const monsterRow=monsterNames.indexOf(e.type.replace(/^enemy_/,''));
    const staged=monsterRow>=0&&(warning||release)&&monsterTexture?.complete&&monsterTexture.naturalWidth;
    let pose=base,n=0,dx=0,lift=0,sx=1,sy=1,angle=0;
    if(painted){
      if(m.look)m.facing=m.look.facing;
    }else if(bite){
      const phase=warning?sat(1-(warning.at-f.clock)/(warning.duration||action.windup)):sat((now-release.at)/(action.recovery*1000));
      n=biteFrame(!!warning,phase);
      const dest=warning?.x??release.tx;
      if(Math.abs(dest-e.x)>.002)m.facing=dest>e.x?1:-1;
    }else if(staged){
      const p=warning?sat(1-(warning.at-f.clock)/(warning?.duration||Math.max(.25,action?.windup||.5))):sat((now-release.at)/400);
      n=warning?Math.min(2,Math.floor(p*3)):Math.min(5,3+Math.floor(p*3));
      const aim=warning?.x??release.tx;
      if(Math.abs(aim-e.x)>.002)m.facing=aim>e.x?1:-1;
    }else if(warning||release){
      const animation=attackPose(atlas,base,action,action?.kind??warning?.form??release?.form,first);
      pose=animation||((atlas[base+'_idle']&&base+'_idle')||base);
      const frames=atlas[pose]?.length||1;
      if(warning){
        const duration=warning.duration||Math.max(.25,action?.windup||.5);
        const p=sat(1-(warning.at-f.clock)/duration);
        n=Math.floor(p*Math.max(0,Math.ceil(frames*.5)-1));sx=1+p*.05;sy=1-p*.07;
        angle=-m.facing*p*.055;dx=-m.facing*3*p;
      }else{
        const p=sat((now-release.at)/400);
        n=Math.min(frames-1,Math.floor(frames*(.42+.58*ease(p))));
        const pulse=Math.sin(Math.PI*ease(p));dx=m.facing*pulse*height*.13;
        lift=[5,6,7].includes(action?.kind)?-pulse*height*.20:0;
        sy=1+.05*pulse;sx=1-.04*pulse;
      }
      if(globalThis.ArsenalVisual&&action){
        const phase=warning?sat(1-(warning.at-f.clock)/(warning.duration||Math.max(.25,action.windup||.5))):sat((now-release.at)/globalThis.ArsenalVisual.enemyDuration(action));
        ({dx,lift,sx,sy,angle}=globalThis.ArsenalVisual.enemyBody(action,!!warning,phase,height,m.facing));
      }
    }else{
      const channel=base+(moving?'_walk':'_idle');
      pose=atlas[channel]?channel:atlas[base]?base:atlas[base+'_walk']?base+'_walk':base+'_idle';
      const phase=t*(moving?9:3)+m.phase;n=phase;
      if(moving&&((atlas[pose]?.length||1)===1)){lift=-Math.abs(Math.sin(phase))*height*.04;angle=Math.sin(phase)*.035;}
      if(/floating|flying|orbit/.test(mode))lift-=2+Math.sin(t*3+m.phase)*2;
      if(!moving&&atlas[pose]?.length===1)sy=1+.012*Math.sin(t*2.6+m.phase);
    }

    if(attackId==='reaverPhaseRend'){
      const p=warning?sat(1-(warning.at-f.clock)/warning.duration):1-sat((now-release.at)/300);
      sx*=1+(warning?-.08:.18)*p;sy*=1+(warning?-.11:.05)*p;
      angle+=m.facing*(warning?-.14:.21)*p;
    }
    if(attackId==='voidGreatsword'||attackId==='shadowDance'){
      const reverse=warning?(attackId==='shadowDance'?warning.returnSwing:warning.follow):release.returnSwing,side=reverse?-1:1;
      const p=warning?sat(1-(warning.at-f.clock)/warning.duration):sat((now-release.at)/360);
      const aimX=warning?.x??release.tx;
      if(Math.abs(aimX-e.x)*W>1)m.facing=aimX>e.x?1:-1;
      angle+=m.facing*side*(warning?-.19*ease(p):.24*(1-ease(p)));
      sy*=1-(warning ? .09*ease(p) : .04*(1-p));
      dx+=m.facing*(warning?-2*ease(p):4*(1-ease(p)));
    }
    if(e.breathRestUntil>f.clock&&!(painted&&e.type==='enemy_draconic_wyrmling')){
      const rest=sat((e.breathRestUntil-f.clock)/.35);
      angle+=m.facing*.16*rest;sy*=1-.15*rest;sx*=1+.06*rest;
    }
    const ashBreath=attackId==='action_draconic_ashspitter_ember_cloud';
    const barbedDive=attackId==='wyvernBarbedSting';
    if(barbedDive&&warning){
      const p=sat(1-(warning.at-f.clock)/warning.duration);
      lift-=height*.28*ease(p);angle-=m.facing*.2*p;
    }
    const inhale=ashBreath&&warning?sat(1-(warning.at-f.clock)/warning.duration):0;
    if(ashBreath){
      sx*=1+.13*inhale;sy*=1+.08*inhale;
      angle-=m.facing*.11*inhale;
    }
    if(e.airborneUntil>f.clock)lift-=height*(.19+.025*Math.sin(t*5+m.phase))*Math.min(1,(e.airborneUntil-f.clock)*3);
    if(!painted&&e.type==='enemy_cindershard_wyrm'&&e.landedUntil>f.clock){sy*=.87;sx*=1.05;}
    if(e.type==='enemy_ashwing_matriarch'&&e.landedUntil>f.clock){sy*=.9;sx*=1.08;}
    if(e.type==='enemy_ember_scorpion'&&e.coreExposed>f.clock){angle+=m.facing*.24;sy*=.82;sx*=1.08;}
    if(e.type==='enemy_gnome_wargolem'&&e.overheatedUntil>f.clock){
      angle+=m.facing*.13;sy*=.86;
      for(let i=0;i<3;i++){
        const p=(t*.8+i/3)%1;ctx.fillStyle=i%2?'#ddd6bd':'#b0a99b';
        ctx.fillRect(Math.round(x+Math.sin(i+p*5)*5),Math.round(y-height*(.65+p*.42)),3,3);
      }
    }
    if(e.type==='enemy_gravedelver_artificer_lord'&&e.phase===3&&e.coreExposed>f.clock){
      angle+=m.facing*.15;sy*=.83;
    }
    if(e.type==='boss_archivist_of_silence'&&!warning){
      const remaining=Math.max(e.recoverUntil||0,e.coreExposed||0)-f.clock;
      if(remaining>0){
        const open=sat(remaining/.35);
        sy*=1-.19*open;sx*=1+.13*open;angle+=m.facing*.12*open;
      }
    }
    const executionWindup=warning?.execution?sat(1-(warning.at-f.clock)/warning.duration):0;
    if(warning?.execution){sx*=1+.07*executionWindup;sy*=1-.10*executionWindup;angle-=m.facing*.14*executionWindup;}
    shadow(x,y,height);
    if(warning&&e.type==='enemy_frostshard_wisp'){
      // As lascas convergem para o núcleo durante o tempo real de preparo do golpe.
      const charge=sat(1-(warning.at-f.clock)/(warning?.duration||Math.max(.25,action?.windup||.5)));
      const rad=height*(.62-.42*charge),cy=y-height*.54;
      ctx.save();ctx.globalAlpha=.45+charge*.5;
      for(let i=0;i<3;i++){
        const a=i*TAU/3+charge*.35,px=Math.round(x+Math.cos(a)*rad),py=Math.round(cy+Math.sin(a)*rad*.72);
        ctx.fillStyle='#75bad0';ctx.fillRect(px-1,py-2,3,5);
        ctx.fillStyle='#defaff';ctx.fillRect(px,py-3,1,4);
      }
      ctx.restore();
    }
    ctx.save();
    if(impact){
      const p=sat((now-impact.at-effectDelay(f.events,impact))/270);
      const vx=(impact.tx-impact.x)*W,vy=(impact.ty-impact.y)*H;
      const strength=massive?0:(impact.force??1)*(1+.18*(impact.weight||0));
      const recoil=5*strength*ease(sat(p/.27))*(1-ease(p))/(Math.hypot(vx,vy)||1);
      dx+=vx*recoil;lift+=vy*recoil;
      angle+=Math.sign(vx)*strength*.08*Math.sin(Math.PI*p);
      if(p<.32)ctx.filter=massive?'brightness(1.28)':'brightness(1.65) saturate(.7)';
    }
    if(warning?.id==='phaseBackstab')rim(ctx,'#ad87ff');
    if(warning?.execution)ctx.filter='sepia(.85) saturate(4) hue-rotate(315deg) brightness(1.25)';
    if(!f.study&&y>s.y*H&&overlap(s,e,W,H,height))rim(ctx,'#ed997bd9');
    ctx.translate(x+dx,y+lift);ctx.rotate(angle);ctx.scale(sx,sy);
    const breath=release&&tex?.breath;
    const body=acabamento(ctx,f,e.type,breath?breath.body:tex,height);
    if(painted){
      // O sinal que selecionou a mão da espada deve ser o mesmo usado na projeção.
      const side=e.type==='enemy_corrupted_bone_knight'&&phase?phase.facing:m.facing;
      player.draw(ctx,body,e.type,painted,side,height);
      if(breath){
        const unit=height/68,mx=breath.x*unit,my=breath.y*unit;
        const aimX=release.tx*W-x-dx-mx,aimY=release.ty*H-y-lift-19-my;
        // O alcance de dano continua sendo da simulação. Evita ampliar
        // indefinidamente quando o alvo já saiu do alcance.
        const progress=(now-release.at)/iso.duration(e.type,attackId);
        ctx.translate(mx,my);ctx.rotate(Math.atan2(aimY,aimX));
        drawBreath(ctx,unit,Math.hypot(aimX,aimY),progress);
      }
    }else if(bite){
      const cell=biteTexture.naturalWidth/4,cellHeight=biteTexture.naturalHeight;
      const w=Math.round(height*cell/cellHeight);
      ctx.scale(-m.facing,1);
      ctx.drawImage(biteTexture,n*cell,0,cell,cellHeight,-Math.round(w/2),-height,w,height);
    }else if(staged){
      const k=height/(monsterRow===4?30:monsterRow===5?41:monsterRow===6?47:53);
      if(monsterRow<=2)ctx.scale(monsterRow===1?m.facing:-m.facing,1);
      ctx.drawImage(monsterTexture,n*80,monsterRow*72,80,72,-40*k,-64*k,80*k,72*k);
    }else drawSprite(ctx,pose,0,0,height,n);
    ctx.restore();
    if(warning?.id==='voidLeech'){
      const p=sat(1-(warning.at-f.clock)/warning.duration);
      const aim=Math.atan2((warning.y-e.y)*H,(warning.x-e.x)*W);
      const ux=Math.cos(aim),uy=Math.sin(aim),cx=x+ux*height*.19,cy=y-height*.25+uy*4;
      const point=(along,side)=>[cx+ux*along-uy*side,cy+uy*along+ux*side];
      for(const side of [-1,1]){
        const jaw=[point(0,side*3),point(4,side*(3+3*p)),point(8,side*(1+2*p))];
        stroke(ctx,'#422638',4,jaw);stroke(ctx,'#ffc1a0',2,jaw);
      }
    }
    if(warning&&(warning.id==='acolyteVoidBolt'||warning.id==='acolyteVoidLitany')){
      const p=sat(1-(warning.at-f.clock)/warning.duration);
      const cx=x+m.facing*height*.19,cy=y-height*(.47+.1*p);
      diamond(ctx,cx,cy,3+p*4,'#8550a2');diamond(ctx,cx,cy,1+p*2,'#ffe6ff');
    }
    if(ashBreath&&warning){
      const cx=Math.round(x+dx+m.facing*height*.18),cy=Math.round(y+lift-height*.53);
      diamond(ctx,cx,cy,2+Math.round(3*inhale),'#a44c32');
      diamond(ctx,cx,cy,1+Math.round(2*inhale),inhale>.72?'#ffe9a1':'#eea056');
    }
    if(e.type==='enemy_gravedelver_artificer_lord'&&e.phase===3&&e.coreExposed>f.clock){
      const cx=x+dx,cy=y+lift-height*.54;
      stroke(ctx,'#c0f2ff',2,[[cx-7,cy-2],[cx-3,cy+1],[cx,cy-3],[cx+4,cy+2],[cx+7,cy-1]]);
    }
    if(e.boss&&e.type==='enemy_draconic_guardian'&&!(e.coreExposed>f.clock)){
      const side=m.facing,cx=Math.round(x+dx+side*height*.23),cy=Math.round(y+lift-height*.48);
      if(e.phase===1||e.phase===2&&e.guardianStance!=='offense'){
        // A ponta baixa e o aro claro identificam o escudo mesmo sem distinguir as cores.
        stroke(ctx,'#202c38',3,[[cx-4,cy-5],[cx+4,cy-5],[cx+4,cy+2],[cx,cy+6],[cx-4,cy+2],[cx-4,cy-5]]);
        stroke(ctx,'#97c8df',2,[[cx-3,cy-4],[cx+3,cy-4],[cx+3,cy+2],[cx,cy+5],[cx-3,cy+2],[cx-3,cy-4]]);
      }else if(e.pending?.id==='guardianThrust'){
        stroke(ctx,'#492e23',3,[[cx-5*side,cy+3],[cx+13*side,cy-2]]);
        stroke(ctx,'#ffc276',2,[[cx+8*side,cy-3],[cx+13*side,cy-2],[cx+9*side,cy]]);
      }
    }
    // A abertura das pontas acompanha o tempo de simulação, inclusive em câmera lenta.
    if(e.boss||globalThis.AventuraDados?.enemies?.[e.type]?.mini){
      const cx=Math.round(x+dx),cy=Math.round(y-height-15);
      if(warning&&(warning.sweepPx||warning.pressure||warning.chargeWidth||warning.beamWidth||warning.conePx)){
        const left=warning.at-f.clock,span=4+Math.round(15*sat(left/(warning.duration||.68)));
        const tint=left<=.15?'#fffbe0':left<=.35?'#ffc85b':'#e8704c';
        for(const side of [-1,1]){
          const tip=cx+side*span;
          const points=[[tip+side*4,cy-4],[tip,cy],[tip+side*4,cy+4]];
          stroke(ctx,'#301827',4,points);stroke(ctx,tint,2,points);
        }
        if(left<=.15){
          diamond(ctx,cx,cy,5,'#522535');diamond(ctx,cx,cy,3,tint);
          stroke(ctx,tint,2,[[cx,cy-7],[cx,cy+7]]);
        }
      }else if(!e.pending&&e.recoverUntil>f.clock){
        for(const side of [-1,1]){
          const points=[[cx+side*4,cy-3],[cx+side*8,cy],[cx+side*4,cy+3]];
          stroke(ctx,'#16303b',4,points);stroke(ctx,'#87edcd',2,points);
        }
      }
    }
    if(e.type==='enemy_veilkin_blademaster'){
      const response=warning?.id==='mirrorRiposte'||warning?.id==='mirrorReturn';
      const flash=release&&(release.art==='mirrorRiposte'||release.art==='mirrorReturn')&&now-release.at<180;
      if(e.mirrorCount===2||response||flash){
        const side=m.facing,cx=Math.round(x+dx+side*height*.22),cy=Math.round(y+lift-height*.52);
        stroke(ctx,'#3a4056',4,[[cx,cy+8],[cx,cy-13]]);
        stroke(ctx,response?'#ffffff':'#a7dcee',2,[[cx,cy+6],[cx,cy-13]]);
        stroke(ctx,'#d8cc97',2,[[cx-3,cy+4],[cx+3,cy+4]]);
        if(response||flash){
          const reach=flash?8:4;
          stroke(ctx,'#ffffff',2,[[cx-reach,cy-reach],[cx+reach,cy+reach]]);
          stroke(ctx,'#ffffff',2,[[cx+reach,cy-reach],[cx-reach,cy+reach]]);
        }
      }
    }
    if(e.type==='enemy_silence_warden'&&e.neutral){
      const cx=Math.round(x+dx),cy=Math.round(y+lift-height*.54);
      diamond(ctx,cx,cy,3,'#397e86');diamond(ctx,cx,cy,1,'#d2ffff');
    }
    if(barbedDive&&warning){
      const cx=Math.round(x+dx-m.facing*height*.29),cy=Math.round(y+lift-height*.54);
      stroke(ctx,'#473845',3,[[cx,cy],[cx-m.facing*4,cy-6],[cx,cy-10]]);
      diamond(ctx,cx,cy-10,2,'#cddd89');
    }
    if(e.type==='enemy_abyssal_gatekeeper'&&e.coreExposed>f.clock){
      const cx=Math.round(x+dx),cy=Math.round(y+lift-height*.60),eye=Math.max(3,Math.round(height*.085));
      oval(ctx,cx,cy,eye+1,eye*.58,'#fae9ae',2);
      ctx.fillStyle='#efd484';ctx.fillRect(cx-1,cy-2,2,5);
    }
    if(e.type==='enemy_undead_lich_acolyte'&&e.soulVessel?.hp&&!e.deathWardUsed){
      const cx=x+dx,cy=y+lift-height*.54,r=height*.22;
      for(let i=0;i<3;i++){
        const p=t*1.7+i*TAU/3;
        ctx.fillStyle='#cbb6ed';ctx.fillRect(Math.round(cx+Math.cos(p)*r),Math.round(cy+Math.sin(p)*r*.45),2,2);
      }
    }
    if(warning&&(warning.id==='action_corrupted_orc_champion_special'||warning.beamWidth)){
      const p=sat(1-(warning.at-f.clock)/warning.duration);
      const cx=x+dx+m.facing*height*(warning.beamWidth?.17:.07),cy=y+lift-height*(warning.beamWidth?.66:.51);
      const size=Math.max(2,Math.round(height*(.05+.045*p)));
      const voidBeam=warning.id==='voidWyrmBreathBeam';
      diamond(ctx,cx,cy,size+1,voidBeam?'#4a3157':'#873e36');
      diamond(ctx,cx,cy,size,voidBeam?(p>.75?'#f4e6ff':'#c087ea'):(p>.75?'#fff4ad':'#f39854'));
    }
    if(warning?.execution||release?.execution){
      const age=release?(now-release.at)/1000:0;
      const light=warning?.execution ? .48+.52*executionWindup : Math.max(0,1-Math.min(Math.abs(age-.04),Math.abs(age-.17))/.075);
      if(light>0){
        const side=m.facing,px=x+side*height*.22,py=y-height*(.67+.10*executionWindup);
        ctx.save();ctx.globalAlpha*=light;
        stroke(ctx,palette.blood[0],4,[[px-side*3,py+4],[px+side*6,py-6]]);
        stroke(ctx,palette.blood[1],2,[[px-side*3,py+4],[px+side*6,py-6]]);
        ctx.fillStyle=palette.blood[2];ctx.fillRect(Math.round(px+side*5),Math.round(py-6),2,2);
        ctx.restore();
      }
    }
    const braced=action?.kind===4&&/shieldbreaker|warder/.test(e.type);
    const drawnShield=tex?.authoredSides&&
      (e.type==='enemy_gravedelver_warder'||e.type==='enemy_duergar_shieldbreaker'||e.type==='enemy_drow_shadow_warden');
    if(attackId&&!drawnShield&&(braced||attackId==='wardenBash'||/shield_bash|glacial_guard|phase_guard/.test(attackId))){
      const side=(warning?.x??release.tx)<e.x?-1:1;
      const p=warning?1-(warning.at-f.clock)/(warning?.duration||Math.max(.25,action?.windup||.5)):1;
      stamp(ctx,braced||attackId==='wardenBash'||attackId.includes('shield_bash')?'shield-side':'ward',x+side*height*.22,y-height*.48,height*.58,p);
    }
    const baseBar=y-height-(height>=68?13:6)-(elevacaoExtra[e.type]||0);
    const ally=!f.study&&globalThis.GrupoCampanha?.active?.(s);
    const crowded=ally&&Math.abs(ally.x*W-x)<46&&baseBar>ally.y*H-60&&baseBar<ally.y*H+9;
    const yBar=crowded?y+7:!f.study&&Math.abs(s.x*W-x)<(e.boss?46:32)&&baseBar>s.y*H-50&&baseBar<s.y*H+9
      ?s.y*H-51:baseBar;
    if(e.eliteAffix&&e.name&&(e.id===v.target||e.pending||e.hp<e.maxHp)){
      const text=e.id===v.target?e.name:e.name.split(' · ')[0];
      const label=globalThis.Idioma?.texto(text)||text;
      ctx.save();ctx.font='bold 10px "Segoe UI", system-ui, sans-serif';ctx.textAlign='center';
      ctx.strokeStyle='#251a20';ctx.lineWidth=3;ctx.strokeText(label,x,yBar-6);
      ctx.fillStyle='#ffdc94';ctx.fillText(label,x,yBar-6);ctx.restore();
    }
    if((e.hp<e.maxHp||e.id===v.target)&&!(e.boss&&v.hiddenHUD?.includes('bossHp'))){
      const w=e.boss?44:28;
      ctx.fillStyle='#321d23';ctx.fillRect(x-w/2-1,yBar-1,w+2,4);ctx.fillStyle=e.boss?'#e48b67':'#d9a676';
      ctx.fillRect(x-w/2,yBar,w*e.hp/e.maxHp,2);
      if(e.shotCue){
        const ready=e.shotCue!=='near',open=e.shotCue==='open';
        const ink=open?'#ffdf76':ready?'#70ffdb':'#aaa8a3';
        for(const side of [-1,1]){
          const edge=Math.round(x+side*(w/2+8)),mid=Math.round(yBar+1);
          ctx.fillStyle='#182028';ctx.fillRect(edge-3,mid-4,7,8);
          ctx.fillStyle=ink;
          ctx.fillRect(edge-side*2,mid-1,1,2);
          ctx.fillRect(edge-side,mid-2,1,4);
          ctx.fillRect(edge,mid-3,1,6);
          if(ready)ctx.fillRect(edge+side*2,mid-3,1,6);
          if(open)ctx.fillRect(edge-2,mid-1,5,2);
        }
      }
      if(e.id===v.target){
        ctx.fillStyle='#fff0af';
        ctx.fillRect(x-w/2-3,yBar-2,2,6);ctx.fillRect(x+w/2+1,yBar-2,2,6);
      }
    }
  }

  function bolt(ctx,x,y,tx,ty,p,family,cols,variant='bolt'){
    const dx=tx-x,dy=ty-y,angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy);
    if(length<2)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const z=length*ease(p),tail=Math.min(z,28);
    if(variant==='arrow'){
      stroke(ctx,'#432d29',4,[[z-18,0],[z,0]]);
      stroke(ctx,'#cba46b',2,[[z-19,0],[z,0]]);
      poly(ctx,cols[2],[[z+2,0],[z-4,-2.7],[z-3,2.7]]);
      stroke(ctx,'#ece3c6',2,[[z-13,0],[z-18,-3]]);
    }else if(family==='ice'){
      stroke(ctx,'#4669a28c',5,[[z-tail,0],[z,0]]);
      poly(ctx,cols[1],[[z+9,0],[z-2,-4],[z-8,0],[z-2,4]]);stroke(ctx,cols[2],1.5,[[z+6,0],[z-1,-2],[z-7,0]]);
      for(let k=1;k<=3;k++)diamond(ctx,z-k*6,Math.sin(k*3+p*9)*3,2,cols[2]);
    }else if(family==='fire'){
      poly(ctx,cols[0],[[z-tail,-1],[z-8,-5],[z-3,-7],[z+5,-4],[z+8,1],[z+3,6],[z-3,6],[z-tail*.8,2]]);
      poly(ctx,cols[1],[[z-tail*.65,0],[z-5,-4],[z+2,-5],[z+5,0],[z+1,4],[z-8,2]]);
      diamond(ctx,z+1,0,3,cols[2]);
      for(let i=1;i<4;i++){ctx.fillStyle=i%2?cols[1]:cols[2];ctx.fillRect(z-tail-i*3,Math.sin(p*12+i)*4,2,2);}
    }else if(family==='venom'){
      for(let i=0;i<4;i++)oval(ctx,z-i*5,Math.sin(p*8+i)*2,5-i*.7,4-i*.7,cols[i%2]);
      oval(ctx,z+1,-2,2,2,cols[2]);
    }else{
      stroke(ctx,cols[0],7,[[z-tail,0],[z,0]]);stroke(ctx,cols[1],3,[[z-tail*.8,0],[z,0]]);
      diamond(ctx,z,0,5,cols[1]);diamond(ctx,z,0,2.5,cols[2]);
    }
    if(variant!=='arrow')stamp(ctx,family,z,0,family==='ice'?18:21,p);
    ctx.restore();
  }
  function lightning(ctx,x,y,tx,ty,p,cols){
    if(globalThis.GrimorioEfeitos?.discharge)return GrimorioEfeitos.discharge(ctx,x,y,tx,ty,p*320);
    const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
    const points=[[x,y]],twitch=Math.floor(p*8),steps=Math.max(4,Math.min(13,Math.ceil(d/12)));
    for(let i=1;i<steps;i++){
      const u=i/steps,offset=Math.sin(i*7.4+twitch*3.7)*Math.sin(Math.PI*u)*6;
      points.push([x+dx*u-dy/d*offset,y+dy*u+dx/d*offset]);
    }
    points.push([tx,ty]);stroke(ctx,cols[0],7,points);stroke(ctx,cols[1],3.7,points);stroke(ctx,cols[2],1.5,points);
    const mid=points[Math.floor(points.length/2)];stroke(ctx,cols[1],1.4,[mid,[mid[0]+5,mid[1]-7],[mid[0]+11,mid[1]-8]]);
  }
  function slash(ctx,x,y,tx,ty,p,heavy,cols){
    const angle=Math.atan2(ty-y,tx-x),distance=Math.hypot(tx-x,ty-y);
    const r=Math.max(19,Math.min(heavy?49:35,distance*.74)),sweep=heavy?2.25:1.70;
    const head=angle-1.2+ease(p)*2.1,tail=head-sweep*Math.sin(Math.PI*Math.max(.08,p));
    for(const [width,color,offset] of [[heavy?7:4,cols[0],1],[heavy?4.2:2.5,cols[1],0],[1.5,cols[2],-1.4]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r+offset,tail,head);ctx.stroke();
    }
  }
  function rune(ctx,x,y,p,col,type){
    const breathe=Math.sin(Math.PI*p);ctx.save();ctx.globalAlpha*=Math.min(1,breathe*3);
    if(type==='ward'){
      const r=21+3*ease(p),h=27;
      poly(ctx,col[1]+'30',[[x-r,y-h*.6],[x,y-h],[x+r,y-h*.6],[x+r*.8,y+h*.5],[x,y+h],[x-r*.8,y+h*.5]]);
      stroke(ctx,col[1],2,[[x-r,y-h*.6],[x,y-h],[x+r,y-h*.6],[x+r*.8,y+h*.5],[x,y+h],[x-r*.8,y+h*.5],[x-r,y-h*.6]]);
      stroke(ctx,col[2],1.5,[[x,y+h*.6],[x,y-h*.8],[x+r*.6,y-h*.45]]);
    }else{
      for(let i=0;i<6;i++){const theta=i*TAU/6+p*1.8;const px=x+Math.cos(theta)*15,py=y+12+Math.sin(theta)*6-p*22;
        if(type==='heal'){ctx.fillStyle=col[2];ctx.fillRect(px-3,py-1,6,2);ctx.fillRect(px-1,py-3,2,6);}
        else diamond(ctx,px,py,3,col[i%2+1]);
      }
    }
    ctx.restore();
  }
  function areaEffect(ctx,x,y,tx,ty,p,col,type){
    const theta=Math.atan2(ty-y,tx-x),r=8+ease(p)*43;
    if(type==='cone'){
      const pieces=9,pts=[[x,y]];for(let i=0;i<=pieces;i++){const a=theta-.48+i*.96/pieces;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
      poly(ctx,col[1]+'39',pts);
      for(let i=0;i<7;i++){const a=theta+(i-3)*.13;const tip=r*(.74+.26*Math.sin(i*7+2));
        stroke(ctx,col[i%2+1],2,[[x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.3],[x+Math.cos(a)*tip,y+Math.sin(a)*tip]]);}
    }else if(type==='field'){
      for(let i=0;i<8;i++){const a=i*TAU/8;const spread=13+8*p;
        oval(ctx,tx+Math.cos(a)*spread,ty+Math.sin(a)*spread*.5-p*8,5+4*Math.sin(Math.PI*p),4+p*2,col[i%2]+'a0');}
    }else{
      for(let i=0;i<10;i++){const a=i*TAU/10;diamond(ctx,x+Math.cos(a)*r,y+12+Math.sin(a)*r*.56,Math.max(1,4*(1-p)),col[2]);}
    }
  }
  const powers=globalThis.PoderesVisuais||(typeof require==='function'?require('./poderes-visuais.js'):null);
  const brushes={palette,stroke,poly,oval,stamp,bolt,lightning,burst};
  function castArt(ctx,ev,elapsed,W,H){
    if((ev.kind==='light'||ev.kind==='heavy')&&globalThis.ArsenalVisual)return globalThis.ArsenalVisual.trail(ctx,ev,elapsed,W,H);
    if(ev.kind==='magic'&&powers?.draw(ctx,ev,elapsed,W,H,brushes))return;
    const family=element(ev.art,ev.element),col=palette[family],type=shape(ev.art,ev.form);
    const x=ev.x*W,y=ev.y*H-20,tx=ev.tx*W,ty=ev.ty*H-17;
    const duration=['ward','heal','field','rune'].includes(type)?820:480,p=sat(elapsed/duration);
    if(p>=1)return;
    ctx.save();ctx.globalAlpha*=Math.min(1,(1-p)*3.6);
    if(type==='heal'||type==='ward'||type==='rune'){rune(ctx,x,y,p,col,type);stamp(ctx,type==='heal'?'life':type==='ward'?'ward':family,x,y-9*ease(p),34,p);}
    else if(type==='chain'){lightning(ctx,x,y,tx,ty,p,col);stamp(ctx,'storm',tx,ty,30,p);}
    else if(['field','nova','cone'].includes(type)){
      areaEffect(ctx,x,y,tx,ty,p,col,type);
      const zone=type==='nova'?[x,y]:[tx,ty];
      stamp(ctx,family,zone[0],zone[1]-4*ease(p),type==='nova'?46:35,p);
    }
    else if(type==='slash'){slash(ctx,x,y,tx,ty,p,ev.kind==='heavy',col);}
    else if(type==='thrust'){
      const q=Math.sin(Math.PI*p),angle=Math.atan2(ty-y,tx-x),r=Math.hypot(tx-x,ty-y);
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);const tip=Math.min(r,66)*q+9;
      stroke(ctx,'#9b7950',3,[[tip-29,0],[tip,0]]);poly(ctx,'#e0d9bf',[[tip-4,-3],[tip+8,0],[tip-4,3]]);ctx.restore();
    }else if(type==='crush'){
      slash(ctx,x,y,tx,ty,p,true,palette.earth);
      stamp(ctx,'earth',tx,ty+6,31,p);
    }
    else if(type==='fan'){
      const a=Math.atan2(ty-y,tx-x),d=Math.hypot(tx-x,ty-y);
      for(let i=-1;i<=1;i++){const theta=a+i*.15;bolt(ctx,x,y,x+Math.cos(theta)*d,y+Math.sin(theta)*d,Math.min(1,p*1.55),family,col,ev.art.includes('ranged')?'arrow':'bolt');}
    }else bolt(ctx,x,y,tx,ty,Math.min(1,p*1.6),family,col,type);
    ctx.restore();
  }
  // Ataque e contato avançam no mesmo relógio, inclusive com a aba pausada.
  function attackAge(ev,clock,wallAge){
    if(ev?.started==null||!['light','heavy','magic','grim'].includes(ev.kind))return wallAge;
    const elapsed=Math.max(0,clock-ev.started);
    return contactAge(ev,elapsed);
  }
  function contactAge(ev,age){
    if(!ev?.contactHold||age<=ev.delaySeconds||age>=ev.recovery)return age;
    const after=ev.recovery-ev.delaySeconds,hold=Math.min(ev.contactHold,after*.32);
    return ev.delaySeconds+Math.max(0,age-ev.delaySeconds-hold)*after/(after-hold);
  }
  function weightAccent(ctx,ev,tx,ty,age,W,H){
    const p=age/210,angle=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W);
    ctx.save();
    ctx.globalAlpha*=1-p*p;
    const length=(ev.weight===2?29:21)*(.55+.45*ease(p));
    for(const d of [-1.15,-.55,0,.55,1.15]){
      const a=angle+d,r=length*(1-.26*Math.abs(d));
      const at=k=>[tx+k*r*Math.cos(a),ty+k*r*Math.sin(a)];
      stroke(ctx,'#763819',4,[at(p),at(1)]);
      stroke(ctx,'#ffdd78',2,[at(p),at(1)]);
    }
    if(p<.5)diamond(ctx,tx,ty,7*(1-2*p),'#fff6cf');
    ctx.restore();
  }
  function drawEffects(ctx,s,v,t,W,H,atlas,drawSprite,heldTarget){
    if(!s.adv)return;const f=frame(s,t);
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(!f.study&&s.scene==='cave'){
      let close=false,covered=false;
      for(const e of v?.enemies||[]){
        const h=escala.altura(e.type);
        if(!overlap(s,e,W,H,h))continue;
        footArc(ctx,e.x*W,e.y*H,Math.max(11,Math.min(20,h*.25)),'#ffa77dd9');
        if(e.y>=s.y)covered=true;
        close=true;
      }
      if(close)footArc(ctx,s.x*W,s.y*H,7,'#fff0b6');
      if(covered){
        const x=s.x*W,y=s.y*H-48,tip=[[x-5,y-4],[x,y],[x+5,y-4]];
        stroke(ctx,'#261923',5,tip);stroke(ctx,'#ffe59c',2.5,tip);
      }
    }
    const alliedField=s.scene==='cave'&&powers?.drawAllyEvent&&ctx.getTransform&&s.village?.party?.length?
      (token,paint)=>powers.drawAllyEvent(ctx,{ally:token.ally,code:token.id,tx:token.x,ty:token.y,radius:token.radius},0,W,H,s,v,escala,paint):null;
    globalThis.GrimorioEfeitos?.fields(ctx,s,W,H,alliedField);
    globalThis.EscolasEfeitos?.fields(ctx,s,W,H,alliedField);
    if(s.adv.weaknessUntil>f.clock){
      const x=s.x*W+12,y=s.y*H-33+Math.sin(f.clock*4);
      stroke(ctx,'#452e55',4,[[x-4,y],[x,y+4],[x+4,y]]);
      stroke(ctx,'#e5b6e8',2,[[x-4,y],[x,y+4],[x+4,y]]);
    }
    if(s.adv.confusedUntil>f.clock){
      const x=s.x*W,y=s.y*H-(s.adv.silenceUntil>f.clock?49:38),points=[];
      for(let i=0;i<=18;i++){
        const q=i/18,a=q*TAU*1.45+f.clock*3.8;
        points.push([x+Math.cos(a)*(1+q*7),y+Math.sin(a)*(1+q*4)]);
      }
      stroke(ctx,'#402b56',3.5,points);stroke(ctx,'#e4bfff',1.5,points);
      diamond(ctx,...points[18],2,'#fff0cc');
    }
    if(s.adv.silenceUntil>s.adv.clock){
      const x=Math.round(s.x*W),y=Math.round(s.y*H-36-(2-Math.min(2,s.adv.silenceUntil-s.adv.clock))*4);
      oval(ctx,x,y,6,3,'#be87ec',2);
      for(const dx of [-3,0,3])stroke(ctx,'#f3d6ff',1,[[x+dx-1,y-3],[x+dx+1,y+3]]);
    }
    for(const shot of v?.shots||[]){
      const x=shot.x*W,y=shot.y*H-9;
      hostile.shot(ctx,shot,x,y,f.clock);
    }
    for(const enemy of v?.enemies||[]){
      const cx=enemy.x*W,cy=enemy.y*H-(escala?.altura(enemy.type)??39)*.5*(v.actorRatio||1);
      const q=enemy.pending;
      const badge=enemy.coverUntil>f.clock?'aid_guard':enemy.rallyUntil>f.clock?'aid_rally':enemy.raised?'aid_raise':null;
      if(badge)hostile.aid(ctx,badge,cx,enemy.y*H,(f.clock%1));
      if(q&&!q.cancelled&&q.at>=f.clock){
        const info=globalThis.AventuraDados?.enemyActions?.[q.id];
        const duration=q.duration||Math.max(.25,info?.windup||.5);
        const side=q.x<enemy.x?-1:1;
        if(q.aid)hostile.aid(ctx,q.id,q.x*W,q.y*H,sat(1-(q.at-f.clock)/duration));
        if(q.rank>1)for(let j=0;j<q.rank;j++){
          ctx.fillStyle=q.rank===3?'#ffca5a':'#9febff';
          ctx.fillRect(Math.round(cx+side*(9+4*j)),Math.round(cy-7),3,4);
        }
        hostile.wind(ctx,hostile.style(q.id,q.element||info?.element,enemy.type),
          cx+side*13,cy+6,sat(1-(q.at-f.clock)/duration),q.at-f.clock<=Math.min(.18,duration*.4));
      }
      if(enemy.markedUntil>s.adv.clock){
        for(const side of [-1,1])stroke(ctx,'#ffe6a4',2,[[cx+side*9,cy-13],[cx+side*5,cy-9],[cx+side*9,cy-5]]);
      }
      if(enemy.slow>s.adv.clock)for(let i=0;i<3;i++)diamond(ctx,cx-8+i*7,cy+7+Math.sin(t*4+i)*2,2,'#a4d9ef');
      const ailments=enemy.periodic?Object.keys(enemy.periodic):enemy.burn>0&&enemy.dotStatus?[enemy.dotStatus]:null;
      if(ailments)ailments.forEach((status,index)=>{
        const col=palette[element('',status)];
        for(let i=0;i<3;i++){const p=(t*1.8+i*.33+index*.17)%1;diamond(ctx,cx+Math.sin(3*i+p+index)*7,cy+5-p*13,2-p,col[1]);}
      });
    }
    for(const ev of f.events){
      const age=attackAge(ev,s.adv.clock,(f.now-ev.at)/1000)*1000-effectDelay(f.events,ev);
      const creatureHeight=(escala?.altura(ev.creature)??39)*(v?.actorRatio||1);
      function drawFallen(pose){
        // O estouro já desenha o corpo inteiro, inclusive durante a preparação.
        if(ev.creature==='enemy_ember_tick'&&globalThis.LotesIso?.load(ev.creature)?.naturalWidth)return;
        const actor=globalThis.CriaturasAnimadas,look=f.motion.get(ev.target)?.look,texture=actor?.texture(ev.creature,pose,look?.dir,look?.facing);
        if(texture){actor.draw(ctx,acabamento(ctx,f,ev.creature,texture,creatureHeight),ev.creature,pose,f.motion.get(ev.target)?.facing||1,creatureHeight);return;}
        const base=artBase({type:ev.creature},atlas);
        drawSprite(ctx,atlas[base]?base:base+'_idle',0,0,creatureHeight,0);
      }
      if(age<0&&ev.kind==='impact'&&ev.down&&ev.creature){
        ctx.save();ctx.translate(ev.tx*W,ev.ty*H);drawFallen([0,0]);ctx.restore();
      }
      if(age<0||age>(longEffect(ev)?3500:1150))continue;
      if(ev.kind==='loot'){
        ctx.save();
        ctx.font='bold 12px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign='center';ctx.lineWidth=3;
        ctx.strokeStyle='#24191e';ctx.fillStyle='#ffe29b';
        ctx.globalAlpha*=Math.min(1,(1150-age)/300);
        ev.lines.forEach((line,i)=>{
          const x=ev.x*W,y=ev.y*H+16+i*14-age*.012;
          ctx.strokeText(line,x,y);ctx.fillText(line,x,y);
        });
        ctx.restore();
        continue;
      }
      // Escolas hostis emitem também o release e o projétil de combate.
      if(ev.kind==='grimPulse'&&ev.enemy)continue;
      if(ev.kind==='grim'||ev.kind==='grimPulse'||ev.kind==='grimPassive'){
        if(ev.kind!=='grimPassive'&&s.scene==='cave'){
          if(s.adv.dead||ev.ally&&ev.ally!==s.village?.party?.[0])continue;
          if((ev.x!==ev.tx||ev.y!==ev.ty)&&globalThis.Aventura?.sight?.(s,s,{x:ev.tx,y:ev.ty})===false)continue;
        }
        // Apenas o desenho acompanha o portador. O ponto de dano continua o do pulso.
        const code=ev.code||globalThis.Grimorio?.actions?.[ev.art]?.id;
        const owner=!ev.enemy&&!ev.ally&&['M06','D23','C05','C21','S23','C24','S24','O24'].includes(code);
        const captive=ev.target!=null&&['S08','O08'].includes(code)&&v?.enemies?.find(e=>e.id===ev.target);
        const fx=owner?{...ev,x:s.x,y:s.y,tx:s.x,ty:s.y}:captive?{...ev,tx:captive.x,ty:captive.y}:ev;
        if(fx.chainAlly&&alliedField)
          powers.drawAllyEvent(ctx,{...fx,ally:fx.chainAlly},age,W,H,s,v,escala);
        else if(fx.ally&&!fx.enemy&&s.scene==='cave'&&powers?.drawAllyEvent&&ctx.getTransform)
          powers.drawAllyEvent(ctx,fx,age,W,H,s,v,escala);
        else if(powers?.drawEvent)powers.drawEvent(ctx,fx,age,W,H);
        else globalThis.GrimorioEfeitos?.draw(ctx,fx,age,W,H);
        continue;
      }
      const x=ev.x*W,y=ev.y*H-20,tx=ev.tx*W,ty=ev.ty*H-19;
      const family=element(ev.art||ev.kind,ev.element),col=palette[family];
      ctx.save();
      if(ev.kind==='impact'||ev.kind==='deflect'){
        const playerHit=ev.target==='player',p=sat(age/530);
        if(ev.healed&&ev.art==='oathDrain'&&age<400){
          for(let i=0;i<3;i++){
            const q=sat(age/310-i*.12);
            const px=tx+(x-tx)*q,py=ty+(y-ty)*q-Math.sin(q*Math.PI)*(5+2*i);
            diamond(ctx,px,py,2+i*.4,'#caa9e6');
          }
        }
        if(ev.down&&!playerHit&&ev.creature&&age<500&&ev.target!==heldTarget){
          const q=age/500;
          ctx.save();ctx.globalAlpha*=1-q;ctx.translate(tx,ev.ty*H);ctx.rotate(Math.sign(ev.tx-ev.x||1)*q*.50);
          ctx.scale(1+.07*q,1-.4*q);if(q<.16)ctx.filter='brightness(2)';
          drawFallen([2,Math.min(6,Math.floor(q*7))]);ctx.restore();
        }
        if(age<330){
          if(ev.kind==='deflect'&&ev.art==='enemyGuard'){
            // O escudo aparece do lado que recebeu o golpe e lasca na borda.
            const t=age/330,side=x<tx?-1:1,bx=tx+side*(12-5*Math.sin(t*Math.PI)),by=ty+4;
            ctx.globalAlpha*=Math.min(1,(1-t)*3);
            for(let i=0;i<9;i++){
              const w=6-Math.max(0,i-4);
              ctx.fillStyle='#1d3953';ctx.fillRect(Math.round(bx-w-1),Math.round(by+i*2-8),w*2+2,2);
              ctx.fillStyle=i===0?'#ffedab':i<5?'#75b4cb':'#427492';
              ctx.fillRect(Math.round(bx-w),Math.round(by+i*2-8),w*2,2);
            }
            ctx.fillStyle='#fff6c8';ctx.fillRect(Math.round(bx)-1,Math.round(by)-4,3,8);
            for(let i=0;i<5;i++){
              const d=t*(9+(i%2)*7);
              ctx.fillStyle=i%2?'#ffc873':'#e6ffff';
              ctx.fillRect(Math.round(bx+side*(5+d)),Math.round(by+(i-2)*d*.65-7*Math.sin(t*Math.PI)),3,3);
            }
          }else if(ev.kind==='deflect'){
            const bladeParry=!playerHit&&(ev.art==='mirrorRiposte'||ev.art==='mirrorReturn');
            if(!bladeParry&&!(s.adv.grace>s.adv.clock)){
              if(playerHit&&s.village?.party?.length){
                // Abrir a guarda ao redor do herói e levar o selo ao pé do escudo.
                const r=23+3*sat(age/350);
                ctx.save();ctx.globalAlpha*=sat((350-age)/115);
                stroke(ctx,palette.ward[1],2,[[tx-r,ty-16],[tx,ty-29],[tx+r,ty-16],[tx+r-4,ty+14],[tx,ty+28],[tx-r+4,ty+14],[tx-r,ty-16]]);
                stamp(ctx,'ward',tx,ty+23,17,age/330);
                ctx.restore();
              }else{
                rune(ctx,tx,ty,age/350,palette.ward,'ward');stamp(ctx,'ward',tx,ty,29,age/330);
              }
            }
          }else{
            const color=playerHit?palette.blood:col;
            // Preservar a silhueta da arma no primeiro quadro do impacto.
            ctx.save();
            if(playerHit||ev.art==='companion'||/^weapon_(axe_|sword_blackstone)/.test(ev.art))
              ctx.globalAlpha*=.22+.78*sat(age/105);
            if(ev.contactRadius&&age<100&&ev.amount>0){
              const d=Math.hypot(tx-x,ty-y)||1,ux=(tx-x)/d,uy=(ty-y)/d;
              const end=Math.max(0,d-ev.contactRadius),start=Math.min(end,Math.max(16,end*.48));
              const bend=/spear|dagger/.test(ev.art)?0:(end-start)*.14;
              const points=[[x+ux*start,y+uy*start],
                [x+ux*(start+end)/2-uy*bend,y+uy*(start+end)/2+ux*bend],
                [x+ux*end,y+uy*end]];
              // Em um corte lateral, ligar o fio ao contato pelo arco da arma.
              if(ev.sweepAxis&&ev.sweepAxis.x*ux+ev.sweepAxis.y*uy<.96){
                const a=Math.atan2(ev.sweepAxis.y,ev.sweepAxis.x);
                const delta=Math.atan2(uy,ux)-a,turn=Math.atan2(Math.sin(delta),Math.cos(delta));
                points.length=0;
                for(let k=0;k<=6;k++){
                  const theta=a+turn*k/6;
                  points.push([x+end*Math.cos(theta),y+end*Math.sin(theta)]);
                }
              }
              ctx.save();ctx.globalAlpha*=.9*(1-age/100);
              stroke(ctx,'#9ad6e0',3,points);stroke(ctx,'#fff6d9',1,points);ctx.restore();
            }
            burst(ctx,tx,ty,age/330,color,ev.down?36:23,ev.amount||0);
            const kind=playerHit&&ev.guarded?'ward':playerHit?'blood':family;
            stamp(ctx,kind,tx,ty,ev.down?31:23,age/330);
            if(ev.weight&&ev.amount>0&&age<210)weightAccent(ctx,ev,tx,ty,age,W,H);
            ctx.restore();
          }
        }
        if(p<1&&ev.amount>0&&!v?.hiddenHUD?.includes('damage')){
          const lift=(playerHit?29:ev.creature?creatureHeight-7:9)+ease(p)*19;
          ctx.globalAlpha*=Math.min(1,(1-p)*3);
          ctx.font=ev.weight?'bold 15px "Segoe UI", system-ui, sans-serif':'bold 12px "Segoe UI", system-ui, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;
          ctx.strokeStyle='#24191e';ctx.fillStyle=playerHit?'#ffa58c':ev.aimed?'#70ffdb':col[2];
          const text='−'+ev.amount+(ev.critical?'!':'');
          // Ao atacar para baixo, o texto sobre o alvo cairia no rosto do herói.
          const ally=!playerHit&&globalThis.GrupoCampanha?.active?.(s);
          let offset=!playerHit&&ty>y&&Math.abs(tx-x)<19&&/^weapon_(axe_|sword_blackstone)/.test(ev.art)?29:0;
          if(ally){
            // Reservar a trajetória inteira do texto para que ele não troque de lado ao subir.
            const half=ctx.measureText(text).width/2+17;
            const crosses=(actor,d)=>ty>actor.y*H-53&&ty<actor.y*H+52&&Math.abs(tx+d-actor.x*W)<half;
            const side=tx<ally.x*W?-1:1;
            const lanes=[offset,side*29,-side*29,side*46,-side*46,side*60,-side*60];
            offset=lanes.find(d=>!crosses(ally,d)&&!crosses(s,d))??offset;
          }
          ctx.strokeText(text,tx+offset,ty-lift);ctx.fillText(text,tx+offset,ty-lift);
        }
        // Elos adicionais saem da última criatura efetivamente atingida.
        if(ev.art?.includes('lightning_chain')&&ev.actor!=='player'&&age<275)lightning(ctx,x,y,tx,ty,age/275,palette.storm);
      }else if(ev.kind==='trap'&&!ev.mechanism){
        globalThis.BiomasCaverna?.trapBurst(ctx,ev.band??v?.band,x,ev.y*H,age);
      }else if(ev.kind==='magic'||ev.kind==='light'||ev.kind==='heavy')castArt(ctx,ev,age,W,H);
      else if(ev.kind==='release'){
        if(ev.pressure&&ev.areas){
          const p=sat(age/410),tint=palette[ev.element]||palette.steel;
          ctx.globalAlpha*=1-p;
          for(const a of ev.areas){
            const cx=a.x*W,cy=a.y*H,r=a.radiusPx;
            stamp(ctx,ev.element==='physical'?'steel':ev.element,cx,cy-r*.27,r*1.7,p);
            for(let i=0;i<8;i++){
              const theta=i*TAU/8,reach=r*(.22+.65*ease(p));
              const sx=cx+reach*Math.cos(theta),sy=cy+reach*Math.sin(theta);
              if(ev.element==='ice'){
                const h=(12+i%3*5)*Math.sin(Math.PI*Math.sqrt(p));
                ctx.fillStyle=tint[1];ctx.beginPath();ctx.moveTo(sx-4,sy);
                ctx.lineTo(sx+5*Math.cos(theta),sy-h);ctx.lineTo(sx+4,sy);ctx.fill();
                stroke(ctx,tint[2],1.5,[[sx-4,sy],[sx+5*Math.cos(theta),sy-h]]);
              }else burst(ctx,sx,sy,p,tint,8,i);
            }
          }
          ctx.restore();continue;
        }
        if(ev.art==='reaverPhaseRend'||ev.art==='shadowDance'){
          if(ev.art==='shadowDance'&&age<245){
            const p=sat(age/245),a=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W),side=ev.returnSwing?-1:1;
            const points=[],r=ev.sweepPx||22;
            for(let i=0;i<=8;i++){
              const q=i/8,theta=a+side*(-1.5+2.8*ease(p)-.86*(1-q));
              points.push([x+Math.cos(theta)*r,y+Math.sin(theta)*r*.76+2]);
            }
            ctx.globalAlpha*=1-p;stroke(ctx,'#785291',5,points);stroke(ctx,'#f3ddff',2,points);
          }
          ctx.restore();continue;
        }
        if(ev.art!=='action_mirror_golem_melee'&&!(ev.art==='action_rot_beetle_melee'&&biteTexture?.naturalWidth))
          hostile.release(ctx,ev,age,W,H);
      }else if(ev.kind==='block'&&age<560)rune(ctx,x,y,age/560,palette.ward,'ward');
      else if(ev.kind==='mine'&&age<310)burst(ctx,tx,ty,age/310,palette.earth,16);
      else if(ev.kind==='dodge'&&age<270){
        const p=age/270,a=Math.atan2(ty-y,tx-x);
        ctx.globalAlpha*=(1-p)*.65;
        for(let j=-2;j<=2;j++){
          const drift=p*(6+Math.abs(j)*3);
          ctx.fillStyle=j%2?'#b79877':'#e6d1ac';
          ctx.fillRect(Math.round(x-drift*Math.cos(a)-j*3*Math.sin(a)),Math.round(y+19-drift*Math.sin(a)+j*3*Math.cos(a)-p*6),3,2);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function studyFrame(s,time,events){
    const motion=byState.get(s.adv)?.motion||new Map();
    byState.set(s.adv,{time,now:time,clock:s.adv.clock,study:true,events,motion});
  }
  function portrait(ctx,e,atlas,drawSprite){
    const base=artBase(e,atlas);
    drawSprite(ctx,atlas[base]?base:atlas[base+'_idle']?base+'_idle':base+'_walk',0,0,52);
  }
  const api={drawPillars,portrait,studyFrame,castArt,element,shape,drawEnemy,drawEffects,drawGuardians,drawGround,drawShield,footprint,heroRim,attackAge,contactAge};
  globalThis.CombateAnimado=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();

