(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const places=[
    ['Praça da fonte','town',634/1250,403/833],['Canteiros','farm',.396,.396],
    ['Entrada da mina','farm',.232,.164],['Píer do lago','farm',.663,.646],
    ['Casa da fazenda','farm',.685,.332],['Bosque de coleta','farm',.275,.539],
    ['Vale Sul','south',.38,.175],['Taverna · exterior','town',.166,.48],
    ['Oficinas da cidade','town',.756,.522],['Estrada da fazenda','town',.505,.914]
  ];
  const seasons=['Semeio','Brasa','Véu','Gelo'],weather=['Sol','Nublado','Chuva','Tempestade','Neve'];
  const days=[3,7,14,21,28];
  const colors=['#b0ce74','#ffc45e','#e08555','#a2d5ed'];
  const lights=['#94a5b8','#b3fbff','#ff715c','#9660ed','#f7ae86'];
  const info=[
    'Dia comum, sem bônus lunar. Use esta luz como referência para comparar as estações.',
    'Luz prateada. As plantas regadas ganham um dia extra de crescimento ao amanhecer.',
    'Céu rubro e brasas ao vento. A colheita pode desenvolver mutações de até 6× o valor base.',
    'Névoa violeta e sombras. A lavoura pode sofrer uma incursão após a primeira estação.',
    'As três luzes se encontram. A especialidade da estação recebe 25% de bônus na feira.'
  ];
  const param=new URLSearchParams(location.search);
  const read=(key,n,max)=>param.has(key)&&/^\d+$/.test(param.get(key))&&Number(param.get(key))<=max?Number(param.get(key)):n;
  const views=['a','b'].map((key,i)=>({
    season:read(key+'s',i?1:2,3),moon:read(key+'m',i?2:1,4),
    hour:read(key+'h',21,23),weather:read(key+'w',0,4)
  }));
  let side=read('side',1,1),place=read('p',0,places.length-1);
  const scenes=[],mounted=[],noop=()=>{};
  el('compare').checked=param.get('compare')!=='0';
  el('split').value=read('cut',50,100);
  const clock=h=>String(h).padStart(2,'0')+'h';
  function scene(view){
    const [,where,x,y]=places[place],s=Estado.novo(),v=s.village;
    s.day=v.lastDay=view.season*28+days[view.moon];
    s.intro=-1;s.tutorial=false;s.hour=view.hour;s.x=x;s.y=y;
    s.scene=where==='town'?'town':'farm';
    v.weather=weather[view.weather];v.farmArea=where==='south'?'south':'farm';
    s.adv.world=19;
    if(where==='south')for(const id of ['mill','shed','stable','pond']){
      v.buildingLevels[id]=1;v.homesBuilt.push(id);
    }
    const crops=[['wheat','carrot'],['sunpepper','brigandini_grape'],['vale_pumpkin','moonbean'],['frost_turnip','snow_radish','winter_leek','ember_berry']][view.season];
    for(const [i,p] of v.plots.entries()){
      p.seed='item_seed_'+crops[i%crops.length];p.age=Aldeia.cropDays(p.seed);
      p.tilled=true;p.watered=true;
      if(view.moon===2&&i<3)p.mutation=i+1;
    }
    return s;
  }
  function setSplit(){
    el('stage').style.setProperty('--cut',el('split').value+'%');
    el('split').setAttribute('aria-valuetext',el('split').value+'% de A');
  }
  function visibleRange(i){
    if(!el('compare').checked)return null;
    const cut=Number(el('split').value)/100;
    return i?[cut,1]:[0,cut];
  }
  function render(){
    const both=el('compare').checked;
    for(const id of ['line','split','hint'])el(id).hidden=!both;
    el('place').value=place;
    el('weather').options[0].textContent=views[side].hour>=18||views[side].hour<6?'Céu limpo':'Sol';
    for(const field of ['hour','weather'])el(field).value=views[side][field];
    for(const id of ['sides','moon','season']){
      [...el(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(id==='sides'?side:views[side][id]))));
    }
    el('notes').replaceChildren();
    for(const [i,v] of views.entries()){
      const active=both||side===i,id=i?'b':'a',canvas=el(i?'right':'left');
      el(id).hidden=canvas.hidden=!active;
      if(!active){mounted[i]?.stop();mounted[i]=null;continue;}
      const key=[place,v.season,v.moon,v.weather,v.hour].join('/');
      if(canvas.dataset.key!==key){scenes[i]=scene(v);canvas.dataset.key=key;}
      mounted[i]??=Mundo.mount(canvas,{state:()=>scenes[i],visibleRange:()=>visibleRange(i),blocked:()=>true,near:noop,save:noop,open:noop,travel:noop,notice:noop,action:noop,atStation:noop});
      const name=CicloLunar.name(days[v.moon])||'Sem pico',tag=id.toUpperCase()+' · ';
      el(id).textContent=tag+seasons[v.season]+' · '+name+' · '+clock(v.hour);
      const note=document.createElement('div'),heading=document.createElement('b');
      heading.textContent=tag+'Dia '+days[v.moon]+' de '+seasons[v.season]+' · '+(v.weather===0&&(v.hour>=18||v.hour<6)?'Céu limpo':weather[v.weather]);
      const pct=Math.round((CicloLunar.pursuit(days[v.moon])-1)*100);
      note.append(heading,info[v.moon]+(v.moon&&v.hour>=6&&v.hour<18?' O luar começa às 18h.':'')+
        (place===2?' Perseguição na caverna '+(pct>0?'+':'')+pct+'%.':''));
      el('notes').append(note);
    }
    el('left').style.clipPath=both?'':'none';
    setSplit();
  }
  function options(id,labels,onChange){
    labels.forEach((label,i)=>el(id).add(new Option(label,i)));
    el(id).onchange=()=>{onChange(+el(id).value);render();};
  }
  function choices(id,names,tones,onClick){
    names.forEach((name,i)=>{
      const b=document.createElement('button');
      if(tones){const icon=document.createElement('i');icon.style.setProperty('--tone',tones[i]);b.append(icon);}
      b.append(name);
      if(id==='moon'){const day=document.createElement('span');day.textContent='D'+days[i];b.append(day);}
      b.onclick=()=>{onClick(i);render();};
      el(id).append(b);
    });
  }
  async function boot(){
    // Reutiliza a ordem das dependências do jogo. Sem o controlador da campanha, não há autosave.
    const response=await fetch('index.html');
    if(!response.ok)throw Error('Jogo indisponível');
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');
    await Promise.all([...doc.querySelectorAll('script[src]')].filter(s=>!/^(?:app|foco-controle|mira-controle|controles-campanha)\.js(?:\?|$)/.test(s.getAttribute('src'))).map(s=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.async=false;script.src=s.getAttribute('src');
      script.onload=resolve;script.onerror=()=>reject(Error(script.src));document.head.append(script);
    })));
    options('place',places.map(p=>p[0]),n=>place=n);
    options('hour',Array.from({length:24},(_,i)=>clock(i)+'00'),n=>views[side].hour=n);
    options('weather',weather,n=>views[side].weather=n);
    choices('sides',['Editar A','Editar B'],null,n=>side=n);
    choices('season',seasons,colors,n=>views[side].season=n);
    choices('moon',days.map(d=>CicloLunar.name(d)||'Sem pico'),lights,n=>views[side].moon=n);
    for(const [id,step] of [['prev',-1],['next',1]])el(id).onclick=()=>{place=(place+places.length+step)%places.length;render();};
    el('compare').onchange=render;
    el('split').oninput=setSplit;
    el('full').onclick=()=>el('stage').requestFullscreen();
    if(!document.fullscreenEnabled)el('full').hidden=true;
    el('link').onclick=async()=>{
      const url=new URL(location.href);
      url.search=new URLSearchParams({p:place,side,cut:el('split').value,compare:+el('compare').checked});
      views.forEach((v,i)=>{for(const k in v)url.searchParams.set((i?'b':'a')+k[0],v[k]);});
      try{await navigator.clipboard.writeText(url.href);el('link').textContent='Copiado';setTimeout(()=>el('link').textContent='Copiar link',1800);}
      catch{prompt('Link para esta comparação',url.href);}
    };
    render();el('loading').hidden=true;
  }
  boot().catch(error=>{el('loading').textContent='Não foi possível abrir as cenas. Recarregue a página pelo servidor do jogo.';console.error(error);});
})();
