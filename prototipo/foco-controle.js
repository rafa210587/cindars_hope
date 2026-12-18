// O mesmo navegador de foco atende à campanha e aos dois painéis em iframe.
// Nenhum comando de navegação executa uma ação de combate diretamente.
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const tr=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
  const fields='button,summary,select,input:not([type=hidden]),textarea,video[controls],a[href],iframe';
  const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const controls=new Set([...Object.keys(directions),'a','b','x','y','lb','rb','lt','rt','view','start']);
  const embedded=parent!==window&&/\/(grimorio|companheiros)\.html$/.test(location.pathname);
  const style=document.createElement('style');
  style.textContent=`
    html [data-foco-pad]:focus{outline:3px solid #ffdc86!important;outline-offset:-3px!important;box-shadow:0 0 0 2px #372115,0 0 15px #ffb74e99!important;scroll-margin:6px}
    dialog.foco-pad{color:#ffe8ae;background:#152c2f;border:3px double #d4b578;box-shadow:0 4px 20px #000b;max-height:75vh;width:min(440px,86vw);padding:12px;overflow:auto}
    dialog.foco-pad::backdrop{background:#05090cc9}
    .foco-pad output{display:block;min-height:28px;padding:6px;position:sticky;top:-12px;z-index:1;color:#fff3ce;background:#102127;white-space:pre-wrap;max-height:15vh;overflow:auto;overflow-wrap:anywhere}
    .foco-pad button{display:block;text-align:left;width:100%;min-height:40px;background:#273e41;color:#ffe4aa;font:16px Georgia,serif;border:1px solid #5c6356;padding:8px;white-space:normal}
    .foco-pad .keys{display:grid;grid-template-columns:repeat(auto-fit,minmax(38px,1fr))}
    .foco-pad .keys button{text-align:center}
    .foco-pad button[aria-selected=true]{background:#6c482b}
  `;
  function visible(el){
    if(el.disabled||!el.getClientRects().length||el.closest('[hidden],[inert]')||getComputedStyle(el).visibility==='hidden')return false;
    for(let p=el.closest('details:not([open])');p;p=p.parentElement?.closest('details:not([open])')){
      if(!p.querySelector(':scope>summary')?.contains(el))return false;
    }
    return true;
  }
  // As setas percorrem a geometria da grade. LB/RB sempre alcançam todos os controles em ordem de leitura.
  function next(items,el,cmd){
    const index=items.indexOf(el);
    if(index<0)return items[0];
    const vector=directions[cmd];
    if(vector){
      const [dx,dy]=vector,r=el.getBoundingClientRect();
      let winner,cost=Infinity;
      for(const other of items){
        if(other===el)continue;
        const box=other.getBoundingClientRect();
        const x=(box.left+box.right-r.left-r.right)/2,y=(box.top+box.bottom-r.top-r.bottom)/2;
        const along=x*dx+y*dy;
        if(along<2)continue;
        const across=Math.abs(x*dy+y*dx);
        const score=along+across*2+across*across/along;
        if(score<cost){cost=score;winner=other;}
      }
      if(winner)return winner;
    }
    const step=['left','up','lb'].includes(cmd)?-1:1;
    return items[(index+step+items.length)%items.length];
  }
  function proximoTitulo(items,el,cmd){
    const slots=items.filter(b=>b.closest('#save-slots'));
    const selected=slots.find(b=>b.getAttribute('aria-pressed')==='true')||slots[0];
    const entry=items.includes($('start'))?$('start'):selected;
    if(!items.includes(el))return entry;
    if(cmd==='up'||cmd==='down'){
      const rows=[selected,...items.filter(b=>!slots.includes(b))].filter(Boolean);
      const index=rows.indexOf(slots.includes(el)?selected:el);
      return rows[(index+(cmd==='up'?-1:1)+rows.length)%rows.length];
    }
    if(slots.includes(el)&&(cmd==='left'||cmd==='right')){
      const offset=cmd==='left'?-1:1;
      return slots[(slots.indexOf(el)+offset+slots.length)%slots.length];
    }
    return next(items,el,cmd);
  }
  function change(field){
    field.dispatchEvent(new Event('input',{bubbles:true}));
    if(field.isConnected)field.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function adjust(field,step){
    const min=field.min!==''?Number(field.min):-Infinity,max=field.max!==''?Number(field.max):Infinity;
    const unit=field.step==='any'&&Number.isFinite(max-min)?(max-min)/100:Number(field.step)||1;
    const before=field.value;
    field.value=String(Math.max(min,Math.min(max,(Number(before)||0)+unit*step)));
    if(before!==field.value)change(field);
  }
  function criar({playing,area,back,open}){
    if(!style.isConnected)document.head.append(style);
    let dock=false,field=null,dialog=null,frame=null,frameReady=false,scope='',position=0;
    const section=()=>embedded?'book':area()||(!playing()?'title':dock?'dock':'');
    const ativo=()=>!!dialog||!!section();
    function list(){
      if(dialog)return [...dialog.querySelectorAll('button')].filter(visible);
      if(scope==='dock')return [...document.querySelectorAll('#tools button,#settings,#journal,#dismiss,#testBack,.calendar,#quest-hud')].filter(visible);
      const host=embedded?document:$(scope==='title'?'title':'panelBody');
      const items=[...host.querySelectorAll(fields)].filter(visible);
      if(scope==='market'){
        // Manter todos os comandos acessíveis, inclusive se o balcão estiver fechado.
        const priority=el=>Number(el.dataset.padPriority||0);
        items.sort((a,b)=>priority(b)-priority(a));
        // Um único desvio por edição. O próximo RB continua na lista das pilhas.
        const confirm=$('market-sell-confirm');
        if(items.includes(confirm)){
          const anchor=items.find(el=>el.hasAttribute('data-pad-receipt'));
          if(anchor){
            items.splice(items.indexOf(confirm),1);
            items.splice(items.indexOf(anchor)+1,0,confirm);
          }
        }
      }
      if(!items.length&&!embedded&&scope!=='title')items.push($('close'));
      return items;
    }
    function clear(){
      field?.removeAttribute('data-foco-pad');field=null;
    }
    function mark(el,items){
      clear();
      if(!el)return;
      field=el;position=items.indexOf(el);
      field.dataset.focoPad='';
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      if(embedded){
        const r=el.getBoundingClientRect();
        parent.postMessage({focoPainel:'pos',top:r.top,bottom:r.bottom},'*');
      }
    }
    function hideDock(){
      dock=false;
      if(matchMedia('(max-width:700px), (any-pointer:coarse) and (orientation:landscape)').matches)$('dockMenus').open=false;
    }
    function atualizar(){
      if(!embedded&&dock&&(!playing()||area()))hideDock();
      const now=section();
      if(now!==scope){
        clear();scope=now;position=0;frame=null;
        if(dialog)closeEditor();
      }
      if(!scope)return;
      if(frame&&!frame.isConnected)frame=null;
      if(dialog&&!dialog.origin.isConnected)closeEditor();
      if(field?.isConnected&&!field.disabled&&!field.closest('[hidden],[inert]'))return;
      const items=list(),active=document.activeElement;
      const same=field?.id&&$(field.id);
      if(scope==='market'&&!dialog&&(!field||field.id==='market-switch'||field.id==='market-wait')){
        const entry=items.find(el=>el.matches('.sale-stack input'))||items[0];
        if(entry){mark(entry,items);return;}
      }
      const first=scope==='title'&&items.includes($('start'))?$('start'):
        field?items[Math.min(position,items.length-1)]:items.find(el=>!el.hasAttribute('data-folio'))||items[0];
      mark(items.includes(active)?active:items.includes(same)?same:first,items);
    }
    function abrir(){
      if(embedded||!playing()||area())return;
      dock=true;$('dockMenus').open=true;
      atualizar();
      const items=list();
      if(!items.length){hideDock();open('menu');return;}
      mark(items.find(el=>el.closest('#tools'))||items[0],items);
    }
    function closeEditor(){
      if(!dialog)return;
      const {origin}=dialog;
      dialog.close();dialog.remove();dialog=null;clear();
      if(origin.isConnected&&scope===section()&&visible(origin))mark(origin,list());
    }
    function limpar(){
      if(frame)frame.contentWindow?.postMessage({focoComando:'sair'},'*');
      frame=null;
      if(dock)hideDock();
      closeEditor();clear();scope='';position=0;
    }
    function edit(origin){
      // Não disparar onchange ao navegar. Trocar um item ou equipá-lo exige confirmação explícita.
      dialog=document.createElement('dialog');dialog.className='foco-pad';dialog.origin=origin;
      dialog.setAttribute('aria-label',origin.getAttribute('aria-label')||tr('Escolher valor','Choose value'));
      dialog.oncancel=ev=>{ev.preventDefault();closeEditor();};
      // O atalho de fechar do jogo escuta o teclado na janela.
      dialog.onkeydown=ev=>ev.stopPropagation();
      function button(text,handler,parent=dialog){
        const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=handler;parent.append(b);return b;
      }
      let initial;
      if(origin.tagName==='SELECT'){
        for(const option of origin.options){
          if(option.hidden||option.disabled||option.closest('optgroup[disabled]'))continue;
          const label=option.closest('optgroup')?.label;
          const b=button((label?label+' · ':'')+option.text,()=>{
            closeEditor();
            if(origin.isConnected&&origin.selectedIndex!==option.index){origin.selectedIndex=option.index;change(origin);}
          });
          if(option.selected){initial=b;b.setAttribute('aria-selected','true');}
        }
      }else{
        const numeric=origin.type==='number',out=document.createElement('output'),keys=document.createElement('div');
        keys.className='keys';out.value=origin.value;dialog.append(out,keys);
        const text=numeric?'1234567890':'abcdefghijklmnopqrstuvwxyzáàãâçéêíóôõú0123456789.,!?-';
        for(const letter of text){
          button(letter,()=>{
            if(origin.maxLength>=0&&out.value.length>=origin.maxLength)return;
            out.value+=letter;out.scrollTop=out.scrollHeight;
          },keys);
        }
        if(!numeric)button(tr('Espaço','Space'),()=>{out.value+=' ';});
        button(tr('Apagar','Delete'),()=>{out.value=out.value.slice(0,-1);});
        button(tr('Limpar','Clear'),()=>{out.value='';});
        button(tr('Confirmar','Confirm'),()=>{
          closeEditor();
          if(!origin.isConnected)return;
          origin.value=origin.maxLength>=0?out.value.slice(0,origin.maxLength):out.value;
          change(origin);
        });
      }
      button(tr('Voltar','Back'),closeEditor);
      document.body.append(dialog);dialog.showModal();
      const items=list();mark(initial||items[0],items);
    }
    function exitPanel(){
      if(dialog){closeEditor();return;}
      if(embedded){limpar();parent.postMessage({focoPainel:'voltar'},'*');return;}
      if(dock){limpar();$('world').focus({preventScroll:true});return;}
      if(area())back();
      atualizar();
    }
    function activate(el){
      if(el.matches('[data-folio="skills"][aria-current=page]')&&$('grimorio')&&visible($('grimorio')))el=$('grimorio');
      if(el.matches('iframe')){
        frame=el;frameReady=false;frame.contentWindow?.postMessage({focoComando:'entrar'},'*');return;
      }
      if(el.matches('select,textarea,input[type=search],input[type=text],input:not([type]),input[type=number]')){edit(el);return;}
      if(el.matches('video')){
        if(el.paused)el.play().catch(()=>{});else el.pause();
        return;
      }
      if(dock)hideDock();
      el.click();
      atualizar();
    }
    function changeTab(step){
      if(dialog||dock||scope==='title')return;
      if(embedded){
        const schools=globalThis.Grimorio?.schools;
        const index=schools?.findIndex(tree=>tree.id===$('nav')?.querySelector('[aria-pressed=true]')?.dataset.school);
        if(index>=0){
          selectSkill(schools[(index+step+schools.length)%schools.length].rows[0][0]);
          mark($('nav').querySelector('[aria-pressed=true]'),list());
        }
        return;
      }
      const host=$('panelBody');
      const rail=host.querySelector('.folio-tabs')||host.querySelector('[role=tablist],.quest-tabs,.forge-tabs');
      if(!rail)return;
      const tabs=[...rail.querySelectorAll('button')].filter(visible);
      const active='[aria-current=page],[aria-pressed=true],[aria-selected=true]';
      const index=tabs.findIndex(b=>b.matches(active));
      if(index<0||tabs.length<2)return;
      const next=tabs[(index+step+tabs.length)%tabs.length];
      next.click();atualizar();
      const selected=next.isConnected?next:host.querySelector('.folio-tabs [aria-current=page],.quest-tabs [aria-pressed=true],[role=tablist] [aria-selected=true]');
      if(selected&&visible(selected))mark(selected,list());
    }
    function acao(cmd){
      if(!controls.has(cmd)||!ativo())return false;
      atualizar();
      if(!frame&&(cmd==='lt'||cmd==='rt')){changeTab(cmd==='lt'?-1:1);return true;}
      if(!embedded&&!dialog&&!frame&&(scope==='travel'||scope==='decor')){
        const target=$('panelBody').querySelector('[data-pad-cursor]');
        if(target){
          target.dispatchEvent(new CustomEvent('padcursor',{detail:{cmd,step:directions[cmd]}}));
          if(!target.hasAttribute('data-pad-cursor'))atualizar();
          return true;
        }
      }
      if(frame){
        if(!frameReady&&(cmd==='b'||cmd==='view'||cmd==='start')){frame=null;return true;}
        frame.contentWindow?.postMessage({focoComando:cmd},'*');
        return true;
      }
      if(cmd==='b'||cmd==='view'||cmd==='start'){
        if(dock&&cmd==='start'){limpar();open('menu');atualizar();}
        else exitPanel();
        return true;
      }
      if(cmd==='x'||cmd==='y'){
        const panel=dialog||(embedded?document.scrollingElement:scope==='title'?$('title'):$('panelBody'));
        const step=(cmd==='x'?-1:1)*Math.round(panel.clientHeight*.75);
        if(embedded&&!dialog)parent.postMessage({focoPainel:'pagina',step:Math.sign(step)},'*');
        else panel.scrollBy({top:step,behavior:'instant'});
        return true;
      }
      const items=list();
      if(!items.includes(field))mark(items[0],items);
      if(!field)return true;
      if(cmd==='a')activate(field);
      else if(scope==='title'&&!dialog)mark(proximoTitulo(items,field,cmd),items);
      else if((cmd==='left'||cmd==='right')&&field.matches('input[type=range],input[type=number]'))adjust(field,cmd==='left'?-1:1);
      else mark(next(items,field,cmd),items);
      return true;
    }
    if(!embedded){
      addEventListener('message',event=>{
        if(!frame?.isConnected||event.source!==frame.contentWindow||!area())return;
        const data=event.data;
        if(data?.focoPainel==='pronto'){
          frame.contentWindow.postMessage({focoComando:'entrar'},'*');
        }else if(data?.focoPainel==='voltar'){
          const target=frame;frame=null;mark(target,list());
        }else if(data?.focoPainel==='pos'&&Number.isFinite(data.top)&&Number.isFinite(data.bottom)){
          frameReady=true;
          // O grimório pode ser mais alto que a tela do jogo.
          const panel=$('panelBody'),rect=panel.getBoundingClientRect(),y=frame.getBoundingClientRect().top;
          if(y+data.top<rect.top)panel.scrollTop+=y+data.top-rect.top-6;
          else if(y+data.bottom>rect.bottom)panel.scrollTop+=y+data.bottom-rect.bottom+6;
        }else if(data?.focoPainel==='pagina'&&Math.abs(data.step)===1){
          const panel=$('panelBody');panel.scrollTop+=panel.clientHeight*.75*data.step;
        }
      });
    }
    return {abrir,ativo,acao,atualizar,limpar};
  }
  if(embedded){
    const child=criar({});
    // O grimório reconstrói os talentos depois de comprar e o treino troca a lista de itens.
    // Repor o foco só quando o nó anterior sair evita rolagem a cada quadro de animação.
    const observer=new MutationObserver(()=>{if(!document.querySelector('[data-foco-pad]'))child.atualizar();});
    addEventListener('message',event=>{
      if(event.source!==parent)return;
      const cmd=event.data?.focoComando;
      if(cmd==='entrar'){
        child.atualizar();observer.observe(document.body,{subtree:true,childList:true});
      }else if(cmd==='sair'){observer.disconnect();child.limpar();}
      else if(controls.has(cmd))child.acao(cmd);
      if(!document.querySelector('[data-foco-pad]'))observer.disconnect();
    });
    parent.postMessage({focoPainel:'pronto'},'*');
  }else globalThis.FocoControle={criar,proximoTitulo};
})();
