/* Uma pose para o mapa, a ficha e a forja. Nenhum cache visual entra no save. */
globalThis.HeroiEquipado=(()=>{
  const trails=new WeakMap(),equipped=new WeakMap();
  const poses=new WeakMap();
  function look(a,input){
    const worn=a.worn||{},catalog=Mostruario.slots;
    const weapon=input.id??a.right;
    const model=catalog.weapons[weapon];
    const shovel=weapon==='weapon_tool_shovel';
    const armor=ForjaJogo.model(worn.armor);
    const upgrade=ForjaJogo.read(a,weapon||'');
    const hideStarter=!!input.rural&&!worn.armor&&weapon==='weapon_sword_iron'&&
      !upgrade.level&&(!upgrade.element||upgrade.element==='none')&&!upgrade.runes?.length;
    return {id:model?weapon:'weapon_sword_iron',empty:!model,shovel,carry:'hand',
      neckHeight:3,stepWidth:1.6,posture:{advance:2,depth:10,shoulderSlope:.3},dir:input.dir||'down',farmer:!worn.armor,hideStarter,
      proportions:globalThis.Manequim?.proportions("player",input.proportions),
      suit:armor?.style||'base',armorVariant:armor?.variant||0,dye:a.dye,
      cloak:catalog.cape[worn.cape],pendant:ForjaJogo.model(worn.amulet),
      shield:!!worn.shield&&!model?.two,shieldType:worn.shield?.includes('tower')?'tower':'round',
      level:upgrade.level,element:upgrade.element,runes:upgrade.runes};
  }
  function motion(opt,input){
    const {time=0,age=Infinity,charge,walking,distance=0}=input;
    const action=input.technique&&!charge?null:input.action;
    const bow=Piloto.profile(opt.id).family==='bow';
    // A passada acompanha o chão, independentemente do relógio e da mira do golpe.
    if(walking){
      opt.walkPhase=(distance/70)%1;
      opt.walkDir=input.moveDir||input.dir||opt.dir;
    }
    const gesture=GestosEquipados.sample(opt,input);
    if(gesture!=null)return gesture;
    // A técnica já terminou. Não emende a sobra da animação do ataque comum.
    const left=input.remaining??-Infinity;
    opt.carry=left>0?'hand':'back';
    let mode=walking?'walk':'idle',phase=walking?(distance/70)%1:(time/2.4)%1;
    if(charge){
      if(opt.empty){opt.action='idle';return 0;}
      mode=bow?'aim':'heavy';
      phase=bow?Math.min(.99,charge.age/.6):.44*Math.min(1,charge.age/.36);
    }else if(input.guard||action==='guard'&&age<.28){
      mode='guard';phase=Math.min(.53,age/1.12);
    }else if(action==='dodge'&&age<.31){
      mode='dodge';phase=age/.31;
      opt.sprint=!!input.freeDash;
      if(opt.sprint)opt.dir=input.aim||opt.dir;
      else if(input.before&&input.aim){
        const turn=(Piloto.dirs.indexOf(input.aim)-Piloto.dirs.indexOf(input.before)+8)%8;
        mode=['dodge','dodge','rightstep','backstep','backstep','backstep','leftstep','dodge'][turn];
        opt.dir=mode==='dodge'?input.aim:input.before;
      }
    }else if(['sword','heavy','bow','released'].includes(action)){
      const attack=bow?'shot':action==='sword'?'light':'heavy';
      const span=input.recovery||Piloto.duration(attack,opt.id);
      if(age<span){
        if(opt.empty){opt.action='idle';return 0;}
        mode=attack;
        opt.comboStep=input.comboStep;
        opt.contactPhase=input.contactPhase;
        opt.finisher=input.finisher;
        const start=action==='released'?(bow?Piloto.profile(opt.id).wind:.44):0;
        phase=start+age/span*(1-start);
        opt.dir=input.aim||opt.dir;
      }
    }
    const movingAway=!!Piloto.evasions?.[mode];
    if((mode==='idle'||mode==='walk'||movingAway)&&!opt.empty){
      if(left>0){
        opt.inHand=true;
        opt.readiness=GestosEquipados.readiness(left);
      }
      else if(left>-.4&&!movingAway){mode='store';phase=-left/.4;}
    }
    if(input.jumpPhase!=null&&(mode==='idle'||mode==='walk')){
      const u=Math.max(0,Math.min(1,(input.jumpPhase-.16)/.66));
      opt.air=4*u*(1-u);
      opt.crouch=u===0?input.jumpPhase/.16:u===1?(1-input.jumpPhase)/.18:1-Math.min(1,opt.air*3);
      opt.lift=opt.air*24;
    }
    opt.action=mode;
    const n=Piloto.frames(mode,opt.id);
    return Math.max(0,Math.min(n-1,Math.floor(phase*n)));
  }
  function draw(ctx,base,x,y,height,a,input={}){
    if(!a||!base||!base.width)return false;
    const remaining=GestosEquipados.remaining(a);
    if(input.dead&&a.corpse?.gear)a={...a,...a.corpse.gear};
    input={...input,remaining};
    const opt=look(a,input);if(!opt)return false;
    if(input.sentado)opt.sentado=true;
    if(input.world){
      const last=equipped.get(ctx);
      if(last?.owner!==a||last.weapon!==a.right){
        equipped.set(ctx,{owner:a,weapon:a.right});
        trails.delete(ctx);
      }
    }
    const frame=motion(opt,input);if(frame==null)return false;
    const scale=height/66;
    if(input.contactTarget&&opt.contactPhase){
      const e=input.contactTarget;
      opt.contactPoint=[(e.x*1536-x)/scale,((e.y*1024-y)-EscalaCriaturas.altura(e.type)*.43/PisoCaverna.escala)/scale];
    }
    if(input.world&&globalThis.RigEmCampo&&!a.left){
      opt.unitX=opt.unitY=scale;opt.sparkTime=input.time;
      const start=input.action==='released'?.44:0;
      const phase=input.charge?frame/(Piloto.frames(opt.action,opt.id)-1):Math.min(1,start+input.age/input.recovery*(1-start));
      if(RigEmCampo(ctx,base,x,y,height,opt,frame,null,Number.isFinite(phase)?phase:0,!!a.worn?.armor))return true;
    }
    if(input.world)globalThis.aplicarVisualHeroi?.(opt,!!a.worn?.armor);
    const pixels=input.world?scale*(ctx.getTransform?.().a??1):1;
    // Com zoom, componha as peças antes de reduzir para a grade da câmera.
    // O tamanho no mundo e os pontos de contato continuam em unidades da pose.
    const detail=pixels>1.25?2:1;
    let entry=poses.get(ctx);
    if(!entry){
      const buffer=document.createElement('canvas');
      entry={buffer};poses.set(ctx,entry);
    }
    const {buffer}=entry;
    if(entry.detail!==detail){
      buffer.width=160*detail;buffer.height=144*detail;
      if(detail>1)buffer.getContext('2d').scale(detail,detail);
      entry.detail=detail;entry.stamp=null;
    }
    const [stepX,stepY]=Piloto.rootStep(opt,frame);
    x+=stepX*scale;y+=stepY*scale;
    // Efeitos contínuos, gestos e poses com equipamento secundário sempre repintam.
    const stable=input.world&&!a.left&&!opt.level&&(!opt.element||opt.element==='none')&&!input.dead&&
      (opt.action==='idle'||opt.action==='walk')&&!opt.inHand&&opt.carry==='back';
    const stamp=stable?JSON.stringify([frame,opt]):null;
    if(!stable||entry.stamp!==stamp||entry.base!==base){
      if(!trails.has(ctx))trails.set(ctx,new Map());
      Object.assign(opt,{sparkTime:input.time??0,trails:trails.get(ctx),worldX:x/scale,worldY:y/scale});
      try{
        const c=buffer.getContext('2d');c.clearRect(0,0,160,144);
        const side=a.left&&Mostruario.slots.weapons[a.left];
        if(side&&!opt.form?.cross&&!side.two&&!Mostruario.slots.weapons[opt.id]?.two&&!opt.shield){
          const second=look(a,{...input,id:a.left});
          Oficina.paint(c,base,{...opt,...second,action:'idle'},0,'secundaria');
        }
        Oficina.paint(c,base,opt,frame);
        entry.stamp=stamp;entry.base=base;
      }catch(error){
        // Uma pintura interrompida pode invalidar tanto os pixels quanto a transformação.
        poses.delete(ctx);
        throw error;
      }
    }
    const tip=opt.gesture?.tip;
    if(tip&&input.tool)input.onTip?.(input.tool,x+tip[0]*scale,y+tip[1]*scale);
    ctx.save();ctx.imageSmoothingEnabled=!!input.world&&pixels<detail;
    ctx.drawImage(buffer,x-80*scale,y-(104+(opt.lift||0))*scale,160*scale,144*scale);
    ctx.restore();return true;
  }
  // A projeção do contato usa o mesmo quadro do corpo, inclusive na soltura carregada.
  function geometry(ev,dir,phase,W,H){
    const id=ev.art,model=Mostruario.slots.weapons[id];
    if(!model)return;
    const ranged=Piloto.profile(id).family==='bow';
    const action=ranged?'shot':ev.kind==='heavy'?'heavy':'light',n=Piloto.frames(action,id);
    const opt={id,dir,action,shield:ev.shield,comboStep:ev.comboStep,finisher:ev.finisher,contactPhase:ev.phase},frame=Math.min(n-1,Math.max(0,Math.floor(n*phase)));
    const p=Piloto.pose(opt,frame),[stepX,stepY]=Piloto.rootStep(opt,frame);
    const scale=(ev.actorHeight||42)/66;
    const hand=p.limbs[1].hand;
    const x=ev.x*W+(hand[0]+stepX)*scale,y=ev.y*H+(hand[1]+stepY)*scale;
    const len=Piloto.weaponLength(model);
    const [vx,vy]=ranged?[p.dx,p.dy*.55]:p.blade;
    const angle=Math.atan2(vy,vx),reach=Math.hypot(vx,vy)*len*scale;
    return {x,y,angle,reach,tipX:x+vx*len*scale,tipY:y+vy*len*scale};
  }
  return {draw,look,motion,geometry};
})();
