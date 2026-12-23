/* Pose compartilhada pelo jogo e pelo ateliê. Coordenadas locais em pixels, origem entre as solas.
   A profundidade é projetada só após resolver cada articulação. */
const Piloto = (() => {
  const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
  const tau=2*Math.PI, {sin,cos,round,abs}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const track=(keys,t)=>{
    for(let i=1;i<keys.length;i++){
      const [a,x]=keys[i-1],[b,y]=keys[i];
      if(t<=b)return mix(x,y,ease((t-a)/(b-a)));
    }
    return keys.at(-1)[1];
  };
  const actions={
    idle:['Repouso',12,2.4], walk:['Caminhar',20,.8], draw:['Sacar',16,.4],
    light:['Corte leve',24,.48], heavy:['Corte pesado',44,1.1],
    guard:['Defender',32,1.12], dodge:['Esquiva frontal',16,.31],
    backstep:['Recuar',16,.31],leftstep:['Esquiva à esquerda',16,.31],rightstep:['Esquiva à direita',16,.31],
    shot:['Disparar',26,.58], aim:['Mirar',20,1.2], store:['Guardar',16,.4]
  };
  const profile=id=>Tecnica.family(id)==='crossbow'?{family:'bow',wind:.32,recover:1.32}:ArsenalVisual.weapon(id);
  const frames=(action,id)=>action==='shot'&&Tecnica.family(id)==='crossbow'?44:actions[action][1];
  function duration(action,id){
    const w=profile(id);
    if(id==='weapon_tool_shovel'&&['light','heavy'].includes(action))return .6;
    const base=action==='shot'?w.recover:['light','heavy'].includes(action)?Tecnica.moves[Tecnica.family(id)][action==='light'?2:3]:actions[action][2];
    return ['light','heavy','shot'].includes(action)&&Mostruario.read(id).runes?.includes('swift')?base/1.12:base;
  }
  const evasions={dodge:[1,0],backstep:[-1,0],leftstep:[0,-1],rightstep:[0,1]};
  // Dois segmentos de comprimento fixo em coordenadas locais, antes da projeção.
  function solveArm(origin,target,pole){
    const sub=(v,w)=>v.map((x,i)=>x-w[i]),dot=(v,w)=>v.reduce((sum,x,i)=>sum+x*w[i],0);
    const along=(v,w,d)=>v.map((x,i)=>x+w[i]*d);
    const diff=sub(target,origin),len=Math.hypot(...diff)||.001;
    const axis=diff.map(x=>x/len),reach=Math.min(len,19.98);
    const offset=along(pole,axis,-dot(axis,pole));
    const bend=Math.sqrt(100-reach*reach/4)/(Math.hypot(...offset)||1);
    return [along(origin,axis,reach),along(along(origin,axis,reach/2),offset,bend)];
  }
  // A mão dominante precisa caber no alcance de ambos os ombros,
  // descontando a distância entre as duas empunhaduras no eixo da peça.
  function sharedGrip(sockets,target,offset){
    const centers=[sockets[1],sockets[0].map((v,k)=>v-offset[k])];
    let root=target;
    for(let i=0;i<14;i++)for(const center of centers){
      const delta=root.map((v,k)=>v-center[k]),len=Math.hypot(...delta);
      if(len>19.7)root=center.map((v,k)=>v+delta[k]*19.7/len);
    }
    return [root.map((v,k)=>v+offset[k]),root];
  }
  // A passada desloca o desenho inteiro depois de compor o atlas. A ponta não
  // fica limitada pelos 80 pixels disponíveis de cada lado do centro do quadro.
  function thrust(heavy,t){
    return track(heavy?[[0,0],[.42,0],[.64,1],[.72,1],[.9,.18],[1,0]]:
      [[0,0],[.21,0],[.46,1],[.55,1],[.84,.13],[1,0]],t);
  }
  function rootStep({id,dir,action,finisher},frame){
    if((action!=='light'&&action!=='heavy')||Tecnica.family(id)!=='spear')return [0,0];
    const a=dirs.indexOf(dir)*tau/8,heavy=action==='heavy';
    const stride=(Mostruario.slots.weapons[id]?.two?22:18)+(finisher?10:0);
    const phase=thrust(heavy,frame/(frames(action,id)-1));
    // O eixo vertical ainda perde 13% da haste e parte do avanço dos braços
    // na projeção. A passada precisa cobrir essa diferença perto do contato.
    return [stride*cos(a)*phase,(stride+13)*sin(a)*phase];
  }
  // Intensidades locais de repouso armado, antes da projeção e do ajuste de estatura.
  const postures={
    sword:{bend:3,advance:3,pitch:.73},
    great:{bend:4,advance:2,pitch:.94,weight:1},
    hammer:{bend:4,advance:1,pitch:.73,weight:1},
    axe:{bend:3.6,advance:2,pitch:.89,weight:.85},
    mace:{bend:3,advance:2,pitch:.84,weight:.65},
    flail:{bend:3,advance:2,pitch:.95,weight:.7},
    dagger:{bend:5,advance:5,pitch:.48},
    spear:{bend:3,advance:3,pitch:.34},
    bow:{bend:2,advance:2,pitch:.6},
    crossbow:{bend:2.5,advance:2,pitch:.6},
    staff:{bend:1,advance:1,pitch:.84},
    wand:{bend:1,advance:2,pitch:.94}
  };
  function pose({rigKey,dir,action,id,trajectory,gripCurve,shield,carry='hand',gesture:g,inHand=false,drive=0,offhand=false,relaxedArm=false,posture,stepWidth=0,neckHeight=0,stance,sprint=false,readiness=0,air=0,crouch=0,brace=0,turn=0,sentado=false,comboStep,finisher,contactPhase,contactPoint,walkPhase,walkDir,form},frame){
    const i=dirs.indexOf(dir),a=i*tau/8,dx=cos(a),dy=sin(a);
    const n=frames(action,id), cycle=['walk','idle','aim'].includes(action);
    const t=frame/(cycle?n:n-1),phase=t*tau,walk=action==='walk',idle=action==='idle';
    const heavy=action==='heavy',cut=heavy||action==='light',guard=action==='guard',dodge=!!evasions[action];
    const [forward,lateral]=evasions[action]||[0,0];
    const w=profile(id),bow=w.family==='bow',aim=action==='aim',shot=action==='shot';
    const family=Tecnica.family(id),two=Mostruario.slots.weapons[id]?.two;
    const dual=family==='dagger'||!!form?.cross,great=family==='great';
    if(two)shield=false;
    const quickCut=family==='sword'&&action==='light',reverse=quickCut&&comboStep===2;
    // Alinhar o centro do arco ao quadro de dano em qualquer velocidade.
    const contact=form?.43:Math.floor((contactPhase||.43)*n)/(n-1);
    const u=quickCut?(t<=contact ? .43*t/contact : .43+.57*(t-contact)/(1-contact)):t;
    const overhead=!quickCut&&family==='sword'&&(dy<-.5||dy>.5&&abs(dx)>.5)&&cut;
    const highGuard=family==='sword'&&dy<-.5&&inHand&&(walk||idle||dodge)&&!g;
    const move=cut?Tecnica.sample(family,heavy,t):null;
    const cross=family==='crossbow',bolt=cross&&(shot||aim);
    const kick=cross&&shot?track([[0,0],[.32,0],[.38,1],[.51,0]],t):0;
    const shoulderAim=aim?1:bolt?track([[0,0],[.21,1],[.4,1],[.56,0],[.91,0],[1,0]],t):0;
    const reload=cross&&shot?track([[0,0],[.48,0],[.61,1],[.82,1],[1,0]],t):0;
    const change=action==='draw'||action==='store',draw=action==='store'?1-t:t;
    const pickup=bow&&change,handCarry=bow&&carry==='hand'&&!change&&!aim&&!shot;
    const gripPhase=pickup?ease((draw-.267)/.733):0;
    const step=walk?.68*cos(phase-.24):0,breath=idle||aim?sin(phase):0;
    // Golpe pesado tem uma sustentação de cerca de 0,24 s, depois acelera na descida.
    const anticipation=heavy?track([[0,0],[.25,1],[.47,.97],[.645,0]],t):
      cut?track([[0,0],[.21,1],[.47,0]],t):0;
    const hit=heavy?track([[0,0],[.47,0],[.65,1],[.73,1.04],[1,0]],t):
      cut?track([[0,0],[.21,0],[.45,1],[.61,.96],[1,0]],t):0;
    const arc=heavy?track([[0,.52],[.25,.84],[.47,.79],[.65,.07],[.76,-.15],[1,.52]],t):
      cut?track([[0,.52],[.21,1.44],[.45,0],[.635,-1.26],[.8,-.74],[1,.52]],t):0;
    const block=guard?track([[0,0],[.25,1],[.72,1],[1,0]],t):0;
    const recoil=guard?track([[0,0],[.455,0],[.535,1],[.68,0]],t):0;
    const ev=dodge?track([[0,0],[.14,.62],[.36,1],[.61,.85],[.78,.58],[1,0]],t):0;

    const travel=dodge?ease((t-.08)/.65)-.5:0;
    const shift=[(forward*dx-lateral*dy)*travel*42,(forward*dy+lateral*dx)*travel*23];
    const pull=aim?1:shot?ease((t-.16)/(w.wind-.16)):0;
    const release=shot?ease((t-w.wind)/.074):0;
    const raised=aim?1:shot?track([[0,0],[.28,.94],[w.wind,1],[.68,1],[1,0]],t):0;
    const readyCarry=inHand&&!bow&&!change&&!cut&&!guard;
    const armed=readyCarry||cut||guard||aim||shot||change;
    // O ator fornece a intensidade. A pose não consulta alvo, relógio ou inventário.
    const combat=inHand&&(walk||idle||dodge)&&!g?clamp(readiness):0;
    const style=postures[family]||postures.sword;
    const weight=(style.weight||0)*combat;
    const ready=readyCarry||handCarry?combat:pickup?gripPhase:change?ease((draw-.27)/.73):armed?1:0;
    let sink=(walk?1.08*cos(2*phase-.73):0)+breath*.8+block*3+recoil*2+anticipation*(heavy?-1:1)+hit*(heavy?6:2);
    let push=(walk?1:0)+hit*(heavy?10:7)-anticipation*(heavy?6:4)+block*2-recoil*3-raised;

    let twist=arc*(heavy?.32:.49)+step*.24+raised*1.06+block*.59;
    if(move)({push,sink,twist}=move);
    if(dodge){
      // O pé de apoio empurra, o quadril atravessa a passada e o joelho absorve a chegada.
      sink=track([[0,0],[.13,sprint?3:7],[.42,sprint?-2:1],[.72,sprint?4:8],[1,0]],t);
      push=forward*track([[0,0],[.13,-2],[.38,sprint?10:7],[.72,3],[1,0]],t);
      twist=(lateral||forward)*track([[0,0],[.15,-.22],[.5,.38],[.8,-.12],[1,0]],t);
    }
    // O cotovelo abre, o pulso cruza a linha da testa e o peso passa ao pé da frente.
    const rise=overhead?track(heavy?[[0,0],[.28,.86],[.46,1],[.57,.96],[.7,.36],[.85,0],[1,0]]:
      [[0,0],[.19,.53],[.38,1],[.51,.86],[.7,.16],[.86,0],[1,0]],t):0;
    const sweep=overhead?track(heavy?[[0,0],[.42,0],[.55,.28],[.67,.85],[.77,1],[1,0]]:
      [[0,0],[.2,0],[.42,.36],[.6,.93],[.69,1],[1,0]],t):0;
    if(overhead)twist=.48*rise-.87*sweep;
    if(bolt){push=shoulderAim*2-kick*4+reload*3;sink=reload*4+kick*2+shoulderAim;twist=shoulderAim*.58;}
    const combo=(cut||shot)&&(comboStep===2||finisher)?Tecnica.combo(family,finisher,
      shot?track([[0,0],[w.wind*.62,1],[w.wind,0]],t):anticipation,
      shot?track([[0,0],[w.wind,1],[.86,0]],t):hit):null;
    if(combo){
      push+=combo.push;sink+=combo.sink;twist+=combo.twist;
      if(move){
        move.h+=combo.lift;move.yaw+=combo.yaw;move.pitch+=combo.pitch;
        move.step+=combo.step;
      }
    }
    if(quickCut){
      push=track([[0,3],[.21,reverse?0:-3],[.43,reverse?11:9],[.55,reverse?12:10],[.72,7],[1,3]],u);
      sink=track([[0,3],[.2,reverse?6:1],[.48,reverse?2:5],[.64,4],[1,3]],u);
      twist=track([[0,.28],[.21,.83],[.44,-.37],[.61,-.82],[1,.28]],u)*(reverse?-1:1);
    }
    const landing=dodge?track([[0,0],[.55,0],[.8,1],[1,0]],t):0;
    sink+=style.bend*combat+landing*weight*2+5*crouch+brace*3;
    push+=style.advance*combat+air*2+brace*2;
    twist+=(bow?.48:.28)*combat+.52*turn-.23*brace;
    if(stance){push+=stance.forward;sink+=stance.bend;twist+=stance.turn;}
    // Transferência de peso antes da projeção e da solução das duas mãos.
    // Não muda a trajetória no mapa nem o instante do dano.
    if(stance?.load&&cut&&family==='hammer'){
      push+=stance.load*(hit-anticipation);
      sink+=stance.load*(hit-.5*anticipation);
    }
    if(stance?.drawWeight&&bow&&(aim||shot)){
      push-=stance.drawWeight*pull*(1-release);
      sink+=stance.drawWeight*raised;
    }
    if(g){push=g.push;sink=g.sink;twist=g.twist;}
    if(form){
      sink+=form.sink;push+=form.push;twist+=form.twist;
      if(move){move.pitch+=form.pitch;move.yaw+=form.yaw;}
    }
    push+=drive;
    if(sentado){sink+=7;push+=2;}
    const lean=g?g.lean:push*.48+ev*(forward>0?4:1);
    // Mudar a altura do quadril sem encurtar os braços nem a passada.
    const bodyHeight=h=>stance?h+(stance.hip-25)*(stance.equipped?1:clamp((h-2)/23))+(stance.torso||0)*clamp((h-25)/13):h;
    const point=(f,r,h)=>[round(f*dx-r*dy),round((f*dy+r*dx)*.55-bodyHeight(h)),f*dy+r*dx];
    const sway=ev*lateral*6+(walk?sin(phase)*1.15:0);
    const hip=point(push*.42,step*.45+sway*.8,25-sink);
    const chest=point(push,step*.25+sway*.75,38-sink);
    const profileView=abs(dx)>.99&&(walk||idle)&&!g;
    const head=point(push+lean-(profileView?1:0),step*.18+sway*(walk?.48:1.42),53+neckHeight*(1-(g?.fold||0))-sink-ev*2-(g?.bowHead||0));
    const companion=rigKey?.startsWith('npc_');
    // Contrapeso do tronco durante a descida, sem mover os pés ou o alvo.
    if(companion&&family==='hammer'&&cut&&dy<-.5){
      const shift=round((dx<-.5?4:7)*hit);
      chest[0]+=shift;head[0]+=shift;
    }
    const span=stance?.span??8;
    const anchored=posture&&(walk||idle)&&!g&&!sentado&&!air&&!crouch&&!brace&&!turn&&
      !drive&&!shield&&!inHand&&!offhand&&!stance?.equipped&&!readiness&&!sprint;
    const lead=anchored&&walk?round(posture.advance*dx):0;
    if(anchored){
      chest[0]+=lead;
      head[0]=chest[0]+(walk?Math.sign(lead):0);
    }
    const seamOffset=(s,depth)=>[-round(s*span*dy+dx*depth*.24),
      round(s*span*dx*(posture?.shoulderSlope??(stance ? .25 : .55)))-(stance?2:0)];
    const sockets=[-1,1].map(s=>[push-s*span*sin(twist)-(profileView?2:0),s*span*cos(twist)+sway,38-(stance?.shoulderDrop||0)-sink+step*s*.8+(profileView?1:0)]);

    const joined=two&&!dual&&!bow&&(readyCarry||cut||guard||(change&&draw>.29));
    const extension=family==='spear'&&cut?thrust(heavy,t):0;
    // O alcance no plano do mapa é circular. Abra a projeção da haste
    // vertical gradualmente na estocada, mantendo o apoio sobre o cabo.
    const shaftDepth=.32*extension;
    const gripDistance=cut&&joined&&stance?.gripSpacing?stance.gripSpacing:
      family==='spear'?13-4*extension:family==='staff'?10:great?8:9;
    const pitch=readyCarry?mix(.62,style.pitch,combat)+.07*step-.16*ev*combat-.2*landing*weight:move?move.pitch:guard?1.20-.37*block:mix(1.74,.94,ready);
    const carryTurn=joined&&dy>.5?mix(-.38,dx<-.5?.15:dx>.5?-.9:-1.28,stance?.equipped?1:combat):-.38;
    const yaw=readyCarry?carryTurn:move?move.yaw:guard?-.9:-.35;
    const axis=[cos(pitch)*cos(yaw),cos(pitch)*sin(yaw),sin(pitch)];
    const anchor=readyCarry?[push+4-ev*3+weight*2,6,24-sink+combat*5-weight*2]:move?[push+move.f,move.r,move.h-sink]:guard?[6+block*4,6,25+5*block-sink]:
      [mix(-4,4,ready),mix(9,5,ready),mix(41,27,ready)];
    if(form&&joined){
      anchor[0]+=form.reach;anchor[1]+=form.side;anchor[2]+=form.height;
    }
    if(companion&&family==='staff'&&dx<-.5&&dy<-.5&&joined&&!cut){
      anchor[0]+=9;anchor[1]-=12;
    }
    const trigger=track([[0,9],[.21,13],[.42,13],[.56,1],[.74,14],[.85,6],[1,9]],t);
    // Translade o apoio antes de resolver os cotovelos para manter a distância das mãos.
    if(joined){
      const lift=family==='spear'&&cut?0:ease((anchor[2]-27)/12);
      const lateral=abs(dx)>.9?dx:dy>0?-1:1;
      const reach=lift*(abs(dx)>.9?17:15);
      anchor[0]+=reach*lateral*dx;
      anchor[1]-=reach*lateral*dy;
      anchor[2]-=lift*3;
      // O topo acompanha a abertura do braço, conservando o comprimento da haste.
      const incline=lift*ease((axis[2]-.45)/.45);
      const correction=incline*(lateral*.46-(axis[0]*dx-axis[1]*dy));
      axis[0]+=correction*dx;
      axis[1]-=correction*dy;
      const length=Math.hypot(...axis);
      for(let k=0;k<3;k++)axis[k]/=length;
      // Ajustes de porte entram antes da solução dos dois braços e do cabo.
      if(cut||idle)(gripCurve||stance?.adjustGrip)?.({axis,anchor,dx,dy,push,sink,family,t,heavy,idle,sockets});
    }
    const stockCarry=cross&&handCarry&&inHand&&!g;
    const stockGap=stockCarry?10:aim?13:trigger;
    const stockPitch=stockCarry?.24-.18*combat+.24*ev:(1-shoulderAim)*.36;
    const pair=joined?sharedGrip(sockets,anchor,axis.map(v=>v*gripDistance)):
      bolt||stockCarry?sharedGrip(sockets,[2+6*shoulderAim-kick*4+push*(stockCarry?1:0),-3*abs(dy),28+6*shoulderAim-sink+4*combat+(form?.height||0)],[stockGap,0,-stockGap*stockPitch]):null;
    // No leve a esquerda responde à direita. No pesado ela abre a guarda
    // enquanto a direita arma o corte final, sem estender as duas ao mesmo tempo.
    const alternate=offhand&&dual?hit:dual&&cut?track(heavy?[[0,0],[.12,0],[.3,1],[.37,.95],[.56,0],[.78,0],[.9,.18],[1,0]]:
      [[0,0],[.42,0],[.68,1],[.74,.97],[1,0]],t):0;
    const strafe=walk&&walkDir&&walkDir!==dir;
    const movingAttack=walkPhase!=null&&(strafe||cut||shot||aim||guard||g)&&!dodge&&!air&&!sentado;
    const travelAngle=movingAttack?(dirs.indexOf(walkDir||dir)-i)*tau/8:0;
    const marching=walk&&!stance&&!movingAttack&&!g&&!air&&!sentado&&!crouch&&!sprint;
    const freeArms=marching&&!inHand&&!shield&&!handCarry;
    const customSwing=trajectory?.({dx,dy,heavy,t,cut,g,action,family});
    if(customSwing?.turn){
      // A clavícula acompanha o recuo antes da solução do cotovelo.
      const socket=sockets[1],side=Math.sign(customSwing.turn);
      const x=(socket[0]-push)*dx-socket[1]*dy;
      const slide=customSwing.turn*Math.max(0,4-side*x);
      socket[0]+=slide*dx;
      socket[1]-=slide*dy;
    }
    const limbs=[-1,1].map(s=>{
      // Meio ciclo em apoio a velocidade constante. O calcanhar sobe antes dos dedos.
      const gait=((movingAttack?walkPhase:t)+(s<0?.5:0))%1,swing=clamp((gait-.5)*2);
      const stride=walk||movingAttack?(gait<=.5?8-32*gait:mix(-8,8,ease(swing)))*(freeArms?1.32:1):0;
      const lift=walk||movingAttack?track([[0,0],[.22,3],[.44,4.5],[.76,2],[1,0]],swing):0;
      const roll=walk||movingAttack?track([[0,-1],[.12,0],[.43,0],[.58,2],[.74,1],[.94,-1],[1,-1]],gait):0;
      const lead=lateral?s===lateral:s===-forward;
      const stretch=dodge?track([[0,0],[.15,lead?.06:.38],[lead?.55:.37,1],[.73,lead?.92:.44],[1,0]],t):0;
      // A largura da base muda a projeção lateral, preservando a fase de apoio.
      const open=walk&&!g&&!air&&!sentado&&!crouch&&!sprint?stepWidth:0;
      const spread=(walk?4.3:5)+(stance?.spread??0)+(movingAttack?0:form?.spread||0)+ready*(raised?1:2)+stretch*(lateral?9:2);
      // Projetar a marcha no referencial do tronco para avançar, recuar e andar de lado.
      const lateralStep=movingAttack?stride*sin(travelAngle)*.8:0;
      const footF=movingAttack?stride*cos(travelAngle)-s*3:(s<0?(form?.step||0):0)+stride*((!stance?.equipped&&stance?.strideScale)||(stance?.compact?.78:1))-s*(ready*(cut?6:3)+2*combat+stretch*(lateral?3:10)+raised*5+block*4)+(s===1?-10*extension:(quickCut?track([[0,0],[.16,0],[.39,9],[.68,9],[1,0]],u):move?.step??hit*8));
      const plant=!movingAttack&&quickCut&&s<0?track([[0,0],[.25,3],[.39,0],[.68,0],[.81,2],[1,0]],u):0;
      const up=lift+plant+(dodge?track(lead?[[0,0],[.32,8],[.68,0],[1,0]]:[[0,0],[.21,0],[.55,9],[.88,0]],t):0)+extension*(1-extension)*(s<0?14:5);
      const foot=point(footF*(1-.6*air)-s*air*6,spread*s+lateralStep,2+up+air*(s<0?8:4));
      if(stance?.equipped)foot[1]+=stance.hip-25;
      if(stance?.compact&&walk)foot[1]-=round(foot[2]*.16);
      let knee;
      if(marching){
        // No plano da passada, dobre o joelho para a frente entre o quadril
        // e o tornozelo. Com a bota no ar a canela recolhe sob a coxa.
        const run=footF-push*.42,drop=22-sink-up;
        const reach=Math.hypot(run,drop);
        const bend=Math.sqrt(Math.max(0,13*13-reach*reach/4))/reach;
        knee=point(push*.42+run/2+drop*bend,spread*s+sway*.42,24-sink-drop/2+run*bend);
      }else{
        knee=point((g?.knees||0)*(s<0?7:2)+(footF+push*.42)*.48+3+up*.78+ev*3+(walk?1.6*sin(Math.PI*swing):0)+air*(s<0?6:2),spread*s+sway*.42+lateralStep*.52,13-sink*.43+up*.65+air*(s<0?6:3)-(s>0?3:0)*(g?.knees||0));
      }
      if(stance?.equipped)knee[1]+=round((stance.hip-25)*.5);
      const thigh=point(push*.42,4*s+step*.45+sway*.8,24-sink);
      // Na diagonal a passada em profundidade pode esconder uma canela inteira.
      // Separe as pistas em tela sem alterar apoio vertical, profundidade ou mãos.
      if(walk&&!strafe&&Math.abs(dx)>.5&&Math.abs(dy)>.5&&!g&&!air){
        const lane=-s*Math.sign(dy),width=6.6+(stance?.spread??0)*.65;
        foot[0]=round(lane*width+footF*dx*.43);
        knee[0]=marching?round(lane*(width-1)+(knee[0]+s*spread*dy)*.56):
          round(lane*(width-1)+footF*dx*.24+dx*(2+up*.5));
        thigh[0]+=lane;
      }
      if(open){
        const out=-s*dy*open;
        foot[0]+=round(out);knee[0]+=round(out*.8);thigh[0]+=round(out*.45);
      }
      const socket=sockets[s<0?0:1];
      if(companion&&bow&&dy<-.5&&dx>.5&&s<0&&(shot||aim||handCarry)){
        socket[0]+=8;socket[1]+=6;
      }
      const shoulder=point(...socket);
      let f=walk?5-7.4*s*cos(phase-.24):5,r=10*s,h=21-sink+(walk?1.3*cos(phase-.24)**2:0);
      if(freeArms){
        // O punho segue um arco relativo ao ombro, atrasado em relação ao apoio.
        const arc=.14-s*(.30+.14*abs(dx))*cos(phase-.22);
        f=socket[0]+18*sin(arc);
        r=socket[1]+s*(2.4+.6*cos(phase*2));
        h=socket[2]-18*cos(arc);
      }
      if(handCarry&&s<0){
        f=8+(walk?2.3*cos(phase-.32):0)+ev*forward*4;
        r=-9+sway;h=25-sink+(walk?.7*sin(phase):0)+ev*4;
        f+=combat*(5+brace*3);h+=combat*6+air*2;
      }
      if(joined||bolt||stockCarry){
        [f,r,h]=pair[s<0?0:1];
      }else if(dual&&s<0&&cut){
        f=push+1+alternate*18;r=-12+alternate*(heavy?9:7);
        h=24+alternate*(heavy?12:9)-sink;
      }else if(dual&&s<0&&change){
        f=1+ready*4;r=-12;h=23+ready*4;
      }else if(move&&s===1){
        f=push+move.f;r=move.r;h=move.h-sink;
      }else if(move&&!shield){
        f=4-push*.72;r=-11-move.step*.4;h=27-sink+Math.max(0,move.h-32)*.46;
      }else if(pickup&&s<0){
        f=track([[0,1],[.267,-6],[.46,-4],[.71,5],[1,8]],draw);
        r=track([[0,-11],[.267,-9],[.5,-16],[.72,-17],[1,-9]],draw);
        h=track([[0,23],[.267,41],[.48,49],[.76,37],[1,25]],draw);
      }else if(pickup){
        f=1;r=11;h=mix(23,25,gripPhase);
      }else if(cut&&s===1){
        if(heavy){
          f=push+track([[0,4],[.25,-11],[.47,-12],[.64,15],[.78,11],[1,4]],t);
          r=9+anticipation*1-hit*5;
          h=31-sink+anticipation*(23-6*Math.max(0,dy))-hit*2;
        }else{
          f=push+4+hit*10-anticipation*7;r=9+sin(arc)*7-hit*3;
          h=28-sink+anticipation*7+hit*6+sin(arc)*2;
        }
      }else if(bow&&(shot||aim)){
        const follow=shot?track([[0,0],[w.wind,0],[.59,1],[.77,.65],[1,0]],t):0;
        f=s<0?mix(8,25,raised):mix(1,14-14*pull-8*follow,raised);
        const offset=-2-5*abs(dy)+(stance?.bowLane||0);
        r=s<0?mix(-9,offset,raised):mix(11,offset+4*follow,raised);
        h=25-sink+raised*(9+follow*2);
        if(stance?.drawOutside&&s>0){
          r+=raised*(12+Math.max(0,f)*.9);
          h+=raised*5;
        }
      }else if(guard&&s<0){
        f=4+block*13-recoil*6;
        r=-14+block*12-2*sin(Math.PI*block);
        h=23-sink+block*14+recoil;
      }else if(guard){f=5-block*6;r=12;h=26-sink+block*2;}
      else if(shield&&s<0&&!bow){
        f=4+push*.45+anticipation*4-hit*4+(walk?3*cos(phase-.32):0);
        r=-14+sway;h=23-sink+(cut?4:0)+ev*5;
        f+=5*combat;r+=3*combat;h+=5*combat;
      }
      else if(change&&s===(bow?-1:1)){
        f=track([[0,1],[.29,-5],[.52,-1],[1,8]],draw);
        r=s*track([[0,11],[.29,9],[.64,18],[1,10]],draw);
        h=track([[0,23],[.29,47],[.59,53],[1,29]],draw);
      }else if(armed){
        f=5+block*(s>0?-6:0)-hit*8;r=s*(11+hit*4);h=28-sink+anticipation*4;
      }else if(handCarry&&inHand){
        if(s>0){f=4+push-ev*5;r=10;h=26-sink+brace*6+air*3;}
      }else if(dodge){
        f=1+ev*(s*forward*12-lateral*6);r=s*11+sway-ev*lateral*6;h+=ev*(7-s*lateral*4);
      }
      if(companion&&dy<-.5){
        if(bow&&s<0&&(handCarry||shot||aim)){
          const rest=1-raised;
          if(dx>.5){f+=rest*14;r+=rest*17;}
          else r-=rest*10;
        }
      }
      if(readyCarry&&!joined&&(s>0||dual)){
        f=7+push-s*step*2;r=10*s;h=24-sink+step*s;
        // Na marcha armada o ombro também gira. Deixe a espada contrabalançar
        // a perna mesmo no perfil, sem alterar a pose de ataque ou defesa.
        if(walk&&shield&&family==='sword'&&!g){
          f-=step*3*combat;
          h-=step*4*combat;
        }
        h+=(dual?5:7)*combat;
        f-=ev*4*combat;h+=ev*2*combat;
        if(dy>.5){
          f+=7*combat;
          // Na vista frontal, manter a mão direita fora do eixo do rosto.
          r+=(dx>.5?-4:2)*combat*s;
        }
      }
      if(s===1&&(overhead||highGuard)){
        f=push+4+(dy>0?-10:3)*rise+11*sweep;
        r=14+3*rise-19*sweep;
        if(dx>.5&&dy<0)r+=6*sweep;
        if(dx>.5&&dy>0){
          f+=8*(1-rise);
          r-=9*(1-rise);
        }
        h=26-sink+29*rise+5*sweep;
        if(dy>.5&&overhead){
          // Abra o braço pelo lado do ombro. Na descida, cruze abaixo do queixo.
          const drop=ease((t-(heavy?.48:.34))/(heavy?.14:.15));
          const open=rise*(dx<0?1:1-drop);
          f-=dx*open*10;
          r+=dy*open*10;
          h-=rise*drop*26;
        }
      }
      if(quickCut&&s===1){
        const readyF=dy>.5?14:dy<-.5?4:7,readyR=dy<-.5?14:dy>.5&&dx>.5?6:10;
        const readyH=dy<-.5?26:31;
        f=push+track([[0,readyF],[.22,reverse?6:abs(dx)>.99?11:-2],[.43,17],[.61,10],[.78,7],[1,readyF]],u);
        // Na vista de costas o punho passa por fora da cabeça, inclusive no contato.
        const clearance=dy<-.5?14:5;
        r=track([[0,readyR],[.22,reverse?2:18],[.43,clearance],[.62,reverse?16:2],[1,readyR]],u);
        h=track([[0,readyH],[.22,reverse?23:abs(dx)>.99?39:46],[.43,dy<-.5?43:34],[.61,reverse?45:22],[.79,reverse?37:24],[1,readyH]],u)-sink;
      }
      if(combo&&!move&&!quickCut&&cut&&s===1){h+=combo.lift;r+=combo.yaw*5;}
      // Ajustar os alvos antes de resolver o cotovelo. Cabos compartilhados
      // já foram posicionados pelo ponto de apoio das duas mãos.
      if(form&&!joined&&!bolt){
        if(bow){
          h+=form.height*(s<0?1:.28)-form.redirect*(s>0?14:4);
          f+=s<0?form.reach:-form.reach;
          r+=form.side*(s<0?1:-.5);
        }else if(s>0){
          f+=form.reach;r+=form.side;h+=form.height+form.redirect*9;
        }else if(form.cross){
          f+=form.counter*10;h-=form.height*.82+form.redirect*6;r+=form.counter*7;
        }else if(guard){
          h+=form.height;f+=form.reach;
        }
      }
      if(offhand&&dual&&s<0){f=4+16*hit;r=-10+6*hit;h=24+10*hit;}
      if(g){
        if(s>0)[f,r,h]=g.hand;
        else if(!shield||g.knees){f=3+8*(g.knees||0)-g.push*.32;r=-11;h=22-sink+7*g.pulse;}
      }
      if(!joined&&!bolt&&!g&&!overhead&&!bow&&s===1&&cut&&family!=='sword'&&family!=='spear'){
        const height=ease((h-29)/12);
        f+=height*7*abs(dx);
        r+=height*6*abs(dy);
      }
      if(stance&&!stance.equipped){
        const target=stance.hands[s<0?0:1];
        if(target){f=push+target[0];r=target[1]+sway;h=target[2]-sink;}
        else {r=s*(span+3);h+=.5;f*=.88;}
      }
      if(customSwing&&s===1){
        // Alvo na base local do ator, antes da cinemática inversa.
        f=push+customSwing.x*dx+customSwing.depth*dy;
        r=-customSwing.x*dy+customSwing.depth*dx;
        h=customSwing.height-sink;
      }
      // O braço livre acompanha o ombro. O punho recua no golpe e o cotovelo fica atrás dele.
      const counter=relaxedArm&&s<0&&cut&&!shield&&!dual&&!two&&!bow&&!offhand&&!g&&!stance?.hands?.[0];
      if(counter){
        f=socket[0]+4+3*anticipation-5*hit;
        r=socket[1]-4-2*hit;
        h=socket[2]-16+3*anticipation-hit;
      }
      if(companion&&family==='staff'&&dx<-.5&&dy<-.5&&!joined&&s>0&&!cut){
        f+=9;r-=12;
      }
      const pole=stance?.rearGrip&&joined?[-.35,s*1.45,-1.1]:counter?[-1,-.32,-.8]:[(walk?-1.4:-1)-raised*(s>0?3:0),s*(.7+raised),-1.5+raised*(s>0?2:0)];
      const outside=stance?.drawOutside&&s>0;
      const [wrist,joint]=solveArm(socket,[f,r,h],outside?[-2,1,-.85]:pole);
      const hand=point(...wrist),elbow=point(...joint);
      // A perspectiva da folha civil é mais baixa nos braços que nos pés.
      if(stance&&!stance.equipped){
        for(const joint of [shoulder,elbow,hand])joint[1]-=round((joint[2]-chest[2])*.3);
        shoulder[1]-=2;
      }
      if(anchored){
        // Fixar a costura no tórax sem mover o punho resolvido pela cinemática.
        if(posture.reach&&!stance?.hands[s<0?0:1]){
          const extension=round(posture.reach*abs(dy));
          hand[1]+=extension;elbow[1]+=round(extension*.36);
          if(profileView){
            // O punho distante avança além do cinto quando o outro braço recua.
            const near=shoulder[2]>=chest[2];
            const arc=round((hand[0]-chest[0]-dx*3)*.48);
            const advance=arc+round(dx*posture.reach*(near?-.65:1.2));
            hand[0]+=advance;elbow[0]+=round(advance*.45);
          }
        }
        const [ox,oy]=seamOffset(s,posture.depth);
        const sx=chest[0]+ox,sy=chest[1]+oy;
        elbow[0]+=round((sx-shoulder[0])*.5);
        elbow[1]+=round((sy-shoulder[1])*.5);
        shoulder[0]=sx;shoulder[1]=sy;
        // O avanço extra do braço distante descreve um arco ao redor da costura.
        if(walk&&profileView&&posture.reach&&!stance?.hands[s<0?0:1]){
          const near=shoulder[2]>=chest[2];
          const radius=near?25:27;
          // Projetar uma única vez para não somar arredondamentos da passada.
          const forward=round(dx*((near?1:12)-s*9*cos(phase-.24)));
          elbow[0]+=round((sx+forward-hand[0])*.45);
          hand[0]=sx+forward;
          const drop=round(Math.sqrt(Math.max(0,radius*radius-forward*forward)));
          elbow[1]+=round((sy+drop-hand[1])*.45);
          hand[1]=sy+drop;
        }
      }
      if(stance?.equipped&&(stance.seam||stance.depth)){
        // Costura civil em repouso. No golpe, parte da rotação da clavícula
        // acompanha a arma. Preservar os punhos e o encaixe das duas mãos.
        const [ox,oy]=stance.seam?stance.seam(s):seamOffset(s,stance.depth);
        const weight=stance.twoHandFront&&joined?1:stance.highLift&&joined?.58:cut||shot||aim||guard||g ? .45 : 1;
        for(let axis=0;axis<2;axis++){
          const delta=round((chest[axis]+(axis?oy:ox)-shoulder[axis])*weight);
          shoulder[axis]+=delta;
          elbow[axis]+=round(delta*.5);
        }
      }
      if(shaftDepth&&joined&&s<0){
        const supportDepth=gripDistance*(axis[0]*dy+axis[1]*dx);
        hand[1]=round(hand[2]*.55-bodyHeight(wrist[2])+shaftDepth*supportDepth);
      }
      if(sentado){
        return {s,roll:0,foot:point(14,4*s,2),knee:point(15,4*s,16),thigh,shoulder,
          hand:point(15,s*5,21),elbow:point(4,s*7,20),socket,wrist,joint,near:shoulder[2]>=chest[2]};
      }
      return {s,roll,foot,knee,thigh,shoulder,hand,elbow,socket,wrist,joint,near:shoulder[2]>=chest[2]};
    });
    // Abrir a lâmina para fora da silhueta nas três vistas de frente.
    const carryYaw=dy>.5?mix(.36,dx>.5?-.55:dx<-.5?.62:1.32,combat):.36;
    const angle=a+(readyCarry?carryYaw:move?.yaw??(cut?arc:change?mix(-.9,.52,ready):.52));
    const elevation=readyCarry?mix(.53,style.pitch,combat)+.065*step-.18*ev*combat-.22*landing*weight:move?move.pitch:heavy?track([[0,.79],[.25,2.15],[.47,2.22],[.58,.86],[.65,-.12],[.74,-.37],[1,.79]],t):
      cut?track([[0,.79],[.2,.36],[.44,.05],[.64,-.08],[.82,.39],[1,.79]],t):.84;
    const yawBlade=angle+(!move&&combo?combo.yaw:0),pitchBlade=elevation+(!move&&combo?combo.pitch:0);
    const blade=[cos(yawBlade)*cos(pitchBlade),sin(yawBlade)*cos(pitchBlade)*.55-sin(pitchBlade),sin(yawBlade)*cos(pitchBlade)];
    if(overhead||highGuard){
      // A inclinação em tela mantém a ponta acima da cabeça no ápice.
      const theta=overhead?track(heavy?
        [[0,-.59],[.27,-1.02],[.46,-1.20],[.55,-1.63],[.65,-1.92],[.76,-2.69],[.87,-1.33],[1,-.59]]:
        [[0,-.59],[.18,-.12],[.38,-1.28],[.48,-1.94],[.64,-2.95],[.73,-3.18],[.85,-1.43],[1,-.59]],t):-.59;
      const downArc=dy>0?track(heavy?
        [[0,-.72],[.34,-2.15],[.49,-2.18],[.59,-1.4],[.71,.33],[.79,.58],[1,-.72]]:
        [[0,-.72],[.21,-2.36],[.38,-1.67],[.54,-.12],[.67,.5],[1,-.72]],t):0;
      const clearance=track(heavy?[[0,0],[.52,0],[.60,1.38],[.68,0],[1,0]]:
        [[0,0],[.39,0],[.44,1.25],[.52,0],[1,0]],t);
      const ang=dy>0?(dx<0?-Math.PI-downArc:downArc+clearance):
        dx>.5?-.52-1.94*rise+1.21*sweep:
        theta+dx*(.32+.39*sweep);
      const len=.89+.11*rise-.32*sweep*(1-rise);
      blade[0]=cos(ang)*len;blade[1]=sin(ang)*len;
      blade[2]=-.25-.5*sweep;
    }
    // Evite que a lâmina de uma mão se reduza à guarda quando aponta para a câmera.
    if(stance?.equipped&&readyCarry&&!joined&&!bow&&!dual&&!two&&dy>.5){
      const length=Math.hypot(blade[0],blade[1]);
      if(length<.72){
        blade[0]=Math.sign(blade[0]||-1)*Math.sqrt(.72**2-blade[1]**2);
      }
    }
    if(cut&&!move&&!overhead){
      // Vista encurtada da lâmina. Evita que o fio suma no alinhamento com a câmera.
      const len=Math.hypot(blade[0],blade[1]);
      if(len<.32)blade[1]-=(.32-len)*1.5;
    }
    if(joined){
      const delta=point(...axis);
      blade[0]=axis[0]*dx-axis[1]*dy;
      blade[1]=delta[2]*.55-axis[2];
      blade[2]=delta[2];
      if((cut||idle)&&(gripCurve||stance?.adjustGrip)&&(family==='hammer'||family==='axe')){
        // O alongamento do tronco não deve alongar o trecho rígido entre as mãos.
        const [support,main]=limbs;
        const y=main.hand[1]+round(blade[1]*gripDistance);
        support.elbow[1]+=round((y-support.hand[1])*.5);
        support.hand[1]=y;
      }
    }
    if(shaftDepth)blade[1]+=shaftDepth*blade[2];
    if(guard&&!joined){
      blade[0]=-dx*.62-dy*.48;
      blade[1]=-.52-dy*.31;
    }
    if(form&&!move&&!joined&&!bow&&!quickCut){
      const yaw=a+form.yaw+(guard?-.78:arc),pitch=form.pitch+(guard?.92:elevation);
      blade[0]=cos(yaw)*cos(pitch);
      blade[1]=sin(yaw)*cos(pitch)*.55-sin(pitch);
      blade[2]=sin(yaw)*cos(pitch);
    }
    const secondAngle=a-.52+(form?.counter||0)+alternate*(heavy?.67:.55);
    const secondPitch=.34-(form?.pitch||0)-alternate*(heavy?.47:.22);
    const secondBlade=[cos(secondAngle)*cos(secondPitch),sin(secondAngle)*cos(secondPitch)*.55-sin(secondPitch),sin(secondAngle)*cos(secondPitch)];
    // A esquiva roda no plano vertical do deslocamento. Os joelhos recolhem
    // antes de o quadril passar pelo ombro, depois o pé da frente planta.
    let headTilt=0;
    if(dodge&&!sprint&&t>0&&t<1){
      const tuck=track([[0,0],[.16,.4],[.31,1],[.64,1],[.82,.55],[1,0]],t);
      const angle=tau*track([[0,0],[.16,.05],[.5,.5],[.82,.96],[1,1]],t);
      const c=cos(angle),sn=sin(angle);
      const along=forward*dx-lateral*dy,depth=forward*dy+lateral*dx;
      const pivot=track([[0,27],[.3,23],[.45,29],[.55,28],[.72,22],[1,27]],t);
      function fold(joint,reach,height,side=0){
        const d=reach*c+height*sn,h=pivot+height*c-reach*sn;
        const target=point(forward*d-lateral*side,lateral*d+forward*side,h);
        for(let k=0;k<3;k++)joint[k]=mix(joint[k],target[k],tuck);
      }
      const origin=chest.slice();
      fold(hip,-5,-6);
      fold(chest,-4,6);
      fold(head,6,11,3);
      headTilt=Math.atan2((abs(along)<.01?.36:along)*sn,c-depth*sn*.55)*tuck;
      // O punho externo acompanha o ombro. Em armas de duas mãos o eixo
      // continua definido pelo par de apoios, inclusive nas bestas.
      const sweep=(abs(along)<.01?1:Math.sign(along))*sn*tuck;
      if(!joined&&!bow&&!cross){
        for(const v of [blade,secondBlade]){
          const side=v[0]<0?-1:1;
          const pitch=mix(Math.atan2(-v[1],abs(v[0])),.9-side*sweep*.73,tuck);
          const len=Math.hypot(v[0],v[1]);
          v[0]=side*cos(pitch)*len;v[1]=-sin(pitch)*len;
        }
      }
      for(const l of limbs){
        fold(l.thigh,-5,-6,4*l.s);
        fold(l.knee,9,-4,6*l.s);
        fold(l.foot,4+l.s*3,-15,5*l.s);
        // Translação comum mantém os dois apoios e o encaixe na arma.
        for(const joint of [l.shoulder,l.elbow,l.hand])
          for(let k=0;k<3;k++)joint[k]+=chest[k]-origin[k]-(k===1&&joint!==l.shoulder?10*tuck:0);
        l.hand[0]+=sweep*6;l.elbow[0]+=sweep*3;
        l.near=l.shoulder[2]>=chest[2];
      }
    }
    // A câmera encurta o braço em profundidade. Alinhe o fio ao rumo no quadro de contato.
    if(quickCut){
      // Ângulos da guarda projetada nas oito vistas. O segundo corte sobe pelo lado oposto.
      const rest=[-.64,-.67,-2.48,-2.46,-2.28,-.82,-.59,-.52][i];
      const guardAngle=Math.atan2(sin(rest-a),cos(rest-a));
      const side=Math.sign(guardAngle)*(reverse?-1:1);
      const wind=side*((reverse?1.1:abs(dx)>.99?1.18:1.62)+(form?.windup||0)*.82);
      const end=-side*((reverse?1.46:1.1)+(form?.finish||0)*.58);
      const offset=u<.23?mix(guardAngle,wind,ease(u/.23)):
        u<.43?wind*cos((u-.23)/.20*Math.PI/2):
        u<.62?end*sin((u-.43)/.19*Math.PI/2):
        mix(end,guardAngle,ease((u-.62)/.38));
      const length=track([[0,.89],[.22,.91],[.43,1],[.64,.89],[.81,.69],[1,.89]],u);
      const swingAngle=a+offset+side*(form?.redirect||0)*1.4;
      blade[0]=cos(swingAngle)*length;blade[1]=sin(swingAngle)*length;
      blade[2]=sin(swingAngle);
    }else if(cut&&family==='sword'&&contactPhase&&!joined){
      const delta=Math.abs(frame-Math.floor(contactPhase*n));
      const blend=Math.max(0,1-delta/Math.max(2,n*.16));
      const angle=Math.atan2(blade[1],blade[0]),turnTo=a-angle;
      const theta=angle+Math.atan2(sin(turnTo),cos(turnTo))*blend;
      const length=mix(Math.hypot(blade[0],blade[1]),1,blend);
      blade[0]=cos(theta)*length;blade[1]=sin(theta)*length;
    }
    // O suporte pertence ao antebraço anatômico esquerdo em todos os rumos.
    if(customSwing?.blade)blade.splice(0,3,...customSwing.blade);
    if(companion&&dx<-.5&&dy<-.5&&family==='staff'&&!joined&&!cut&&readyCarry){
      blade[0]=-.83;blade[1]=-.63;
    }
    // O fio do machado está deslocado da haste. Resolver o ângulo no plano
    // da câmera e manter a segunda mão no cabo durante a aproximação.
    if(contactPoint&&cut&&(great||['axe','hammer','sword'].includes(family))&&contactPhase){
      const delta=frame-Math.floor(contactPhase*n);
      const u=Math.max(0,1-Math.abs(delta)/(heavy?7:5)),blend=u*u*(3-2*u);
      const [support,main]=limbs,h=main.hand;
      // Ao norte, manter o ataque na metade do alvo do lado da mão.
      const side=dy<-.99&&family!=='sword'?Math.sign(h[0]-chest[0])*6:0;
      const vx=contactPoint[0]+side-h[0],vy=contactPoint[1]-h[1],d=Math.hypot(vx,vy);
      const offset=family!=='axe'?0:(dx<-.1||dy<-.99?-13:13);
      const angle=Math.atan2(vy,vx)-Math.asin(offset/Math.max(d,Math.abs(offset),1));
      const reach=weaponLength(Mostruario.slots.weapons[id])+(stance?.gripEnd||0)+(stance?.shaftExtra||0)-(family==='axe'?1:0);
      const length=Math.min(1.08,Math.max(.30,Math.sqrt(Math.max(0,d*d-offset*offset))/reach));
      const prev=Math.atan2(blade[1],blade[0]),turn=angle-prev;
      const theta=prev+blend*Math.atan2(sin(turn),cos(turn));
      const span=mix(Math.hypot(blade[0],blade[1]),length,blend);
      if(blend>0){
        blade[0]=cos(theta)*span;blade[1]=sin(theta)*span;
        if(joined)for(let k=0;k<2;k++){
          const change=round(h[k]+gripDistance*blade[k])-support.hand[k];
          support.hand[k]+=change;support.elbow[k]+=round(change*.5);
        }
      }
    }
    let buckler=null;
    if(shield&&!bow){
      const left=limbs.find(l=>l.s===-1);
      const brace=left.elbow.map((v,k)=>mix(v,left.hand[k],.65));
      const shieldAngle=mix(1.34-.34*combat,.1,block);
      const nx=cos(a-shieldAngle),ny=sin(a-shieldAngle);
      const center=[round(brace[0]+nx*3),round(brace[1]+ny*1.65),brace[2]+ny*3];
      // Durante a guarda o suporte passa pelo plano do peito. Na marcha,
      // a profundidade de repouso evita saltos de camada no balanço do braço.
      const behind=guard?center[2]<chest[2]:sin(a-1.34)<0;
      buckler={center,brace,nx,ny,behind,inside:ny<-.2};
    }
    return {overhead,highGuard,rise,sweep,stockGap,stockPitch,joined,gripDistance,dual,great,secondBlade,move,two,cross,bolt:bolt||stockCarry,kick,reload,shoulderAim,buckler,pickup,handCarry,gripPhase,shift,recoil,i,dx,dy,t,point,hip,chest,head,limbs,blade,bow,armed,ready,change,draw,
      headTilt,raised,pull,release,hit,step,block,ev,phase,shield:shield&&!bow,cut,walk,idle,heavy,shot,aim,back:dy<-.1};
  }
  // Comprimento no atlas, compartilhado pelo desenho e pelo rastro do golpe.
  const lengths={axe:38,dagger:16,spear:57,hammer:32,mace:26,flail:20,staff:36,wand:20,bow:33,crossbow:25};
  const weaponLength=m=>m.great?52:lengths[m.family]??(m.mat==='mithril'?37:32);
  return {rootStep,weaponLength,frames,profile,evasions,dirs,actions,pose,duration};
})();
