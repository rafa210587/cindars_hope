/* O atlas usa as coordenadas normalizadas da cena e os objetivos do diário. */
(()=>{
  'use strict';
  const tr=(pt,en)=>globalThis.Idioma?.escolher(pt,en)??pt;
  const t=value=>globalThis.Idioma?.texto(value)??value;
  const cell=(x,y)=>String.fromCharCode(65+Math.min(7,Math.floor(y*8)))+(1+Math.min(9,Math.floor(x*10)));
  function local(s){
    if(s.scene==='cave')return 'cave:'+s.adv.run+':'+s.adv.floor;
    if(s.scene==='interior')return 'interior:'+s.house;
    if(s.scene==='farm'&&AnexosFazenda.dentro(s))return 'annex:'+s.village.anexo;
    return s.scene;
  }
  function name(id){
    if(id==='farm')return tr('Fazenda','Farm');
    if(id==='town')return 'Cindar’s Hope';
    const [area,place,floor]=id.split(':');
    if(area==='annex')return t(AnexosFazenda.planos[place]?.nome||'');
    if(area==='interior')return t(Aldeia.homeName(place));
    if(area==='cave')return tr('Caverna · andar ','Cave · floor ')+floor;
    return tr('Local desconhecido','Unknown location');
  }
  function waymark(page,p,kind){
    // O alvo permite caminhar até o objetivo pelo mesmo trajeto dos atalhos do mapa.
    const target=typeof p?.area==='string'?p.area:p?.npc?'npc:'+p.npc:undefined;
    return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{page,x:p.x,y:p.y,label:p.label,kind,target}:null;
  }
  function tracked(s,spots,selected){
    const id=selected||s.village?.trackedQuest;
    const entry=id&&Aldeia.journal(s,id)[0];
    if(!entry||entry.state!=='active')return null;
    const step=entry.objectives.find(o=>o.current<o.goal);
    const area=local(s);
    let region=null;
    function place(page,key,kind='area'){
      return waymark(page,Mundo.places[page]?.find(p=>p.area===key),kind);
    }
    function npc(id){
      const here=spots.find(p=>p.npc===id);
      if(here)return waymark(area,here,'exact');
      const plan=RotinasCidade.plan(s,id);
      if(plan?.place?.startsWith('House_'))return place('town','door:'+plan.place,'entrance');
      if(plan?.place==='farm')return place('farm','visitors');
      if(plan?.place==='town'){
        if(plan.route==='festival')return waymark('town',globalThis.BarracaFestival?.spot,'area');
        region='town';
      }
      return null;
    }
    function cave(depth){
      if(s.scene==='cave'&&depth!==s.adv.floor&&!s.adv.festivalMatch){
        const route=depth&&s.adv.floor>depth?'ascent':'descent';
        return waymark(area,spots.find(p=>p.area===route),'route');
      }
      return s.scene==='cave'?null:place('farm','>cave','route');
    }
    let pin;
    const q=AldeiaDados.story.find(q=>q.id===id),chain=AldeiaDados.chains.find(q=>q.id===id);
    if(!step){
      if(entry.group==='personal')pin=npc(entry.npc);
      else if(entry.group==='festival')pin=waymark('town',globalThis.BarracaFestival?.spot,'exact');
      else if(id.startsWith('zrix_hunt_'))pin=place('town','services','exact');
      return {entry,step,pin,region};
    }
    if(q?.talk&&!s.village.quests[id]?.spoken){
      if(['npc_vaelrion','npc_nymirian'].includes(q.talk)){
        const depth=q.depth||90;
        pin=s.scene==='cave'&&s.adv.floor===depth?waymark(area,spots.find(p=>p.area==='ascent'),'exact'):cave(depth);
      }else pin=npc(q.talk);
    }
    else if(['item_material_wood','item_material_stone','item_material_fiber'].includes(step.item)||['sq_nimble_2','sq_yael_2'].includes(id))pin=place('farm','forest');
    else if(step.item?.startsWith('item_crop_')||['Plant','Harvest'].includes(chain?.kind))pin=place('farm','plots');
    else if(id==='sq_gruta_2')pin=place('farm','water');
    else if(id==='quest_tools_for_the_town')pin=place('town','market');
    else if(id==='sq_pip_1'||id==='sq_pip_3'||id==='sq_tovin_1')pin=place('town','services','exact');
    else if(id==='sq_tovin_2')pin=npc('npc_yael');
    else if(id==='sq_tovin_3')pin=place('town','residents');
    else if(chain?.kind==='Talk')pin=npc(entry.npc);
    else if(step.item==='item_quest_ledger_page'){
      const house=['House_Archive','House_Registry','House_MarketHall'].find(h=>!s.village.quests[id]?.found?.[h]);
      pin=house&&place('town','door:'+house,'entrance');
    }
    else if(id==='mq_act3_03_the_quiet_priest')pin=npc('npc_corvus');
    else if(entry.group==='festival'){
      if(id.startsWith('fq_plantio'))pin=place('farm','plots');
      else if(id.startsWith('fq_luas')||id.startsWith('fq_vigilia'))pin=place('farm','shrine');
      else if(id.startsWith('fq_torneio')||id.startsWith('fq_caravana'))pin=waymark('town',Aldeia.festivalCheckpoint(s),'exact');
      else if(id.startsWith('fq_anonovo'))region='town';
      else pin=waymark('town',globalThis.BarracaFestival?.spot,'area');
    }
    else if(id==='quest_echo_from_the_cave'||q?.depth||chain?.kind==='Defeat'||chain?.kind==='Reach'||id.startsWith('zrix_hunt_')||/_ore$/.test(step.item||''))pin=cave(q?.depth);
    else if(q&&s.adv?.carried?.length&&id.includes('fragment'))pin=place('farm','shrine');
    return {entry,step,pin,region};
  }
  function mark(s,page,x,y){
    if(![local(s),'town','farm'].includes(page)||![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return false;
    s.mapDestination={page,x,y};return true;
  }
  function destination(s){
    const p=s.mapDestination;
    return typeof p?.page==='string'&&[p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)?p:null;
  }
  function show(body,s,page,spots,changePage,persist,walk,selected){
    const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
    const btn=(label,fn)=>{const b=el('button','',label);b.type='button';b.onclick=fn;return b;};
    const current=local(s),quest=tracked(s,spots,selected);
    const book=el('section','atlas-book'),chart=el('section','atlas-chart'),rail=el('aside','atlas-key');
    const head=el('header','atlas-head'),region=el('h3','',name(page)),tabs=el('nav','atlas-tabs');
    tabs.setAttribute('aria-label',tr('Regiões do mapa','Map regions'));
    for(const id of new Set([current,'farm','town'])){
      const b=btn(name(id),()=>changePage(id));b.setAttribute('aria-pressed',String(id===page));tabs.append(b);
    }
    head.append(region,tabs);chart.append(head);
    const frame=el('div','atlas-frame'),map=el('canvas','map-view');map.width=page==='town'?1250:1500;map.height=page==='town'?833:1000;
    map.setAttribute('aria-label',tr('Mapa de ','Map of ')+name(page));map.setAttribute('role','img');map.tabIndex=0;frame.append(map);
    const layer=el('div','atlas-markers');layer.setAttribute('aria-hidden','true');frame.append(layer);chart.append(frame);
    const cols=el('div','atlas-cols'),rows=el('div','atlas-rows');
    for(let i=0;i<10;i++)cols.append(el('span','',String(i+1)));
    for(const letter of 'ABCDEFGH')rows.append(el('span','',letter));
    layer.append(cols,rows);
    function marker(kind,p,label){
      const m=el('span','atlas-marker atlas-'+kind);m.dataset.mapMarker=kind;
      m.style.left=p.x*100+'%';m.style.top=p.y*100+'%';m.title=label;layer.append(m);return m;
    }
    if(page===current)marker('player',s,tr('Você está aqui','You are here'));
    if(quest?.pin?.page===page){
      if(quest.pin.kind==='area'){
        const zone=el('i','atlas-search-area');zone.style.left=quest.pin.x*100+'%';zone.style.top=quest.pin.y*100+'%';layer.append(zone);
      }
      marker('objective',quest.pin,t(quest.pin.label||quest.step?.name||quest.entry.name));
    }
    function card(kind,label){
      const c=el('section','atlas-card atlas-card-'+kind),h=el('h4','',label);
      c.append(h);rail.append(c);return c;
    }
    const player=card('player',tr('Você está aqui','You are here'));
    player.append(el('strong','',name(current)+' · '+cell(s.x,s.y)));
    const job=card('objective',selected&&!quest?.entry.tracked?tr('Missão selecionada','Selected quest'):tr('Missão acompanhada','Tracked quest'));job.id='atlas-objective';
    if(quest){
      job.append(el('strong','',t(quest.entry.name)));
      const step=quest.step;
      job.append(el('p','',step?t(step.name)+(step.goal>1?' · '+step.current+'/'+step.goal:''):tr('Pronta para entregar','Ready to turn in')));
      if(quest.pin){
        const type={area:tr('Área de busca','Search area'),route:tr('Acesso','Route'),entrance:tr('Entrada','Entrance'),exact:tr('Local','Location')}[quest.pin.kind];
        job.append(el('p','atlas-hint',type+' · '+t(quest.pin.label||name(quest.pin.page))));
        if(walk&&quest.pin.target&&quest.pin.page===current){
          const go=btn(tr('Caminhar até o objetivo','Walk to the objective'),()=>walk(quest.pin.target));go.id='atlas-walk-objective';job.append(go);
        }
        if(quest.pin.page!==page)job.append(btn(tr('Ver no mapa','Show on map'),()=>changePage(quest.pin.page)));
      }else if(quest.region){
        job.append(el('p','atlas-hint',tr('Região conhecida','Known region')+' · '+name(quest.region)));
        if(quest.region!==page)job.append(btn(tr('Ver região','Show region'),()=>changePage(quest.region)));
      }else job.append(el('p','atlas-hint',quest.step?tr('Local ainda desconhecido','Location not yet known'):tr('Consulte o diário para entregar.','See the journal to turn in.')));
    }else job.append(el('p','',tr('Escolha uma missão no diário.','Track a quest in the journal.')));
    const dest=card('destination',tr('Seu destino','Your destination'));dest.id='atlas-destination';
    const status=el('strong'),actions=el('div','atlas-actions'),pin=btn('',toggle),clear=btn(tr('Limpar','Clear'),()=>{delete s.mapDestination;placing=false;persist();redraw();});
    pin.id='atlas-pin';clear.id='atlas-clear';actions.append(pin,clear);dest.append(status,actions);
    const hint=el('p','atlas-hint'),jump=btn(tr('Ver destino','Show destination'),()=>changePage(s.mapDestination.page));
    dest.append(hint,jump);
    let placing=false,cursor=null;
    function toggle(){
      if(!placing)body.querySelector('[data-pad-cursor]')?.click();
      placing=!placing;cursor=placing?(page===current?{x:s.x,y:s.y}:{x:.5,y:.5}):null;
      redraw();
      if(placing){map.focus({preventScroll:true});map.scrollIntoView({block:'nearest'});}
    }
    function redraw(){
      const p=destination(s);const canJump=p&&[current,'farm','town'].includes(p.page);
      layer.querySelectorAll('.atlas-destination,.atlas-cursor').forEach(n=>n.remove());
      if(p?.page===page)marker('destination',p,tr('Destino','Destination'));
      if(cursor)marker('cursor',cursor,'');
      frame.classList.toggle('atlas-placing',placing);pin.setAttribute('aria-pressed',String(placing));
      pin.toggleAttribute('data-pad-cursor',placing);
      pin.textContent=placing?tr('Cancelar','Cancel'):p?tr('Mudar destino','Move marker'):tr('Marcar destino','Mark destination');
      clear.hidden=!p;jump.hidden=!canJump||p.page===page;
      status.textContent=p?name(p.page)+' · '+cell(p.x,p.y):tr('Nenhum destino marcado','No destination marked');
      hint.hidden=!placing;hint.textContent=tr('Toque no mapa ou use as setas e Enter. Controle · direcional, A confirma e B cancela.','Tap the map or use arrows and Enter. Gamepad · D-pad, A confirms and B cancels.');
    }
    function set(x,y){if(mark(s,page,x,y)){placing=false;cursor=null;persist();redraw();pin.focus({preventScroll:true});}}
    map.addEventListener('click',e=>{
      if(!placing)return;
      e.stopImmediatePropagation();const r=map.getBoundingClientRect();
      set(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)));
    });
    function move(dx,dy){
      cursor.x=Math.min(1,Math.max(0,cursor.x+dx*.05));
      cursor.y=Math.min(1,Math.max(0,cursor.y+dy*.05));redraw();
    }
    pin.addEventListener('padcursor',({detail:{cmd,step}})=>{
      if(step)move(...step);
      if(cmd==='a')set(cursor.x,cursor.y);
      if(cmd==='b'){toggle();pin.focus();}
    });
    map.addEventListener('keydown',e=>{
      if(!placing||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
      e.preventDefault();e.stopPropagation();cursor??=page===current?{x:s.x,y:s.y}:{x:.5,y:.5};
      if(e.key==='Enter'||e.key===' '){set(cursor.x,cursor.y);return;}
      move(({ArrowLeft:-1,ArrowRight:1}[e.key]||0),({ArrowUp:-1,ArrowDown:1}[e.key]||0));
    });
    redraw();book.append(chart,rail);body.append(book);return map;
  }
  const api={show,tracked,mark,destination,local,cell};globalThis.AtlasVaalara=api;
  if(typeof module!=='undefined')module.exports=api;
})();
