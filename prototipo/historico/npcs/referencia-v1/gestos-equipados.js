// O relógio de cada ação continua pertencendo ao jogo. Alvos em coordenadas locais
// (avanço, lateral, altura), resolvidos pelo mesmo cotovelo usado nos ataques.
globalThis.GestosEquipados=(()=>{
  const sat=t=>Math.max(0,Math.min(1,t)),ease=t=>(t=sat(t),t*t*(3-2*t));
  const active=new WeakMap();
  const relaxAfter=4,storeAfter=7;
  function threat(a){
    if(!a?.right||a.dead||!Mostruario.slots.weapons[a.right])return;
    const stamp=active.get(a);
    if(stamp?.id===a.right)stamp.until=a.clock+storeAfter;
    else active.set(a,{id:a.right,until:a.clock+storeAfter});
  }
  function readiness(left){
    return ease(left/(storeAfter-relaxAfter));
  }
  function remaining(a){
    const stamp=active.get(a);
    if(!stamp||stamp.id!==a.right||a.dead){active.delete(a);return -Infinity;}
    return stamp.until-a.clock;
  }
  function gesture(p,action){
    const t=sat(p.t),spell=MagiasVisuais.spells[action?.split('/')[1]];
    const work=OficioVisual.actions[p.oficio],survival=SobrevivenciaVisual.moves[p.survival];
    const kind=spell?.[1]||work?.kind||survival?.style||p.action;
    let contact=spell?spell[2]/spell[4]:work?(work.kind==='bomb'?work.release:work.contact)/work.end:
      survival?survival.contact/survival.end:.55;
    if(kind==='hammer'&&p.age>=450)contact+=260/work.end;
    const load=ease(t/contact),out=ease((t-contact)/(1-contact)),pulse=load*(1-out);
    const wind=Math.sin(Math.PI*load),snap=ease((t/contact-.54)/.46)*(1-out);
    const g={kind,t,p,contact,pulse,sink:2*pulse,push:4*pulse,twist:-.38*pulse,
      hand:[1+17*pulse,11-6*pulse,23+10*pulse],lean:2*pulse};
    if(kind==='fall'){
      const knees=ease((t-.12)/.46),fold=ease((t-.44)/.49),jolt=Math.sin(Math.PI*sat(t/.32));
      Object.assign(g,{sink:16*knees+2*fold,push:13*fold-5*jolt,lean:13*fold-3*jolt,
        bowHead:21*fold,twist:.4*jolt,knees,fold,hand:[1+10*fold,11-3*fold,23-21*knees+6*jolt]});
    }else if(kind==='hurt'){
      const recoil=ease(t/.22)*(1-ease((t-.22)/.78));
      Object.assign(g,{push:-9*recoil,lean:-8*recoil,sink:6*recoil,twist:.56*recoil,
        hand:[1+4*recoil,11+3*recoil,23+10*recoil],recoil});
    }else if(['axe','pick','hoe','hammer'].includes(kind)){
      // A segunda preparação começa no primeiro impacto, sem trocar de pose aos 450 ms.
      const rebound=kind==='hammer'&&p.age>=work.contact;
      const high=kind!=='hammer'?wind:rebound?Math.sin(Math.PI*sat((p.age-work.contact)/260)):Math.sin(Math.PI*p.age/work.contact);
      const strike=rebound?(1-high)*(1-ease((p.age-work.contact-260)/(work.end-work.contact-260))):snap;
      g.push=7*strike-4*high;g.sink=8*strike-high;g.lean=5*strike;g.twist=.57*high-.45*strike;
      g.hand=[7+11*strike+4*high,11-6*strike,24+20*high-8*strike];
      g.pitch=.42+1.04*high-.96*strike;
    }else if(['kneel','sow','harvest','gather','patch','stamp','camp','dress'].includes(kind)){
      g.knees=pulse;g.sink=13*pulse;g.push=8*pulse;g.lean=6*pulse;g.bowHead=4*pulse;
      g.hand=[1+17*pulse,11-8*pulse,23-18*pulse+(kind==='dress'?4*pulse*Math.sin(8*Math.PI*t):0)];
    }else if(['fish','reel','lure','bomb'].includes(kind)){
      const cast=kind==='reel'?load*(1-out)*.5:snap;
      g.push=6*cast-4*wind;g.hand=[2+18*cast-5*wind,10-6*cast,25+18*wind+3*cast];g.pitch=.8+wind-1.04*cast;
    }else if(kind==='feed'){
      g.sink=6*pulse;g.lean=3*pulse;g.hand=[5+13*pulse,9-4*pulse,24-10*pulse];
    }else if(kind==='water'){
      g.hand=[2+13*pulse,10-3*pulse,23-7*pulse];g.sink=4*pulse;
    }else if(kind==='signal'||kind==='scout'||kind==='breath'||kind==='brace'){
      g.hand=[1+9*pulse,11-10*pulse,23+(kind==='scout'?30:kind==='signal'?21:13)*pulse];g.push=-2*pulse;
    }else{
      g.push=5*snap-3*wind;g.sink=3*wind;g.twist=.45*wind-.52*snap;
      g.hand=[1+22*snap+5*wind,11-9*snap,23+22*wind+14*snap];
    }
    if(spell||kind==='cast'){
      const family=PoderesVisuais.profiles[action?.split('/')[1]]?.family;
      g.color=({fire:'#ff9847',life:'#72ffac',ice:'#8aeaff',storm:'#bea1ff',venom:'#bdff62'})[family]||'#dbadff';
    }
    return g;
  }
  // O contato não muda de patente. O que muda é como o corpo acumula,
  // transfere e dissipa o peso. Altura e avanço estão no espaço do boneco.
  const forms={
    // ação, altura da preparação, altura no contato, avanço, torção
    C03:['guard',-3,3,3,.4],P1:['heavy',8,-7,4,.72],
    C08:['guard',-5,10,-2,-.6],C10:['heavy',10,-6,5,.54],
    C13:['heavy',7,-8,3,.52],C15:['heavy',-3,5,6,-.44],
    C16:['heavy',-5,2,7,.34],C20:['heavy',8,-5,5,1],
    C23:['guard',5,-4,4,.35],C24:['guard',-3,11,-2,-.5],
    C01:['light',-5,2,6,.34],L2:['light',4,-4,3,.85],
    C05:['light',-2,3,2,1],C06:['light',6,-4,4,.78],
    C11:['light',-6,3,7,.4],C18:['light',5,-1,2,-.72],
    L1:['guard',-4,7,4,-.65],C21:['light',-4,6,4,-.95],
    L3:['light',-7,1,5,.3],L4:['light',8,-3,3,.96],
    // tiro, elevação do braço, altura da mira, recuo, abertura lateral
    D01:['shot',3,1,2,.32],D03:['shot',7,2,5,.51],
    D05:['shot',-3,2,3,.69],D06:['shot',4,-3,3,-.35],
    D08:['shot',-5,0,5,.28],D11:['shot',-3,-4,7,-.46],
    D10:['shot',6,11,3,.37],D13:['shot',1,-5,4,-.24],
    D15:['shot',7,4,2,.68],D18:['shot',-6,3,3,-.52],
    D16:['shot',5,-1,2,.8],D21:['shot',10,5,5,.34],
    D20:['shot',-3,7,3,-.68],D23:['shot',7,9,1,1],
    D24:['shot',9,6,4,.84]
  };
  function travel(d,age){
    const t=age*1000/Grimorio.windMs(d);
    const start=d.id==='C13'?.22:d.id==='D11'?.55:.42;
    return ease((t-start)/(1-start));
  }
  function technique(opt,d,rank,age){
    const form=forms[d?.id];
    if(!form||age<0||!Number.isFinite(age))return null;
    const [mode,windHeight,impactHeight,force,rotation]=form;
    const shot=mode==='shot',heavy=d.school==='heavy',guard=mode==='guard';
    const impact=Grimorio.windMs(d)/1000,weapon=Piloto.profile(opt.id);
    const wind=shot?impact*Grimorio.bowRelease:impact;
    const recovery=shot?(opt.id.includes('crossbow') ? .82 : .36):heavy ? .46 : guard ? .34 : .29;
    if(age>=wind+recovery)return null;
    const id=d.id,final=rank===3,power=final?1:rank===2?.53:0;
    const t=sat(age/wind),back=sat((age-wind)/recovery);
    const apex=shot?.78:heavy?.64:.54;
    const ready=ease(t/apex),strike=ease((t-apex)/(1-apex));
    const load=ready*(1-strike),release=strike*(1-ease(back));
    const finish=Math.sin(Math.PI*back),weight=.25+power*.75;
    const cross=id==='C06'||id==='C21',sweep=id==='C05'||id==='L4';
    const overhead=id==='C10'||id==='C13'||id==='P1'||id==='C20';
    const leap=id==='C13',dash=id==='C11'||id==='C16'||id==='C01';
    const jump=leap?Math.sin(Math.PI*ease((t-.22)/.78)):0;
    const kick=shot?Math.sin(Math.PI*sat(back*2.4)):0;
    const low=shot&&['D06','D08','D13','D18'].includes(id);
    const brace=guard||heavy||low;
    const spring=final?Math.sin(Math.PI*sat(t/apex)):0;
    // Na III o golpe não volta pelo mesmo arco. O braço livre compensa
    // a saída, e as duas lâminas trocam de altura ao descruzar.
    const riposte=final?Math.sin(Math.PI*sat((back-.12)/.82)):0;
    const turn=rotation*(load-release*.72-finish*.52);
    const height=windHeight*load+impactHeight*release;
    if(sweep&&rank>1){
      const arc=final?ease((t-.18)/.82)*8:Math.sin(t*Math.PI)*1.6;
      opt.dir=Piloto.dirs[(Piloto.dirs.indexOf(opt.dir)+Math.round(arc))%8];
    }
    opt.action=mode;opt.carry='hand';opt.inHand=true;
    opt.lift=jump*(17+15*power);
    opt.air=jump;
    opt.form={
      id,rank,cross,
      redirect:riposte*(cross?1:dash?.82:shot?.48:.3),
      sink:weight*((brace||dash?6:3)*load+(overhead?5:low?7:dash?4:1)*release+kick*2)+spring*2,
      push:weight*(shot?force*(load*.45-kick):force*release-3*load+finish*(dash?2:-2)),
      twist:weight*(turn+spring*.35+(sweep?Math.sin(2*Math.PI*t)*.65:0)),
      spread:weight*(ready*(1-ease(back))*(brace?4:2)),
      step:weight*(dash?6:3)*release,
      height:weight*height+(final?finish*(overhead?-4:cross?-7:5):0),
      windup:weight*load,finish:weight*finish,
      reach:weight*(shot?3*ready*(1-back)-4*kick:4*release-3*load),
      side:weight*(rotation*(shot?6:8)*load-(cross?10:5)*release*rotation),
      pitch:weight*(height*(cross?.095:.045)+finish*(overhead?-.38:.34)),
      yaw:weight*(turn*.56-(sweep?.48:0)*finish),
      counter:cross?weight*(release*1.15+finish*.35-load*.65):0
    };
    // A besta conserva o trecho de rearme. No arco a corda só solta no contato.
    const contact=shot?weapon.wind:guard?.49:heavy?.65:.43;
    const prep=shot?.87:heavy?.64:.51;
    if(final&&cross)opt.form.counter-=.72*riposte;
    const approach=prep*ready+(1-prep)*strike;
    const follow=final?(heavy?.32*back+.68*ease(back):.65*back+.35*ease(back)):back;
    const phase=contact*approach+(1-contact)*follow;
    return phase*(Piloto.frames(mode,opt.id)-1);
  }
  function sample(opt,input){
    const {pose:p,action,skill,age}=input;
    let mode='idle',phase=0;
    const melee=skill&&CorpoGolpes.sample(skill,age);
    if(input.dead){
      opt.gesture=gesture({action:'fall',t:(input.deadTime??.78)/.78});
      if(opt.gesture.fold>.3)opt.dir=opt.dir.includes('left')?'left':'right';
    }
    else if(p?.action==='hurt')opt.gesture=gesture(p);
    else if(input.charge)return null;
    else if(input.technique){
      return technique(opt,input.technique,input.rank,age);
    }else if(melee){
      const {m,travel,load,push,recover,air}=melee;
      opt.dir=p?.dir||opt.dir;
      mode=m.style==='shout'||m.style==='bash'&&opt.shield?'guard':
        ['leap','bash'].includes(m.style)?'heavy':'light';
      // A ação corporal não dispara nem recarrega a arma de distância.
      const ranged=Piloto.profile(opt.id).family==='bow';
      if(ranged){
        mode='idle';opt.inHand=true;opt.carry='hand';opt.readiness=1;
        opt.brace=load*.6+push;
      }
      const impact=mode==='heavy'?.65:mode==='guard'?.49:.45;
      phase=age<m.prep?impact*.55*load:age<m.contact?impact*(.55+.45*travel):impact+(1-impact)*recover;
      opt.lift=air*29;opt.drive=push*(['dash','thrust','bash'].includes(m.style)?7:2);
      if(m.style==='leap'){
        opt.air=air;
        opt.crouch=.7*load+push;
      }
      if(m.style==='spin')opt.turn=Math.sin(Math.PI*travel)-.5*Math.sin(Math.PI*recover);
      if(m.style==='dash'){
        const impulso=Math.sin(Math.PI*travel);
        opt.drive+=impulso*6-load*3;
        opt.lift=impulso*3-load*2-push*2;
      }
      opt.offhand=m.style==='offhand';
    }else if(p?.action==='archery'&&(skill||action==='bowReleased'||action==='bowMark')){
      mode=action==='bowMark'?'aim':'shot';phase=p.t;
      if(Piloto.profile(opt.id).family!=='bow')opt.gesture=gesture({...p,action:'cast'});
    }else if(p?.action&&['axe','hoe','pick','sow','harvest','gather','water','fish','reel','cast','oficio','survive','arcana'].includes(p.action)){
      opt.dir=p.dir;opt.gesture=gesture(p,action);
      if(input.tool||['hoe','water','axe','pick'].includes(p.action)){
        const g=opt.gesture;
        opt.dir=input.dir;
        g.tool=input.tool||p.action;
        g.targeted=!!input.tool;
        g.tier=input.toolTier||0;
        if(p.action==='axe'||p.action==='hoe')g.push+=4*g.pulse;
        if(p.action==='hoe'){
          const stroke=Math.max(0,-g.pitch)/.54;
          g.hand[2]-=6*stroke;
          g.sink+=3*stroke;
          g.hand[1]+=6*Math.max(0,Math.sin(g.pitch));
          if(input.tool==='harvest')g.pitch+=.34*g.pulse;
        }
      }
      // O veio fica acima do apoio dos pés. A picareta encontra a face da rocha.
      if(input.outcrop&&p.action==='pick'){
        opt.dir=input.dir;
        opt.gesture.pitch+=.94*opt.gesture.pulse;
      }
    }else if(opt.shovel&&['sword','heavy','released'].includes(action)&&age<(input.recovery||.6)){
      opt.gesture=gesture({action:'hoe',t:age/(input.recovery||.6)});
      opt.gesture.kind='shovel';
    }else if(input.unarmed){
      opt.gesture=gesture({action:'punch',t:sat(age/(input.recovery||.36))});
    }else return null;
    if(opt.gesture){
      mode='idle';phase=opt.gesture.t;opt.carry='back';
      if(opt.gesture.kind==='hurt')opt.inHand=input.remaining>0;
    }
    opt.action=mode;
    return phase*(Piloto.frames(mode,opt.id)-(mode==='idle'?0:1));
  }
  function origin(id,dir,ms){
    const p=MagiasVisuais.body(id,dir,ms);if(!p)return;
    const g=gesture(p,'arcana/'+id);
    return Piloto.pose({id:'weapon_sword_iron',dir,action:'idle',gesture:g},p.t*12).limbs[1].hand;
  }
  return {sample,technique,travel,attack:threat,threat,readiness,storeAfter,remaining,origin,gesture};
})();
