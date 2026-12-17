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
      const high=kind==='hammer'?Math.sin(Math.PI*sat((p.age-(p.age<450?0:260))/work.contact)):wind;
      g.push=7*snap-4*high;g.sink=8*snap-high;g.lean=5*snap;g.twist=.57*high-.45*snap;
      g.hand=[7+11*snap+4*high,11-6*snap,24+20*high-8*snap];
      g.pitch=.42+1.04*high-.96*snap;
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
    else if(melee){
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
  return {sample,attack:threat,threat,readiness,storeAfter,remaining,origin,gesture};
})();
