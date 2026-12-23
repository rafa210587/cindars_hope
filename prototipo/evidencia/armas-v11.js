const ArmasV11=(()=>{/* Poses do ateliê em espaço local. A orientação é projetada pelo mesmo
   sistema de coordenadas das articulações. Tempos em segundos. */
const Tecnica=(()=>{
  const moves={
    sword:['Corte leve','Corte pesado',.48,1.10,'Guarda próxima ao quadril, corte e recuperação.'],
    great:['Varredura','Ruptura',.78,1.26,'Uma lâmina grande com ambas as mãos no punho.'],
    dagger:['Cortes alternados','Cruzamento',.32,.59,'Uma adaga em cada mão. Entrada rápida e retorno alternado.'],
    axe:['Talho','Fenda diagonal',.69,1.18,'As mãos puxam o cabo na diagonal.'],
    hammer:['Batida','Abalo',.82,1.38,'Arranque com o quadril e parada junto ao chão.'],
    spear:['Estocada','Investida',.53,.94,'A ponta segue a linha do avanço.'],
    mace:['Revés','Esmagar',.64,1.02,'Reversão de pulso, impacto e pequeno rebote.'],
    flail:['Chicotada','Órbita',.74,1.28,'A corrente segue o cabo com atraso.'],
    staff:['Pulso','Canalizar',.77,1.34,'Concentração na ponta e descarga de energia.'],
    wand:['Faísca','Espiral',.42,.86,'Gesto curto e círculo de conjuração.'],
    bow:['Disparar','Mirar',.58,1.2,'Puxada, ancoragem e soltura da corda.'],
    crossbow:['Tiro e recarga','Alinhar',1.32,1.2,'Apoio no ombro, recuo, rearme e novo virote.']
  };
  const notes=Object.fromEntries(Object.entries(moves).map(([k,v])=>[k,v[4]]));
  const family=id=>id==='weapon_sword_blackstone'?'great':id.split('_')[1];
  function label(id,action,normal){
    const pos={light:0,heavy:1,shot:0,aim:1}[action];
    return pos==null?normal:moves[family(id)][pos];
  }
  // fase, avanço do corpo, compressão, giro, mão (frente, lado, altura),
  // azimute, elevação, avanço do pé da frente.
  const curves={
    great:[
      [[0,0,0,.1,4,5,27,-.35,.94,0],[.25,-4,2,.55,-2,9,32,.87,.85,-1],[.44,4,2,.04,9,5,34,.15,.23,5],[.6,7,4,-.45,10,0,32,-.82,.02,9],[.75,4,4,-.51,6,-3,29,-1.21,.08,7]],
      [[0,0,0,.1,4,5,27,-.35,.94,0],[.29,-4,0,.4,-5,6,41,-.24,1.92,0],[.48,-5,-1,.45,-6,6,40,-.23,2.05,0],[.6,4,2,-.08,8,4,36,-.15,.63,6],[.69,9,7,-.42,11,2,31,-.12,-.22,10],[.8,8,7,-.42,10,2,31,-.12,-.2,10]]
    ],
    dagger:[
      [[0,0,2,0,4,10,27,.25,.2,0],[.23,-2,4,.48,-1,12,31,.42,.1,0],[.44,8,5,-.5,16,4,32,0,0,8],[.66,5,5,-.2,7,8,30,.12,.12,4]],
      [[0,0,2,0,4,10,27,.25,.2,0],[.15,-3,4,.5,-2,12,30,.9,.1,0],[.33,6,6,-.5,15,2,27,-.15,.15,6],[.49,1,5,.2,4,1,35,-1,.5,5],[.67,9,3,-.6,16,5,37,.1,.06,10],[.78,7,3,-.2,10,12,32,.9,-.2,8]]
    ],
    spear:[
      [[0,0,1,.2,0,7,29,-.17,.14,0],[.22,-4,3,.42,-6,8,31,-.21,.08,0],[.47,7,4,-.36,13,4,34,-.07,.03,8],[.59,6,4,-.3,11,4,33,-.1,.03,8]],
      [[0,0,1,.2,0,7,29,-.17,.14,0],[.32,-6,6,.5,-7,9,30,-.26,.18,-2],[.44,-5,6,.48,-6,8,30,-.25,.14,-1],[.63,12,6,-.5,14,3,35,-.04,.02,14],[.73,10,6,-.45,12,4,34,-.05,.05,13]]
    ],
    axe:[
      [[0,0,0,0,4,6,28,-.25,.86,0],[.3,-4,1,.48,-3,9,38,1.1,.95,0],[.52,7,4,-.36,11,3,31,-.31,.04,7],[.7,6,6,-.54,9,0,25,-1.08,-.31,7]],
      [[0,0,0,0,4,6,28,-.25,.86,0],[.29,-5,-1,.56,-4,8,41,.85,1.66,-1],[.46,-5,-1,.56,-4,8,42,.88,1.72,-1],[.65,9,5,-.45,12,2,32,-.36,-.12,10],[.77,8,8,-.6,8,-2,26,-.84,-.4,10]]
    ],
    hammer:[
      [[0,0,1,.1,5,5,24,-.32,.9,0],[.34,-3,0,.24,3,6,39,-.25,1.34,0],[.56,6,7,-.3,12,4,27,-.19,-.25,6],[.68,5,6,-.2,10,5,31,-.22,.2,6]],
      [[0,0,1,.1,5,5,24,-.32,.9,0],[.14,-3,5,.22,3,5,24,-.3,.8,0],[.39,-4,-2,.26,-2,6,42,-.15,1.85,0],[.52,-4,-2,.25,-3,6,42,-.18,1.91,0],[.68,9,9,-.32,12,3,28,-.1,-.39,9],[.78,8,8,-.26,11,3,28,-.1,-.32,9]]
    ],
    mace:[
      [[0,0,0,0,4,9,28,.2,.87,0],[.24,-2,2,-.46,5,-3,35,-1.44,.65,0],[.48,5,3,.12,14,5,33,.06,.08,6],[.65,4,4,.45,6,15,29,1.14,-.26,5]],
      [[0,0,0,0,4,9,28,.2,.87,0],[.33,-4,0,.43,-6,12,44,.76,1.71,0],[.53,7,4,-.18,14,7,34,.11,.1,8],[.62,8,6,-.25,13,5,27,-.15,-.36,8],[.71,5,3,-.13,10,6,32,-.11,.27,7],[.81,4,4,-.11,10,5,31,-.07,.06,6]]
    ],
    flail:[
      [[0,0,0,0,5,10,29,.3,.61,0],[.28,-3,2,.61,1,16,37,1.64,.42,0],[.49,6,3,-.35,15,4,34,.1,.1,7],[.66,4,3,-.61,8,0,29,-.95,-.13,6]],
      [[0,0,0,0,5,10,29,.3,.61,0],[.22,-2,0,.5,2,14,39,.91,.9,1],[.42,-3,-1,.15,3,9,43,-.51,1.19,1],[.54,-3,0,.61,-2,14,41,1.4,.8,1],[.7,8,4,-.41,15,4,32,0,.04,9],[.81,6,5,-.54,8,0,26,-.96,-.25,8]]
    ],
    staff:[
      [[0,0,0,0,3,8,24,-.4,1.32,0],[.27,-2,1,.2,0,8,32,-.25,1.53,0],[.53,5,2,-.32,11,3,30,-.17,.25,5],[.67,4,1,-.23,9,4,30,-.14,.38,5]],
      [[0,0,0,0,3,8,24,-.4,1.32,0],[.27,-3,-1,.2,2,6,36,-.5,1.55,0],[.54,-3,-1,.18,2,6,37,-.5,1.53,0],[.69,6,4,-.27,11,3,35,-.1,.15,6],[.79,3,3,-.16,8,4,34,-.13,.31,5]]
    ],
    wand:[
      [[0,0,0,0,6,11,29,.3,.82,0],[.23,-1,0,.17,2,14,37,.81,1.24,0],[.45,3,1,-.36,16,6,35,0,.03,3],[.61,2,1,-.26,14,6,37,-.15,.28,3]],
      [[0,0,0,0,6,11,29,.3,.82,0],[.17,-1,1,.24,7,14,32,.91,.13,0],[.3,-1,0,.11,5,9,43,.25,1.1,0],[.45,-2,0,-.25,10,1,36,-.94,.28,1],[.54,-2,3,.05,8,9,28,.46,-.28,1],[.67,5,1,-.38,15,4,38,.06,.05,5],[.75,4,1,-.31,14,5,36,.05,0,5]]
    ]
  };
  function sample(family,heavy,t){
    const keys=curves[family]?.[heavy?1:0];
    if(!keys)return null;
    let i=keys.findIndex(k=>k[0]>t);
    if(i===-1)i=keys.length;
    const a=keys[i-1],b=keys[i]||[1,...keys[0].slice(1)];
    let u=(t-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);
    const [,push,sink,twist,f,r,h,yaw,pitch,step]=a.map((x,j)=>x+(b[j]-x)*u);
    return {push,sink,twist,f,r,h,yaw,pitch,step};
  }
  return {family,moves,notes,label,sample};
})();

/* Estudo isolado. Coordenadas locais em pixels, origem entre as solas.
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
  function pose({dir,action,id,shield,carry='hand',gesture:g,inHand=false,drive=0,offhand=false},frame){
    const i=dirs.indexOf(dir),a=i*tau/8,dx=cos(a),dy=sin(a);
    const n=frames(action,id), cycle=['walk','idle','aim'].includes(action);
    const t=frame/(cycle?n:n-1),phase=t*tau,walk=action==='walk',idle=action==='idle';
    const heavy=action==='heavy',cut=heavy||action==='light',guard=action==='guard',dodge=!!evasions[action];
    const [forward,lateral]=evasions[action]||[0,0];
    const w=profile(id),bow=w.family==='bow',aim=action==='aim',shot=action==='shot';
    const family=Tecnica.family(id),two=Mostruario.slots.weapons[id]?.two;
    const dual=family==='dagger',great=family==='great';
    if(two)shield=false;
    const overhead=family==='sword'&&(dy<-.5||dy>.5&&abs(dx)>.5)&&cut;
    const highGuard=family==='sword'&&dy<-.5&&inHand&&(walk||idle)&&!g;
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
    const ev=dodge?track([[0,0],[.14,.5],[.38,1],[.64,.84],[.81,.55],[1,0]],t):0;
    const flight=dodge?track([[0,0],[.16,0],[.45,1],[.78,0]],t):0;
    const travel=dodge?ease((t-.1)/.78)-.5:0;
    const shift=[(forward*dx-lateral*dy)*travel*42,(forward*dy+lateral*dx)*travel*23];
    const pull=aim?1:shot?ease((t-.16)/(w.wind-.16)):0;
    const release=shot?ease((t-w.wind)/.074):0;
    const raised=aim?1:shot?track([[0,0],[.28,.94],[w.wind,1],[.68,1],[1,0]],t):0;
    const readyCarry=inHand&&!bow&&!change&&!cut&&!guard;
    const armed=readyCarry||cut||guard||aim||shot||change;
    const ready=readyCarry?0:pickup?gripPhase:change?ease((draw-.27)/.73):armed?1:0;
    let sink=(walk?1.08*cos(2*phase-.73):0)+breath*.8+ev*7-flight*5+block*3+recoil*2+anticipation*(heavy?-1:1)+hit*(heavy?6:2);
    let push=(walk?1:0)+hit*(heavy?10:7)-anticipation*(heavy?6:4)+block*2-recoil*3+ev*forward*6-raised;

    let twist=arc*(heavy?.32:.49)+step*.24+raised*1.06+block*.59;
    if(move)({push,sink,twist}=move);
    // O cotovelo abre, o pulso cruza a linha da testa e o peso passa ao pé da frente.
    const rise=overhead?track(heavy?[[0,0],[.28,.86],[.46,1],[.57,.96],[.7,.36],[.85,0],[1,0]]:
      [[0,0],[.19,.53],[.38,1],[.51,.86],[.7,.16],[.86,0],[1,0]],t):0;
    const sweep=overhead?track(heavy?[[0,0],[.42,0],[.55,.28],[.67,.85],[.77,1],[1,0]]:
      [[0,0],[.2,0],[.42,.36],[.6,.93],[.69,1],[1,0]],t):0;
    if(overhead)twist=.48*rise-.87*sweep;
    if(bolt){push=shoulderAim*2-kick*4+reload*3;sink=reload*4+kick*2+shoulderAim;twist=shoulderAim*.58;}
    if(g){push=g.push;sink=g.sink;twist=g.twist;}
    push+=drive;
    const lean=g?g.lean:push*.48+ev*(forward>0?4:1);
    const point=(f,r,h)=>[round(f*dx-r*dy),round((f*dy+r*dx)*.55-h),f*dy+r*dx];
    const sway=ev*lateral*6+(walk?sin(phase)*1.15:0);
    const hip=point(push*.42,step*.45+sway*.8,25-sink);
    const chest=point(push,step*.25+sway*.75,38-sink);
    const profileView=abs(dx)>.99&&(walk||idle)&&!g;
    const head=point(push+lean-(profileView?1:0),step*.18+sway*(walk?.48:1.42),53-sink-ev*2-(g?.bowHead||0));
    const sockets=[-1,1].map(s=>[push-s*8*sin(twist)-(profileView?2:0),s*8*cos(twist)+sway,38-sink+step*s*.8+(profileView?1:0)]);
    const joined=two&&!dual&&!bow&&(readyCarry||cut||guard||(change&&draw>.29));
    const gripDistance=family==='spear'?13:family==='staff'?10:great?8:9;
    const pitch=readyCarry?.62+.07*step:move?move.pitch:guard?1.20-.37*block:mix(1.74,.94,ready);
    const yaw=readyCarry?-.38:move?move.yaw:guard?-.9:-.35;
    const axis=[cos(pitch)*cos(yaw),cos(pitch)*sin(yaw),sin(pitch)];
    const anchor=readyCarry?[push+4,6,24-sink]:move?[push+move.f,move.r,move.h-sink]:guard?[6+block*4,6,25+5*block-sink]:
      [mix(-4,4,ready),mix(9,5,ready),mix(41,27,ready)];
    const trigger=track([[0,9],[.21,13],[.42,13],[.56,1],[.74,14],[.85,6],[1,9]],t);
    // Translade o apoio antes de resolver os cotovelos para manter a distância das mãos.
    if(joined){
      const lift=ease((anchor[2]-27)/12);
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
    }
    const stockGap=aim?13:trigger;
    const stockPitch=(1-shoulderAim)*.36;
    const pair=joined?sharedGrip(sockets,anchor,axis.map(v=>v*gripDistance)):
      bolt?sharedGrip(sockets,[2+6*shoulderAim-kick*4,-3*abs(dy),28+6*shoulderAim-sink],[stockGap,0,-stockGap*stockPitch]):null;
    const alternate=offhand&&dual?hit:dual&&cut?track(heavy?[[0,0],[.25,.1],[.45,1],[.57,.15],[.76,1],[1,0]]:
      [[0,0],[.38,0],[.67,1],[1,0]],t):0;
    const limbs=[-1,1].map(s=>{
      // Meio ciclo em apoio a velocidade constante. O calcanhar sobe antes dos dedos.
      const gait=(t+(s<0?.5:0))%1,swing=clamp((gait-.5)*2);
      const stride=walk?(gait<=.5?8-32*gait:mix(-8,8,ease(swing))):0;
      const lift=walk?track([[0,0],[.22,3],[.44,4.5],[.76,2],[1,0]],swing):0;
      const roll=walk?track([[0,-1],[.12,0],[.43,0],[.58,2],[.74,1],[.94,-1],[1,-1]],gait):0;
      const lead=lateral?s===lateral:s===-forward;
      const stretch=dodge?track([[0,0],[.18,.2],[lead?.42:.6,1],[.8,.54],[1,0]],t):0;
      const spread=(walk?4.3:5)+ready*(raised?1:2)+stretch*(lateral?9:2);
      const footF=stride-s*(ready*(cut?6:3)+stretch*(lateral?3:10)+raised*5+block*4)+(s===1?0:(move?.step??hit*8));
      const up=lift+flight*(lead?6:4)+stretch*(lead?1:3);
      const foot=point(footF,spread*s,2+up);
      const knee=point((g?.knees||0)*(s<0?7:2)+(footF+push*.42)*.48+3+up*.78+ev*3+(walk?1.6*sin(Math.PI*swing):0),spread*s+sway*.42,13-sink*.43+up*.65-(s>0?3:0)*(g?.knees||0));
      const thigh=point(push*.42,4*s+step*.45+sway*.8,24-sink);
      const socket=sockets[s<0?0:1];
      const shoulder=point(...socket);
      let f=walk?5-7.4*s*cos(phase-.24):5,r=10*s,h=21-sink+(walk?1.3*cos(phase-.24)**2:0);
      if(handCarry&&s<0){
        f=8+(walk?2.3*cos(phase-.32):0)+ev*forward*4;
        r=-9+sway;h=25-sink+(walk?.7*sin(phase):0)+ev*4;
      }
      if(joined||bolt){
        [f,r,h]=pair[s<0?0:1];
      }else if(dual&&s<0&&cut){
        f=push+3+alternate*13;r=-11+alternate*(heavy?13:6);
        h=26+alternate*(heavy?12:7)-sink;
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
        const offset=-2-5*abs(dy);
        r=s<0?mix(-9,offset,raised):mix(11,offset+4*follow,raised);
        h=25-sink+raised*(9+follow*2);
      }else if(guard&&s<0){
        f=4+block*13-recoil*6;
        r=-14+block*12-2*sin(Math.PI*block);
        h=23-sink+block*14+recoil;
      }else if(guard){f=5-block*6;r=12;h=26-sink+block*2;}
      else if(shield&&s<0&&!bow){
        f=4+push*.45+anticipation*4-hit*4+(walk?3*cos(phase-.32):0);
        r=-14+sway;h=23-sink+(cut?4:0)+ev*5;
      }
      else if(change&&s===(bow?-1:1)){
        f=track([[0,1],[.29,-5],[.52,-1],[1,8]],draw);
        r=s*track([[0,11],[.29,9],[.64,18],[1,10]],draw);
        h=track([[0,23],[.29,47],[.59,53],[1,29]],draw);
      }else if(armed){
        f=5+block*(s>0?-6:0)-hit*8;r=s*(11+hit*4);h=28-sink+anticipation*4;
      }else if(dodge){
        f=1+ev*(s*forward*12-lateral*6);r=s*11+sway-ev*lateral*6;h+=ev*(7-s*lateral*4);
      }
      if(readyCarry&&!joined&&(s>0||dual)){
        f=7+push-s*step*2;r=10*s;h=24-sink+step*s;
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
      if(offhand&&dual&&s<0){f=4+16*hit;r=-10+6*hit;h=24+10*hit;}
      if(g){
        if(s>0)[f,r,h]=g.hand;
        else if(!shield||g.knees){f=3+8*(g.knees||0)-g.push*.32;r=-11;h=22-sink+7*g.pulse;}
      }
      if(!joined&&!bolt&&!g&&!overhead&&!bow&&s===1&&cut&&family!=='sword'){
        const height=ease((h-29)/12);
        f+=height*7*abs(dx);
        r+=height*6*abs(dy);
      }
      const pole=[(walk?-1.4:-1)-raised*(s>0?3:0),s*(.7+raised),-1.5+raised*(s>0?2:0)];
      const [wrist,joint]=solveArm(socket,[f,r,h],pole);
      const hand=point(...wrist),elbow=point(...joint);
      return {s,roll,foot,knee,thigh,shoulder,hand,elbow,socket,wrist,joint,near:shoulder[2]>=chest[2]};
    });
    const angle=a+(readyCarry?.36:move?.yaw??(cut?arc:change?mix(-.9,.52,ready):.52));
    const elevation=readyCarry?.53+.065*step:move?move.pitch:heavy?track([[0,.79],[.25,2.15],[.47,2.22],[.58,.86],[.65,-.12],[.74,-.37],[1,.79]],t):
      cut?track([[0,.79],[.2,.36],[.44,.05],[.64,-.08],[.82,.39],[1,.79]],t):.84;
    const blade=[cos(angle)*cos(elevation),sin(angle)*cos(elevation)*.55-sin(elevation),sin(angle)*cos(elevation)];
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
    }
    if(guard&&!joined){
      blade[0]=-dx*.62-dy*.48;
      blade[1]=-.52-dy*.31;
    }
    const secondAngle=a-.52+alternate*(heavy?1.24:.55);
    const secondBlade=[cos(secondAngle)*.94,sin(secondAngle)*.52-.33+alternate*.32,sin(secondAngle)*.94];
    // O suporte pertence ao antebraço anatômico esquerdo em todos os rumos.
    let buckler=null;
    if(shield&&!bow){
      const left=limbs.find(l=>l.s===-1);
      const brace=left.elbow.map((v,k)=>mix(v,left.hand[k],.65));
      const turn=mix(1.34,.1,block);
      const nx=cos(a-turn),ny=sin(a-turn);
      const center=[round(brace[0]+nx*3),round(brace[1]+ny*1.65),brace[2]+ny*3];
      // Durante a guarda o suporte passa pelo plano do peito. Na marcha,
      // a profundidade de repouso evita saltos de camada no balanço do braço.
      const behind=guard?center[2]<chest[2]:sin(a-1.34)<0;
      buckler={center,brace,nx,ny,behind,inside:ny<-.2};
    }
    return {overhead,highGuard,rise,sweep,stockGap,stockPitch,joined,gripDistance,dual,great,secondBlade,move,two,cross,bolt,kick,reload,shoulderAim,buckler,pickup,handCarry,gripPhase,shift,recoil,i,dx,dy,t,point,hip,chest,head,limbs,blade,bow,armed,ready,change,draw,
      raised,pull,release,hit,step,block,ev,phase,shield:shield&&!bow,cut,walk,idle,heavy,shot,aim,back:dy<-.1};
  }
  return {frames,profile,evasions,dirs,actions,pose,duration};
})();

/* Camadas em grade de pixel nativa. A cabeça é um recorte do atlas do jogo. */
const Oficina = (() => {
  const {round:R,abs:A,cos,sin}=Math;
  const ink='#241922',gold='#e7aa49',shine='#ffeab0',dark='#543225';
  const vest=['#4c2923','#764126','#995630','#b9773d','#ce914c'];
  const cloth=['#754223','#ac6630','#dda44b','#ffda79','#ffe69d'];
  const hide=['#46242a','#753421','#a34c29','#ce7638','#f8aa59'];
  const moss=['#142f36','#1b4946','#297063','#51a389','#91c995'];
  const blue=['#272044','#3a3064','#514594','#786dc6','#afa1ed'];
  const skin=['#934428','#d3753c','#f8aa5e','#ffce83','#ffe9a2'];
  const boot=['#35202a','#543126','#76402a','#a05c31','#cb8043'];
  const silver=['#303141','#535667','#85929c','#c4d6d7','#fff8da'];
  const ice=['#12354e','#166383','#39b8c6','#91f4ec','#f5ffff'];
  const dot=(p,x,y)=>[R(p[0]+x),R(p[1]+y)];
  const between=(a,b,t)=>dot(a,(b[0]-a[0])*t,(b[1]-a[1])*t);
  const dyes={
    wine:['#3c1526','#672136','#a52c3d','#df5351','#ff9580'],
    ocean:['#14243f','#1d3e75','#2669a5','#56a8d7','#b3edff'],
    pine:['#132c28','#1e4937','#327452','#62ac6d','#b8db78'],
    violet:['#2c1a46','#522467','#853993','#b775d8','#e7b6ff'],
    ivory:['#543b38','#86705c','#b8a581','#e6d7ae','#fff5dc']
  };
  function paint(ctx,base,opt,frame,layer='all'){
    const p=Piloto.pose(opt,frame),{limbs,chest,hip,head,dx,dy}=p;
    const model=Mostruario.slots.weapons[opt.id]||{},family=model.family;
    const accent=({blackstone:'#bc7aec',copper:'#ff9657',meteoric:'#ff6544',mithril:'#61fafa',bromecian:'#ffc150',silver:'#fffcef',steel:'#b5d2e7',oak:'#cc8540',wood:'#af6e47',frost:'#99eaff',fire:'#ff661c'})[model.mat]||gold;
    const variant=opt.armorVariant||0,g=opt.gesture;
    const bare=!['robe','leather','mail','steel'].includes(opt.suit);
    const robe=opt.suit==='robe',leather=opt.suit==='leather',mail=opt.suit==='mail',plate=opt.suit==='steel';
    const dye=dyes[opt.dye],fabric=dye||(robe?[blue,dyes.wine,dyes.ivory,dyes.violet][variant]:
      leather?[moss,hide,ice,dyes.ocean,dyes.pine][variant]:plate?dyes.wine:cloth);
    const steel=[silver,['#171828','#303146','#4d5267','#8288a4','#bec7ee'],['#4b2d24','#966334','#c68c48','#f7c468','#fff5bf'],ice][variant%4];
    const cuirass=leather?(dye||[hide,boot,ice,dyes.ocean,dyes.pine][variant]):plate?steel:mail?silver:fabric;
    const fx=Encanto.make(ctx,opt.element,frame);
    const metal=model.mat==='mithril'?ice:model.mat==='blackstone'?['#141427','#31204b','#574070','#9d80bd','#dbc4dd']:silver;
    const [left,right]=limbs,front=dy>.1,side=A(dx)>.95;
    const group=(name,fn)=>{if(layer==='all'||name===layer)fn()};
    ctx.save();ctx.translate(80,104);ctx.imageSmoothingEnabled=false;
    function rect(col,x,y,w=1,h=1){ctx.fillStyle=col;ctx.fillRect(R(x),R(y),R(w),R(h))}
    function line(col,a,b,w=1){
      let n=Math.max(1,A(b[0]-a[0]),A(b[1]-a[1]));
      for(let j=0;j<=n;j++){const [x,y]=between(a,b,j/n);rect(col,x-(w>>1),y-(w>>1),w,w)}
    }
    function oval(c,x,y,rx,ry){
      for(let j=-ry;j<=ry;j++){const r=R(rx*Math.sqrt(1-j*j/((ry+.3)**2)));rect(c,x-r,y+j,2*r+1)}
    }
    function gem(pt,c=gold){
      const [x,y]=pt;oval(ink,x,y,2,2);oval(c,x,y,1,1);rect(shine,x,y-1);
    }
    // Modelled segments with a dark rim, reflected light and a high upper edge.
    function part(start,end,w,h,pal){
      const [x,y]=start,[u,v]=end,ax=u-x,ay=v-y,d=ax*ax+ay*ay||1,m=Math.max(w,h)+1;
      for(let j=Math.min(y,v)-m;j<=Math.max(y,v)+m;j++){
        for(let i=Math.min(x,u)-m;i<=Math.max(x,u)+m;i++){
          const q=Math.max(0,Math.min(1,((i-x)*ax+(j-y)*ay)/d));
          const a=i-x-ax*q,b=j-y-ay*q,r=w+(h-w)*q;
          const l=Math.hypot(a,b);
          if(l>r+.3)continue;
          const k=2.56-(a*.91+b*.84)/r-l*l/(r*r)*.83-.38*q;
          rect(l>r-.82?ink:pal[Math.min(4,Math.max(0,Math.floor(k*1.4)))],i,j);
        }
      }
    }
    function leg({foot,knee,thigh,roll}){
      const toe=dot(foot,dx*5,dy*2-1+roll);
      part(thigh,knee,6,5,plate?fabric:leather?boot:robe?fabric:hide);
      part(knee,dot(foot,0,-2),5,4,boot);
      part(dot(foot,0,-3),toe,4,3,boot);
      line(ink,dot(foot,-2*dx,2),dot(toe,dx,3),2);
      line('#c08143',dot(knee,-3,2),dot(knee,3,2));
      line(dark,dot(knee,-3,3),dot(knee,3,3));
      if(plate){
        part(knee,between(knee,foot,.62),5,4,silver);
        line(silver[4],dot(knee,-3,-1),dot(knee,1,-2));
        rect(gold,knee[0]+2,knee[1],2,1);
      }
    }
    function torso(){
      if(robe){
        const sway=R(p.step*3-p.ev*(p.shift[0]*.23+dx*3)+sin(p.phase)*1.5);
        const length=17-R(8*p.ev+2*p.hit+11*(g?.knees||0));
        for(let j=0;j<=length;j++){
          const x=hip[0]+R(sway*j/17),y=hip[1]+j-2,r=9+R(j/4);
          rect(ink,x-r-1,y,r*2+3);
          for(let k=-r;k<=r;k++){
            const fold=R(k*9/r),edge=j+17-length+R(A(k)*.18);
            if(edge>18)continue;
            const shade=fold<-6?1:fold<-3?3:fold<0?2:fold<3?1:fold<6?2:0;
            rect(edge===18?ink:edge===17?gold:edge===15?fabric[4]:fabric[shade],x+k,y);
            if(!p.back&&A(fold-3*dx)<.65)rect(j%5===0?shine:gold,x+k,y);
          }
        }
      }
      part(chest,hip,plate?12:side?9:11,side?8:9,bare&&!dye&&(side||p.back)?vest:cuirass);
      if(bare&&(side||p.back)){
        line(boot[1],dot(chest,side?-dx*6:-7,-1),dot(hip,side?-dx*4:6,-2),4);
        line(hide[3],dot(chest,side?-dx*6:-7,-1),dot(hip,side?-dx*4:6,-2),1);
      }
      const buckle=dot(hip,dx*6,-1);
      if(leather){
        const end=dot(hip,-2*dx+R(p.step*2),4);
        part(dot(end,-6,0),dot(end,6,0),3,3,cuirass);
        line(dark,dot(end,-7,0),dot(end,7,0));
        for(const j of [-5,0,5])rect(gold,end[0]+j,end[1]+1,1,1);
      }
      for(const s of (bare&&p.back?[]:[-1,1])){
        const top=dot(chest,s*(side?4:7)+dx*3,-3);
        const end=dot(hip,s*(side?2:5)+dx*4,-2);
        line(ink,top,end,4);line(robe?gold:boot[2],top,end,2);
        line(robe?shine:hide[3],dot(top,-1,0),dot(end,-1,0));
        if(!p.back)gem(between(top,end,.56),gold);
      }
      if(leather){
        for(let j=0;j<3;j++){
          const c=between(chest,hip,.34+j*.2);
          line(dark,dot(c,-6,0),dot(c,6,0),2);
          line(cuirass[3],dot(c,-5,-1),dot(c,4,-1));
          for(const s of [-1,1])rect(gold,c[0]+s*6,c[1]-1,1,1);
        }
      }
      if(leather&&variant===1)for(let n=-1;n<=1;n++)gem(dot(chest,n*5,4),silver[3]);
      if(mail){
        for(let row=0;row<5;row++){
          const m=between(chest,hip,row*.2);
          for(let i=-7+(row%2);i<=7;i+=variant===4?5:3){
            rect(silver[0],m[0]+i,m[1],3,2);rect(steel[3],m[0]+i,m[1],2);
          }
        }
        line(fabric[2],dot(chest,-7,-2),dot(hip,5,-2),4);
        if(variant>0)gem(dot(chest,0,5),steel[3]);
      }
      if(plate){
        // Cota, peitoral sobreposto e faixa tingida entre as placas.
        const center=dot(hip,dx*4,0);
        for(let j=0;j<12;j++){
          const width=6-Math.max(0,j-8),x=center[0]+R(p.step*j*.18),y=center[1]+j;
          rect(ink,x-width-1,y,width*2+3);
          rect(j===10?gold:fabric[2],x-width,y,2*width+1);
          rect(fabric[3],x-width+1,y,2,1);
        }
        for(let j=0;j<3;j++){
          const pivot=between(chest,hip,.2+j*.23);
          for(const s of [-1,1]){
            const a=dot(pivot,s*(9-j),-2),b=dot(pivot,dx*3,1);
            line(silver[0],a,b,2);line(s<0?silver[4]:silver[2],dot(a,0,-1),dot(b,0,-1));
          }
        }
        part(dot(chest,-8,-1),dot(chest,8,-1),4,4,fabric);
        gem(dot(chest,dx*5,2));
      }
      part(dot(hip,-7,0),dot(hip,7,0),3,3,boot);
      if(!p.back){rect(gold,buckle[0]-2,buckle[1]-1,5,4);rect(dark,buckle[0]-1,buckle[1],3,2);rect(shine,buckle[0]-2,buckle[1]-1,3)}
      if(!robe&&!leather&&!plate&&!mail){
        line('#713922',dot(chest,-4,0),dot(chest,0,4),2);
        line('#713922',dot(chest,0,4),dot(chest,4,0),2);
        rect(shine,chest[0],chest[1]+5,1,2);
      }
      if(robe&&variant){
        for(let j=0;j<variant;j++)gem(dot(hip,dx*4+(j-(variant-1)/2)*5,6+2*(j%2)),fabric[4]);
      }
      if(robe||leather){
        const collar=dot(chest,0,-1);
        part(dot(collar,-8,-1),dot(collar,8,-1),4,4,fabric);
        if(!p.back)gem(dot(collar,dx*5,3),robe?ice[3]:gold);
      }
    }
    function mantle(){
      if(!opt.cloak)return;
      const {color}=opt.cloak,drift=R(sin(p.phase-.8)*(p.walk?3:1)-dx*(p.ev*8+p.hit*5));
      const end=R(26-p.ev*8-p.hit*3-12*(g?.knees||0));
      for(let j=0;j<end;j++){
        const u=j/end,width=R((side?5:8)+u*5);
        const x=R(chest[0]-dx*(7+u*(6+11*(g?.fold||0)))+drift*u),y=chest[1]-3+j;
        for(let i=-width;i<=width;i++){
          const q=i/width,hem=end-j-R(A(q)*3)-R(sin(q*6+p.phase)*u);
          if(hem<1)continue;
          rect(hem===1||A(i)===width?ink:hem===3?gold:color,x+i,y);
          if(hem>3&&A(i)<width){
            if(q>.45||A(q+.28)<.12)rect('#0b112b65',x+i,y);
            else if(q<-.52)rect('#fff6b631',x+i,y);
          }
        }
      }
      if(p.back)gem(dot(chest,-dx*6,7));
    }
    function pendant(){
      if(!opt.pendant||p.back)return;
      const pin=dot(chest,dx*6+p.step*1.5,7);
      for(const s of [-1,1])line(gold,dot(chest,dx*4+s*5,0),pin);
      gem(pin,opt.pendant.color);
    }
    function arm({shoulder,elbow,hand}){
      const upper=between(shoulder,elbow,.68);
      part(shoulder,elbow,5,4,bare?hide:fabric);
      if(bare){
        const cap=between(shoulder,elbow,.4);
        part(shoulder,cap,5,5,dye||vest);
        if(side){
          // A costura curva separa a manga do colete sob o cabelo.
          const rim=dot(shoulder,dx*4,0);
          line(boot[1],dot(rim,-dx,-3),rim,2);
          line(boot[1],rim,dot(cap,dx*4,1),2);
          line(hide[3],dot(shoulder,-2,0),dot(shoulder,1,-1));
          rect(cloth[2],shoulder[0]-2,shoulder[1]);
        }
        line(boot[1],dot(cap,-3,2),dot(cap,3,2),2);
        line(hide[3],dot(cap,-3,1),dot(cap,2,1));
      }
      if(plate){
        part(shoulder,between(shoulder,elbow,.28),7,6,steel);
        const edge=between(shoulder,elbow,.34);
        line(silver[0],dot(edge,-5,2),dot(edge,5,2),2);
        line(gold,dot(edge,-4,1),dot(edge,4,1));
        rect(shine,shoulder[0]-3,shoulder[1]-3,3,1);
      }else if(leather||robe){
        part(shoulder,between(shoulder,elbow,.26),5,5,cuirass);
        const rim=between(shoulder,elbow,.44);
        line(leather?dark:blue[0],dot(rim,-4,1),dot(rim,4,1),2);
        line(gold,dot(rim,-3,0),dot(rim,3,0));rect(shine,rim[0]-3,rim[1]);
      }else line(cloth[1],dot(upper,-3,1),dot(upper,3,1));
      part(elbow,hand,4,3,plate?silver:leather?boot:bare?skin:fabric);
      const cuff=between(elbow,hand,.62);
      part(between(elbow,hand,.31),cuff,4,3,robe?cloth:leather||bare?hide:silver);
      rect(bare?gold:shine,cuff[0]-1,cuff[1]-2,2);
      part(hand,hand,3,3,leather?boot:skin);
    }
    function face(){
      const tilt=g?.fold||0;
      if(tilt){ctx.save();ctx.translate(head[0],head[1]);ctx.rotate(dx*tilt*.87);ctx.translate(-head[0],-head[1]);}
      const [sx,sy,w]=QuadrosPersonagem['walk/'+opt.dir].frames[0];
      const cx=[27,29,19,24,22,19,19,19][p.i];
      const top=dot(head,-17,-13);
      for(let j=0;j<30;j++){
        const half=j<23?17:[12,10,9,8,6,5,4][j-23];
        const shift=R(dx*Math.max(0,j-20)*.49);
        const l=Math.max(0,cx+shift-half),r=Math.min(w,cx+shift+half);
        ctx.drawImage(base,sx+l,sy+j,r-l,1,top[0]+17+l-cx,top[1]+j,r-l,1);
      }
      if(tilt){
        if(tilt>.6&&side){
          const eye=dot(head,dx*5,5);
          rect('#f2b56a',eye[0]-2,eye[1]-2,4,5);
          rect('#522d1e',eye[0]-2,eye[1],4);
        }
        ctx.restore();
      }
    }
    // Faíscas determinísticas em torno da peça. A afinidade mantém a própria cor.
    const rank=opt.level??Mostruario.cost(Mostruario.read(opt.id));
    // Centelhas de melhoria flutuam além do contorno projetado.
    function sparks(a,b,seed=0,width=3){
      if(!rank)return;
      const vx=b[0]-a[0],vy=b[1]-a[1],length=Math.hypot(vx,vy);
      if(length<1)return;
      const count=[0,1,1,2,2,3,4,5,6,7,9][rank];
      const time=opt.sparkTime??p.t;
      const history=opt.trails;
      const key=[opt.id,rank,opt.element,seed].join('/');
      const past=history?.get(key)||[];
      const points=[];
      const ox=opt.worldX||0,oy=opt.worldY||0;
      const tone=Encanto.palette[opt.element]||['#e99632','#ffd777','#fffae4'];
      ctx.save();
      // As amostras ficam no mundo quando a mão ou o personagem avança.
      while(past.length&&(time-past[0].time>.145||time<past[0].time))past.shift();
      for(const sample of past){
        const fade=1-(time-sample.time)/.145;
        for(const [x,y,light] of sample.points){
          ctx.globalAlpha=light*fade*fade*.52;
          rect(tone[1],x-ox,y-oy);
        }
      }
      for(let i=0;i<count;i++){
        const life=rank<5?.18+rank*.15:.65+rank*.035;
        const age=((time*1.65+seed+i*.618)%1)/life;
        if(age>=1)continue;
        const center=between(a,b,.19+((seed+.24+i*.391)%.64)+age*.14);
        const radius=(width+4+age*4+sin(i*2.4+age*3))*(i%2?-1:1);
        const pos=dot(center,-vy/length*radius,vx/length*radius);
        if(pos[0]<-76||pos[0]>76||pos[1]<-100||pos[1]>35)continue;
        const light=sin(Math.PI*age);
        points.push([pos[0]+ox,pos[1]+oy,light]);
        if(rank>=3){
          ctx.globalAlpha=light*(.12+.012*rank);
          oval(tone[0],pos[0],pos[1],rank===10?3:2,rank===10?3:2);
        }
        ctx.globalAlpha=light*(rank<3?.78:1);
        if(rank>=3&&light>(rank<5?.78:.68)&&(rank<=4||rank===10||i%2===0)){
          const r=rank===10&&light>.92?2:1;
          line(tone[1],dot(pos,0,-r),dot(pos,0,r));line(tone[1],dot(pos,-1,0),dot(pos,1,0));
        }
        rect(tone[2],pos[0],pos[1]);
      }
      if(history&&(!past.length||time-past.at(-1).time>=.016)){
        past.push({time,points});history.set(key,past);
      }
      ctx.restore();
    }
    function sword(h,v,sheathed=false,offhand=false){
      const [x,y]=v,len=family==='dagger'?16:p.great?43:metal===ice?37:32,mag=Math.max(.25,Math.hypot(x,y)),nx=-y/mag,ny=x/mag;
      const at=(d,k=0)=>dot(h,x*d+nx*k,y*d+ny*k);
      line(ink,at(-7),at(6),5);line(hide[1],at(-7),at(5),3);
      for(let j=-5;j<3;j+=3)line(gold,at(j,-1),at(j,1));
      gem(at(-8),accent);
      if(!['sword','dagger'].includes(family)&&family){
        const reach=({spear:43,staff:36,wand:20,flail:20,mace:26,hammer:28,axe:27})[family]||28;
        const end=at(reach);
        line(ink,at(-8),end,5);line(boot[3],at(-8),end,3);line(accent,at(-6,-1),at(reach,-1));
        if(family==='spear'){
          for(const outline of [true,false])for(let j=-6;j<=5;j++){
            const radius=Math.max(0,4-R(A(j+2)*.6));
            if(outline){line(ink,at(reach+j,-radius),at(reach+j,radius),3);continue;}
            line(silver[3],at(reach+j,-radius),at(reach+j,radius),1);
            line(silver[1],at(reach+j),at(reach+j,radius),1);
          }
          line(gold,at(reach-7,-3),at(reach-7,3),2);
        }else if(family==='hammer'||family==='axe'){
          const axe=family==='axe',sign=dx<-.1?-1:1;
          for(const outline of [true,false])for(let j=-6;j<=6;j++){
            const width=axe?9-R(j*j*.119):9-(A(j)>4?2:0);
            const base=axe?3:width;
            const edge=at(reach+j,width*sign),heel=at(reach+j,-base*sign);
            if(outline){line(ink,heel,edge,3);continue;}
            line(silver[j===5?4:j>1?3:j===-5?2:1],heel,edge);
            line(silver[4],edge,at(reach+j,(width-1)*sign),2);
            if(!axe)line(silver[2],heel,at(reach+j,(-base+1)*sign),2);
          }
          if(axe)line(boot[3],at(reach-7),at(reach+6),3);
          else for(const s of [-1,1])line(gold,at(reach-4,s*5),at(reach+4,s*5));
          gem(end,accent);
        }else if(family==='flail'){
          // A corrente tensiona na saída, passa pelo alvo depois da mão e volta a pender.
          const lead=p.heavy?.735:.55;
          const tension=p.cut?Math.min(1,p.t/.24,(1-p.t)/.21):0;
          const angle=(p.t-lead)*Math.PI*(p.heavy?4.2:2.3);
          const drop=(1-tension)*1.42+.39*sin(angle)*tension;
          const chain=18*cos(drop);
          const ball=dot(end,(dx*cos(angle)-dy*sin(angle))*chain,
            (dy*cos(angle)+dx*sin(angle))*.55*chain+18*sin(drop));
          const weight=tension;
          let previous=end;
          for(let k=1;k<=7;k++){
            const lag=sin(Math.PI*k/7);
            const joint=dot(between(end,ball,k/7),lag*3*weight*sin(angle),lag*(2-weight*2));
            line(ink,previous,joint,3);line(k%2?silver[3]:silver[1],previous,joint);
            previous=joint;
          }
          for(let j=0;j<6;j++){
            const a=j*Math.PI/3+p.phase;
            line(ink,ball,dot(ball,cos(a)*8,sin(a)*8),3);
            line(silver[3],ball,dot(ball,cos(a)*8,sin(a)*8));
          }
          part(ball,ball,6,6,silver);gem(ball,accent);
          if(fx)fx.glow(ball,10);
          sparks(end,ball,0,10);
        }else{
          const size=family==='wand'?4:6;
          part(end,end,size,size,family==='mace'?silver:hide);
          if(family==='mace'){
            for(const j of [-4,0,4]){
              line(ink,at(reach-5,j),at(reach+5,j),3);
              line(silver[3],at(reach-5,j),at(reach+5,j));
            }
          }else if(family==='staff'){
            for(const s of [-1,1])line(gold,at(reach-4,4*s),at(reach+5,6*s),2);
          }
          gem(end,accent);
        }
        if(family!=='flail')sparks(at(10),end,0,({axe:10,hammer:10,spear:5,wand:5})[family]||7);
        if(p.cut&&(family==='staff'||family==='wand')){
          const staff=family==='staff',release=staff?(p.heavy?.69:.53):(p.heavy?.67:.45);
          const key=fx?opt.element:model.mat==='fire'?'fire':staff?'storm':'frost';
          const aura=fx||Encanto.make(ctx,key,frame);
          const charge=Math.min(1,p.t/release)*Math.min(1,(1-p.t)*3);
          aura.glow(end,5+charge*(staff?11:7));
          for(let i=0;i<(p.heavy?5:3);i++){
            const theta=p.phase*1.6+i*Math.PI*2/(p.heavy?5:3);
            const radius=3+charge*(staff?9:5);
            const rune=dot(end,cos(theta)*radius,sin(theta)*radius*.66);
            rect(Encanto.palette[key][2],rune[0],rune[1],2,2);
          }
        }else if(fx){fx.glow(end,10);fx.spark(end,1,true)}
        return;
      }
      const guard=p.great&&!sheathed?12:3;
      if(guard>3){
        line(ink,at(-5),at(guard),6);line(boot[2],at(-5),at(guard),4);
        for(let k=-4;k<guard;k+=3)line(gold,at(k,-1),at(k,1));
      }
      for(let j=guard;j<=len;j++){
        const r=Math.min(p.great?4:metal===ice?3:2,R((len-j)*.5));
        line(ink,at(j,-r-1),at(j,r+1),2);
      }
      for(let j=guard+1;j<=len;j++){
        const r=Math.min(p.great?4:metal===ice?3:2,R((len-j)*.5));
        line(sheathed?boot[1]:metal[2],at(j,-r),at(j,r),2);
        line(sheathed?boot[3]:metal[4],at(j,-r),at(j,-r),2);
        line(sheathed?dark:metal[1],at(j,r),at(j,r));
        if(!sheathed&&r>1){
          line(metal[3],at(j,-r+1),at(j,0));
          if(j%10===0&&metal===ice)line(shine,at(j-1,-1),at(j,1));
        }
      }
      const quillon=p.dual||side&&sheathed?4:p.great?9:7;
      line(ink,at(guard,-quillon),at(guard,quillon),4);line(gold,at(guard,1-quillon),at(guard,quillon-1),2);gem(at(guard),accent);
      sparks(at(guard),at(len-2),offhand?.47:0,p.great?7:p.dual?4:5);
      if(sheathed)gem(at(len-1));
      if(fx){
        fx.glow(at(3),6);
        if(!sheathed)fx.edge(Array.from({length:7},(_,i)=>at(guard+2+(len-guard-4)*i/6,-1)));
      }
    }
    function shield({center:[x,y],nx,inside}){
      if(opt.shieldType==='tower'){
        const w=R(14-8*nx*nx),lip=R(3*nx*(inside?-1:1));
        // A borda inferior afunila e a superior tem dois cantos chanfrados.
        for(let j=-17;j<=16;j++){
          const half=w-R(Math.max(0,-j-13)*.8+Math.max(0,j-10)*.55);
          rect(ink,x-half-Math.max(0,lip),y+j,2*half+1+A(lip),1);
          if(j===-17||j===16)continue;
          rect(silver[1],x-half+1,y+j,half*2-1,1);
          rect(inside?boot[1]:silver[3],x-half+2,y+j,Math.max(1,half*2-3),1);
          if(j>-15&&j<14&&half>3){
            rect(inside?boot[2]:fabric[1],x-half+3,y+j,half*2-5);
            if(!inside)rect(fabric[2],x-half+3,y+j,half-2);
          }
        }
        if(inside){
          for(const j of [-1,1]){rect(ink,x+j*R(w*.4)-1,y-12,3,25);rect(hide[3],x+j*R(w*.4),y-10,1,21)}
        }else{
          line(gold,[x,y-13],[x,y+11],2);
          for(const s of [-1,1]){
            line(gold,[x,y+4],[x+s*(w-3),y-3],2);
            for(const j of [-11,10])rect(shine,x+s*(w-2),y+j,1,2);
          }
          gem([x,y-3],silver[3]);
        }
        return;
      }
      // A face interna tem ripas, correias e rebites. O umbo só aparece por fora.
      const r=R(11-7*nx*nx),rim=R(nx*(inside?-2:2));
      oval(ink,x-rim,y+1,r,11);
      oval(silver[1],x-rim,y+1,r-1,10);
      oval(ink,x,y,r,11);
      oval(inside?silver[1]:silver[3],x,y,r-1,10);
      oval(silver[1],x,y,r-2,9);
      oval(inside?boot[1]:hide[2],x,y,r-3,8);
      for(let k=-r+5;k<=r-5;k+=3)rect(dark,x+k,y-6,1,13);
      for(const j of [-1,1])rect(shine,x-1,y+9*j,3);
      if(inside){
        for(const j of [-1,1]){
          const u=x+j*R(r*.42);
          rect(ink,u-1,y-6,3,13);
          rect(boot[3],u,y-5,1,11);
          rect(gold,u,y-6);rect(gold,u,y+6);
        }
      }else{
        oval(ink,x,y,Math.min(4,r-2),4);
        oval(silver[2],x,y,Math.min(3,r-3),3);
        if(r>=6)gem([x,y]);else rect(shine,x,y-1);
      }
    }
    function bow(h,nock,facing,angle,tension=0){
      // Ao apontar para norte/sul o arco abre na horizontal, com a corda na mão de tração.
      const aim=p.cross?0:p.raised;
      const at=(u,v)=>dot(h,(1-aim)*(u*facing+angle*v)+aim*(u*dx-v*dy*(dx<-.1?-1:1)),
        (1-aim)*(v+u*dy*.42)+aim*(u*dy*.55+v*(A(dx)+.16*A(dy))));
      if(family==='crossbow'){
        const axis=(u,v)=>p.bolt?dot(h,u*dx-v*dy,(u*dy+v*dx)*.55+u*p.stockPitch):at(u,v);
        line(ink,axis(-16,0),axis(12,0),7);line(boot[3],axis(-16,0),axis(12,0),5);
        line(silver[1],axis(-11,0),axis(12,0),2);
        const latch=p.shot&&p.t>=.32?7-15*Math.max(0,Math.min(1,(p.t-.55)/.19)):-8;
        for(const s of [-1,1]){
          const tip=axis(5,15*s);
          line(ink,axis(9,0),tip,5);line(accent,axis(9,0),tip,2);
          line(shine,tip,axis(latch,0));
          if(fx)fx.glow(tip,6);
          sparks(axis(6,0),tip,s<0?.4:0);
        }
        if(p.aim||p.shot&&(p.t<.32||p.t>.83)){
          line(shine,axis(-7,0),axis(15,0),2);gem(axis(15,0),silver[3]);
        }
        return;
      }
      for(const s of [-1,1]){
        const pts=[[0,0],[1,5],[0,10],[-3,15],[-7-4*tension,19-2*tension],[-6-5*tension,22-2*tension]].map(([u,v])=>at(u,s*v));
        line('#ffe7b1',pts.at(-1),nock);
        for(const [c,w] of [[ink,4],[hide[2],2],[gold,1]])for(let j=1;j<pts.length;j++)line(c,pts[j-1],pts[j],w);
        if(fx)fx.edge(pts.slice(1),!p.armed);
        sparks(pts[1],pts[4],s<0?.4:0);
        for(const j of [1,4])rect(accent,pts[j][0]-1,pts[j][1],3,2);
      }
      line(dark,at(0,-4),at(0,4),3);
    }
    function accessory(){
      if(!g)return;
      const {kind,t,p:old,pulse}=g,h=right.hand;
      if(old.oficio||old.survival){
        const unit=QuadrosPersonagem[old.key].height/66;
        const draw=old.oficio?OficioVisual.tool:SobrevivenciaVisual.held;
        draw(ctx,{...old,hand:[h[0]*unit,h[1]*unit]},66);
      }else if(['pick','axe','hoe','shovel'].includes(kind)){
        const u=cos(g.pitch)*dx+(dx<0?-.31:.31)*Math.abs(dy);
        const v=cos(g.pitch)*dy*.34-sin(g.pitch);
        const at=(d,k=0)=>dot(h,u*d-v*k,v*d+u*k);
        const end=at(27);
        line(ink,at(-5),end,5);line(hide[2],at(-5),end,3);line(hide[4],at(-4,-1),at(26,-1));
        if(kind==='shovel'){
          for(let i=-4;i<6;i++){
            const r=5-Math.max(0,i);
            line(ink,at(27+i,-r),at(27+i,r),3);
            line(silver[i<2?2:4],at(27+i,-r),at(27+i,r));
          }
        }else if(kind==='pick'){
          for(const s of [-1,1])for(let i=0;i<=10;i++){
            const q=at(27-i*i*.042,i*s);oval(ink,...q,3-Math.floor(i/5),3-Math.floor(i/5));
            line(silver[3],q,dot(q,1,0),2);
          }
        }else{
          const axe=kind==='axe';
          for(let i=-4;i<=8;i++){
            const w=axe?2+Math.floor((i+4)*.25):i<4?1:5;
            line(ink,at(26-w,i),at(26+w,i),3);line(silver[i>5?4:2],at(26-w,i),at(26+w,i));
          }
        }
        gem(end,gold);
        const q=(t-.54)*3;
        if(q>0&&q<1)for(let i=-2;i<=2;i++)rect(kind==='pick'?silver[3]:hide[3],end[0]+i*q*6,end[1]-sin(q*Math.PI)*(6+i*2),2,2);
      }else if(kind==='water'){
        const spout=dot(h,dx*15,dy*8+5*pulse);
        line(ink,h,spout,5);line('#85bac4',h,spout,3);
        oval(ink,h[0],h[1],8,7);oval('#518798',h[0],h[1],7,6);
        line('#bee2df',dot(h,-5,-3),dot(h,5,-3),2);
        if(t>.27&&t<.83)for(let j=0;j<7;j++){
          const u=(t*4+j/7)%1;
          rect(j%2?'#a5ecff':'#6fbedd',spout[0]+dx*u*6+j%3,spout[1]+u*u*16,2,2);
        }
      }else if(kind==='fish'||kind==='reel'){
        const tip=dot(h,dx*34*cos(g.pitch),dy*18*cos(g.pitch)-34*sin(g.pitch));
        const u=kind==='fish'?pulse:1-pulse;
        const float=dot(h,dx*(23+27*u),dy*(13+12*u)+17);
        line(ink,h,tip,3);line(hide[4],h,tip);
        const mid=dot(between(tip,float,.5),0,5);line('#e3e5ca',tip,mid);line('#e3e5ca',mid,float);
        gem(float,'#fc5945');
      }else if(['sow','harvest','gather'].includes(kind)){
        for(let j=0;j<4;j++){
          const u=Math.max(0,Math.min(1,(t-.32-j*.035)*3));
          if(!u||u===1)continue;
          const k=kind==='sow'?u:1-u;
          rect(kind==='sow'?gold:'#b2db65',h[0]+dx*7*k+j*2-3,h[1]+k*8-sin(u*Math.PI)*6,2,2);
        }
      }
      if(g.color&&pulse>.06){
        ctx.save();ctx.globalAlpha=pulse;
        for(let j=0;j<5;j++){
          const a=t*9+j*1.257;rect(g.color,h[0]+cos(a)*8,h[1]+sin(a)*7,2,2);
        }
        oval(g.color,h[0],h[1],4,4);oval(shine,h[0],h[1],2,2);ctx.restore();
      }else if(!['fall','hurt'].includes(kind))part(h,h,3,3,leather?boot:skin);
    }
    function mountPoint(){
      return dot(chest,side?-dx*12:p.back?11:-11,side?-4:-8);
    }
    function carry(){
      if(opt.shovel&&g?.kind!=='shovel'){
        const h=mountPoint(),end=dot(h,side?-dx*3:p.back?-15:15,25);
        line(ink,h,end,5);line(hide[2],h,end,3);part(end,dot(end,0,6),5,2,silver);
      }
      if(opt.empty)return;
      const h=mountPoint();
      if(side&&!p.dual&&!p.bow){
        for(const d of [4,14]){
          const grip=dot(h,-dx*2,d);
          line(ink,grip,dot(hip,0,d-11),5);
          line(hide[2],grip,dot(hip,0,d-11),3);
          rect(gold,grip[0]+dx*3,grip[1],2,2);
        }
      }
      if(p.bow){
        const mount=dot(chest,-6*dx+9*dy,(-6*dy-9*dx)*.55-3);
        const facing=A(dx)<.1?.35:dx;
        bow(mount,dot(mount,-6*facing,-3*dy),facing,.58*dy-.29*dx);
      }
      else if(p.dual){
        for(const s of [-1,1])sword(dot(hip,s*9,0),[s*.35,.77],true,s<0);
      }else sword(h,side?[dx*(.17-.88*(g?.fold||0)),.84-.65*(g?.fold||0)]:[p.back?-.64:.64,.78],true);
    }
    const onBack=(!p.armed&&!p.handCarry)||(p.change&&p.draw<(p.bow?4/15:.29));
    function held(){
      if(onBack||opt.empty)return;
      if(!p.bow){
        let h=right.hand,v=p.blade;
        if(p.change&&!p.joined&&!p.dual){
          const q=Math.min(1,(p.draw-.29)/.4);
          h=between(mountPoint(),h,q);
          const a=Math.atan2(v[1],v[0]),start=p.back?2.17:1;
          const theta=start+(a-start-2*Math.PI)*q;
          v=q===1?v:[cos(theta),sin(theta)];
        }
        if(p.cut&&opt.runes?.includes('echo')&&frame>2){
          const old=Piloto.pose(opt,frame-3),from=old.limbs[1].hand;
          ctx.save();ctx.globalAlpha=.42;
          line('#bd9aff',from,dot(from,old.blade[0]*26,old.blade[1]*26),4);
          ctx.restore();
        }
        sword(h,v);
      }else{
        const h=left.hand,f=A(dx)<.1?.35:dx;
        const rest=dot(h,-6*f,-3*dy);
        const tension=p.pull*(1-p.release);
        const nock=between(rest,right.hand,Math.min(1,p.raised*1.6)*(1-p.release));
        const low=-dx*.34-dy*.42*(1-A(dx))+.08*(1-p.raised);
        const tilt=p.pickup?(.58*dy-.29*dx)*(1-p.gripPhase)+low*p.gripPhase:low;
        bow(h,nock,f,tilt,tension);
        if(!p.cross&&(p.aim||(p.shot&&p.raised>.34&&p.t<Piloto.profile(opt.id).wind))){
          const travel=p.shot?Math.min(25,Math.max(0,p.t-Piloto.profile(opt.id).wind)*135):0;
          const tail=dot(nock,dx*travel,dy*travel*.55);
          const tip=dot(tail,dx*33,dy*18);
          line(ink,tail,tip,3);line(shine,tail,tip);
          const back=dot(tip,-dx*4,-dy*2);
          line(silver[3],dot(back,-dy*2,dx*2),tip,2);
          line(silver[3],dot(back,dy*2,-dx*2),tip,2);
          if(fx)fx.arrow(tip,dx,dy,0);
          line(hide[3],tail,dot(tail,dx*5,dy*3),2);
        }
      }
    }
    const rear=p.overhead||p.highGuard?false:p.pickup&&p.draw<.5?!p.back:p.back||(!p.bow&&((p.cut&&p.blade[2]<-.3)||(opt.action==='guard'&&dx<-.3)));
    const mount=p.buckler;
    const dualFar=p.dual&&!onBack&&(left.hand[2]<chest[2]-2);
    function offhand(){
      sword(left.hand,p.secondBlade,false,true);
      part(left.hand,left.hand,3,3,leather?boot:skin);
    }
    if(layer==='secundaria'){
      const s=p.back?-1:1;
      sword(dot(hip,s*12,-4),[s*.48,.57],true,true);
      ctx.restore();return;
    }
    group('costas',()=>{
      if(!p.back)mantle();
      if(onBack&&!p.back)carry();
      if(rear)held();
      if(p.back||g?.pitch>1)accessory();
      if(dualFar)offhand();
      if(mount?.behind)shield(mount);
    });
    const legs=limbs.slice().sort((a,b)=>p.walk&&A(dx)>.1?(a.s-b.s)*dx:a.foot[2]-b.foot[2]);
    group('pernas',()=>legs.forEach(leg));
    group('bracos',()=>limbs.filter(l=>!l.near).forEach(arm));
    group('roupa',()=>{torso();pendant();if(p.back)mantle()});
    group('frente',()=>{
      limbs.filter(l=>l.near).forEach(arm);
      // Preserve o contorno da cabeça em todo o arco, inclusive no saque e no retorno.
      // A parte da lâmina que ultrapassa o cabelo continua visível.
      if(onBack&&p.back)carry();
      if(mount&&!mount.behind)shield(mount);
      if(p.dual&&!onBack&&!dualFar)offhand();
      if(!rear&&p.joined&&!left.near){
        part(between(left.elbow,left.hand,.35),left.hand,3,3,fabric);
      }
      if(!right.near&&(p.overhead||p.highGuard)&&right.hand[0]>chest[0]+5)arm(right);
      if(!rear)held();
      if(!p.back&&!(g?.pitch>1))accessory();
      if(!onBack&&!rear){
        const h=p.bow?left.hand:right.hand;
        if(!p.bow&&p.cut){
          const palm=leather?boot:skin;
          const cuff=between(right.elbow,h,.67);
          part(cuff,h,3,3,palm);
          // Dedos cruzam o cabo, sem girar o antebraço com a lâmina.
          const [u,v]=p.blade,mag=Math.hypot(u,v)||1;
          for(let j=-2;j<=1;j+=2){
            const knuckle=dot(h,j*u/mag,j*v/mag);
            line(palm[3],dot(knuckle,-2*v/mag,2*u/mag),dot(knuckle,2*v/mag,-2*u/mag),2);
          }
          if(p.joined){
            part(left.hand,left.hand,3,3,palm);
            line(palm[3],dot(left.hand,-v/mag*2,u/mag*2),dot(left.hand,v/mag*2,-u/mag*2),2);
          }
        }else part(h,h,3,3,leather?boot:skin);
      }
      if(p.joined&&!rear&&!p.cut)part(left.hand,left.hand,3,3,leather?boot:skin);
      if(p.bow&&!p.back&&(p.bolt||p.raised>.45))part(right.hand,right.hand,3,3,leather?boot:skin);
      face();

    });
    ctx.restore();
  }
  return {paint};
})();

return {Oficina,Piloto};})();