/* Visor do protótipo: amostras visuais com as mesmas poses, chão e efeitos usados na campanha. */
(() => {
  const W=420,textures=new Map();
  function texture(url){
    if(!textures.has(url)){const image=new Image();image.src=url;textures.set(url,image);}
    const image=textures.get(url);return image.complete&&image.naturalWidth?image:null;
  }
  // Um conjunto alternativo permite estudar a pose, mas não prova uso pela IA.
  function previewActor(d,id){
    const sets=Object.keys(d.sets).filter(k=>k.startsWith('actionset_')&&d.sets[k].actions?.includes(id)&&d.enemies[k.slice(10)]);
    if(sets.length===1)return {type:sets[0].slice(10),via:'conjunto alternativo'};
    const types=Object.keys(d.enemies).filter(k=>k.startsWith('enemy_')&&id.startsWith('action_'+k.slice(6)+'_'));
    if(types.length===1)return {type:types[0],via:'nome da ação'};
    if(id==='action_blackroot_thorn_shot'&&d.enemies.enemy_blackroot_sprout)return {type:'enemy_blackroot_sprout',via:'nome da espécie'};
    return null;
  }
  function mount(body,current={}){
    let H=178;
    const d=AventuraDados,fx=CombateAnimado,atlas=QuadrosMundo;
    const choose=document.createElement('select'),group=document.createElement('select'),speed=document.createElement('select');
    const timeline=document.createElement('input'),play=document.createElement('button'),canvas=document.createElement('canvas');
    const controls=document.createElement('div'),name=document.createElement('p');
    controls.className='power-controls';controls.append(group,choose,speed,play,timeline);
    canvas.width=W;canvas.height=H;canvas.className='power-stage';name.className='hint';
    for(const [el,label] of [[group,'Categoria'],[choose,'Golpe ou poder'],[speed,'Velocidade'],[timeline,'Instante da animação']])el.setAttribute('aria-label',label);
    const groups={spells:'Magias',skills:'Habilidades especiais',light:'Ataques leves',heavy:'Ataques pesados',enemyActions:'Golpes de criaturas'};
    for(const [id,label] of Object.entries(groups))group.add(new Option(label,id));
    for(const n of [1,.5,.25])speed.add(new Option(n+'×',n));
    timeline.type='range';timeline.min=0;timeline.step=5;timeline.value=0;
    body.append(canvas,controls,name);
    const ctx=canvas.getContext('2d');let playing=true,age=0,last=0,raf=0,total=1650,owner,releaseAt;
    const owners=new Map();
    for(const [id,creature] of Object.entries(d.enemies))for(const action of d.sets[creature.actionset]?.actions||[]){
      if(!owners.has(action))owners.set(action,id);
    }
    function sprite(ctx,key,x,y,height,frame=0,width){
      const sheet=atlas[key];if(!sheet)return;
      const [page,l,t,w,h]=sheet[Math.floor(frame)%sheet.length],im=texture('arte/sprites-'+page+'.png');
      if(im){const dw=width||height*w/h;ctx.drawImage(im,l,t,w,h,Math.round(x-dw/2),Math.round(y-height),Math.round(dw),Math.round(height));}
    }
    function chooseAction(){
      age=0;timeline.value=0;const id=choose.value;
      const enemy=group.value==='enemyActions',candidate=enemy&&!owners.has(id)?previewActor(d,id):null;
      owner=owners.get(id)||candidate?.type;
      const wide=id==='spell_ice_nova'||id==='senya_rupture';
      H=wide?420:178;
      canvas.height=H;canvas.style.aspectRatio=W+'/'+H;
      state.x=wide?.5:.29;state.y=wide?.53:.68;
      canvas.dataset.preview=JSON.stringify(candidate);
      canvas.dataset.owner=owner||'';
      const skill=d.skills[id],isWeapon=group.value==='light'||group.value==='heavy';
      releaseAt=enemy?1000*globalThis.CriaturasAnimadas.prepare(d.enemyActions[id],d.enemies[owner]?.boss):skill?.maxCharge?160+1000*(skill.chargeTime||1):160;
      canvas.dataset.start=releaseAt;
      total=enemy?releaseAt+850:isWeapon?Math.max(1300,(globalThis.ArsenalVisual?.motion?.(id,group.value==='heavy',0)?.duration||.8)*1000+550):releaseAt+1290;
      name.textContent=enemy?(candidate?'Estudo por '+candidate.via+' · '+d.enemies[owner].name+' · uso não confirmado':owner?d.enemies[owner].name:'Ação de catálogo sem criatura equipada')+' · '+id:
        isWeapon?groups[group.value]+' · '+(d.weapons[id]?.name||'Desarmado'):skill?(Object.values(d.nodes).find(n=>n.action===id)?.description||skill.name):d.spells[id].name;
      timeline.max=total;canvas.setAttribute('aria-label',choose.selectedOptions[0]?.textContent);
    }
    function populate(){
      const g=group.value,items=g==='light'||g==='heavy'?{unarmed:{name:'Desarmado'},...d.weapons}:d[g];
      choose.replaceChildren();for(const [id,v] of Object.entries(items)){
        const label=g==='enemyActions'?(d.enemies[owners.get(id)]?.name||id.replace(/^action_/,''))+' · '+Aventura.attackLabel(v):v.name;
        choose.add(new Option(label,id));
      }chooseAction();
    }
    const state={scene:'cave',adv:{clock:0,run:1,floor:1,guard:0,grace:0},x:.29,y:.68};
    function draw(now){
      if(playing)age=(age+Math.min(80,now-(last||now))*Number(speed.value))%total;
      last=now;timeline.value=age;const id=choose.value,g=group.value,enemyAction=g==='enemyActions',armed=g==='light'||g==='heavy';
      const ability=d.skills[id]||d.spells[id],targeted=Boolean(ability?.damage||id==='skill_ranged_marked_prey'||id==='skill_survival_isca_improvisada');
      const family=armed?ArsenalVisual.weapon(id).family:null;
      const meleeSkill=id.startsWith('skill_melee'),rangedSkill=id.startsWith('skill_ranged');
      const px=state.x,py=state.y,melee=enemyAction?![1,2,3,9,10].includes(d.enemyActions[id].kind):armed?!['bow','staff','wand'].includes(family):meleeSkill;
      const targetDistance=melee?.09:ability?.shape===2?.22:.41;
      const ex=px+targetDistance,ey=py-.01,elapsed=age-releaseAt;
      const travels=meleeSkill&&globalThis.CorpoGolpes?.travel(id);
      const landing=travels?{x:px+.6*(ex-px),y:py+.6*(ey-py)}:undefined;
      const waterTargets=id==='skill_crafting_irrigador_portatil'?[{x:px+.12,y:py+.10},{x:px+.20,y:py+.11},{x:px+.28,y:py+.08}]:undefined;
      state.adv.clock=age/1000;
      const target={id:'study',type:enemyAction&&owner?owner:'enemy_rot_beetle',x:ex,y:ey,hp:40,maxHp:40,phase:1};
      const enemies=enemyAction||armed||targeted?[target]:[];
      if(!enemyAction&&targeted&&(ability.jumps||ability.projectiles>1||ability.pierce>1)){
        const offsets=ability.jumps?[[.12,-.26],[.09,.18]]:ability.pierce>1?[[.14,0]]:[[.08,-.14],[.08,.14]];
        for(const [offsetX,offsetY] of offsets)enemies.push({...target,id:'study-'+enemies.length,x:ex+offsetX,y:ey+offsetY});
      }
      const speciesHeight=EscalaCriaturas.altura(target.type);
      const actorRatio=Math.min(52/42,(ey*H-14)/speciesHeight);
      const events=[],v={enemies,actorRatio};
      if(enemyAction){
        const a=d.enemyActions[id];
        if(elapsed<0)target.pending={id,at:releaseAt/1000,duration:releaseAt/1000,x:px,y:py};
        else events.push({kind:'release',art:id,element:a.element,form:a.kind,creature:target.type,actor:'study',x:ex,y:ey,tx:px,ty:py,at:releaseAt});
      }else if(elapsed>=0){
        const aimsAtTarget=armed||targeted;
        const source={
          kind:armed?g:'magic',art:id,actor:'player',at:releaseAt,
          x:px,y:py,tx:aimsAtTarget?ex:px,ty:aimsAtTarget?ey:py,target:aimsAtTarget?target.id:null,
          form:ability?.shape,projectiles:ability?.projectiles||1,charge:ability?.maxCharge?1:0,
          fromDraw:!!ability?.maxCharge,contacts:enemies.map(({x,y})=>({x,y})),radiusPx:166.4,
          landing,actorHeight:52,casterHeight:52,casterDir:'right'
        };
        if(waterTargets)source.waterTargets=waterTargets;
        events.push(source);
        if(armed||ability?.damage){
          enemies.forEach((e,i)=>events.push({...source,kind:'impact',target:e.id,tx:e.x,ty:e.y,delay:armed?0:Aventura.powerImpactDelay(id,ability,i)}));
        }
      }
      ctx.imageSmoothingEnabled=false;ctx.fillStyle='#353333';ctx.fillRect(0,0,W,H);
      for(let y=0;y<=H+48;y+=48)for(let x=0;x<W;x+=48)sprite(ctx,'floor_b',x+24,y,48,0,48);
      ctx.fillStyle='#29272988';ctx.fillRect(0,0,W,H);
      waterTargets?.forEach((plot,i)=>{
        ctx.save();ctx.translate(Math.round(plot.x*W),Math.round(plot.y*H));
        FazendaVisual.drawSoil(ctx,elapsed>=OficioVisual.actions[id].contact+i*65,texture,i);ctx.restore();
      });
      fx.studyFrame(state,age,events);
      fx.drawGround(ctx,state,v,age,W,H);
      if(globalThis.AparicoesVaalara?.gods[id])AparicoesVaalara.draw(ctx,id,px*W,py*H,elapsed,Math.min(52,py*H*.36));
      for(const e of enemies)fx.drawEnemy(ctx,state,v,age,e,e.x*W,e.y*H,EscalaCriaturas.altura(e.type)*actorRatio,W,H,atlas,Object.create(null),sprite,()=>{});
      const action=enemyAction?'':armed?(g==='heavy'?'heavy':'sword'):PoderesVisuais.pose(id);
      const selected=armed?id:id==='skill_melee_offhand_cut'?'weapon_dagger_copper':
        meleeSkill?'weapon_sword_iron':rangedSkill?'weapon_bow_basic':current.right;
      const equipment={...current,right:selected,left:null};
      const weapon=equipment.right;
      const charge=ability?.maxCharge&&age>=160&&elapsed<0?{age:(age-160)/1000,bow:true}:null;
      const pose=PersonagemAnimado.pose({dir:'right',distance:0,walking:false,idleTime:0,action:elapsed<0?'':action,weapon,equipment,skill:ability&&elapsed>=0?id:undefined,charge,age:Math.max(0,elapsed)/1000});
      const advance=landing&&elapsed>=0?(pose.travel??1):0;
      const base=texture('arte/personagem.png'),x=(px+advance*((landing?.x??px)-px))*W,y=(py+advance*((landing?.y??py)-py))*H;
      if(!globalThis.HeroiEquipado?.draw(ctx,base,x,y,42*actorRatio,equipment,{
        dir:'right',time:age/1000,age:Math.max(0,elapsed)/1000,charge,pose,
        action:elapsed<0?'':action,skill:ability&&elapsed>=0?id:undefined
      }))PersonagemAnimado.draw(ctx,base,x,y,42*actorRatio,pose);
      fx.drawEffects(ctx,state,v,age,W,H,atlas,sprite);
      raf=requestAnimationFrame(draw);
    }
    group.onchange=populate;choose.onchange=chooseAction;
    function updateButton(){play.textContent=playing?'Pausar':'Reproduzir';}
    play.onclick=()=>{playing=!playing;updateButton();};timeline.oninput=()=>{age=Number(timeline.value);playing=false;updateButton();};
    updateButton();populate();raf=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(raf);
  }
  globalThis.VisorPoderes={mount};
})();
