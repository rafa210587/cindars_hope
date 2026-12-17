// Índices físicos da Gamepad API. O menu usa sempre as atribuições originais.
globalThis.MapaControle=(()=>{
  const names=['A','B','X','Y','LB','RB','LT','RT','BACK','START','L3','R3','↑','↓','←','→'];
  const points=[[325,155],[360,121],[290,121],[325,87],[100,55],[320,55],[115,22],[305,22],
    [166,115],[254,115],[94,120],[265,199],[155,171],[155,227],[127,199],[183,199]];
  const shell=`<svg viewBox="0 0 420 335" aria-hidden="true">
    <defs>
      <linearGradient id="pad-case" x2="0" y2="1">
        <stop stop-color="#606966"/><stop offset=".43" stop-color="#383f40"/><stop offset="1" stop-color="#1e2326"/>
      </linearGradient>
      <radialGradient id="pad-rim"><stop offset=".67" stop-color="#0c0e10"/><stop offset=".92" stop-color="#262d30"/><stop offset="1" stop-color="#7a817c"/></radialGradient>
    </defs>
    <g fill="#161c1c" stroke="#979f91" stroke-width="1.5">
      <rect x="91" y="3" width="48" height="70" rx="14"/><rect x="281" y="3" width="48" height="70" rx="14"/>
      <path d="M48 95Q53 37 94 38L145 39 150 80H270L275 39 326 38Q367 37 372 95Z"/>
      <path fill="url(#pad-case)" d="M36 130Q52 61 100 68Q210 87 320 68Q368 61 384 130C409 211 428 321 380 323C348 326 328 253 300 251Q210 239 120 251C92 253 72 326 40 323C-8 321 11 211 36 130Z"/>
      <path fill="none" opacity=".3" d="M15 250Q50 177 104 196M405 250Q370 177 316 196"/>
      <circle cx="94" cy="120" r="44" fill="url(#pad-rim)"/><circle cx="265" cy="199" r="44" fill="url(#pad-rim)"/>
      <circle cx="155" cy="199" r="45" fill="#23292b"/>
      <path d="M141 158H169V185H196V213H169V240H141V213H114V185H141Z"/>
      <circle cx="210" cy="113" r="20" fill="#222a29" stroke="#c9af72"/>
      <path d="M210 96L214 108 224 113 214 117 210 130 206 117 196 113 206 108Z" fill="#e2c586" stroke="none"/>
    </g>
  </svg>`;
  function create(host,buttons,commands,prefs,save){
    function add(parent,tag,cls,text=''){
      const node=document.createElement(tag);
      node.className=cls;node.textContent=text;parent.append(node);return node;
    }
    const root=add(host,'section','pad-map');
    const title=add(root,'div','pad-line');
    add(title,'strong','','Mapa do controle');
    const status=add(title,'span','pad-status','Xbox · pressione um botão para conectar');
    const bar=add(root,'div','pad-line pad-message');
    const note=add(bar,'span','');note.setAttribute('role','status');
    const cancelButton=add(bar,'button','pad-cancel','Cancelar');
    const grid=add(root,'div','pad-grid');
    const left=add(grid,'div','pad-bank');
    const center=add(grid,'div','pad-center');
    const art=add(center,'div','pad-art');art.innerHTML=shell;
    add(center,'div','pad-axes','Esquerdo · mover     Direito · mirar');
    const right=add(grid,'div','pad-bank');
    const actions=[],caps=[],pins=[];
    let choice=-1,armed=false,deadline=0,device='',highlight=-1;
    const hint='Escolha uma ação e pressione o novo botão ou toque no desenho.';
    function select(i){
      highlight=i;
      for(let j=0;j<16;j++){
        const on=prefs.bind[j]===buttons[i];
        pins[j].classList.toggle('lit',on);
        actions[j].classList.toggle('chosen',j===i);
      }
    }
    function render(){
      for(let i=0;i<16;i++){
        const physical=prefs.bind.indexOf(buttons[i]);
        caps[i].textContent=names[physical];caps[i].dataset.pin=physical;
        pins[i].title=names[i]+' · '+commands[buttons.indexOf(prefs.bind[i])];
        pins[i].setAttribute('aria-label',pins[i].title);
      }
    }
    function finish(msg,i=-1){
      choice=-1;armed=false;root.classList.remove('listening');cancelButton.hidden=true;
      note.textContent=msg;select(i);
    }
    function cancel(){
      if(choice<0)return false;
      finish('Alteração cancelada. '+hint);return true;
    }
    function begin(i){
      choice=i;armed=false;deadline=performance.now()+15000;
      root.classList.add('listening');cancelButton.hidden=false;select(i);
      note.textContent=commands[i]+' · Aperte o botão desejado. Esc cancela.';
      bar.scrollIntoView({block:'nearest'});
    }
    function bind(index){
      if(choice<0){begin(buttons.indexOf(prefs.bind[index]));return;}
      const from=prefs.bind.indexOf(buttons[choice]),other=buttons.indexOf(prefs.bind[index]);
      [prefs.bind[from],prefs.bind[index]]=[prefs.bind[index],prefs.bind[from]];
      render();save();
      finish(commands[choice]+' → '+names[index]+(index===from?' · Sem alteração':'   ·   '+commands[other]+' → '+names[from]),choice);
    }
    cancelButton.onclick=cancel;
    for(const [i,[x,y]] of points.entries()){
      const pin=add(art,'button','pin',names[i]);pin.dataset.pin=i;pin.translate=false;
      pin.style.left=x/420*100+'%';pin.style.top=y/335*100+'%';
      pin.onclick=()=>bind(i);pins.push(pin);
    }
    for(const [bank,order] of [[left,[6,4,10,12,13,14,15,8]],[right,[7,5,3,2,1,0,11,9]]]){
      for(const i of order){
        const row=actions[i]=add(bank,'button','pad-action');
        row.dataset.action=buttons[i];add(row,'span','',commands[i]);
        caps[i]=add(row,'kbd','');caps[i].translate=false;
        row.onclick=()=>begin(i);
        row.onfocus=row.onpointerenter=()=>{if(choice<0&&highlight!==i)select(i)};
      }
    }
    const footer=add(root,'div','pad-line pad-foot');
    add(footer,'span','','Se o botão estiver ocupado, as ações trocam de lugar.');
    add(footer,'button','pad-restore','Restaurar botões').onclick=()=>{
      prefs.bind=[...buttons];render();save();finish('Botões restaurados. '+hint);
    };
    render();finish(hint);
    function poll(pad,now){
      const id=pad?pad.index+'|'+pad.id:'';
      if(id!==device){
        if(device)cancel();
        device=id;status.classList.toggle('online',!!pad);
        status.textContent=pad?(/xbox|xinput/i.test(pad.id)?'Xbox conectado':'Controle conectado · layout Xbox'):'Xbox · pressione um botão para conectar';
        status.title=pad?.id||'';
      }
      let pressed=-1;
      for(let i=0;i<16;i++){
        const b=pad?.buttons[i],on=!!b&&(b.pressed||b.value>.55);
        pins[i].classList.toggle('pressed',on);
        if(on&&pressed<0)pressed=i;
      }
      if(choice<0)return false;
      if(now>=deadline)cancel();
      else if(pressed<0)armed=true;
      else if(armed)bind(pressed);
      return true;
    }
    return {root,poll,cancel};
  }
  return {create};
})();
