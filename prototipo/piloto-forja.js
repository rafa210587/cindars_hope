function montarForja(){
  const {slots,read,cost,set,mods,elementCost}=Mostruario;
  const tones={default:['Original','#ba884c'],wine:['Carmim','#b33a49'],ocean:['Safira','#358ad6'],pine:['Floresta','#43976b'],violet:['Ametista','#9952c3'],ivory:['Marfim','#e3d7bb']};
  const elements={none:'Normal',fire:'Fogo',frost:'Gelo',storm:'Raio',venom:'Veneno'};
  const fill=(sel,items,none)=>{
    const input=$(sel);
    if(none)input.add(new Option(none,''));
    for(const [id,info] of Object.entries(items))input.add(new Option((info.proposed?'✦ ':'')+info.name,id));
  };
  fill('#weaponList',slots.weapons);
  fill('#armor',slots.armor,'Roupa inicial');
  fill('#cape',slots.cape,'Sem capa');
  fill('#neck',slots.neck,'Sem colar');
  const refresh=()=>{sync();render()};
  $('#weaponList').onchange=e=>{
    cfg.id=e.target.value;
    if(!moves().includes(cfg.action))cfg.action=bow()?'shot':'light';
    $('#slot').value='weapons';start();refresh();
  };
  for(const key of ['armor','cape','neck'])$('#'+key).onchange=e=>{
    cfg[key]=e.target.value;
    if(key==='armor')cfg.suit=slots.armor[cfg.armor]?.style||'base';
    refresh();
  };
  function equipped(){
    return {weapons:cfg.id,armor:cfg.armor,cape:cfg.cape,neck:cfg.neck,
      shield:cfg.shield&&!twoHands()?(cfg.shieldType==='tower'?'item_shield_tower_steel':'item_shield_round_iron'):''};
  }
  function change(delta,element,runes){
    const id=equipped()[$('#slot').value],v=read(id);
    const oldTime=span();
    if(set(id,v.rank+delta,element??v.element,runes??v.runes)){
      elapsed*=span()/oldTime;refresh();
    }
  }
  $('#clearForge').onclick=()=>{const v=read(equipped()[$('#slot').value]);change(-v.rank,'none',[])};
  $('#slot').onchange=refresh;
  for(const b of $('#sparkLevels').children)b.onclick=()=>{
    const id=equipped()[$('#slot').value],v=read(id);
    change(Number(b.dataset.level)-cost(v));
  };
  $('#minus').onclick=()=>change(-1);$('#plus').onclick=()=>change(1);
  return ()=>{
    const item=slots.weapons[cfg.id];
    cfg.element=read(cfg.id).element;
    cfg.runes=read(cfg.id).runes||[];
    cfg.armorVariant=slots.armor[cfg.armor]?.variant||0;
    cfg.cloak=slots.cape[cfg.cape];cfg.pendant=slots.neck[cfg.neck];
    $('#weaponList').value=cfg.id;$('#armor').value=cfg.armor;
    $('#effects').textContent=[cfg.cloak,cfg.pendant].filter(Boolean).map(v=>v.effect).join(' · ');
    controls('#dye',Object.fromEntries(Object.keys(tones).map(k=>[k,''])),'dye');
    [...$('#dye').children].forEach((b,i)=>{
      const [label,color]=Object.values(tones)[i];b.title=label;b.setAttribute('aria-label',label);b.style.background=color;
    });
    const selector=$('#slot'),before=selector.value,active=equipped();
    selector.replaceChildren();
    for(const [key,id] of Object.entries(active))if(id){
      selector.add(new Option(slots[key][id].name+'   +'+cost(read(id)),key));
    }
    selector.value=active[before]?before:'weapons';
    const key=selector.value,id=active[key],v=read(id),total=cost(v);
    $('#sparkLevels').hidden=! (key==='weapons');
    $('#sparkLevels').style.display=key==='weapons'?'flex':'none';
    for(const b of $('#sparkLevels').children){
      const level=Number(b.dataset.level);
      b.disabled=level<total-v.rank;pressed(b,level===total);
      b.title='Ajustar reforços para +'+level+' mantendo encantamentos';
    }
    $('#upgrade').textContent='+'+total+' / 10 · '+v.rank+' reforços';
    $('#minus').disabled=!v.rank;$('#plus').disabled=total>=10;
    $('#elements').replaceChildren();
    for(const [element,label] of Object.entries(elements)){
      const b=document.createElement('button');b.textContent=label+(element==='none'?'':' · '+elementCost[element]);
      pressed(b,element===v.element);b.disabled=total-elementCost[v.element]+elementCost[element]>10;
      b.onclick=()=>change(0,element);$('#elements').append(b);
    }
    const runes=v.runes||[],weapon=key==='weapons';
    const box=$('#runes');box.replaceChildren();
    for(const [k,[price,name,offense,defense]] of Object.entries(mods)){
      const picked=runes.includes(k),b=document.createElement('button');
      b.textContent=name+' · '+price;b.title=weapon?offense:defense;
      pressed(b,picked);b.disabled=!picked&&price+total>10;
      b.onclick=()=>change(0,undefined,picked?runes.filter(x=>x!==k):[...runes,k]);
      box.append(b);
    }
    const effect=weapon?'dano':key==='armor'?'defesa':key==='shield'?'bloqueio':slots[key][id].effect.toLowerCase();
    $('#bonus').textContent=['+'+(v.rank*3)+'% de '+effect,
      v.element==='none'?'':(weapon?'Imbuir':'Resistência')+' · '+elements[v.element],
      ...runes.map(k=>mods[k][weapon?2:3])].filter(Boolean).join('  /  ');
    $('#meter').replaceChildren();
    for(const [amount,color] of [[v.rank,'#f1c579'],[elementCost[v.element],'#83d7ce'],[total-v.rank-elementCost[v.element],'#bc9bee'],[10-total,'#344847']]){
      for(let j=0;j<amount;j++){const tick=document.createElement('i');tick.style.background=color;$('#meter').append(tick)}
    }
    $('#hint').textContent+=' '+Tecnica.notes[Tecnica.family(cfg.id)];
    $('#clearForge').disabled=!total;
  };
}
