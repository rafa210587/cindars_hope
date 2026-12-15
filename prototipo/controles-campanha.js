'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const buttons=['a','b','x','y','lb','rb','lt','rt','view','start','ls','rs','up','down','left','right'];
 const commands=['Interagir','Esquiva','Ataque','Pesado','Guarda','Magia','Precisão','Técnicas','Painéis','Mochila','Mapa','Travar alvo','Dose 1','Dose 2','Anterior','Próxima'];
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
  const belt=element(stage,'div','','cinto'),wheel=element(stage,'div','','roda-itens');
  const hint=element(stage,'div','','pad-hint');
  const shortcuts=element(stage,'div','','pad-skills');shortcuts.hidden=true;
  const lock=element($('touchActions'),'button','Mira','travar');
  lock.onclick=()=>toggleLock();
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
  const blocked=()=>!!pick?.open||focus.ativo();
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
      const key=cmd=>buttons[prefs.bind.indexOf(cmd)].toUpperCase();
      const text=cave?key('rt')+' + A B X Y · Técnicas   '+key('rs')+' · Mira':key('a')+' · '+$('near').textContent+'   '+key('view')+' · Painéis';
      if(hint.textContent!==text)hint.textContent=text;
    }
    shortcuts.hidden=!activePad||belt.hidden||!!area()||!s.adv.slots.some(Boolean);
    if(belt.hidden)return;
    parts.forEach((b,i)=>{
      const id=resolve(i),valid=id&&Mochila.consumable(id),info=valid?Mochila.useInfo(s,id):null;
      if(b.dataset.item!==(id||'')){
        b.dataset.item=id||'';b.children[1].replaceChildren(valid?bagIcon(id):'＋');
        b.title=(valid?Mochila.nome(id):'Sem consumível')+' · Segure para trocar';
      }
      b.children[2].textContent=String(s.bag[id]||0);
      b.setAttribute('aria-label',b.title+' · '+b.children[2].textContent+' · '+(info?.blocked||'Pronto'));
      b.children[3].textContent=info?.remaining>0?Math.ceil(info.remaining)+'s':'';
      b.classList.toggle('indisponivel',!info||!!info.blocked);
      b.style.setProperty('--tempo',info?.remaining?360*info.remaining/info.cooldown+'deg':'0deg');
    });
    for(const b of $('touchSkills').children){
      const id=b.dataset.skill,cd=s.adv.cooldowns[id]-s.adv.clock;
      const time=cd>0?Math.ceil(cd)+'s':'';
      if(b.dataset.tempo!==time)b.dataset.tempo=time;
      if(!shortcuts.hidden){
        const n=Number(b.dataset.touchSlot);
        const cell=shortcuts.children[n]||element(shortcuts,'span');
        if(cell.dataset.key!==id){
          cell.dataset.key=id;cell.replaceChildren();
          const glyph=b.querySelector('canvas');
          if(glyph){
            const icon=element(cell,'canvas');icon.width=icon.height=22;
            icon.getContext('2d').drawImage(glyph,0,0);
          }else element(cell,'small',b.textContent.slice(0,6));
          element(cell,'kbd','ABXY'[n]);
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
    if(gesture||slotButton||pick){e.stopImmediatePropagation();return}
    if(!aim.begin(state(),Number(b.dataset.touchSlot),prefs.assist))return;
    e.preventDefault();e.stopImmediatePropagation();b.setPointerCapture(e.pointerId);
    gesture={pointer:e.pointerId,x:e.clientX,y:e.clientY,b};
  },true);
  skills.addEventListener('pointermove',e=>{
    if(gesture?.pointer!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    gesture.abort=Math.hypot(dx,dy)>135;
    gesture.b.classList.toggle('cancelando',gesture.abort);
    if(!gesture.abort)aim.move(state(),dx/72,dy/72);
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
    clearDose();stopMotion();
    gesture?.b.classList.remove('cancelando');gesture=null;
    if(state()?.adv){
      aim.cancel(state());
      if(charge&&state().adv.chargingSkill===charge)state().adv.chargingSkill=null;
    }
    slotButton=charge=null;combo=false;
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
      if(slotButton||gesture)return;
      slotButton=cmd;
      if(!aim.begin(s,slot,prefs.assist)){
        const before=s.adv.chargingSkill;run('av:slot:'+slot);
        if(before!==s.adv.chargingSkill)charge=s.adv.chargingSkill;
      }
      return;
    }
    if(slotButton){if(cmd==='b')cancel();return}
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
    if(!on){focus.limpar();hint.hidden=shortcuts.hidden=true}
  }
  function disconnect(){
    if(padIndex!==null){reset();padIndex=null;last.clear();activate(false)}
  }
  let blurred=false,waitNeutral=false;
  function frame(now){
    if(playing()&&!document.hidden){
      if(now-lastHud>85){hud();lastHud=now}
      if(pick&&!pick.open&&now-pick.start>350)openWheel();
    }
    if(blurred||document.hidden)return;
    let pads;
    try{pads=navigator.getGamepads?.()}catch{return}
    const pad=pads&&Array.from(pads).find(p=>p?.connected!==false&&p?.buttons?.length>=16);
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
    if(curr.size||x||y||rx||ry)activate(true);
    if(!activePad)return;
    focus.atualizar();
    if(focus.ativo()&&Math.max(Math.abs(x),Math.abs(y))>.52)
      curr.add(Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down');
    combo=curr.has('rt');
    if(pick?.open&&curr.has(pick.source))wheelVector(rx||x,ry||y,.35);
    if(focus.ativo()||pick?.open)stopMotion();
    else if(playing()){
      const s=state();
      if(x||y||steering){world.steer(x,y);steering=!!(x||y)}
      if(s.scene==='cave'&&(rx||ry||rightActive||curr.has('lt'))){
        const precision=curr.has('lt');
        aim.stick(s,rx,ry,prefs.assist&&!precision);
        rightActive=!!(rx||ry);
      }
    }
    for(const cmd of last)if(!curr.has(cmd))press(cmd,false);
    for(const cmd of curr){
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
  window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===padIndex)disconnect()});
  function suspend(){
    if(document.activeElement?.tagName==='IFRAME'&&!document.hidden&&document.hasFocus())return;
    blurred=true;reset();last.clear();waitNeutral=padIndex!==null;
  }
  addEventListener('blur',suspend);addEventListener('focus',()=>{blurred=false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else blurred=false});
  for(const type of ['keydown','pointerdown'])addEventListener(type,e=>{
    if(activePad){cancel();activate(false)}
    if(type==='keydown'&&playing()&&!area()&&state().scene==='cave'&&!e.repeat){
      if(e.code==='KeyZ'||e.code==='KeyV')startDose(e.code==='KeyZ'?0:1,e.code);
      if(e.code==='KeyR')toggleLock();
    }
  },true);
  addEventListener('keyup',e=>endDose(e.code));
  function settings(body){
    const box=element(body,'div','','preferencias-pad');
    element(box,'p','Use o direcional ou o analógico para navegar. A confirma, B volta, LB/RB percorrem opções e X/Y rolam a página. Na fazenda, X abre ferramentas, LB/RB trocam a ferramenta e ↑/↓ mudam o insumo.');
    element(box,'p','Na caverna, segure RT e um botão de técnica, mire com o analógico direito e solte o botão. No toque, arraste e solte. Para cancelar, arraste até o botão ficar vermelho. Segure uma dose para escolher um dos seis atalhos. Z e V usam as doses e R trava a mira. A dose automática prioriza a poção média abaixo de 51% de vida. Escolha um atalho fixo para controlar o tamanho.');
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
    element(box,'h3','Botões durante o jogo');
    const selectors=buttons.map((cmd,i)=>choose(commands[i],buttons.map((v,j)=>[j,v.toUpperCase()]),prefs.bind.indexOf(cmd),v=>{
      const j=prefs.bind.indexOf(cmd);
      [prefs.bind[j],prefs.bind[v]]=[prefs.bind[v],cmd];
      selectors.forEach((sel,k)=>sel.value=prefs.bind.indexOf(buttons[k]));
    }));
    element(box,'button','Restaurar padrões').onclick=()=>{Object.assign(prefs,defaults());save();box.remove();settings(body)};
  }
  return {reset,cancel,settings,blocked};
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
 globalThis.ControlesCampanha={mount,drawUse};
})();
