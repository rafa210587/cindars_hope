/* Poses do jogador em pixels de mundo. Cada recorte mantém o pivô de apoio e a escala do corpo. */
(() => {
  const compass=['right','downright','down','downleft','left','upleft','up','upright'];
  const limit=t=>Math.max(0,Math.min(1,t));
  const soft=t=>{t=limit(t);return t*t*(3-2*t);};
  function heading(dx,dy,last='down'){
    if(!dx&&!dy)return last;
    return compass[(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
  }
  function cardinal(dir){return dir.includes('up')?'up':dir.includes('down')?'down':dir;}
  function activity(id,s){
    if(!id)return '';
    if(id==='av:release')return 'released';
    if(/^av:(light|heavy)$/.test(id))return id==='av:heavy'?'heavy':globalThis.AventuraDados?.weapons?.[s.adv?.right]?.type===4?'bow':'sword';
    if(/^av:slot:/.test(id)){
      const index=Number(id.split(':')[2]);
      const skill=(index<4?s.adv?.slots?.[index]:s.adv?.reserveSlots?.[index-4])||'';
      if(globalThis.PoderesVisuais)return PoderesVisuais.pose(skill);
      if(skill.includes('ranged'))return 'bow';if(skill.includes('melee'))return 'sword';return 'cast';
    }
    if(/^av:(magic|cast)$/.test(id))return globalThis.PoderesVisuais?.pose(s.adv?.spell)||'cast';
    if(id==='av:block')return 'guard';if(id==='av:dodge')return 'dodge';
    if(id.startsWith('v:outcrop:')||id.startsWith('av:mine:'))return 'pick';
    if(id==='v:plots:till')return 'hoe';if(id==='v:plots:water')return 'water';
    if(id.startsWith('v:plots:seed:')||id==='v:plots:fert')return 'sow';
    if(id==='v:plots:harvest')return 'harvest';
    if(id.startsWith('v:land:')||id.startsWith('v:stroke:')){
      const tool=id.split(':')[2];
      if(tool==='water'||tool==='axe')return tool;
      if(['hoe','shovel','fence','harvest'].includes(tool))return 'hoe';
      if(['grass','sapling','seed','fert'].includes(tool))return 'sow';
    }
    if(id==='v:forest:tree')return 'axe';if(id.startsWith('v:forest:'))return 'gather';
    if(id==='v:water:cast'||id==='v:water:reel')return id.endsWith('cast')?'fish':'reel';
    return '';
  }
  const duration={sword:.36,heavy:.72,bow:.58,cast:.62,guard:2,dodge:.31,hurt:.25,pick:.70,
    hoe:.76,water:.91,sow:.76,harvest:.77,axe:.75,gather:.68,fish:.83,reel:.75};
  const gesture={water:'water',hoe:'swing',axe:'swing',pick:'swing',sow:'kneel',harvest:'kneel',gather:'kneel',
    cast:'invoke',guard:'brace',dodge:'sidestep'};
  const sheets={gestos:'arte/personagem-gestos.png',rega:'arte/personagem-rega.png'};
  sheets.espada='arte/espada-corpo.png';
  sheets.esquiva='arte/personagem-esquiva.png';
  sheets.arco='arte/arqueiro-corpo.png';
  const archeryBody=globalThis.ArcoCorpo||(typeof require==='function'?require('./arqueiro-corpo.js'):null);
  archeryBody?.install(globalThis.QuadrosPersonagem);
  ['right','left','down','up'].forEach((dir,row)=>{
    const dodge=globalThis.QuadrosPersonagem['gesture_sidestep/'+dir];
    dodge.sheet='esquiva';
    dodge.frames=dodge.frames.map(([, ,w,h,px,py],i)=>[i*w,row*h,w,h,px,py]);
  });
  const textures={};
  function art(sheet='gestos'){
    if(!textures[sheet]&&typeof Image==='function'){
      const texture=new Image();
      texture.src=sheets[sheet];
      textures[sheet]=texture;
    }
    const texture=textures[sheet];
    return texture?.complete&&texture.naturalWidth?texture:null;
  }
  if(typeof document!=='undefined')Object.keys(sheets).forEach(art);
  // Medidas em pixels da folha nativa. O pé de trás permanece no apoio durante o golpe.
  const weaponStances={
    sword:{windBack:6,advance:10,knee:4,follow:2,step:7},
    axe:{windBack:9,advance:9,knee:6,follow:6,step:7},
    dagger:{windBack:3,advance:10,knee:5,follow:1,step:4},
    spear:{windBack:8,advance:15,knee:5,follow:4,step:11},
    hammer:{windBack:11,advance:7,knee:9,follow:10,step:8},
    shovel:{windBack:4,advance:10,knee:8,follow:3,step:6},
    staff:{windBack:4,advance:2,knee:4,follow:0,step:5},
    wand:{windBack:1,advance:3,knee:1,follow:0,step:1},
    unarmed:{windBack:6,advance:9,knee:4,follow:1,step:6}
  };
  // Giro dos ombros e recuo depois do contato, em pixels do cel nativo.
  const shoulders={sword:[5,3],axe:[8,5],dagger:[2,4],spear:[2,5],hammer:[9,7],
    shovel:[6,4],staff:[4,6],wand:[2,3],unarmed:[5,3]};
  function stanceAt(m,dir,heavy){
    const cfg=weaponStances[m.w.family],load=soft(m.t/m.w.wind)*(1-soft((m.t-m.w.wind)/(m.w.contact-m.w.wind)));
    const push=soft((m.t-m.w.wind)/(m.w.contact-m.w.wind))*(1-soft((m.t-m.w.contact)/(1-m.w.contact)));
    const side=dir.includes('left')?-1:1,dx=dir==='up'||dir==='down'?0:side;
    const dy=dir.includes('up')?-1:dir.includes('down')?1:0;
    const weight=heavy?1.32:1,[turn,recoil]=shoulders[m.w.family];
    const recovery=limit((m.t-m.w.contact)/(1-m.w.contact));
    const recoilBeat=Math.sin(Math.PI*soft(recovery))*recoil;
    const reach=weight*(push*cfg.advance-load*cfg.windBack-recoilBeat*.64);
    return {side,lean:dx*reach,drop:weight*(cfg.knee*load+cfg.follow*push-recoilBeat*.45)+dy*reach*.3,
      twist:side*weight*turn*(push*.70-load+recoilBeat*.035),
      spread:cfg.step*weight*Math.max(load*.70,push)/27};
  }
  function stancePoint(st,x,y){
    const pivot=-7*st.side,upper=soft(-y/27),width=1+st.spread*(1-upper);
    const shoulder=soft((-y-19)/24);
    return {x:pivot+(x-pivot)*width+st.lean*upper+st.twist*shoulder,y:y+st.drop*upper,width};
  }
  function spellPosture(p,gesture,prep,recovery){
    const anchored=gesture==='kneel',ward=gesture==='brace',lateral=!['up','down'].includes(p.dir);
    const depth=p.dir.includes('up')?-1:p.dir.includes('down')?1:0;
    const wind=Math.sin(Math.PI*soft(prep)),cast=1-soft(recovery/.64),settle=Math.sin(Math.PI*soft(recovery));
    const thrust=(anchored?1:ward?3:7)*(prep<1?-wind:cast);
    p.stance={side:p.side,lean:lateral?p.side*thrust:0,drop:(anchored?8:ward?4:2)*wind+depth*thrust*.35-2*settle,
      twist:p.side*((ward?2:4)*wind-(prep<1?0:2*cast)),spread:(anchored?.22:ward?.12:.08)*Math.max(wind,settle)};
    const hand=stancePoint(p.stance,p.hand[0],p.hand[1]);p.hand=[hand.x,hand.y];return p;
  }
  function drawWeaponBody(ctx,tex,frame,k,st){
    const [sx,sy,w,h,px,py]=frame;
    // Tronco rígido; as tiras abaixo da cintura dobram os joelhos sobre o pé de apoio.
    for(let sourceY=0;sourceY<h;){
      const end=sourceY===0?Math.max(1,Math.floor(py-44)):Math.min(h,sourceY+3);
      const top=stancePoint(st,-px,sourceY-py),bottom=stancePoint(st,-px,end-py);
      ctx.drawImage(tex,sx,sy+sourceY,w,end-sourceY,top.x*k,top.y*k,w*k*top.width,(bottom.y-top.y)*k);
      sourceY=end;
    }
  }
  // Os idles longos repetem um ciclo curto de giro de cabeça (frente, meio-giro, três-quartos, volta).
  // A pose de frente descansa ~1,6 s e o olhar ao redor passa em ~0,11–0,17 s por quadro;
  // os laterais curtos alternam devagar. Sem isso o giro de cabeça repetia a cada 1,2 s.
  // Índices medidos em arte/personagem.png onde a pose de frente/costas inicial se repete.
  const idleRest={};
  // Idle de frente: pose medida de cada um dos 76 quadros (0–5 = giro de cabeça; 6–9 = piscada e gesto).
  // Intermediários gerados no ChatGPT (arte/gpt-bruto/idle-frente-12.png) ficam na última linha do
  // atlas e entram logo depois da pose correspondente; o de 3→4 foi descartado por recuar o giro.
  const posesFrente=[0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,6,7,0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,8,
    0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,0,1,2,3,4,5,9];
  const entreFrente={0:[0,1340,42,76,21,72],1:[42,1340,42,76,21,72],2:[84,1340,42,76,21,72],4:[126,1340,42,76,21,72],5:[168,1340,42,76,21,72]};
  // Idle de costas: 9 poses (olhar para o lado e voltar) repetidas 4 vezes + 1 final; todos os
  // 9 intermediários (arte/gpt-bruto/idle-costas-18.png) entram, na mesma linha extra do atlas.
  const posesCostas=[...Array(4)].flatMap(()=>[0,1,2,3,4,5,6,7,8]).concat([9]);
  const entreCostas=Object.fromEntries([0,1,2,3,4,5,6,7,8].map(k=>[k,[210+k*42,1340,42,76,21,70]]));
  for(const [chave,poses,entre] of [['idle/down',posesFrente,entreFrente],['idle/up',posesCostas,entreCostas]]){
    const quadros=globalThis.QuadrosPersonagem?.[chave];
    if(!quadros||quadros.frames.length!==poses.length)continue;
    const frames=[],rest=[];
    quadros.frames.forEach((f,i)=>{
      if(poses[i]===0)rest.push(frames.length);
      frames.push(f);
      const meio=entre[poses[i]];if(meio)frames.push(meio);
    });
    quadros.frames=frames;idleRest[chave]=rest;
  }
  // Idles laterais: 4 poses + 1 intermediário depois de cada uma (arte/gpt-bruto/idle-lado-8.png),
  // na linha extra do atlas; o lado direito é o espelho exato do esquerdo. Pose segura 0,6 s, intermediário 0,18 s.
  const idleDuracoes={};
  for(const [chave,x0] of [['idle/left',600],['idle/right',780]]){
    const quadros=globalThis.QuadrosPersonagem?.[chave];
    if(!quadros||quadros.frames.length!==4)continue;
    quadros.frames=quadros.frames.flatMap((f,k)=>[f,[x0+k*43,1340,41,76,20.5,72]]);
    idleDuracoes[chave]=quadros.frames.map((f,i)=>i%2?.18:.6);
  }
  const idleTimelines=new Map();
  function idleFrame(key,count,time){
    const duracoes=idleDuracoes[key];
    if(!duracoes&&count<=10)return Math.floor(time*1.2)%count;
    let line=idleTimelines.get(key);
    if(!line){
      let total=0;line=[];
      const rest=new Set(idleRest[key]||[0]);
      for(let i=0;i<count;i++){total+=duracoes?.[i]??(rest.has(i)?1.6:.11);line.push(total);}
      idleTimelines.set(key,line);
    }
    const at=time%line[line.length-1];
    let lo=0,hi=line.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(line[mid]>at)hi=mid;else lo=mid+1;}
    return lo;
  }
  function bodyPose({dir,distance,walking,idleTime,action,age,deadTime,charge,weapon,released,skipWeaponStance}){
    if(action?.startsWith('sobrevivencia/')&&deadTime==null&&!charge){
      const stance=globalThis.SobrevivenciaVisual.body(action.slice(14),dir,age*1000);
      if(stance)return stance;
    }
    if(action?.startsWith('oficio/')&&deadTime==null&&!charge){
      const work=globalThis.OficioVisual.pose(action.slice(7),dir,age*1000);if(work)return work;
    }
    if(action?.startsWith('arcana/')&&deadTime==null&&!charge){
      const cast=globalThis.MagiasVisuais?.body(action.slice(7),dir,age*1000);
      if(cast)return cast;
    }
    const arsenal=globalThis.ArsenalVisual;
    if(arsenal&&weapon&&deadTime==null&&!charge?.bow&&action!=='bow'&&(charge||['sword','heavy'].includes(action))){
      const heavy=!!charge||action==='heavy',profile=arsenal.weapon(weapon);
      const elapsed=released?profile.recover*1.70*profile.wind+age*(1-profile.wind):age;
      const strike=arsenal.motion(weapon,heavy,charge?.age??elapsed,!!charge);
      if(strike.active&&strike.w.family!=='bow'){
        const sword=strike.w.family==='sword';
        const key=sword?'sword/'+(heavy?'heavy/':'light/')+dir:'gesture_'+strike.w.gesture+'/'+cardinal(dir);
        const clip=globalThis.QuadrosPersonagem[key];
        let frame=Math.min(clip.frames.length-1,Math.floor(strike.gestureTime*clip.frames.length));
        if(sword){
          frame=0;
          while(frame+1<clip.phase.length&&strike.t+1e-9>=clip.phase[frame+1])frame++;
          const next=Math.min(frame+1,clip.phase.length-1);
          const blend=limit((strike.t-clip.phase[frame])/(clip.phase[next]-clip.phase[frame]||1));
          strike.rotation=clip.angles[frame]+(clip.angles[next]-clip.angles[frame])*blend;
          // O fio ultrapassa o alvo e volta para a guarda. O ângulo de contato continua no cel pintado.
          const recovery=limit((strike.t-strike.w.contact)/(1-strike.w.contact));
          strike.rotation+=(heavy?.29:.18)*Math.sin(Math.PI*soft(recovery))*Math.cos(Math.PI*recovery);
        }
        const side=dir.includes('left')?-1:1,flip=!sword&&(dir==='upleft'||dir==='downleft'),g=clip.grips[frame];
        const stance=skipWeaponStance?null:stanceAt(strike,dir,heavy);
        const rawX=g[0]*(flip?-1:1),hand=stance?stancePoint(stance,rawX,g[1]):{x:rawX,y:g[1]};
        return {key,frame,flip,side,dir,t:strike.t,strike,stance,action:'weapon',hand:[hand.x,hand.y,g[2]],
          turn:0,bend:0,lift:0,lean:stance?0:side*strike.drive*(strike.w.family==='spear'?4:2)};
      }
      if(!strike.active&&strike.w.family!=='bow')action='';
    }
    const active=age>=0&&age<duration[action];
    const t=active?limit(age/duration[action]):0,side=dir.includes('left')?-1:1;
    if(active&&!charge&&deadTime==null&&gesture[action]){
      const key='gesture_'+gesture[action]+'/'+cardinal(dir),clip=globalThis.QuadrosPersonagem[key];
      let frame=0;
      while(frame+1<clip.phase.length&&t>=clip.phase[frame+1])frame++;
      const flip=dir==='upleft'||dir==='downleft',grip=clip.grips[frame];
      const hand=flip?[-grip[0],grip[1],grip[2]]:grip;
      return {key,frame,turn:0,bend:0,lift:0,lean:0,side,dir,t,action,hand,flip};
    }
    let clip=walking?'walk':'idle',phase=walking?(distance/70)%1:0,turn=0,bend=0,lift=0,lean=0;
    if(charge){
      clip=charge.bow?'bow':'attack_heavy';phase=.30*soft(charge.age/.4);
      bend=.045*soft(charge.age/.26);lean=-side*1.7*soft(charge.age/.3);
    }else if(active){
      const strike=Math.sin(Math.PI*soft((t-.17)/.74)),prep=Math.sin(Math.PI*limit(t/.29));
      if(['sword','heavy','bow'].includes(action)){
        clip={sword:'attack_sword',heavy:'attack_heavy',bow:'bow'}[action];
        phase=t<.32?.25*t/.32:t<.54?.25+.49*(t-.32)/.22:.74+.25*(t-.54)/.46;
        lean=(strike*3-prep*1.4)*side;
      }else{clip='idle';phase=0;
        if(action==='hurt'){lean=-3.8*side*Math.sin(t*Math.PI);turn=-.12*side*(1-t);bend=.09*(1-t);}
        else {bend=.13*strike;
          turn=side*(.15*strike-.13*prep);lean=side*(3*strike-1.5*prep);}
      }
    }
    if(deadTime!=null){clip='idle';phase=0;const fall=soft(deadTime/.48);turn=side*1.45*fall;lift=-3*fall;bend=.10*fall;}
    const key=clip+'/'+(clip==='idle'?cardinal(dir):dir);
    const frames=globalThis.QuadrosPersonagem[key].frames;
    const frame=clip==='idle'&&!active&&deadTime==null?idleFrame(key,frames.length,idleTime):
      Math.min(frames.length-1,Math.floor(phase*frames.length));
    return {key,frame,turn,bend,lift,lean,side,dir,t,action:active&&!charge&&deadTime==null?action:''};
  }
  function pose(input){
    const melee=input.skill&&globalThis.CorpoGolpes?.pose(input,step=>pose({...step,skipWeaponStance:true}));
    if(melee)return melee;
    const gear=input.equipment,right=gear?gear.right:input.weapon,left=gear?.left,arsenal=globalThis.ArsenalVisual;
    const weapon=input.weapon,used=weapon===right||weapon===left;
    let options=input;
    if(input.action==='released')options={...input,released:true,action:arsenal?.weapon(weapon||'unarmed').family==='bow'?'bow':'heavy'};
    if(gear&&weapon&&weapon!=='unarmed'&&!used)options={...options,action:'',charge:null,weapon:null};
    const p=bodyPose(options);
    let drawn=p.strike?weapon:p.key.startsWith('bow/')?[right,left].find(id=>id&&arsenal?.weapon(id).family==='bow'):
      p.action==='axe'?[right,left].find(id=>id&&arsenal?.weapon(id).family==='axe'):null;
    const isEquippedBow=weapon&&arsenal?.weapon(weapon).family==='bow'&&(!gear||used);
    const archeryAction=['bow','bowReleased','bowMark'].includes(input.action);
    if(arsenal&&archeryBody&&input.deadTime==null&&(archeryAction||input.charge?.bow||
      (isEquippedBow&&['sword','heavy','released'].includes(input.action)))){
      const id=isEquippedBow?weapon:'weapon_bow_basic',heavy=!!input.charge||input.action==='heavy'||input.action==='released';
      const profile=arsenal.weapon(id),released=['released','bowReleased'].includes(input.action);
      const span=profile.recover*(heavy?1.7:1),release=profile.wind;
      const t=input.charge?.bow?release*soft(input.charge.age/.32):released?release+input.age/span:input.age/span;
      if(t<1){
        const m=arsenal.motion(id,heavy,t*span),mark=input.action==='bowMark';
        const frame=archeryBody.frameAt(t,release,mark),key='archery/'+input.dir;
        const archery=archeryBody.hands(input.dir,frame,mark);
        const sinceRelease=(t-release)*span;
        archery.vibration=!mark&&sinceRelease>0&&sinceRelease<.16?
          (heavy?4.8:3.6)*Math.exp(-21*sinceRelease)*Math.sin(79*sinceRelease):0;
        // No instante da soltura a geometria volta ao pivô que gera a flecha.
        const before=t<=release,beat=Math.sin(Math.PI*soft(before?t/release:(t-release)/(1-release)));
        const side=input.dir.includes('left')?-1:1,lateral=!['up','down'].includes(input.dir);
        const depth=input.dir.includes('up')?-1:input.dir.includes('down')?1:0;
        const weight=heavy?1.35:1,shift=(before?-3:-5)*beat*weight;
        const stance={side,lean:lateral?side*shift:0,twist:side*beat*(before?-2:2),
          drop:beat*(before?2:3)*weight+depth*shift*.36,spread:beat*(before?.11:.07)*weight};
        for(const anchor of ['grip','nock']){
          const point=stancePoint(stance,...archery[anchor]);archery[anchor]=[point.x,point.y];
        }
        Object.assign(p,{key,frame,strike:m,hand:archery.grip,archery,stance,action:'archery',t,flip:false,
          side:input.dir.includes('left')?-1:1,turn:0,bend:0,lift:0,lean:0});
        drawn=isEquippedBow?weapon:null;
      }else if(!input.charge){
        Object.assign(p,bodyPose({...input,charge:null,action:'',weapon:null}));
        drawn=null;
      }
    }
    p.carryStep=input.walking?Math.round(Math.sin(input.distance*4*Math.PI/61)):0;
    p.backWeapon=right&&right!=='unarmed'&&right!==drawn?right:null;
    p.sideWeapon=left&&left!==right&&left!==drawn?left:null;
    p.offhand=!!drawn&&drawn===left;
    p.brokenRight=gear?.durability?.[right]===0;p.brokenLeft=gear?.durability?.[left]===0;
    if(gear&&p.strike&&used&&drawn&&drawn!=='unarmed'){
      const m=p.strike;
      // Segurar conserva a arma na mão. Soltar continua a preparação na mesma posição.
      const grip=input.charge?soft((input.charge.age||0)/.15):
        (input.action==='released'?1:soft(m.t/(m.w.wind*.86)))*(1-soft((m.t-.71)/.29));
      p.transition={grip:p.archery?soft(m.t<.12?m.t/.12:m.t>.85?(1-m.t)/.15:1):grip};p.scabbard=['sword','dagger'].includes(m.w.family)?drawn:null;
    }
    return p;
  }
  function tool(ctx,p,height){
    if(p.oficio){globalThis.OficioVisual.tool(ctx,p,height);return;}
    if(p.survival){globalThis.SobrevivenciaVisual.held(ctx,p,height);return;}
    if(p.strike){globalThis.ArsenalVisual.held(ctx,p,height);return;}
    const {action:a,t,side}=p;
    if(!['pick','hoe','axe','sow','harvest','gather','fish','reel','cast','guard'].includes(a))return;
    const stroke=Math.sin(Math.PI*soft((t-.18)/.76)),contact=limit((t-.49)/.4);
    ctx.save();ctx.scale(side*height/42,height/42);
    if(p.hand){
      const unit=42/globalThis.QuadrosPersonagem[p.key].height;
      ctx.translate(p.hand[0]*unit*side,p.hand[1]*unit);
    }else ctx.translate(4,-19);
    if(['axe','pick','hoe'].includes(a)){
      ctx.save();ctx.rotate(p.hand?p.hand[2]*Math.PI/180:-1.6-.55*Math.sin(Math.PI*limit(t/.28))+2.28*stroke);
      ctx.fillStyle='#684327';ctx.fillRect(-2,-1,19,3);ctx.fillStyle='#c9b58a';ctx.fillRect(3,-1,10,1);
      ctx.fillStyle='#687378';ctx.fillRect(15,-5,3,10);ctx.fillStyle='#c0c9bb';
      if(a==='axe')ctx.fillRect(16,1,7,6);else if(a==='hoe')ctx.fillRect(15,4,7,3);else ctx.fillRect(11,-4,13,2);ctx.restore();
      if(contact>0&&contact<1){ctx.fillStyle=a==='pick'?'#c7c2a6':'#9d7844';for(let i=0;i<5;i++){
        ctx.fillRect(13+contact*(i*4-6),17-Math.sin(contact*Math.PI)*(6+i)+contact*4,2,2);}}
    }else if(a==='fish'||a==='reel'){
      const tip=8+19*stroke,ty=-13+12*stroke;ctx.strokeStyle='#d2ac6a';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tip,ty);ctx.stroke();
      ctx.strokeStyle='#c5d4c4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tip,ty);ctx.quadraticCurveTo(tip+13,ty-6,tip+22,14);ctx.stroke();ctx.fillStyle='#c65c46';ctx.fillRect(tip+21,13,3,3);
    }else if(a==='guard'){
      if(!globalThis.CombateAnimado?.drawShield?.(ctx,p.dir,t)){
        ctx.fillStyle='#6e807c';ctx.beginPath();ctx.moveTo(4,-8);ctx.lineTo(13,-6);ctx.lineTo(12,2);ctx.lineTo(8,7);ctx.lineTo(4,2);ctx.fill();ctx.fillStyle='#dfc68d';ctx.fillRect(7,-6,2,10);
      }
    }else if(a==='cast'){
      if(t<.64){ctx.globalAlpha=Math.sin(Math.PI*t/.64);ctx.fillStyle='#acf4ed';ctx.fillRect(5+stroke*4,-4-stroke*3,4,4);}
    }else{ctx.fillStyle=a==='sow'?'#dcba64':'#b5c176';for(let i=0;i<5;i++){
      const f=a==='sow'?contact:1-contact;ctx.fillRect(4+f*(7+i*1.5),2+i%2+f*f*13,2,2);}}
    ctx.restore();
  }
  function draw(ctx,tex,x,y,height,p,gestureOverride){
    if(!tex)return;
    let clip=globalThis.QuadrosPersonagem[p.key],frame=p.frame;
    if(clip.authored){
      const sheet=gestureOverride||art(clip.sheet);
      if(sheet)tex=sheet;
      else{clip=globalThis.QuadrosPersonagem['idle/'+cardinal(p.dir)];frame=0;}
    }
    const [sx,sy,w,h,px,py]=clip.frames[frame],k=height/clip.height;
    ctx.save();ctx.translate(Math.round(x+p.lean),Math.round(y-p.lift));ctx.rotate(p.turn);ctx.scale(1+p.bend*.28,1-p.bend);
    const back=p.dir.includes('up');
    const carry=()=>{
      const a=globalThis.ArsenalVisual;if(!a)return;
      if(p.sideWeapon)a.stowed(ctx,p.sideWeapon,p.dir,height,p.carryStep,true,false,p.brokenLeft);
      if(p.backWeapon)a.stowed(ctx,p.backWeapon,p.dir,height,p.carryStep,false,false,p.brokenRight);
      if(p.scabbard)a.stowed(ctx,p.scabbard,p.dir,height,p.carryStep,p.offhand,true);
    };
    if(!back)carry();
    const frontHeld=p.transition&&p.transition.grip<.40?back:!back;
    if(!frontHeld)tool(ctx,p,height);
    ctx.save();if(p.flip)ctx.scale(-1,1);
    if(p.stance){
      const st=p.flip?{...p.stance,side:-p.stance.side,lean:-p.stance.lean,twist:-p.stance.twist}:p.stance;
      drawWeaponBody(ctx,tex,clip.frames[frame],k,st);
    }else ctx.drawImage(tex,sx,sy,w,h,-px*k,-py*k,w*k,h*k);
    ctx.restore();
    if(back)carry();
    if(frontHeld)tool(ctx,p,height);ctx.restore();
  }
  const api={heading,activity,pose,draw,spellPosture};globalThis.PersonagemAnimado=api;
  if(typeof module!=='undefined')module.exports=api;
})();
