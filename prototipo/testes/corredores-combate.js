// Chrome, mundo e IA reais. Apenas o posicionamento inicial e os comandos são controlados.
globalThis.corredor=function(n,endurance=false,profile='',plan=null){
  const A=Aventura,P=PisoCaverna,s=Estado.novo(),a=s.adv,W=3072,H=2048;
  s.scene='cave';s.level=A.recommendedLevel(n);s.intro=-1;s.tutorial=false;
  const points=s.level-1,part=Math.round(points*.25);
  a.attributes={constitution:part,breath:part,strength:points-2*part};
  a.world=713;a.floor=n;a.right=n===95?'weapon_spear_bromecian':'weapon_sword_blackstone';
  a.durability[a.right]=100;a.left=null;
  a.worn={armor:'item_armor_medium_bromecian'};
  const bend=profile==='curva',lich=profile==='lich',limited=profile==='recuar';
  const extended=profile==='estender'||limited||lich||bend,pull=profile==='puxar'||extended;
  const sweep=profile==='limpeza'||profile==='isolado'||pull;
  const escape=profile==='escapar';
  const equipped=['pesado','duelo','natural','flanco'].includes(profile)||sweep||escape;
  if(equipped){
    if(endurance)throw Error('A validação equipada não admite reposição de PV');
    a.worn.armor='item_armor_heavy_blackstone';
    a.points=a.awarded=Math.floor(s.level/2);
    for(const [tree,order] of [
      ['melee','iron_grip guarded_stance iron_grip guarded_stance dual_wield_flow two_handed_momentum two_handed_momentum two_handed_momentum iron_grip whirl_cut whirl_cut battle_dash dodge_training dodge_training dodge_training iron_grip two_handed_momentum whirl_cut iron_grip two_handed_momentum'],
      ['survival','cave_lungs hard_skin cave_lungs hard_skin low_rations cave_lungs hard_skin toxic_sense toxic_sense toxic_sense low_rations cave_lungs hard_skin status_recovery status_recovery status_recovery safe_step']
    ])for(const name of order.split(' ')){
      const id=tree+'_'+name,before=a.points;a.tree=tree;a.selected=id;
      const msg=A.act(s,'av:buy:'+id);
      if(a.points!==before-1)throw Error(id+' '+msg);
    }
    a.tree='melee';a.selected='melee_iron_grip';
    if(a.points||A.attributePoints(s))throw Error('Distribuição inválida');
  }
  // Fragmento exigido na descida, obtido no marco 75 numa campanha normal.
  if(sweep){a.floor=n-1;a.fragments.push('life');}
  Object.assign(s,A.limits(s));A.view(s);
  if(sweep)A.act(s,'av:down');
  const f=a.visited[a.run+'-'+n],boss=f.enemies.find(o=>o.boss);
  const clear=(x,y)=>P.clear(x/W,y/H,f.nodes);
  // Escolher uma reta de 240 px e medir a largura útil para o centro dos pés.
  let best;
  for(const vertical of [false,true])for(let y=336;y<1700;y+=32)for(let x=368;x<2730;x+=32){
    const at=(d,b=0)=>vertical?[x+b,y+d]:[x+d,y+b];
    if(!clear(x,y)||!clear(...at(-120))||!clear(...at(120)))continue;
    let width=0,max=0;
    for(let d=-120;d<=120;d+=4){
      if(!clear(...at(d))){width=Infinity;break;}
      if(d%24)continue;
      let w=0;
      for(const sign of [-1,1])for(let i=2;i<=100&&clear(...at(d,sign*i));i+=2)w+=2;
      width+=w;max=Math.max(max,w);
    }
    if(Number.isFinite(width)&&(!best||width<best.width))best={width,max,vertical,at,x,y};
  }
  if(!best)throw Error('Sem corredor no andar '+n);
  const {x,y,vertical,at}=best;
  const pos=(d,b=0)=>{const [px,py]=at(d,b);return {x:px/W,y:py/H};};
  if(!sweep){Object.assign(s,pos(0));a.grace=0;}
  const natural=profile==='natural'||profile==='flanco'||sweep;
  const units=natural?f.enemies:profile==='duelo'?[]:f.enemies.filter(e=>!e.sealed&&e.hp&&!e.boss).slice(0,boss?7:8);
  if(!natural&&boss)units.push(boss);
  if(!natural)units.forEach((e,i)=>{
    const p=pos(profile==='duelo'?98:[23,-23,50,-50,78,-78,-109,109][i]);
    Object.assign(e,p,{postX:p.x,postY:p.y});
    if(!P.separado(s,e)||units.slice(0,i).some(o=>!P.separado(o,e)))throw Error('Bases iniciais sobrepostas');
  });
  f.enemies=units;
  if(natural&&!sweep){
    const p=Array.from({length:32},(_,i)=>({x:boss.x+110*Math.cos(i*Math.PI/16)/W,y:boss.y+110*Math.sin(i*Math.PI/16)/H}))
      .find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,boss)&&units.every(o=>!o.hp||o.sealed||P.separado(p,o)));
    if(!p)throw Error('Sem acesso ao Ancião');
    Object.assign(s,p);
  }
  const canvas=document.createElement('canvas');canvas.width=600;canvas.height=400;
  canvas.style.cssText='width:600px;height:400px;position:absolute;left:-1800px';document.body.append(canvas);
  let next,t=performance.now(),epoch=Date.now()-t;
  function manual(fn){
    const raf=requestAnimationFrame;window.requestAnimationFrame=cb=>{next=cb;return 1;};
    try{return fn();}finally{window.requestAnimationFrame=raf;}
  }
  const world=manual(()=>Mundo.mount(canvas,{state:()=>s,blocked:()=>false,near(){},save(){},notice(){}}));
  const draw=()=>manual(()=>next(t));
  draw();
  return {run(){
    const now=Date.now,perf=performance.now,seen=new WeakSet();
    const sheet=document.createElement('canvas');sheet.width=1200;sheet.height=660;
    const c=sheet.getContext('2d');
    const r={n,endurance,refills:0,vertical,x,y,width:Math.round(best.width/11),maxWidth:best.max,boss:boss?.type,
      mobs:units.length,seconds:0,hp:s.hp,damage:0,touch:0,rolls:0,failed:0,short:0,stuck:0,overlap:0,hits:0,turns:0,sources:{},stops:[]};
    Object.assign(r,{level:s.level,weapon:a.right,armor:a.worn.armor,points:a.awarded-a.points,
      startBoss:boss?.hp,phase:boss?.elderPhase,attacks:0,healing:0});
    let sign=1,stall=0,shot=0,streak=0;
    Object.assign(r,{plan,breaths:0,perfect:0,blocks:0});
    const human=plan?.reaction&&globalThis.reacaoHumana(plan.reaction,plan.slow,!plan.guard);
    const decide=human?.encounter(),signals=[];
    let source,nextDecision=0,lastHit=-100,lastRush=-50;
    if(human)r.reaction=human.stats;
    const along=()=>vertical?s.y*H-y:s.x*W-x;
    const drift=()=>vertical?s.x*W-x:s.y*H-y;
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    try{
      const hunt=natural||profile==='duelo';
      const distance=o=>Math.hypot((o.x-s.x)*W,(o.y-s.y)*H);
      const nav={nodes:f.nodes},stairs=P.patamar('descent');
      const waypoints=[[596,1330],[1090,1310],[1290,1320],[1530,1330],[1620,1120],[1640,945],[2080,920],[2380,920],[2420,580],[2580,560]].map(([x,y])=>({x:x/W,y:y/H}));
      let route=[],repath=0,guardUntil=0;
      const refuge={x:428/W,y:1740/H};
      let retreat=false,waitUntil=0,returning=false;
      if(pull)r.pulls=[];
      if(sweep)Object.assign(r,{log:[],start:[s.x,s.y],kills:0,blocks:0});
      for(let i=0;i<(sweep?12000:hunt?3000:1500)&&!a.dead&&(!equipped||boss.hp>0||sweep);i++){
        const previousHp=s.hp;
        const before=along(),offset=drift();
        if(!escape&&!hunt&&sign*before>98){sign*=-1;r.turns++;}
        const correction=Math.abs(offset)>3?-Math.sign(offset)*.55:0;
        world.steer(vertical?correction:sign,vertical?sign:correction);
        a.heading=vertical?(sign>0?'down':'up'):(sign>0?'right':'left');
        let stepping=true;
        let focus=boss,travel=null;
        // Após perceber a queda do Ancião, priorizar a escada sobre os reforços.
        const leaving=plan?.exit&&r.win&&r.seconds-r.win.time>=(plan.slow?.48:.36);
        if(escape){
          const goal=P.patamar('ascent');
          if(distance(goal)<45){r.exit=true;break;}
          if(i>=repath||!route.length){route=Mundo.path(nav,s,goal);repath=i+25;}
          while(route.length&&distance(route[0])<6)route.shift();
          travel=route[0]||goal;
          world.steer((travel.x-s.x)*W,(travel.y-s.y)*H);
        }
        if(sweep){
          while(!retreat&&waypoints.length&&distance(waypoints[0])<40){waypoints.shift();route=[];}
          const nearby=units.filter(o=>o.hp>0&&!o.sealed&&distance(o)<195&&A.sight(s,s,o));
          nearby.sort((a,b)=>Number(!!a.boss)-Number(!!b.boss)||distance(a)-distance(b));
          const clearing=profile==='limpeza'&&waypoints.length<=6&&waypoints.length>=4&&!r.kills;
          focus=waypoints.length?(clearing&&nearby.find(o=>!o.boss&&distance(o)<75&&o.x*W>1280&&o.y*H>970)):nearby.find(o=>o.boss||distance(o)<95);
          const probe=extended&&r.pulls.length>=4;
          const done=limited&&r.kills>=5||lich&&a.kills.enemy_corrupted_lich_shard>=2||
            bend&&(a.kills.enemy_corrupted_lich_shard||r.kills>=8);
          if(done&&retreat){retreat=false;route=[];}
          if(pull&&waypoints.length===10&&r.pulls.length<(extended?14:4)&&!retreat&&!done&&
            (probe?units.some(o=>o.hp>0&&distance(o)<380-18*(r.pulls.length-4)&&A.sight(s,s,o)):s.y*H<=1653-12*r.pulls.length)){
            retreat=true;returning=false;route=[];waitUntil=i+175;
            const seen=units.filter(o=>o.hp>0&&distance(o)<384&&A.sight(s,s,o));
            r.pulls.push({time:i*.04,near:seen.map(o=>o.type),hp:s.hp});
          }
          if(bend&&probe){refuge.x=350/W;refuge.y=1700/H;}
          if(retreat){
            const wave=r.pulls.at(-1);
            if(!wave.lured&&nearby.length){returning=true;wave.lured=i;waitUntil=i+180;}
            if(lich&&probe&&nearby.some(o=>o.type==='enemy_corrupted_lich_shard'))returning=false;
            if(distance(refuge)<22)returning=false;
            if(!returning){
              focus=nearby.find(o=>!o.boss&&distance(o)<(probe?150:95)&&o.y*H>(probe?1550:1660));
              if(lich&&probe)focus=nearby.find(o=>o.type==='enemy_corrupted_lich_shard')||focus;
              if(bend&&probe){
                focus=nearby.find(o=>o.type==='enemy_corrupted_lich_shard'&&o.y*H>1550)||
                  nearby.find(o=>distance(o)<62&&o.y*H>1630);
                if(distance(refuge)>115){returning=true;focus=null;route=[];}
              }
              if(focus){
                waitUntil=i+75;
                wave.maxClose=Math.max(wave.maxClose||0,nearby.filter(o=>distance(o)<120).length);
              }else if(i>=waitUntil&&s.energy>100){
                retreat=false;route=[];wave.kills=r.kills;wave.endHp=s.hp;
              }
            }
          }
          // Depois de limpar a passagem, concentrar os golpes no núcleo exposto.
          if(!waypoints.length&&boss.hp>0&&boss.elderPhase===3&&nearby.includes(boss))focus=boss;
          if(leaving)focus=null;
          if(!focus&&retreat&&!returning){
            stepping=false;world.steer(0,0);
          }else if(!focus){
            const goal=retreat?refuge:waypoints[0]||(boss.hp>0?boss:stairs);
            if(goal===stairs&&distance(goal)<28){r.descent=A.act(s,'av:down');break;}
            if(i>=repath||!route.length){route=Mundo.path(nav,s,goal);repath=i+60;}
            while(route.length&&distance(route[0])<6)route.shift();
            const p=travel=route[0]||goal;
            world.steer((p.x-s.x)*W,(p.y-s.y)*H);
          }
          if(guardUntil&&i>=guardUntil){A.endGuard(s);guardUntil=0;}
        }
        if(hunt&&focus){
          const dx=(focus.x-s.x)*W,dy=(focus.y-s.y)*H,d=Math.hypot(dx,dy)||1;
          const closing=d>48?1:d<30?-1:0;
          stepping=!!closing;
          world.steer(closing*dx/d,closing*dy/d);
          a.heading=PersonagemAnimado.heading(-dy,dx);
        }
        const ready=!(a.cooldowns.dodge>a.clock)&&s.energy>=A.dodgeCost(s);
        const incoming=!human&&sweep&&f.shots?.find(o=>{
          const x=(s.x-o.x)*W,y=(s.y-o.y)*H,d=x*o.dx+y*o.dy;
          return d>=0&&d<o.speed*.10+10&&Math.abs(x*o.dy-y*o.dx)<15;
        });
        const observe=human&&i*40>=nextDecision*100;
        const input=observe?decide(nextDecision++,signals.splice(0)):null;
        const threat=human?((input==='dodge'||input==='block')&&source):incoming||units.find(e=>e.pending&&e.pending.at-a.clock<.12&&
          (!hunt||distance(e)<(sweep&&!e.boss?64:220)||sweep&&travel&&r.kills&&distance(e.pending)<e.pending.radiusPx+8));
        if(!sweep&&guardUntil&&i>=guardUntil){A.endGuard(s);guardUntil=0;}
        const reserve=input==='block'||plan&&s.energy<plan.reserve&&stall<4&&!travel;
        if(human&&(!observe||input==='hold')){
          // Manter o direcional entre observações, sem emitir outro botão.
        }else if(leaving&&travel&&i-lastRush>=30&&!threat&&s.energy>=8){
          a.heading=PersonagemAnimado.heading((travel.x-s.x)*W,(travel.y-s.y)*H);
          lastRush=i;
          if(A.act(s,'av:dash')==='Impulso frontal.')world.effect('av:dash');
        }else if(plan?.rush&&travel&&!retreat&&waypoints.length&&i-lastRush>=30&&!threat&&s.energy>55){
          a.heading=PersonagemAnimado.heading((travel.x-s.x)*W,(travel.y-s.y)*H);
          lastRush=i;
          if(A.act(s,'av:dash')==='Impulso frontal.'){world.effect('av:dash');r.dashes=(r.dashes||0)+1;}
        }else if((sweep||plan)&&threat&&a.grace<=a.clock&&(!ready||reserve)&&s.energy>=2&&!guardUntil){
          a.heading=PersonagemAnimado.heading((threat.x-s.x)*W,(threat.y-s.y)*H);
          if(A.act(s,'av:block')==='Guarda erguida.'){guardUntil=i+(input==='block'?13:5);r.blocks++;}
        }else if(endurance&&!i){
          A.act(s,'av:dash');world.effect('av:dash');
          r.dash=Math.round(along()-before);
        }else if(ready&&(stall>=(human?8:4)&&(!hunt||travel)||threat&&!reserve&&(!sweep||a.grace<=a.clock))){
          const origin={x:s.x,y:s.y},range=A.dodgeDistance(s);
          // Controle alternativo no mesmo mapa. Inverter o flanco se houver parede.
          if(travel)a.heading=PersonagemAnimado.heading((travel.x-s.x)*W,(travel.y-s.y)*H);
          else if(profile==='flanco'||sweep){
            const target=focus||threat;
            const dx=(target.x-s.x)*W,dy=(target.y-s.y)*H;
            a.heading=PersonagemAnimado.heading(-dy,dx);
            const angle=Math.round(Math.atan2(dx,-dy)*4/Math.PI)*Math.PI/4;
            const p=human?null:A.aimLanding(s,{x:Math.cos(angle),y:Math.sin(angle)},range);
            if(human&&r.rolls%2)a.heading=PersonagemAnimado.heading(dy,-dx);
            if(p&&Math.hypot((p.x-s.x)*W,(p.y-s.y)*H)<range/2)a.heading=PersonagemAnimado.heading(dy,-dx);
          }
          const heading=a.heading;
          const msg=A.act(s,'av:dodge');
          if(msg==='Esquiva.'){
            r.rolls++;world.effect('av:dodge');
            const base=Math.atan2(+heading.includes('down')-heading.includes('up'),+heading.includes('right')-heading.includes('left'));
            if((s.x-origin.x)*W*Math.cos(base)+(s.y-origin.y)*H*Math.sin(base)<8)r.short++;
            if(Math.hypot(along()-before,drift()-offset)<8){
              r.failed++;
              const near=units.filter(o=>o.hp>0&&!o.sealed&&Math.hypot((o.x-origin.x)*W,(o.y-origin.y)*H)<range+32);
              const paths=[];
              for(let deg=-105;deg<=105;deg+=15){
                const angle=base+deg*Math.PI/180;
                let free=0,blocked=null;
                for(let k=1;k<=Math.ceil(range/2);k++){
                  const d=range*k/Math.ceil(range/2),p={x:origin.x+d*Math.cos(angle)/W,y:origin.y+d*Math.sin(angle)/H};
                  if(!P.clear(p.x,p.y,f.nodes)){blocked='wall';break;}
                  const hit=near.filter(o=>!P.separado(p,o));
                  if(!hit.length)free=d;
                }
                paths.push([deg,Math.round(free),blocked]);
              }
              r.stops.push({time:i*.04,origin,heading,range,dx:(s.x-origin.x)*W,dy:(s.y-origin.y)*H,
                bodies:near.map(o=>[o.type,(o.x-origin.x)*W,(o.y-origin.y)*H]),paths});
              if(!r.stop)r.stop={time:i*.04,offset:Math.round(offset),pos:Math.round(before),sign,
                near:units.filter(o=>o.hp>0&&Math.hypot((o.x-s.x)*W,(o.y-s.y)*H)<60)
                  .map(o=>[o.type,Math.round((o.x-s.x)*W),Math.round((o.y-s.y)*H)])};
            }
          }
        }else if((sweep||plan)&&s.energy<(plan?.breath??55)&&!(a.cooldowns.breathe>a.clock)&&(human?i-lastHit<=10||!focus:a.grace>a.clock||focus?.pending||focus?.recoverUntil>a.clock)){
          A.act(s,'av:breathe');r.breaths++;
        }else if(!guardUntil&&!(a.cooldowns.weapon>a.clock)&&s.energy>(plan&&A.reactionReady(s)?8:A.dodgeCost(s)+(plan?.margin??10))){
          const foe=sweep?(focus&&A.weaponTargetInReach(s,focus.id)?focus:null):boss&&A.weaponTargetInReach(s,boss.id)?boss:units.find(o=>o.hp>0&&A.weaponTargetInReach(s,o.id));
          const counter=plan&&A.reactionReady(s);
          if(!counter&&pull&&focus&&!a.charge&&boss.elderPhase!==3&&(!retreat||distance(focus)>55||bend&&r.pulls.length>4))A.act(s,'av:charge');
          else if(foe&&(!pull||!a.charge||a.clock-a.charge.start>=(retreat?.45:.96))){
            const action=pull&&a.charge?'av:release':!counter&&hunt&&(s.energy>28||sweep&&boss.elderPhase===3)?'av:heavy':'av:light';
            if(sweep)a.heading=PersonagemAnimado.heading((foe.x-s.x)*W,(foe.y-s.y)*H);
            a.target=foe.id;const energy=s.energy;A.act(s,action);
            if(s.energy<energy){r.attacks++;world.effect(action);}
          }
        }
        t+=40;draw();
        const step=Math.hypot(along()-before,drift()-offset);
        stall=stepping&&step<.2&&!(a.rootUntil>a.clock)?stall+1:0;
        streak=(along()-before)*sign<.2&&!(a.rootUntil>a.clock)?streak+1:0;
        if(stall*40>r.stuck){r.stuck=stall*40;r.at=i*.04;r.energy=Math.round(s.energy);}
        if(!escape&&streak>=25){sign*=-1;streak=0;}
        const hp=s.hp;A.tick(s,.04);
        r.damage+=Math.max(0,previousHp-hp)+Math.max(0,hp-s.hp);
        r.healing+=Math.max(0,hp-previousHp)+Math.max(0,s.hp-hp);
        // A segunda série isola circulação. Não contar reposição de PV como sobrevivência.
        if(endurance&&!a.dead&&s.hp<r.hp*.65){s.hp=r.hp;r.refills++;}
        if(units.some(o=>o.hp>0&&!o.sealed&&!P.separado(s,o)))r.overlap++;
        for(const ev of A.effects(s))if(!seen.has(ev)){
          seen.add(ev);
          if(human&&(ev.kind==='windup'||ev.kind==='release')){
            const enemy=units.find(o=>o.id===ev.actor);
            if(enemy&&distance(enemy)<(plan.rush&&!enemy.boss&&ev.form===0?95:260)&&A.sight(s,s,enemy)){
              if(ev.kind==='windup')source=enemy;
              else lastHit=i;
              signals.push({kind:ev.kind,art:ev.art,shape:ev.form});
            }
          }
          if(ev.perfectDodge)r.perfect++;
          if(ev.art==='bodyContact')r.touch+=ev.amount;
          if(ev.kind==='impact'&&ev.target==='player'&&ev.amount)r.sources[ev.art]=(r.sources[ev.art]||0)+ev.amount;
          if(ev.kind==='impact'&&ev.actor==='player'&&ev.amount>0)r.hits++;
        }
        r.seconds=(i+1)*.04;
        if(sweep){
          const kills=Object.values(a.kills).reduce((n,v)=>n+v,0);
          if(pull&&boss.hp<r.startBoss&&!r.firstHit)r.firstHit={time:r.seconds,hp:s.hp,kills:r.kills,durability:a.durability[a.right],types:{...a.kills}};
          if(kills!==r.kills||i%250===0||previousHp!==s.hp)r.log.push([r.seconds,Math.round(s.x*W),Math.round(s.y*H),s.hp,Math.round(s.energy),kills,boss.hp,focus?.type]);
          if(kills!==r.kills)r.defeated={...a.kills};
          r.kills=kills;
          if(boss.hp<=0&&!r.win)r.win={time:r.seconds,hp:s.hp,level:s.level,gate:a.gate};
        }
        if(i%(escape?16:sweep?750:hunt?250:125)===0||a.dead||equipped&&boss.hp<=0&&(!sweep||r.win.time===r.seconds)){
          const l=shot%4*300,h=Math.floor(shot/4)*220;shot++;
          c.drawImage(canvas,150,110,300,200,l,h,300,200);
          c.fillStyle='#172a28';c.fillRect(l,h+200,300,20);c.fillStyle='#ffdf98';c.font='13px sans-serif';
          c.fillText('Andar '+n+'    '+r.seconds.toFixed(1)+' s    PV '+Math.ceil(s.hp)+'    Esquivas '+r.rolls,l+8,h+215);
        }
      }
      r.endHp=s.hp;r.bossHp=boss?.hp;r.endPhase=boss?.elderPhase;r.energyLeft=s.energy;
      if(sweep){r.endLevel=s.level;r.floor=a.floor;r.durability=a.durability[a.right];}
      return {png:sheet.toDataURL(),result:r};
    }finally{Date.now=now;performance.now=perf;world.stop();canvas.remove();}
  }};
};
