/* Seleção em tempo real. O relógio, as permissões e o gasto continuam no jogo. */
globalThis.RodasCombate=(()=>{
  'use strict';
  let api,bar,wheel,center,detail,spell,session,labels=['1','2','3','4','Tab','Alt'],owner;
  const tr=(pt,en)=>Idioma.escolher(pt,en);
  const el=(tag,cls,parent)=>{const n=document.createElement(tag);n.className=cls;parent.append(n);return n};
  const text=(n,v)=>{if(n.textContent!==v)n.textContent=v};
  const keyName=id=>AventuraDados.skills[id]?.name||tr('Espaço livre','Empty slot');
  const periods=new Map();
  function skillList(s){
    return Aventura.prepared(s.adv).map((id,i)=>({id,name:keyName(id),cmd:'av:slot:'+i}));
  }
  function items(s){
    const supplies=new Map();
    for(const entry of skillList(s)){
      const item=entry.id&&Aventura.slotSupply(s,entry.id);
      if(item&&!supplies.has(item))supplies.set(item,entry);
    }
    const ids=new Set([...s.quick,...supplies.keys(),...Object.keys(s.bag)]);
    return [...ids].filter(id=>id&&s.bag[id]>0&&(supplies.has(id)||Mochila.consumable(id)))
      .slice(0,8).map(item=>({item,id:supplies.get(item)?.id,name:Mochila.nome(item),cmd:supplies.get(item)?.cmd||'pack:food:'+item}));
  }
  function paint(n,v,s){
    const key=v?.item||v?.id||'',change=n.dataset.icon!==key;
    if(change){
      n.dataset.icon=key;
      const art=n.querySelector('.ro-art');
      art.replaceChildren();
      if(v?.item)art.append(api.bagIcon(key));
      else if(key)art.append(IconesRoda.criar(key));
      else art.textContent='+';
    }
    const status=v?.id?Aventura.slotInfo(s,v.id):v?.item?Mochila.useInfo(s,key):{};
    const cd=status.remaining||0,prev=n._cooling;
    n._cooling=cd>0;
    let total=periods.get(key)||0;
    if(cd>total){total=cd;periods.set(key,cd)}
    if(!cd)periods.delete(key);
    const fraction=cd?cd/total:0;
    const art=n.querySelector('.ro-art');
    art.style.filter=cd?'grayscale('+fraction+') brightness('+(1-.65*fraction)+')':'';
    n.classList.toggle('ro-cooling',!!cd);
    n.classList.toggle('ro-linked',!!status.combo);
    n.classList.toggle('ro-block',!!status.blocked&&!cd);
    const hint=cd?tr('Em recarga','Recharging'):status.blocked||'';
    n.title=(v?.name||tr('Espaço livre','Empty slot'))+(hint?' · '+hint:'');
    text(n.querySelector('b'),v?.item?String(s.bag[key]||0):'');
    if(!change&&prev!==undefined&&prev!==n._cooling&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const frames=[{boxShadow:'inset 0 0 25px '+(cd?'#fff3c4':'#a8ffea'),filter:'brightness(2.2)'},{filter:'brightness(1)'}];
      n.animate(frames,{duration:cd?180:360});
      if(n._touch)n._touch.animate(frames,{duration:cd?180:360});
    }
    return hint;
  }
  function cell(parent,tag){
    const n=el(tag,'ro-cell',parent);
    el('span','ro-art',n);el('b','',n);return n;
  }
  function atualizar(){
    if(!api)return;
    const s=api.state();
    bar.hidden=!api.enabled();
    if(bar.hidden){cancelar();return}
    if(owner!==s.adv){periods.clear();owner=s.adv;cancelar()}
    const skills=skillList(s);
    for(let i=0;i<4;i++){
      const n=bar.children[i+1];
      n._touch=document.getElementById('touchSkills').children[i];
      paint(n,skills[i],s);
      const touch=n._touch?.querySelector('canvas');
      if(touch)touch.style.filter=n.querySelector('.ro-art').style.filter;
    }
    const id=s.adv.spell,base=Grimorio.fundamental(s.adv,id);
    paint(spell,{id,name:tr('Magia · ','Spell · ')+AventuraDados.spells[id].name+(base?' · '+'I'.repeat(base.rank):'')},s);
    spell.dataset.rank=base?'I'.repeat(base.rank):'';
    spell.classList.toggle('ro-choice',base?.rank===3&&!base.evolution);
    if(session){
      if(s.adv.floor!==session.floor){cancelar();return}
      for(let i=0;i<8;i++)session.hints[i]=paint(session.cells[i],session.list[i],s);
      describe();
    }
  }
  function describe(){
    const {list,index,kind,hints}=session,v=list[index];
    text(center,v?.name||(index<0?(kind==='items'?tr('Itens','Items'):tr('Habilidades','Skills')):tr('Espaço livre','Empty slot')));
    text(detail,index<0?tr('Centro cancela','Center cancels'):!v?.cmd||!v.id&&!v.item?'—':hints[index]||tr('Solte para usar','Release to use'));
  }
  function iniciar(kind,source){
    if(!api?.enabled()||session)return false;
    const s=api.state(),list=kind==='items'?items(s):skillList(s);
    session={kind,source,list,index:-1,hints:[],cells:[...wheel.querySelectorAll('.ro-cell')],floor:s.adv.floor};
    wheel.dataset.kind=kind;wheel.hidden=false;
    for(const n of session.cells){n.classList.remove('ro-selected');n._cooling=undefined}
    wheel.style.removeProperty('--angle');
    wheel.classList.remove('ro-aim');
    atualizar();
    const rect=wheel.getBoundingClientRect();
    Object.assign(session,{x:rect.left+rect.width/2,y:rect.top+rect.height/2,r:rect.width/2});
    return true;
  }
  function vetor(x,y){
    if(!session)return;
    const next=Math.hypot(x,y)<.31?-1:(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;
    if(next===session.index)return;
    session.cells[session.index]?.classList.remove('ro-selected');
    session.index=next;
    session.cells[next]?.classList.add('ro-selected');
    wheel.style.setProperty('--angle',next*45+'deg');
    wheel.classList.toggle('ro-aim',next>=0);
    describe();
  }
  function cancelar(){session=null;if(wheel)wheel.hidden=true}
  function soltar(source){
    if(!session||source!==session.source)return;
    const {list,index,floor}=session,v=list[index];
    cancelar();
    if(!api.enabled()||index<0||api.state().adv.floor!==floor)return;
    if(!v?.id&&!v?.item){api.toast(v?tr('Clique no + para equipar','Click + to equip'):tr('Sem item disponível','No item available'));return}
    const s=api.state();
    if(v.id&&Aventura.prepared(s.adv)[Number(v.cmd.split(':')[2])]!==v.id)return;
    if(v.item&&v.id&&Aventura.slotSupply(s,v.id)!==v.item)return;
    api.run(v.cmd);
  }
  function teclas(keys,magic='F'){
    labels=keys;
    if(bar)for(const [i,n] of [...bar.children].entries())text(n.querySelector('kbd'),i===6?magic:keys[i===0?4:i===5?5:i-1]);
  }
  function apontar(e){
    if(!session||session.source==='pad'||typeof session.source==='number'&&e.pointerId!==session.source)return;
    vetor((e.clientX-session.x)/session.r,(e.clientY-session.y)/session.r);
  }
  function montar(options){
    api=options;
    const stage=document.getElementById('stage');
    bar=el('div','ro-bar',stage);bar.hidden=true;
    wheel=el('div','ro-wheel',stage);wheel.hidden=true;
    el('div','ro-sector',wheel);
    for(let i=0;i<8;i++){
      const n=cell(wheel,'div'),a=i*Math.PI/4;
      n.style.left=(50+36*Math.sin(a))+'%';n.style.top=(50-36*Math.cos(a))+'%';
    }
    const hub=el('div','ro-hub',wheel);
    center=el('strong','',hub);detail=el('small','',hub);
    const button=(kind,title)=>{
      const n=el('button','ro-open ro-'+kind,bar);n.title=title;n.setAttribute('aria-label',title);
      if(kind==='items')n.append(api.bagIcon('item_consumable_potion_hp_small'));
      else for(let i=0;i<8;i++){const p=el('i','',n);p.style.transform='rotate('+i*45+'deg) translateY(-12px)'}
      el('kbd','',n);
      n.onpointerdown=e=>{
        if(e.button!==0||!iniciar(kind,e.pointerId))return;
        n.setPointerCapture(e.pointerId);e.preventDefault();
      };
      n.onpointerup=e=>soltar(e.pointerId);
      n.onlostpointercapture=e=>{if(session?.source===e.pointerId)cancelar()};
    };
    button('skills',tr('Roda de habilidades','Skill wheel'));
    for(let i=0;i<4;i++){
      const n=cell(bar,'button');el('kbd','',n);
      n.onclick=()=>{if(api.enabled()&&!session)api.state().adv.slots[i]?api.run('av:slot:'+i):api.prepare(i)};
    }
    button('items',tr('Roda de itens','Item wheel'));
    spell=cell(bar,'button');spell.classList.add('ro-spell');el('kbd','',spell);
    spell.onclick=()=>{if(api.enabled()&&!session)api.run('av:magic')};
    teclas(labels);
    addEventListener('pointermove',apontar,true);
    addEventListener('keydown',e=>{
      if(session&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancelar();return}
      if(!api.enabled()||e.ctrlKey||e.metaKey||e.altKey&&e.key!=='Alt'||!['Tab','Alt'].includes(e.key))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)iniciar(e.key==='Tab'?'skills':'items',e.key);
    },true);
    addEventListener('keyup',e=>{if(session?.source===e.key){e.preventDefault();soltar(e.key)}},true);
    addEventListener('blur',cancelar);addEventListener('resize',cancelar);
    document.addEventListener('visibilitychange',cancelar);
    atualizar();
  }
  return {montar,iniciar,vetor,soltar,cancelar,ativa:()=>!!session,atualizar,teclas};
})();
