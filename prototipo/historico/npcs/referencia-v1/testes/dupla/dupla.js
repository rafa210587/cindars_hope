globalThis.golpeDeOmbro=function({dx,dy,push,sink,t,heavy,axis,anchor,family,sockets,broad=false}){
 // O martelo sai da guarda pelo lado externo do ombro. A inclinação
 // conduz a pancada e a rotação horizontal só orienta o fio para o alvo.
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const axe=family==='axe';
 const phase=Math.min(1,Math.max(0,(t-(heavy?.42:.27))/(heavy?.26:.27)));
 const lift=Math.min(1,t/(heavy?.34:.22));
 const smooth=x=>dy>.99&&!heavy?.28*ease(x)+.72*x:ease(x);
 const hit=smooth(phase);
 const load=smooth(lift)-hit;
 const strike=hit-ease((t-(heavy?.75:.61))/(heavy?.25:.39));
 const side=dx<-.5?-1:1,front=dy>.5,back=dy<-.5;
 const x=side*(4+(heavy&&!broad&&!(front&&axe)?15:10)*load+4*strike);
 const z=dy*(5+10*strike);
 anchor[0]=push+dx*x+dy*z;
 anchor[1]=dx*z-dy*x;
 anchor[2]=22-sink+(front&&dx<-.5?3:7)*load+(heavy?0:4)*strike;
 if(dy>.99){
   const ready=1-load-strike,arc=4*load*(1-load);
   anchor[0]=push+5*ready-3*load+15*strike;
   anchor[1]=-4*ready-19*load-(heavy?6:10)*strike-8*arc;
   anchor[2]=22*ready+(broad?(heavy?47:39):(heavy?51:49))*load+(heavy?25:30)*strike-sink;
   axis[0]=.07*ready-.18*load+.98*strike;
   axis[1]=-.81*ready+.06*load-(heavy?.19:.53)*strike-.32*arc;
   axis[2]=.58*ready+.97*load+(heavy?-.04:axe?.23:.28)*strike;
   const length=Math.hypot(...axis);
   for(let k=0;k<3;k++)axis[k]/=length;
   for(const [i,socket] of sockets.entries()){
     socket[0]+=load*(push-2-socket[0]);
     socket[1]+=load*((i?-5:-17)-socket[1]);
     socket[2]+=(i?7:12)*load;
   }
   return;
 }
 // Em SO, manter o machado alinhado até o ombro voltar da torção.
 const turn=broad&&front&&dx<0&&family==='axe'&&!heavy?hit-ease((t-.77)/.23):strike;
 const yaw=.07+(dy*(Math.abs(dx)<.1?1.38:1.02)-.07)*turn;
 const lateral=!(back&&dx>.5);
 const raise=lateral?(heavy?.75:.48):(heavy?.40:.15);
 if(lateral){
   // A clavícula traz as duas mãos ao lado de fora do rosto na carga.
   const open=load*(8+6*(1-load));
   anchor[0]+=side*dx*open;
   anchor[1]-=side*dy*open;
   anchor[2]+=(heavy?13:10)*load;
   for(const socket of sockets){
     const across=side*((socket[0]-push)*dx-socket[1]*dy);
     const roll=Math.max(0,7-across)*load;
     socket[0]+=side*dx*roll;
     socket[1]-=side*dy*roll;
     socket[2]+=load*(heavy?7:4);
   }
 }
 if(!heavy&&!back){
   anchor[2]-=load*(broad?1:axe?4:3);
 }
 const pitch=.62+raise*load-(back?1.08:front?(heavy?.73:.59):heavy?1.2:1.04)*strike;
 const u=side*Math.cos(yaw)*Math.cos(pitch),v=Math.sin(yaw)*Math.cos(pitch);
 axis[0]=dx*u+dy*v;axis[1]=dx*v-dy*u;axis[2]=Math.sin(pitch);
};
/* Camada de aparência experimental. Os pontos e a ordem vêm de Piloto e Oficina. */
globalThis.Dupla = (corpos,membros,gurd,heroi,rostos)=>{

  const heads=[
    [[40,14,330,330],[426,14,349,330],[820,14,331,322],[1201,13,339,321],[1593,14,357,323]],
    [[28,395,355,360],[435,395,331,360],[805,395,331,360],[1198,395,324,360],[1598,395,351,360]]
  ];
  const shirt=[[90,330,259,258],[432,318,245,268],[786,320,203,265],[1085,322,249,264],[1411,331,261,255]];
  const sleeves=[[139,641,159,203],[478,641,155,211],[809,641,156,211],[1134,641,164,210],[1468,641,166,208]];
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  // As duas durações usam o relógio de combate. No pesado o punho permanece
  // armado até metade do ciclo. O movimento acelera antes do contato.
  function fases(t,heavy,release=.5){
    const start=heavy?release:.25,end=heavy?.68:.53;
    const hit=ease((t-start)/(end-start));
    return [ease(t/(heavy?.29:.21))-hit,hit-ease((t-(heavy?.75:.59))/(heavy?.25:.41))];
  }
  function duasMaos({axis,anchor,dx,dy,push,sink,t,heavy,family,sockets}){
    const spear=family==='spear',staff=family==='staff';
    const [load,hit]=fases(t,heavy,spear?.46:.50);
    const side=Math.abs(dx)>.5?Math.sign(dx):dy>0&&spear?-1:1;
    const lift=heavy?load:0;
    // A lâmina grande sobe pelo exterior do ombro. A haste acompanha
    // a linha da investida, o cajado aponta a descarga depois de canalizar.
    let pitch;
    let reach=10+(heavy?9:4)*load+4*hit;
    let height=23+(heavy?25:3)*load+(heavy?-3:2)*hit;
    let depth=dy*(4-5*lift+10*hit);
    if(spear){
      pitch=.19+(heavy?(dy<-.5?-.16:.20):.04)*load-.21*hit;
      reach=11-(heavy?7:2)*load+(heavy?8:3)*hit;
      height=23+2*load+3*hit;
      depth=dy*(3-(heavy?9:3)*load+13*hit);
    }
    else if(staff){
      pitch=.67+(heavy?.71:.1)*load-(heavy?.68:.41)*hit;
      reach=12+6*load+3*hit;
      height=23+(heavy?12:2)*load+2*hit;
    }
    else{
      // Na passagem pelo alvo alinhar a ponta ao rumo no plano do chão.
      // A descida do pesado continua depois do contato, sem inverter o rumo.
      const follow=heavy?ease((t-.70)/.09)*(1-ease((t-.79)/.21)):0;
      pitch=.45+(heavy?1.29:.14)*load-.45*hit-(dy<-.5?.1:.34)*follow;
      reach+=6+3*load;
      height+= (dy<-.5&&Math.abs(dx)>.5?6*hit:0)-4*lift;
    }
    const great=family==='great';
    const lateral=side*(Math.abs(dx)<.1?Math.max(great?19:12,reach-5*hit):reach);
    const z=great?dy*(.456+.536*ease(hit)):dy*(spear?.94:.89)*(.48+.52*hit);
    const x=side*Math.sqrt(1-z*z);
    axis[0]=(x*dx+z*dy)*Math.cos(pitch);
    axis[1]=(z*dx-x*dy)*Math.cos(pitch);
    axis[2]=Math.sin(pitch);
    anchor[0]=push+lateral*dx+depth*dy;
    anchor[1]=-lateral*dy+depth*dx;
    anchor[2]=height-sink;
    for(const socket of sockets){
      socket[0]+=side*dx*lift*6;
      socket[1]-=side*dy*lift*6;
      socket[2]+=lift*(spear?0:staff?4:9);
      if(great){
        // Levar o ombro de apoio à frente para não recuar a guarda até o rosto.
        const across=side*((socket[0]-push)*dx-socket[1]*dy);
        const roll=Math.max(0,2+6*lift+3*hit+(dy<-.99?9*hit:dy<-.5?4*hit:0)-across)*(.8+.2*lift);
        socket[0]+=side*dx*roll;
        socket[1]-=side*dy*roll;
      }
    }
  }
  function trajectory({dx,dy,heavy,t,cut,g,family,action}){
    if(g?.tool==='pick'){
      const sign=Math.abs(dx)>.5?Math.sign(dx):dy>0?-1:1;
      const raised=Math.sin(g.pitch);
      return {x:sign*(12+Math.max(0,raised)*9),depth:dy*4,height:20+raised*8};
    }
    if(!cut&&['dagger','spear','staff'].includes(family))return;
    if((!cut&&action!=='idle')||g||!['sword','mace','flail','wand','dagger','spear','staff','axe','hammer'].includes(family))return;
    const sign=Math.abs(dx)>.5?Math.sign(dx):dy>0?-1:1;
    if(!cut)return {x:sign*13,depth:dy*5,height:22,blade:[sign*.87,-.46,0]};
    if(family==='spear'){
      const [load,hit]=fases(t,heavy,.45);
      const pitch=.19+(heavy?(dy<-.5?-.16:.2):.04)*load-.23*hit;
      const depth=dy*(.64+.28*hit);
      return {x:sign*(13-(heavy?7:2)*load+6*hit),depth:dy*(4-6*load+12*hit),height:23+3*hit,
        blade:[sign*Math.sqrt(1-depth*depth),depth*.68-pitch,depth]};
    }
    if(['sword','mace','flail','wand','dagger','staff'].includes(family)){
      const [load,hit]=fases(t,heavy,family==='flail'?.46:.5);
      const [raise,angle,drop,extension]={
        staff:[1.38,.63,.53,5],sword:[1.39,.71,1.06,7],mace:[1.42,.82,1.20,5],
        flail:[1.05,.65,.87,8],wand:[1.29,.55,.56,5],dagger:[.94,.47,.91,9]
      }[family];
      const pitch=.48+((heavy?raise:angle)-.48)*load-((heavy?drop:drop*.58)+dy*.27)*hit;
      const depth=dy*(.24+.69*hit);
      const width=Math.sqrt(1-depth*depth);
      return {turn:family==='dagger'||family==='wand'?0:sign*load,x:sign*(14+(heavy?8:2)*load+extension*hit),depth:dy*(3-(heavy?8:2)*load+11*hit),
        height:21+(heavy?(family==='wand'?11:9):2)*load+(family==='wand'?6:heavy?-2:3)*hit,
        blade:[sign*Math.cos(pitch)*width,-Math.sin(pitch)+depth*.31,depth]};
    }
    const wind=ease(t/(heavy?.32:.23));
    const hit=ease((t-(heavy?.47:.24))/(heavy?.20:.21));
    const back=ease((t-(heavy?.76:.61))/(heavy?.24:.39));
    const high=wind-hit,follow=hit-back;
    const angle=-.65-(heavy?.51:.27)*high+(.78+dy*.53)*follow;
    const reach=1-Math.abs(dy)*follow*.29;
    return {x:sign*(13+8*high+4*follow),depth:dy*(4+9*follow),height:20+7*high-3*follow,
      blade:[sign*Math.cos(angle)*reach,Math.sin(angle)*reach,dy*follow]};
  }
  const orcChest=[[67,405,216,303],[351,399,210,298],[630,404,169,297],[864,400,200,283],[1120,403,224,282]];
  const orcArm=[[103,807,145,210],[374,807,150,210],[644,807,143,210],[885,807,155,210],[1151,807,157,210]];
  function adjustGrip({axis,anchor,dx,dy,push,sink,family,t,heavy,idle}){
    if(family!=='hammer'&&family!=='axe')return;
    // Arco lateral ao armar o golpe. A mesma direção serve às duas mãos.
    const side=Math.abs(dx)>.5?Math.sign(dx):Math.sign(dy);
    const u=Math.min(1,Math.max(0,(axis[2]-.16)/.48));
    // No retorno do machado em SO a elevação muda rápido. Começar a abrir
    // o cabo antes de ele voltar à altura da guarda.
    const recover=family==='axe'&&dx<-.5&&dy>.5?ease((t-(heavy?.72:.64))/(heavy?.24:.32)):0;
    const w=idle||dy<-.5?1:Math.max(recover,u*u*(3-2*u));
    // A extremidade livre do cabo também precisa passar sob o queixo.
    if(dy>.5)anchor[2]-=Math.min(8,Math.max(0,sink-4))*(1-w);
    if(!w)return;
    const lateral=axis[0]*dx-axis[1]*dy;
    const diff=(side*1.64-lateral)*w;
    axis[0]+=diff*dx;axis[1]-=diff*dy;
    if(dy>.5&&dx<.5)axis[2]*=1-.35*w;
    if(dy<-.5||dx<-.9)axis[2]*=.56;
    const rest=idle?1:1-ease(t/.19)*ease((1-t)/.19);
    // Guarda com a massa fora da silhueta, punhos à altura da cintura.
    for(let k=0;k<3;k++){
      const ready=[side*.91*dx+.07*dy,-side*.91*dy+.07*dx,dy<-.5?.43:.68];
      axis[k]+=(ready[k]-axis[k])*rest;
      anchor[k]+=([push+5,3,24-sink][k]-anchor[k])*rest;
    }
    if(dx>.5&&dy<-.5){
      axis[2]-=.36;anchor[2]-=5;if(family==='axe')axis[1]-=.65;
    }
    const length=Math.hypot(...axis);
    for(let k=0;k<3;k++)axis[k]/=length;
    const x=anchor[0]*dx-anchor[1]*dy;
    const shift=(push*dx+side*(7-4*rest)-x)*w;
    anchor[0]+=shift*dx;anchor[1]-=shift*dy;
    anchor[2]=Math.min(anchor[2],(dy>.5?29:30)-sink);
  }
  function rearGrip(data){
    if(!data.idle&&data.dx<-.5)return golpeDeOmbro({...data,broad:true});
    adjustGrip(data);
    const {dx,dy,push,anchor,axis,t,idle,sink}=data;
    const drive=idle?0:Math.sin(Math.PI*t)**2;
    // O cabo fica à frente do esterno. A mão de apoio avança no lado do golpe.
    const x=dx>.5&&data.reach?10+7*drive:dx>.5?7+4*drive:dx<-.5?-6-5*drive:-4-2*drive;
    const depth=data.reach?-2-3*drive:-5-4*drive;
    if(dx>.5){
      // No nordeste a mão esquerda avança, sem cruzar a direita no eixo local.
      axis[1]=-.12;
      axis[2]=data.reach?-.43+.3*drive:-.42+.18*drive;
      axis[0]=Math.sqrt(1-axis[1]**2-axis[2]**2);
    }
    anchor[0]=push+x*dx+depth*dy;
    anchor[1]=-x*dy+depth*dx;
    anchor[2]=data.reach?27-sink+3*drive:Math.min(anchor[2],(dx>.5?21:24)-sink);
    if(idle)return;
    // Elevar pelo lado de fora, acelerar no impacto e frear antes da guarda.
    const {heavy}=data,side=dx>.5?1:-1;
    const north=Math.abs(dx)<.1;
    const wind=Math.min(1,t/(heavy?.32:north?.26:.22));
    const start=north?.65*ease(wind)+.35*wind:ease(wind);
    const strike=ease((t-(heavy?.44:.25))/(heavy?(north?.21:.25):.28));
    const finish=ease((t-(heavy?.77:.64))/(heavy?.23:.36));
    const lift=start-strike,drop=strike-finish;
    if(north){
      // Levantar rente ao ombro, acelerar para a frente e baixar a massa.
      // As mãos seguem um único eixo, também durante a recuperação.
      const arc=4*lift*(1-lift);
      const ready=1-lift-drop;
      anchor[0]=push+5*ready+10*lift+14*drop;
      const axe=data.family==='axe';
      anchor[1]=-5*ready-19*lift-(axe?13:18)*drop-5*arc;
      anchor[2]=22*ready+(heavy?48:42)*lift+(axe?27:25)*drop-sink;
      axis[0]=.1*ready+.16*lift+.91*drop;
      axis[1]=-.94*ready+.23*lift-(axe?.31:.42)*drop;
      axis[2]=.34*ready+.97*lift+(heavy?-.13:.035)*drop;
      const len=Math.hypot(...axis);
      for(let k=0;k<3;k++)axis[k]/=len;
      const sockets=data.sockets;
      // O ombro de apoio sobe, o dominante roda com o tórax.
      for(const [i,socket] of sockets.entries()){
        socket[0]=socket[0]*ready+(push+(i?6:7))*lift+(push+(i?5:8))*drop;
        socket[1]=socket[1]*ready+(i?-2:-16)*lift+(i?3:-12)*drop;
        socket[2]+=(i?4:8)*lift;
      }
      return;
    }
    const pitch=(dx>.5?.77:.59)*lift+(heavy&&dx>.5?.16:0)*lift-(dx<-.5?.70:.71)*drop;
    const reach=Math.cos(pitch),forward=dx>.5?.96:.74+.25*drop;
    const target=[forward*reach,-Math.sqrt(1-forward**2)*reach,Math.sin(pitch)];
    const mix=lift+drop;
    for(let k=0;k<3;k++)axis[k]+=(target[k]-axis[k])*mix;
    const norm=Math.hypot(...axis);
    for(let k=0;k<3;k++)axis[k]/=norm;
    const lateral=side*(lift*(heavy&&dx>.5?14:10)+drop*4);
    anchor[0]+=lateral*dx;
    anchor[1]-=lateral*dy;
    if(dx<-.5)anchor[2]+=(heavy?-6:3)*drop;
    anchor[2]-=lift*(heavy?(dx>.5?-2:4):4)+drop*(dx<-.5?6:7);
  }
  const faces=[
   [[80,38,202,203],[355,38,211,198],[624,38,204,196],[877,39,207,193],[1131,39,201,194]],
   [[72,276,220,227],[355,276,201,227],[613,277,199,224],[870,278,198,224],[1127,279,214,211]],
   [[78,550,205,190],[364,547,190,194],[643,548,156,192],[881,547,188,195],[1138,548,200,191]],
   [[56,789,240,303],[350,789,219,299],[633,789,170,292],[864,789,205,291],[1120,789,239,290]]
  ];
  const parts=[
    [[63,122,172,200],[326,188,130,150],[545,218,134,113],[766,150,162,180],[1013,146,150,234],[1263,147,196,228],[1542,146,158,233]],
    [[58,501,191,211],[310,526,151,230],[534,614,151,134],[747,549,193,184],[1001,548,170,232],[1246,551,228,223],[1541,549,168,230]]
  ];
  function sprite(ctx,img,rect,x,y,w,h,mirror=false,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(mirror?-1:1,1);
    ctx.drawImage(img,...rect,-w/2,-h/2,w,h);ctx.restore();
  }
  const apply=(opt,orc,armor=false)=>{
    opt.relaxedArm=true;
    if(!orc)opt.gripCurve=adjustGrip;
    const d=Piloto.dirs.indexOf(opt.dir),view=[2,1,0,1,2,3,4,3][d];
    const flip=d>=3&&d<=5,side=view===2,n=+orc;
    const skin=orc?['#213223','#354e31','#557339','#799748','#a3b656']:['#713929','#bc6d42','#ea9955','#ffd498','#ffe9bb'];
    if(opt.gesture?.tool==='pick'){
      const max=orc?(d===5?.39:d===1?.66:.8):d===5?.71:1.02;
      opt.gesture.pitch=max*opt.gesture.pitch/1.97;
      opt.gesture.arcSide=d===6?1:d===5?-2:undefined;
    }
    if(opt.gesture?.tool==='pick'||(opt.inHand&&!opt.form&&!Mostruario.slots.weapons[opt.id]?.two))opt.trajectory=trajectory;
    if(orc){
      const rear=opt.dir.startsWith('up')&&!opt.gesture&&!opt.form&&
        ['light','heavy','idle'].includes(opt.action)&&Mostruario.slots.weapons[opt.id]?.two&&
        ['hammer','axe'].includes(Mostruario.slots.weapons[opt.id].family);
      opt.stance={...opt.stance,...(rear&&d===7?{span:11}:{}),adjustGrip:rear?rearGrip:adjustGrip,rearGrip:rear};
      if(!rear&&!opt.form&&!opt.gesture&&['light','heavy'].includes(opt.action)&&
         Mostruario.slots.weapons[opt.id]?.two&&['hammer','axe'].includes(Mostruario.slots.weapons[opt.id].family))
        {opt.stance.gripEnd=4;opt.stance.adjustGrip=data=>golpeDeOmbro({...data,broad:true});}
      if(d===2&&['hammer','axe'].includes(Mostruario.slots.weapons[opt.id]?.family)){
        opt.stance.twoHandFront=true;
        // A mão de apoio fica além da munhequeira, sem mover o ponto de impacto.
        if(opt.rigKey==='npc_gurd')opt.stance.gripSpacing=12;
      }
      if(rear&&d===6){opt.stance.gripEnd=4;opt.stance.highLift=true;}
      if(rear&&d===7){
        opt.stance.turn+=.66;
        opt.stance.adjustGrip=data=>rearGrip({...data,reach:true});
      }
      // No giro forte, aproximar as clavículas antes de resolver o cabo.
      // A abertura dos ombros mais a empunhadura deve caber no alcance dos braços.
      if(opt.form&&Mostruario.slots.weapons[opt.id]?.two)
        opt.stance.span=Math.min(opt.stance.span??8,14);
      opt.headCenter=p=>[
        p.chest[0]+p.dx*2+(p.head[0]-p.chest[0])*.34,
        p.chest[1]-12+p.dy*.55-(p.cut&&p.dy>.5?Math.min(4.35,Math.max(0,p.chest[1]+37)*.4):0)+Math.max(0,-43-p.chest[1])*.12+Math.max(0,p.head[1]-p.chest[1]+12)*.24
      ];
    }
    if(!opt.form&&!opt.gesture&&['light','heavy'].includes(opt.action)&&
       ['great','spear','staff','dagger'].includes(Tecnica.family(opt.id))){
      const family=Tecnica.family(opt.id);
      if(family==='dagger'||!Mostruario.slots.weapons[opt.id].two)opt.trajectory=trajectory;
      else{
        if(orc)opt.stance.span=Math.min(opt.stance.span??8,family==='spear'?9:11);
        opt.gripCurve=duasMaos;
        opt.foregroundGrip=family!=='spear'&&d===2;
      }
    }
    if(!orc)opt.headCenter=p=>[p.chest[0]+p.dx*1.6+(p.head[0]-p.chest[0])*.42,p.chest[1]-14+p.dy*.9+(p.head[1]-p.chest[1]+17)*.27];
    opt.portrait=(ctx,p)=>sprite(ctx,rostos,heads[n][view],...opt.headCenter(p),orc?23:25,orc?23:25,flip);
    if(armor){
      if(orc)opt.costume={equipped:true,chest:15,depth:11,waist:10,arm:7,forearm:5,palm:4,thigh:7,skin};
      return;
    }
    const c=opt.costume={equipped:true,skin};
    if(orc&&opt.stance.rearGrip){
      c.draw=(slot,p,{ctx,part,dot})=>{
        if(slot!=='maos')return;
        // A clavícula próxima permanece visível, o antebraço passa atrás do tronco.
        for(const l of p.limbs){
          if(Math.abs(p.dx)>.5&&l.s*p.dx<0)continue;
          const sx=l.shoulder[0],sy=l.shoulder[1],ex=l.elbow[0],ey=l.elbow[1];
          const a=-Math.atan2(ex-sx,ey-sy);
          sprite(ctx,gurd,orcArm[view],(sx+ex)/2,(sy+ey)/2,15,Math.max(16,Math.hypot(ex-sx,ey-sy)+10),sx>p.chest[0],a);
        }
      };
    }
    opt.suit='base';
    c.panel=(ctx,p,{part,dot})=>{
      const w=(orc?[34,31,23,29,34]:[22,21,17,21,22])[view];
      const top=dot(p.chest,0,orc?-8:-9),bottom=dot(p.hip,0,orc?10:4);
      part(dot(p.head,0,8),p.chest,5,5,skin);
      const vx=bottom[0]-top[0],vy=bottom[1]-top[1];
      sprite(ctx,!orc?heroi:view===4?corpos:gurd,!orc?shirt[view]:view===4?faces[3][view]:orcChest[view],top[0]+vx/2,top[1]+vy/2,w,Math.hypot(vx,vy),flip,-Math.atan2(vx,vy));
    };
    // Os pontos de sobreposição ficam dentro das peças. Mão e pé seguem a pose.
    function bone(ctx,id,a,b,width,upper,lower,mirror=false,slant=0){
      const x=b[0]-a[0],y=b[1]-a[1],len=Math.hypot(x,y);
      const angle=-Math.atan2(x,y),mid=(lower-upper)/2;
      sprite(ctx,membros,parts[n][id],(a[0]+b[0])/2-mid*Math.sin(angle),(a[1]+b[1])/2+mid*Math.cos(angle),
        width,Math.max(width*.91,len+upper+lower),mirror,angle+slant);
    }
    c.armArt=(ctx,{shoulder,elbow,hand,s},p,{between,part})=>{
      if(opt.foregroundGrip&&s>0){
        shoulder=[p.chest[0]-(orc?13:9),p.chest[1]-1];
        elbow=[p.chest[0]+1,p.chest[1]+(6+5*ease((hand[1]-p.chest[1]+4)/14))];
      }
      const right=shoulder[0]>p.chest[0]||shoulder[0]===p.chest[0]&&s>0;
      const cap=between(shoulder,p.chest,orc?.07:0);
      if(orc&&opt.stance.twoHandFront&&p.joined&&p.cut&&s<0){
        const lift=Math.min(1,Math.max(0,(hand[0]-p.chest[0]-7)/9));
        elbow=between(elbow,[p.chest[0]+23,p.chest[1]+6],lift);
      }
      if(orc&&opt.stance.twoHandFront&&p.joined&&p.cut&&s>0){
        const lift=Math.min(1,Math.max(0,(p.chest[1]+8-hand[1])/20));
        elbow=between(elbow,[p.chest[0]-6,p.chest[1]+9],lift);
      }
      if(p.walk&&!opt.gesture){
        // A dobra projetada acompanha a passada sem girar a manga sobre o ombro.
        const mid=between(cap,hand,.51);
        elbow=between(elbow,mid,side?.26:.61);
        if(view===0||view===4){
          cap[0]+=(right?1:-1)*(orc?0:2);
          elbow[0]+=(right?1:-1)*(orc?2:1);
        }
      }
      const joint=between(elbow,hand,.06);
      part(cap,joint,orc?5:4,orc?5:4,orc?skin:['#593627','#9c795c','#ccaa85','#ecd0a0','#fff0c8']);
      if(orc){
        const angle=-Math.atan2(joint[0]-cap[0],joint[1]-cap[1]);
        const h=Math.max(16,Math.hypot(joint[0]-cap[0],joint[1]-cap[1])+12);
        const center=between(cap,joint,.45);
        sprite(ctx,gurd,orcArm[view],center[0],center[1],15,h,right,angle);
        // Sobreposição arredondada na dobra, com o punho no pivô original.
        const fold=between(elbow,hand,.18);
        part(elbow,fold,5.6,5.3,skin);
        bone(ctx,1,elbow,hand,12,4,3,right);
        sprite(ctx,membros,parts[1][2],hand[0],hand[1],10,9,right);
        return;
      }
      const center=between(cap,joint,.47);
      const angle=-Math.atan2(joint[0]-cap[0],joint[1]-cap[1]);
      const h=Math.max(12,Math.hypot(joint[0]-cap[0],joint[1]-cap[1])+9);
      sprite(ctx,heroi,sleeves[view],center[0],center[1],11,h,flip,angle);
      part(elbow,between(elbow,hand,.18),4,4,['#72533c','#967653','#bc946b','#e7c79b','#fff0cd']);
      bone(ctx,1,elbow,hand,9,4,3,right);
      sprite(ctx,membros,parts[n][2],hand[0],hand[1],7,6,right);
    };
    c.leg=(ctx,{thigh,knee,foot,roll},p,{part,dot})=>{
      const toe=dot(foot,p.dx*2,2+roll);
      part(thigh,knee,6,4,['#392324','#563525','#704429','#945633','#ac714a']);
      bone(ctx,3,thigh,knee,orc?15:12,5,4);
      bone(ctx,view===4?6:side||view===1||view===3?5:4,knee,toe,side?15:13,3,1,flip);
    };
  };
  return Object.assign(apply,{rearGrip});
};

















