// A mesma ficha alimenta o calendário jogável e a prévia de autoria.
(()=>{
  'use strict';
  const C=CalendarioVinculos,D=AldeiaDados;
  const layer={familia:'Family',amizade:'Friendship',amor:'Love',mentoria:'Mentorship',oficio:'Work',divida:'Debt',rivalidade:'Rivalry',segredo:'Secret',convivencia:'Close ties'};
  const festivalNames=['Planting Festival','Caravan Festival','Festival of Moons','Tournament Festival','Harvest Festival','Festival of Veils','Vigil Festival','New Year Festival'];
  const name=id=>D.people[id].name;
  const element=(tag,cls,text)=>{
    const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;
  };
  function button(text,fn,cls){
    const b=element('button',cls,text);b.type='button';b.onclick=fn;return b;
  }
  function portrait(id){
    const pic=element('img','av-face');pic.alt='';pic.src=RetratosFeicoes.rosto(id);return pic;
  }
  function mount(host,s,{walk,respond,icon,author=false,english=false,onSelect}={}){
    const root=element('section','av-book'),today=C.date(s.day);
    const en=author?english:globalThis.Idioma?.atual()==='en',t=(pt,eng)=>en?eng:pt,read=pair=>t(...pair);
    root.lang=en?'en':'pt-BR';root.translate=false;
    const festival=d=>en?festivalNames[Object.keys(D.festivals).indexOf(String(d.n))]:d.festival.name;
    const birth=id=>C.date(D.birthdays[id]);
    const dateText=d=>d.day+t(' de ',' ')+read(C.seasons[d.season])+' · '+(d.peak?t('Pico de ','Peak of '):t('Ciclo de ','Cycle of '))+read(C.moonNames[d.moon]);
    let year=today.year,season=today.season,selected=today.n,current=author?'npc_pip':null;
    function show(id,fromMap=false){
      current=id;render();
      if(!fromMap)root.querySelector('select,.av-title')?.focus({preventScroll:true});
      if(!fromMap||matchMedia('(max-width:960px)').matches)root.scrollIntoView({block:'start'});
    }
    function pages(host,entries){
      if(!entries.length)return;
      const view=element('div','av-leaf');
      view.setAttribute('aria-live','polite');host.append(view);
      view.append(entries[0]);
      if(entries.length===1)return;
      let currentPage=0;
      const nav=element('div','av-pager'),count=element('span');
      function turn(step){
        currentPage=(currentPage+step+entries.length)%entries.length;
        view.replaceChildren(entries[currentPage]);
        count.textContent=(currentPage+1)+' / '+entries.length;
      }
      nav.append(button(t('‹ Anterior','‹ Previous'),()=>turn(-1)),count,
        button(t('Próxima ›','Next ›'),()=>turn(1)));
      host.append(nav);turn(0);
    }
    function journal(ids){
      const id=current,p=C.profiles[id],v=s.village,S=DimensoesSociais;
      const found=S.discovery(v,id),profile=S.profiles[id];
      const book=element('div','av-paper'),top=element('div','av-turn');
      const cycle=n=>show(ids[(ids.indexOf(id)+n+ids.length)%ids.length]);
      const title=element('strong','av-title',name(id));
      root.querySelector('.av-nav').append(button(t('Ver todos','View all'),()=>gallery(ids),'av-all'));
      title.tabIndex=-1;
      book.dataset.person=id;
      for(const n of [-1,1]){
        const arrow=button(n<0?'‹':'›',()=>cycle(n));
        arrow.setAttribute('aria-label',n<0?t('Anterior','Previous'):t('Próximo','Next'));
        if(n<0)top.append(arrow,title);else top.append(arrow);
      }
      const head=element('div','av-person'),copy=element('div');
      copy.append(element('small','',t('ANIVERSÁRIO','BIRTHDAY')),element('b','',dateText(birth(id))));
      if(!found.met)copy.append(element('p','',t('Ainda não nos conhecemos.','We haven’t met yet.')));
      head.append(portrait(id),copy);
      const tabs=element('div','av-tabs'),page=element('div','av-page');
      book.append(top,head,tabs,page);root.append(book);
      const entries=[];
      function note(label,value,key){
        const item=element('article','av-note');
        item.append(element('strong','av-caption',label));
        if(value)item.append(element('p','av-value',value));
        if(key)item.append(element('blockquote','','“'+S.memory(v,id,key)+'”'));
        entries.push(item);return item;
      }
      function hint(text){page.append(element('p','av-hint',text));}
      function open(n){
        page.replaceChildren();entries.length=0;
        [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
        if(n===0){
          if(!found.met){
            hint(t('Sem anotações.','No notes yet.'));
            return;
          }
          if(found.role)note(t('Apresentação','Introduction'),'','role');
          if(found.color){
            const color=note(t('Cor favorita','Favourite colour'),read(p.color),'color');
            color.style.setProperty('--swatch',p.hex);color.classList.add('av-swatch');
          }
          if(found.goal)note(t('O que deseja','Wishes'),read(p.goal),'goal');
          if(found.inspiration)note(t('O que inspira','Inspiration'),read(p.inspiration),'inspiration');
          if(found.principle)note(t('O que valoriza','Values'),read(profile.principle),'principle');
          pages(page,entries);
          if(!page.children.length)hint(t('Sem anotações.','No notes yet.'));
        }else if(n===1){
          const headers=t(['Adora','Gosta de','Evita','Detesta'],['Loves','Likes','Avoids','Hates']);
          const hearsay=PistasMoradores.notes(v,id);
          const taste=k=>k==='item_fish_common'?t('peixe comum','common fish'):read(C.taste(k));
          for(const clue of hearsay){
            const item=element('article','av-note av-clue'),heading=element('div','av-present');
            const source=name(clue.who).replace(/^(Ancião|Padre|Ser) /,'').split(' ')[0];
            const caption=element('div');
            caption.append(element('strong','av-caption',headers[clue.kind]),element('p','av-value',taste(clue.subject)));
            if(icon&&clue.subject.startsWith('item_'))heading.append(icon(clue.subject));
            heading.append(caption);
            if(clue.confirmed)heading.append(element('small','av-confirmed',t('Confirmado','Confirmed')));
            const speech=element('div','av-speech'),words=element('div');
            words.append(element('strong','',source),element('blockquote','','“'+clue.quote+'”'));
            speech.append(portrait(clue.who),words);
            item.append(heading,speech);entries.push(item);
          }
          D.preferences[id].forEach((keys,i)=>{
            const all=i===1&&id==='npc_pip'?['item_fish_common',...keys]:keys;
            const list=all.filter(k=>found.tastes.includes(k)&&!hearsay.some(h=>h.confirmed&&h.tag===k)).map(taste);
            if(list.length)note(headers[i]+t(' · Confirmado',' · Confirmed'),list.join(', '));
          });
          pages(page,entries);
          if(!page.children.length)hint(t('Ouça os vizinhos ou dê um presente.','Listen to neighbours or give a gift.'));
        }else{
          const seen=new Set();
          for(const [a,b] of C.links(id)){
            const other=id===a?b:a;
            if(seen.has(other)||!C.profiles[other]||!S.together(v,id,other))continue;
            seen.add(other);
            const link=button('',()=>show(other),'av-known');
            const change=RelacoesMoradores.movimento(v,id,other);
            const caption=change>0?t('Mais próximos','Closer'):change<0?t('Há tensão','Tension'):t('Vistos juntos','Seen together');
            link.append(portrait(other),element('span','',name(other)),element('small','',caption));
            page.append(link);
          }
          if(!seen.size)hint(t('Observe os encontros na cidade.','Watch residents meet in town.'));
        }
      }
      t(['Anotações','Presentes','Vínculos'],['Notes','Gifts','Ties']).forEach((label,i)=>tabs.append(button(label,()=>open(i))));
      open(0);
    }
    function gallery(ids){
      const grid=element('div','av-gallery');
      for(const id of ids){
        const pick=button('',()=>show(id));pick.title=name(id);
        pick.append(portrait(id),element('span','',name(id).replace(/^(Ancião|Padre|Ser) /,'').split(' ')[0]));grid.append(pick);
      }
      root.querySelector('.av-paper').replaceChildren(grid);
      root.querySelector('.av-all').hidden=true;
    }
    function people(){
      const ids=[...C.roster].sort((a,b)=>name(a).localeCompare(name(b)));
      if(!author)return journal(ids);
      const menu=element('select','av-roster');
      menu.setAttribute('aria-label',t('Escolher morador','Select resident'));
      for(const id of ids){
        const o=element('option','',name(id));o.value=id;menu.append(o);
      }
      menu.value=current;menu.onchange=()=>show(menu.value);

      root.append(menu);
      const p=C.profiles[current],head=element('div','av-card'),copy=element('div');
      head.style.setProperty('--favorite',p.hex);
      const color=element('span','av-color',t('Cor favorita · ','Favourite colour · ')+read(p.color));
      copy.append(element('h3','',name(current)),element('b','av-date',dateText(birth(current))),element('p','',read(p.description)),color);
      head.append(portrait(current),copy);root.append(head);
      const traits=element('dl','av-traits');
      const row=(title,text)=>traits.append(element('dt','',title),element('dd','',text));
      row(t('Objetivo','Goal'),read(p.goal));row(t('Inspiração','Inspiration'),read(p.inspiration));
      const headers=t(['Adora','Gosta','Evita','Detesta'],['Loves','Likes','Avoids','Hates']);
      D.preferences[current].forEach((tags,i)=>{
        const values=tags.map(tag=>read(C.taste(tag)));
        if(current==='npc_pip'&&i===1)values.unshift(t('peixe comum em especial','especially common fish'));
        if(values.length)row(headers[i],values.join(', '));
      });
      root.append(traits);
      const branch=element('div','av-branch');
      const map=new Map();
      for(const [a,b,k,n,note] of C.links(current,author)){
        const id=current===a?b:a,tag=en?layer[k]:RelacoesMoradores.camadas[k]||'Convivência';
        if(!map.has(id))map.set(id,[]);
        const label=author?name(a)+' → '+name(b)+' · '+tag+' '+(n>0?'+':'')+n+' · '+note:tag;
        if(!map.get(id).includes(label))map.get(id).push(label);
      }
      for(const [a,b] of EncontrosMoradores.memories.discoveredLinks(s.village,current)){
        const id=current===a?b:a;
        if(!map.has(id))map.set(id,[t('Convivência','Acquaintance')]);
      }
      root.append(element('h4','',t('Vínculos de ','Ties of ')+name(current)));
      for(const [id,rows] of map){
        const go=!!C.profiles[id],link=go?button('',()=>show(id),'av-link'):element('div','av-link');
        const text=element('div');text.append(element('strong','',name(id)));
        for(const r of rows)text.append(element('small','',r));
        const points=EncontrosMoradores.bond(s,current,id);
        const tie=EncontrosMoradores.memories.witnessedTie(s.village,current,id);
        if(tie)text.append(element('small','av-accent',t(...tie)));
        else if(points)text.append(element('small','av-accent',t('Amizade pelos encontros +','Friendship from encounters +')+points));
        link.append(portrait(id),text);if(go)link.append(element('span','','›'));
        branch.append(link);
      }
      root.append(branch);
    }
    const I=globalThis.ConvitesMoradores;
    const visit=author?null:I.active(s);
    const stamp=n=>{
      const d=C.date(n);
      return d.day+t(' de ',' ')+read(C.seasons[d.season])+' · '+t('Ano ','Year ')+d.year;
    };
    const placeName=p=>p==='town'?t('Cidade','Town'):p==='farm'?t('Fazenda','Farm'):p?Idioma.texto(Aldeia.homeName(p)):'';
    function invitation(){
      if(!visit)return;
      const {id,r,card,start,end,now,late}=visit;
      const pending=r.state==='pending',ready=I.available(s.village,id);
      const letter=element('article','av-letter'),content=element('div'),buttons=element('div','av-responses');
      const plan=now?RotinasCidade.plan(s,id):RotinasCidade.basePlan({...s,day:r.day,hour:start,
        village:{...s.village,weather:Aldeia.climate(r.day)}},id);
      const title=pending?t('Convite de ','Invitation from '):t('Combinado com ','Plans with ');
      content.append(element('small','av-accent',title+name(id)),element('h3','',read(card.title)),
        element('p','',read(card.lines[r.phase])),element('b','av-date',stamp(r.day)+' · '+start+'h–'+end+'h'),
        element('small','',late?t('O horário passou.','The time has passed.'):!ready?t('Indisponível agora.','Unavailable now.'):placeName(plan.place)));
      if(!pending&&now&&ready){
        const here=s.scene==='interior'?s.house:s.scene;
        if(here===plan.place||here==='town'&&plan.place?.startsWith('House_'))
          buttons.append(button(t('Ir ao encontro','Walk to meeting'),()=>walk(id,plan.place)));
        content.append(element('small','',t('Fale com ','Talk to ')+name(id)+' · '+read(card.visit)));
      }
      for(const action of Aldeia.actions(s,'invites')){
        const move=action.id.startsWith('v:invites:move:');
        const b=button(action.label+(move?' · '+stamp(I.next(r.day)):''),()=>respond(action.id));
        b.dataset.response=action.id.split(':')[2];buttons.append(b);
      }
      letter.append(portrait(id),content,buttons);root.append(letter);
    }
    function history(){
      const log=Object.entries(s.village.invitations||{}).sort((a,b)=>b[1].sent-a[1].sent);
      if(!log.length)return;
      const list=element('section','av-history'),letters=[];
      list.append(element('h4','',t('Cartas recebidas','Letters received')));
      const states={declined:t('Recusado','Declined'),done:t('Encontro realizado','Met'),missed:t('Passou','Missed'),
        pending:t('Sem resposta','Awaiting reply'),accepted:t('Marcado','Booked'),cancelled:t('Cancelado','Cancelled')};
      for(const [id,r] of log){
        const entry=element('div','av-moment'),info=element('div');
        info.append(element('strong','',name(id)+' · '+read(I.cards[id].title)),element('small','',stamp(r.day)+' · '+states[r.state]));
        if(r.state==='done')info.append(element('p','',read(I.cards[id].result)));
        entry.append(info);letters.push(entry);
      }
      pages(list,letters);root.append(list);
    }
    function calendar(){
      if(!author)invitation();
      const yearStart=(year-1)*112;
      const years=element('div','av-years');
      for(const n of [today.year,today.year+1]){
        const b=button(t('Ano ','Year ')+n,()=>{
          year=n;
          const day=n===today.year?today:C.date(visit&&C.date(visit.r.day).year===n?visit.r.day:today.year*112+1);
          season=day.season;selected=day.n;render();
        });
        b.dataset.year=n;b.setAttribute('aria-pressed',year===n);years.append(b);
      }
      const socialEvents=element('div','av-dates');
      function select(n){selected=n;render();root.querySelector('[aria-pressed=true].av-day').focus({preventScroll:true});}

      const tabs=element('div','av-seasons');
      C.seasons.forEach((pair,i)=>{
        const b=button(read(pair),()=>{season=i;selected=i===today.season?today.n:i*28+1;render();});
        b.setAttribute('aria-pressed',i===season);tabs.append(b);
      });
      const grid=element('div','av-grid');
      for(let n=season*28+1;n<=season*28+28;n++){
        const d=C.date(yearStart+n),cell=button('',()=>select(n),'av-day');
        cell.dataset.moon=d.moon;cell.dataset.day=n;
        cell.setAttribute('aria-pressed',selected===n);
        if(year===today.year&&n===today.n&&!author)cell.setAttribute('aria-current','date');
        cell.append(element('span','',String(d.day)));
        const labels=[dateText(d)];
        if(d.peak)cell.append(element('i','av-orb'));
        if(d.birthday){
          cell.append(portrait(d.birthday));labels.push(name(d.birthday));
        }
        if(d.festival||d.social){
          const title=d.festival?festival(d):read(d.social.title);
          cell.append(element('b','av-star','✦'));labels.push(title);
          socialEvents.append(button(d.day+' · '+title,()=>select(n)));
        }
        if(visit?.r.day===yearStart+n){cell.append(element('b','av-star','✉'));labels.push(name(visit.id));}
        cell.title=labels.join(' · ');cell.setAttribute('aria-label',cell.title);grid.append(cell);
      }
      const d=C.date(yearStart+selected),day=element('div','av-detail');
      day.append(element('strong','',dateText(d)));
      if(d.festival){
        const e=C.events.find(e=>e.kind==='festival'&&e.when===d.festival.id);
        day.append(element('span','av-accent','✦ '+festival(d)));
        if(e&&(author||!EncontrosMoradores.absent(s.village,e.npc))){const [start,end]=C.windowFor(e);day.append(element('small','',name(e.npc)+' · '+start+'h–'+end+'h'));}
      }
      if(d.social){
        const e=d.social,[start,end]=e.hours;
        day.append(element('span','av-accent','✦ '+read(e.title)),element('small','',name(e.npc)+' · '+start+'h–'+end+'h'));
      }
      if(visit?.r.day===yearStart+selected)day.append(element('span','av-accent','✉ '+read(visit.card.title)+' · '+name(visit.id)));
      if(d.birthday)day.append(button(t('Aniversário de ','Birthday · ')+name(d.birthday)+' ›',()=>show(d.birthday),'av-birth'));
      const ids=C.roster.filter(id=>birth(id).season===season);
      const dates=element('div','av-dates');
      for(const id of ids)dates.append(button(birth(id).day+' · '+name(id),()=>show(id)));
      root.append(years,tabs,grid,day);
      const birthdays=()=>root.append(element('h4','',t('Aniversários','Birthdays')),dates);
      const agenda=()=>root.append(element('h4','',t('Festas e atividades','Festivals and activities')),socialEvents);
      if(author||year!==today.year){agenda();birthdays();return;}
      const events=C.today(s);
      root.append(element('h4','',t('Hoje em Vaalara','Today in Vaalara')));
      for(const e of events){
        const p=RotinasCidade.plan(s,e.npc),done=C.taken(s,e);
        const here=s.scene==='interior'?s.house:s.scene;
        const available=C.available(s,e);
        const canWalk=available&&(here===p.place||here==='town'&&p.place.startsWith('House_'));
        const [start,end]=C.windowFor(e);
        const entry=element('div','av-moment');
        const label=e.kind==='birthday'?read(e.title):name(e.npc)+' · '+read(e.title);
        const place=p.place==='town'?t('Cidade','Town'):p.place==='farm'?t('Fazenda','Farm'):p.place?Idioma.texto(Aldeia.homeName(p.place)):'';
        const windowLabel=start===20&&e.kind==='birthday'?'20h–02h':start+'h–'+end+'h';
        const info=element('div');
        info.append(element('strong','',label),element('small','',done?read(e.result):
          (available?place+' · ':'')+windowLabel));
        entry.append(info);
        if(!done&&canWalk)entry.append(button(t('Ir até lá','Walk there'),()=>walk(e.npc,p.place)));
        root.append(entry);
      }
      agenda();birthdays();history();
    }
    function render(){
      root.replaceChildren();root.classList.toggle('av-journal',!!current&&!author);
      const nav=element('div','av-nav');
      nav.append(element('h3','',current&&!author?t('Moradores','Residents'):current?t('Moradores','Residents'):t('Ano de Vaalara','Year of Vaalara')),
        button(current?t('Calendário','Calendar'):t('Diário de moradores','Residents’ journal'),()=>show(current?null:C.date(selected).birthday||'npc_pip')));
      root.append(nav);
      if(current)people();else calendar();
      onSelect?.(current);
    }
    render();host.append(root);return id=>show(id,true);
  }
  globalThis.AlmanaqueVaalara={mount};
})();
