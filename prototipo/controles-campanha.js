'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const buttons=['a','b','x','y','lb','rb','lt','rt','view','start','ls','rs','up','down','left','right'];
 const commands=['Interagir','Esquiva','Ataque leve','Ataque pesado','Guarda','Magia','Mira precisa','Técnicas','Painéis','Mochila','Mapa','Travar alvo','Dose 1','Dose 2','Arma anterior','Próxima arma'];
 const defaults=()=>({bind:[...buttons],belt:[null,null],assist:true,scale:100,opacity:95,left:false,dead:.21});
 function element(parent,tag,label,cls){
  const el=document.createElement(tag);
  if(label)el.textContent=label;
  if(cls)el.className=cls;
  parent.append(el);return el;
 }
 function mount(api){
  const {state,playing,area,world,open,toast,run,releaseGuard,bagIcon}=api;
  const focus=FocoControle.criar(api),aim=MiraControle;
  const prefs=Object.assign(defaults(),Estado.lerExtra('controles-v1',{}));
  if(!Array.isArray(prefs.bind)||!buttons.every(v=>prefs.bind.includes(v))||prefs.bind.length!==16)prefs.bind=[...buttons];
  if(!Array.isArray(prefs.belt)||prefs.belt.length!==2)prefs.belt=[null,null];
  const game=$('game'),stage=$('stage');
  // Mesmo gradiente radial até o canto mais distante. Compartilhe o perfil entre
  // as doses e a roda sem rasterizar gradientes CSS ao equipar o cinto.
  const disk=document.createElement('canvas');
  disk.width=disk.height=256;
  const g=disk.getContext('2d',{willReadFrequently:true});
  if(g?.createRadialGradient&&disk.toDataURL){
    const shade=g.createRadialGradient(128,128,0,128,128,128*Math.SQRT2);
    shade.addColorStop(0,'#534130');shade.addColorStop(1,'#201b1a');
    g.fillStyle=shade;g.fillRect(0,0,256,256);
    const url=disk.toDataURL();
    const texture=new Image();texture.src=url;
    texture.decode?.().catch(()=>{});
    stage.style.setProperty('--fundo-dose','url('+url+')');
  }
  const belt=element(stage,'div','','cinto'),wheel=element(stage,'div','','roda-itens');
  const hint=element(stage,'div','','pad-hint');
  const shortcuts=element(stage,'div','','pad-skills');shortcuts.hidden=true;
  const lock=element($('touchActions'),'button','Mira','travar');
  lock.onclick=()=>toggleLock();
  const switchHand=element(belt,'button','Trocar','troca-maos');
  switchHand.type='button';
  switchHand.onclick=()=>{
    if(!playing()||area()||state().scene!=='cave'||blocked()||slotButton||gesture||pick)return;
    const a=state().adv,sets=a.handSets||[];
    const next=sets.findIndex(pair=>pair&&(pair.right!==a.right||pair.left!==(a.left||null)));
    swap(next===0||next<0&&sets[1]?-1:1);
  };
  switchHand.setAttribute('aria-label','Alternar conjunto de armas ou percorrer arsenal');
  wheel.hidden=belt.hidden=hint.hidden=true;
  const parts=[0,1].map(i=>{
    const b=element(belt,'button','','dose');
    b.type='button';b.dataset.dose=i;
    element(b,'kbd',i?'↓':'↑');element(b,'span');element(b,'b');element(b,'small');
    b.onpointerdown=e=>{
      if(e.button||blocked()||!playing()||area())return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      startDose(i,e.pointerId);
    };
    b.onpointermove=e=>{
      if(pick?.source!==e.pointerId||!pick.open)return;
      const r=wheel.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
      if(Math.hypot(dx,dy)<=r.width/2)wheelVector(dx,dy,22);
      else wheelVector(e.clientX-pick.cx,e.clientY-pick.cy,14);
    };
    b.onpointerup=e=>endDose(e.pointerId);
    b.onlostpointercapture=b.onpointercancel=e=>{if(pick?.source===e.pointerId)clearDose()};
    b.onclick=e=>{if(e.detail===0&&!pick)use(i)};
    b.oncontextmenu=e=>e.preventDefault();
    return b;
  });
  let pick=null,gesture=null,padIndex=null,last=new Set(),repeatAt=0,lastHud=0,activePad=false;
  let slotButton=null,charge=null,steering=false,holding=false,rightActive=false,combo=false;
  let keyboardAim=null,cursor=null;
  let padWheel=null,usedTrigger=false;
  const key=cmd=>{
    const physical=buttons[prefs.bind.indexOf(cmd)];
    return ({up:'↑',down:'↓',left:'←',right:'→',ls:'L3',rs:'R3'})[physical]||physical.toUpperCase();
  };
  const blocked=()=>!!pick?.open||focus.ativo();
  function wheelKeys(){
    const rt=key('rt')+'+';
    globalThis.RodasCombate?.teclas(activePad?
      [...['a','b','x','y'].map(cmd=>rt+key(cmd)),rt+'RS',rt+key('rb')]:
      ['1','2','3','4','Tab','Alt'],activePad?key('rb'):'F');
  }
  const save=()=>{
    Estado.salvarExtra('controles-v1',prefs);
    game.style.setProperty('--control-scale',prefs.scale/100);
    game.style.setProperty('--control-opacity',prefs.opacity/100);
    game.classList.toggle('canhoto',prefs.left);
  };
  save();
  function resolve(i){
    const s=state(),key=prefs.belt[i];
    if(Number.isInteger(key))return s.quick?.[key];
    const prefix='item_consumable_potion_',choices=i?['mp_small','mp_medium','stamina_draught']:
      s.hp<Aventura.limits(s).hp*.51?['hp_medium','hp_small','hp_large']:['hp_small','hp_medium','hp_large'];
    return choices.map(id=>prefix+id).find(id=>s.bag[id]>0)||prefix+choices[0];
  }
  function use(i){
    const id=resolve(i);
    if(!id||!Mochila.consumable(id)){toast('Escolha um consumível nos atalhos da mochila.');return}
    const info=Mochila.useInfo(state(),id);
    if(info.blocked){toast(info.blocked);return}
    run('pack:food:'+id);
  }
  function startDose(i,source){
    if(pick)return;
    const r=parts[i].getBoundingClientRect();
    pick={i,source,start:performance.now(),cx:r.left+r.width/2,cy:r.top+r.height/2,chosen:-1};
  }
  function openWheel(){
    const s=state();pick.open=true;wheel.hidden=false;wheel.replaceChildren();
    stopMotion();
    for(let j=0;j<6;j++){
      const id=s.quick[j],cell=element(wheel,'span'),angle=j*Math.PI/3;
      cell.style.left=(50+37*Math.sin(angle))+'%';cell.style.top=(50-37*Math.cos(angle))+'%';
      if(id&&Mochila.consumable(id)){cell.append(bagIcon(id));element(cell,'b',String(s.bag[id]||0))}
      else cell.textContent='—';
    }
    element(wheel,'strong',s.quick.some(id=>id&&Mochila.consumable(id))?'Escolher':'Vincule na mochila');
  }
  function wheelVector(x,y,min){
    const j=Math.hypot(x,y)<min?-1:(Math.round(Math.atan2(x,-y)*3/Math.PI)+6)%6;
    if(j===pick.chosen)return;
    pick.chosen=j;
    for(let i=0;i<6;i++)wheel.children[i].classList.toggle('selecionado',i===j);
    const id=state().quick[j];wheel.lastChild.textContent=j<0?'Cancelar':id&&Mochila.consumable(id)?Mochila.nome(id):'Sem item';
  }
  function clearDose(){pick=null;wheel.hidden=true}
  function endDose(source){
    if(!pick||pick.source!==source)return;
    const {i,open,chosen}=pick;clearDose();
    if(!playing()||area())return;
    if(!open){use(i);return}
    const id=state().quick[chosen];
    if(id&&Mochila.consumable(id)){prefs.belt[i]=chosen;save();toast(Mochila.nome(id))}
  }
  function hud(){
    const s=state(),cave=s.scene==='cave';
    belt.hidden=!cave||!!s.adv.dead;
    hint.hidden=!activePad||!!area();
    if(!hint.hidden){
      const text=cave?key('rt')+' + '+['a','b','x','y'].map(key).join(' ')+' · Técnicas   '+key('rs')+(slotButton?' · Cancelar':' · Mira'):key('a')+' · '+$('near').textContent+'   '+key('view')+' · Painéis';
      if(hint.textContent!==text)hint.textContent=text;
    }
    const combo=action=>{
      const d=Grimorio.actions[action];
      return !!d&&Grimorio.ready(s.adv,d.id);
    };
    shortcuts.hidden=belt.hidden||!!area()||!(activePad?s.adv.slots.some(Boolean):s.adv.slots.some(combo));
    if(belt.hidden)return;
    parts.forEach((b,i)=>{
      const labelKey=activePad?key(i?'down':'up'):matchMedia('(any-pointer:coarse)').matches?(i?'↓':'↑'):(i?'V':'Z');
      if(b.firstChild.textContent!==labelKey)b.firstChild.textContent=labelKey;
      const id=resolve(i),valid=id&&Mochila.consumable(id),info=valid?Mochila.useInfo(s,id):null;
      if(b.dataset.item!==(id||'')){
        b.dataset.item=id||'';b.children[1].replaceChildren(valid?bagIcon(id):'＋');
        b.title=(valid?Mochila.nome(id):'Sem consumível')+' · Segure para trocar';
      }
      const count=String(s.bag[id]||0),time=info?.remaining>0?Math.ceil(info.remaining)+'s':'';
      const label=b.title+' · '+count+' · '+(info?.blocked||'Pronto');
      if(b.children[2].textContent!==count)b.children[2].textContent=count;
      if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
      if(b.children[3].textContent!==time)b.children[3].textContent=time;
      b.classList.toggle('indisponivel',!info||!!info.blocked);
      b.style.setProperty('--tempo',info?.remaining?360*info.remaining/info.cooldown+'deg':'0deg');
    });
    for(const b of $('touchSkills').children){
      const id=b.dataset.skill,cd=s.adv.cooldowns[id]-s.adv.clock;
      const ready=combo(id);
      b.classList.toggle('dupla-pronta',ready);
      const time=cd>0?Math.ceil(cd)+'s':'';
      if(b.dataset.tempo!==time)b.dataset.tempo=time;
      if(!shortcuts.hidden){
        const n=Number(b.dataset.touchSlot);
        const cell=shortcuts.children[n]||element(shortcuts,'span');
        const binding=activePad?key('abxy'[n]):String(n+1);
        cell.classList.toggle('dupla-pronta',ready);
        if(cell.dataset.key!==id+binding){
          cell.dataset.key=id+binding;cell.replaceChildren();
          const glyph=b.querySelector('canvas');
          if(glyph){
            const icon=element(cell,'canvas');icon.width=icon.height=22;
            icon.getContext('2d').drawImage(glyph,0,0);
          }else element(cell,'small',b.textContent.slice(0,6));
          element(cell,'kbd',binding);
        }
        cell.dataset.tempo=time;
      }
    }
  }
  function toggleLock(){if(playing()&&!area()&&state().scene==='cave')toast(aim.lock(state())?'Alvo travado':'Mira livre')}
  function shoot(){const msg=aim.release(state(),run,prefs.assist);if(msg)toast(msg)}
  const skills=$('touchSkills');
  skills.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-touch-slot]');
    if(!b||e.button||b.disabled||!playing()||area()||state().scene!=='cave')return;
    if(gesture||slotButton||keyboardAim||pick){e.stopImmediatePropagation();return}
    if(!aim.begin(state(),Number(b.dataset.touchSlot),prefs.assist))return;
    e.preventDefault();e.stopImmediatePropagation();b.setPointerCapture(e.pointerId);
    gesture={pointer:e.pointerId,x:e.clientX,y:e.clientY,b};
  },true);
  skills.addEventListener('pointermove',e=>{
    if(gesture?.pointer!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    gesture.abort=Math.hypot(dx,dy)>135;
    gesture.b.classList.toggle('cancelando',gesture.abort);
    if(!gesture.abort)aim.move(state(),...aim.drag(gesture.x,gesture.y,dx,dy,innerWidth,innerHeight));
  });
  function finishTouch(e){
    if(gesture?.pointer!==e.pointerId)return;
    const abort=gesture.abort||e.type!=='pointerup'||!!area();
    gesture.b.classList.remove('cancelando');gesture=null;
    if(abort)aim.cancel(state());else shoot();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])skills.addEventListener(type,finishTouch);
  function stopMotion(){
    if(steering)world.steer(0,0);
    steering=false;
    if(holding)world.endInteract(true);
    holding=false;releaseGuard('pad');
  }
  function cancel(){
    if(padWheel){padWheel=null;globalThis.RodasCombate.cancelar()}
    clearDose();stopMotion();
    gesture?.b.classList.remove('cancelando');gesture=null;
    if(state()?.adv){
      aim.cancel(state());
      if(charge&&state().adv.chargingSkill===charge)state().adv.chargingSkill=null;
    }
    slotButton=charge=keyboardAim=null;combo=false;
  }
  function reset(){
    cancel();focus.limpar();if(state()?.adv)aim.reset(state());
  }
  function swap(delta){
    const a=state().adv;
    const pair=a.handSets?.[delta<0?0:1];
    if(pair){
      if(![pair.right,pair.left].filter(Boolean).every(id=>AventuraDados.weapons[id]&&a.durability[id]>0)){
        toast('Uma arma do conjunto está quebrada ou indisponível.');return;
      }
      if(a.right!==pair.right)run('av:right:'+pair.right);
      if(a.left!==pair.left)run(pair.left?'av:left:'+pair.left:'av:unhand');
      return;
    }
    const ids=Object.keys(a.durability).filter(id=>a.durability[id]>0&&AventuraDados.weapons[id]);
    if(!ids.length)return;
    const id=ids[(ids.indexOf(a.right)+delta+ids.length)%ids.length];
    if(id!==a.right)run('av:right:'+id);
  }
  function handSets(body){
    const sets=state().adv.handSets;
    if(!sets?.some(Boolean))return;
    for(const [i,pair] of sets.entries()){
      if(!pair)continue;
      const names=[pair.right,pair.left].filter(Boolean).map(id=>AventuraDados.weapons[id]?.name||id);
      const button=element(body,'button','Equipar conjunto '+(i+1)+' · '+names.join(' + '),'equipar-conjunto');
      button.type='button';button.disabled=state().adv.dead;
      button.onclick=()=>swap(i?1:-1);
    }
  }
  function farmCycle(delta){
    const row=document.querySelector('.rural-box:not([hidden]) [role=group]');
    if(!row){world.toolKey('t');return}
    const all=[...row.querySelectorAll('button:not(:disabled)')];
    const idx=all.findIndex(b=>b.matches('[aria-pressed=true],.active'));
    all[(idx+delta+all.length)%all.length]?.click();
  }
  function press(cmd,down){
    const s=state(),cave=s?.scene==='cave';
    if(!down){
      if(cmd==='lb')releaseGuard('pad');
      if(cmd==='a'&&holding){holding=false;world.endInteract(false)}
      if(cmd===slotButton){
        slotButton=null;
        if(!area()&&playing()){
          if(aim.active(s))shoot();
          else if(charge&&s.adv.chargingSkill===charge)run('av:slot:'+['a','b','x','y'].indexOf(cmd));
        }
        charge=null;
      }
      if(cmd==='up'||cmd==='down')endDose(cmd);
      return;
    }
    if(pick){if(cmd==='b')clearDose();return}
    if(focus.ativo()){focus.acao(cmd);return}
    if(!playing())return;
    if(s.adv.dead){open('corpse');return}
    if(cmd==='view'){cancel();focus.abrir();return}
    if(cmd==='start'||cmd==='ls'){open(cmd==='ls'?'travel':'inventory');return}
    if(!cave){
      if(cmd==='a'){holding=true;world.beginInteract()}
      if(cmd==='b')world.startDash();
      if(cmd==='x')world.toolKey('t');
      if(cmd==='y')open('character');
      if(cmd==='lb'||cmd==='rb')farmCycle(cmd==='lb'?-1:1);
      if(['up','down','left','right'].includes(cmd)){
        const size=cmd==='left'||cmd==='right';
        const sel=document.querySelector('.rural-box:not([hidden]) select:not([hidden])'+(size?'.rural-size':':not(.rural-size)'));
        if(sel&&sel.length){sel.selectedIndex=(sel.selectedIndex+(cmd==='up'||cmd==='left'?-1:1)+sel.length)%sel.length;sel.dispatchEvent(new Event('change'))}
      }
      return;
    }
    const slot=['a','b','x','y'].indexOf(cmd);
    if(combo&&slot>=0){
      if(slotButton||gesture||keyboardAim)return;
      slotButton=cmd;
      if(!aim.begin(s,slot,prefs.assist)){
        const before=s.adv.chargingSkill;run('av:slot:'+slot);
        if(before!==s.adv.chargingSkill)charge=s.adv.chargingSkill;
      }
      return;
    }
    if(slotButton){if(cmd==='b'||cmd==='rs')cancel();return}
    switch(cmd){
      case 'a':world.interact();break;
      case 'b':run('av:dodge');break;
      case 'x':run('av:light');break;
      case 'y':run('av:heavy');break;
      case 'lb':run('av:block','pad');break;
      case 'rb':run('av:magic');break;
      case 'rs':toggleLock();break;
      case 'up':case 'down':startDose(cmd==='up'?0:1,cmd);break;
      case 'left':case 'right':swap(cmd==='left'?-1:1);break;
    }
  }
  function axis(x,y){
    const len=Math.hypot(x,y);
    return len>prefs.dead?[x/Math.max(1,len),y/Math.max(1,len)]:[0,0];
  }
  function activate(on){
    if(activePad===on)return;
    activePad=on;document.body.classList.toggle('usando-pad',on);
    wheelKeys();
    if(!on){focus.limpar();hint.hidden=shortcuts.hidden=true}
    if(on)padTutorial();
    else api.adaptTouch();
  }
  function padTutorial(){
    $('tutorial').querySelector('p').textContent='Analógico esquerdo para andar. '+key('x')+' abre ferramentas. '+key('a')+' interage. '+key('b')+' dá impulso.';
  }
  function disconnect(){
    if(padIndex!==null){reset();padIndex=null;last.clear();activate(false)}
  }
  let blurred=false,waitNeutral=false,bindings=null;
  function routeWheel(curr,rx,ry){
    if(!combo&&!padWheel)return false;
    const wheels=globalThis.RodasCombate;
    if(!wheels)return false;
    const fresh=cmd=>curr.has(cmd)&&!last.has(cmd);
    const direct=combo&&['a','b','x','y'].some(fresh);
    const allowed=playing()&&!focus.ativo()&&!area()&&state().scene==='cave'&&!state().adv.dead;
    if(fresh('rt'))usedTrigger=false;
    if(direct)usedTrigger=true;
    const items=combo&&fresh('rb');
    if(padWheel){
      const kind=padWheel;
      if(!wheels.ativa())padWheel=null;
      else if(!allowed||direct||fresh('rs')||items&&kind==='skills'){
        padWheel=null;wheels.cancelar();
        if(fresh('rs'))return true;
      }else if(!combo||kind==='items'&&!curr.has('rb')){
        padWheel=null;wheels.vetor(rx,ry);wheels.soltar('pad');return true;
      }
    }
    if(!allowed||direct||slotButton||keyboardAim||gesture||pick)return false;
    if(!padWheel&&combo&&(items||!usedTrigger&&(rx||ry))){
      const kind=items?'items':'skills';
      usedTrigger=true;
      if(wheels.iniciar(kind,'pad'))padWheel=kind;
      else return items;
    }
    if(padWheel)wheels.vetor(rx,ry);
    return !!padWheel;
  }
  function frame(now){
    if(playing()&&!document.hidden){
      if(keyboardAim&&cursor&&now-keyboardAim.start>=150){
        keyboardAim.manual=true;aimCursor();
      }
      if(now-lastHud>85){hud();lastHud=now}
      if(pick&&!pick.open&&now-pick.start>350)openWheel();
    }
    if(blurred||document.hidden)return;
    let pads;
    try{pads=navigator.getGamepads?.()}catch{return}
    // Um dispositivo virtual ocioso pode ocupar a primeira posição no Chrome.
    const available=Array.from(pads||[]).filter(p=>p?.connected!==false&&p?.buttons?.length>=16);
    const current=available.find(p=>p.index===padIndex);
    const pressed=p=>p.buttons.some(b=>b.pressed||b.value>.55);
    const moved=p=>p.axes.slice(0,4).some(v=>Math.abs(v)>.52);
    const pad=current&&pressed(current)?current:available.find(pressed)||
      (current&&moved(current)?current:available.find(moved))||current||available[0];
    if(bindings){
      if(area()!=='controls'||!bindings.root.isConnected)bindings=null;
      else if(bindings.poll(pad,now)){
        last.clear();waitNeutral=true;return;
      }
    }
    if(!pad){disconnect();return}
    if(padIndex!==pad.index){disconnect();padIndex=pad.index}
    const curr=new Set(),menu=focus.ativo();
    for(let i=0;i<16;i++)if(pad.buttons[i]?.pressed||pad.buttons[i]?.value>.55)curr.add(menu?buttons[i]:prefs.bind[i]);
    if(waitNeutral){
      if(!curr.size){last.clear();waitNeutral=false}
      return;
    }
    let [x,y]=axis(pad.axes[0]||0,pad.axes[1]||0);
    const [rx,ry]=axis(pad.axes[2]||0,pad.axes[3]||0);
    if(curr.size||x||y||rx||ry){
      if(!activePad&&(keyboardAim||gesture||pick))cancel();
      activate(true);
    }
    if(!activePad)return;
    focus.atualizar();
    const talking=api.conversation?.();
    if(!talking&&focus.ativo()&&Math.max(Math.abs(x),Math.abs(y))>.52)
      curr.add(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down');
    combo=curr.has('rt');
    const wheelInput=routeWheel(curr,rx,ry);
    if(!menu&&playing()&&!pick&&curr.has('lt')){
      for(const dir of ['up','down'])if(curr.has(dir)&&!last.has(dir))world.zoomBy(dir==='up'?1:-1);
    }
    if(pick?.open&&curr.has(pick.source))wheelVector(rx||x,ry||y,.35);
    if(talking){
      if(x||y||steering){world.steer(x,y);steering=!!(x||y)}
    }
    else if(focus.ativo()||pick?.open)stopMotion();
    else if(playing()){
      const s=state();
      if(x||y||steering){world.steer(x,y);steering=!!(x||y)}
      if(!wheelInput&&s.scene==='cave'&&(rx||ry||rightActive||curr.has('lt'))){
        const precision=curr.has('lt');
        aim.stick(s,rx,ry,prefs.assist&&!precision);
        rightActive=!!(rx||ry);
      }
    }
    // Cancelar tem precedência mesmo se o botão da técnica for solto no mesmo quadro.
    if(slotButton&&curr.has('rs')&&!last.has('rs')){cancel();last=curr;return}
    for(const cmd of last)if(!curr.has(cmd))press(cmd,false);
    for(const cmd of curr){
      if(wheelInput&&!['lb','start','view'].includes(cmd))continue;
      if(!menu&&curr.has('lt')&&(cmd==='up'||cmd==='down'))continue;
      const fresh=!last.has(cmd);
      if(fresh||focus.ativo()&&['up','down','left','right','lb','rb'].includes(cmd)&&now>=repeatAt){
        press(cmd,true);repeatAt=now+(fresh?380:135);
        if(menu!==focus.ativo()){
          waitNeutral=true;stopMotion();break;
        }
        if(fresh&&['start','view','a','b'].includes(cmd))break;
      }
    }
    last=curr;
  }
  function poll(now){requestAnimationFrame(poll);frame(now)}
  requestAnimationFrame(poll);
  window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===padIndex){bindings?.cancel();disconnect()}});
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&area()==='controls'&&bindings?.cancel()){
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
  function suspend(){
    if(document.activeElement?.tagName==='IFRAME'&&!document.hidden&&document.hasFocus())return;
    bindings?.cancel();blurred=true;reset();last.clear();waitNeutral=padIndex!==null;
  }
  addEventListener('blur',suspend);addEventListener('focus',()=>{blurred=false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else blurred=false});
  const canvas=$('world');
  function aimCursor(){
    if(keyboardAim&&cursor&&aim.active(state()))aim.pointAt(state(),world.pointer(cursor));
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    cursor={clientX:e.clientX,clientY:e.clientY};
    if(keyboardAim){keyboardAim.manual=true;aimCursor()}
  });
  canvas.addEventListener('pointerleave',()=>{cursor=null});
  canvas.addEventListener('contextmenu',e=>{if(playing()&&!area())e.preventDefault()});
  addEventListener('pointermove',e=>{
    if(!pick?.open||!['KeyZ','KeyV'].includes(pick.source)||e.pointerType!=='mouse')return;
    const r=wheel.getBoundingClientRect();
    wheelVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,22);
  });
  for(const type of ['keydown','pointerdown'])addEventListener(type,e=>{
    if(activePad){cancel();activate(false)}
    if(keyboardAim&&(e.button===2||e.key==='Escape'||e.target===canvas&&type==='pointerdown')){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.button===2||e.key==='Escape')cancel();
      return;
    }
    if(type==='keydown'&&playing()&&!area()&&state().scene==='cave'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      if(state().adv.dead)return;
      if(/^[1-4]$/.test(e.key)){
        const slot=Number(e.key)-1;
        if(!keyboardAim&&!gesture&&!slotButton&&!pick){
          if(!aim.begin(state(),slot,prefs.assist))return; // técnicas com carga própria
          keyboardAim={code:e.code,slot,start:performance.now(),manual:false};
        }
        e.stopImmediatePropagation();e.preventDefault();return;
      }
      if(keyboardAim||pick)return;
      if(e.key==='5'||e.key==='6'){swap(e.key==='5'?-1:1);e.preventDefault();return}
      if(e.code==='KeyZ'||e.code==='KeyV')startDose(e.code==='KeyZ'?0:1,e.code);
      if(e.code==='KeyR')toggleLock();
    }
  },true);
  addEventListener('keyup',e=>{
    endDose(e.code);
    if(!keyboardAim||keyboardAim.code!==e.code)return;
    const held=keyboardAim;
    keyboardAim=null;
    if(!playing()||area()||!aim.active(state()))return;
    if(held.manual)shoot();
    else{aim.cancel(state());run('av:slot:'+held.slot)}
  });
  function settings(body){
    const box=element(body,'div','','preferencias-pad');
    bindings=MapaControle.create(box,buttons,commands,prefs,()=>{save();syncHints()});
    element(box,'h3','Preferências e atalhos');
    element(box,'p','Use o direcional ou o analógico para navegar. A confirma, B volta, LT/RT trocam abas, LB/RB percorrem opções e X/Y rolam a página.');
    const tips=element(box,'p');
    function syncHints(){
      wheelKeys();
      const doses=key('up')+'/'+key('down');
      tips.textContent='Na fazenda, '+key('x')+' abre ferramentas, '+key('lb')+'/'+key('rb')+' trocam a ferramenta e '+doses+' mudam o insumo. Na caverna, segure '+key('rt')+' com '+['a','b','x','y'].map(key).join('/')+', mire com o analógico direito e solte a técnica. '+key('rs')+' cancela a mira da técnica. Use '+key('lt')+' + '+doses+' para zoom e '+key('left')+'/'+key('right')+' para trocar armas.';
      if(activePad)padTutorial();
      tips.textContent+=' Segure '+key('rt')+' para técnicas ou '+key('rt')+'+'+key('rb')+' para itens, aponte com o analógico direito e solte. Volte ao centro ou aperte '+key('rs')+' para cancelar.';
    }
    syncHints();
    element(box,'p','Segure Tab para habilidades ou Alt para itens. Aponte e solte para usar. Volte ao centro para cancelar. F lança a magia do grimório.');
    element(box,'p','Segure 1–4 para mirar com o mouse e solte para usar. Esc ou botão direito cancela. No toque, arraste a técnica até ficar vermelha para cancelar. Ajuste o zoom com a roda ou pinça. Use 5/6 ou Trocar ao lado dos frascos para alternar armas. A ficha permite equipar um conjunto salvo.');
    element(box,'p','Z e V usam as doses e R trava a mira. Segure uma dose e mova o mouse, o dedo ou o analógico para selecionar um atalho. A dose automática prioriza a poção média abaixo de 51% de vida.');
    function choose(label,opts,current,update){
      const line=element(box,'label',label),sel=element(line,'select');
      for(const [id,text] of opts)sel.add(new Option(text,id));
      sel.value=String(current);sel.onchange=()=>{update(sel.value);save()};
      return sel;
    }
    choose('Mira',[['true','Assistida'],['false','Manual']],prefs.assist,v=>prefs.assist=v==='true');
    choose('Direcional',[['false','Esquerda'],['true','Direita']],prefs.left,v=>prefs.left=v==='true');
    for(const [key,label,values] of [['scale','Tamanho',[90,100,110,120]],['opacity','Opacidade',[55,75,95,100]],['dead','Zona morta',[.12,.21,.3,.4]]])
      choose(label,values.map(v=>[v,(v<1?100*v:v)+'%']),prefs[key],v=>prefs[key]=Number(v));
    for(let i=0;i<2;i++)choose('Dose '+(i+1),[['auto',i?'Recurso automático':'Vida automática'],...Array.from({length:6},(_,j)=>[j,'Atalho '+(j+1)])],prefs.belt[i]??'auto',v=>prefs.belt[i]=v==='auto'?null:Number(v));
    if(playing()&&!state().adv.dead){
      element(box,'h3','Conjuntos de armas');
      element(box,'p','Equipe as armas desejadas e grave as duas mãos. Uma direção sem conjunto percorre as armas disponíveis. Armaduras e escudos continuam na mochila e na ficha.');
      for(const i of [0,1]){
        const a=state().adv,side=i?'→':'←',button=element(box,'button');
        function label(){
          const pair=a.handSets?.[i];
          button.textContent=side+' Gravar mãos atuais · '+(pair?[pair.right,pair.left].filter(Boolean).map(id=>AventuraDados.weapons[id]?.name||id).join(' + '):'Livre');
        }
        label();button.onclick=()=>{
          if(!a.right||!a.durability[a.right])return;
          a.handSets??=[null,null];a.handSets[i]={right:a.right,left:a.left||null};api.persist();label();
        };
      }
      element(box,'button','Limpar conjuntos').onclick=()=>{delete state().adv.handSets;api.persist();box.remove();settings(body)};
    }
    element(box,'button','Restaurar todas as preferências').onclick=()=>{Object.assign(prefs,defaults());save();box.remove();settings(body)};
  }
  return {reset,cancel,settings,blocked,handSets};
 }
 function drawUse(ctx,s,w,h){
  const p=Mochila.pendingUse(s);if(!p)return;
  const t=Math.max(0,Math.min(1,(s.adv.clock-p.start)/(p.end-p.start)));
  ctx.save();ctx.translate(Math.round(s.x*w),Math.round(s.y*h)-58);
  ctx.fillStyle='#171625';ctx.fillRect(-17,-2,34,6);ctx.fillStyle='#ffe291';ctx.fillRect(-16,-1,Math.round(32*t),4);
  ctx.translate(14,29-10*Math.sin(t*Math.PI));ctx.rotate(-1.6*t);
  ctx.fillStyle='#251e29';ctx.fillRect(-5,-4,10,11);ctx.fillRect(-3,-8,6,5);
  ctx.fillStyle='#ffe1a3';ctx.fillRect(-2,-7,4,4);ctx.fillRect(-4,-3,8,9);
  ctx.fillStyle=p.id.includes('_mp_')?'#2389db':'#d85544';ctx.fillRect(-3,0,6,5);
  ctx.restore();
 }
 function rumoEsquiva(movimento,olhar){
   if(movimento)return movimento;
   const rosa=['right','downright','down','downleft','left','upleft','up','upright'];
   return rosa[(rosa.indexOf(olhar)+4)%8];
 }
 function filaAtaque(){
   let pedido=null;
   function cancelar(){pedido=null;}
   function pedir(s,acao){
     const a=s.adv,ate=a.cooldowns.weapon,restante=ate-a.clock;
     cancelar();
     if(!(restante>0&&restante<=.15+1e-9)||a.dead||s.hp<=0||s.scene!=='cave')return false;
     pedido={a,ate,run:a.run,floor:a.floor,arma:a.right,acao};
     return true;
   }
   function liberar(s){
     const p=pedido,a=s.adv;
     if(!p)return false;
     if(a!==p.a||s.scene!=='cave'||a.dead||s.hp<=0||a.floor!==p.floor||a.run!==p.run||
        a.right!==p.arma||a.cooldowns.weapon!==p.ate||a.clock>p.ate+.15){cancelar();return false;}
     if(a.clock<p.ate)return false;
     cancelar();return p.acao;
   }
   return {pedir,liberar,cancelar};
 }
 globalThis.ControlesCampanha={mount,drawUse,rumoEsquiva,filaAtaque};
})();
