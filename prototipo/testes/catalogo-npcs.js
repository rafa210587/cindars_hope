'use strict';
(async()=>{
  const $=id=>document.getElementById(id), H=HabitantesAnimados, profiles=RotinasCidade.profiles;
  const keys=Object.keys(profiles),art={},move=$('move'),phase=$('phase'),large=$('large');
  const names=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'];
  const emotes={walk:'Caminhar',idle:'Repousar',greet:'Cumprimentar',guard:'Vigiar',examine:'Examinar',tend:'Cuidar',cook:'Cozinhar',craft:'Fabricar',read:'Ler',trade:'Negociar',listen:'Escutar',play:'Tocar',fish:'Pescar',pray:'Rezar',deliver:'Entregar',sleep:'Dormir'};
  const jobs=['Semear','Regar','Colher','Cortar lenha','Pescar na fazenda','Alimentar animais','Artesanato','Organizar','Minerar','Espada','Arco','Cajado'];
  const group=(name,items)=>{
    const g=document.createElement('optgroup');g.label=name;
    for(const [value,label] of items)g.append(new Option(label,value));
    move.append(g);
  };
  group('Movimentos e rotinas',Object.entries(emotes));
  const tasks=jobs.map((label,j)=>['job'+j,label]);
  group('Fazenda',tasks.slice(0,9));group('Combate',tasks.slice(9));
  const label=k=>GrupoCampanha.create(k).fullName;
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const buttons=new Map(),views=[],small=['L','SE','S','SO','O','NO','N','NE'];
  const hash=location.hash.slice(1).split('/');
  let key=keys.find(k=>k===hash[0])||keys[0],dir=Number(hash[2])>=0&&Number(hash[2])<8&&Number.isInteger(+hash[2])?+hash[2]:1;
  if(Array.from(move.options).some(o=>o.value===hash[1]))move.value=hash[1];
  let study=new URLSearchParams(location.search).get('estudo')!=='0';
  const studyFor=(k,id)=>study&&k==='npc_sael'&&['idle','walk','fish'].includes(id);
  $('study').onclick=()=>{
    study=!study;
    const url=new URL(location.href);
    if(study)url.searchParams.set('estudo','1');else url.searchParams.set('estudo','0');
    history.replaceState(null,'',url);render();
  };
  let filtered=keys,playing=true,tour=false,elapsed=0,tourTime=0,cycle=1,frames=20,job,fixed,angle;
  await Promise.all(['personagem',...keys.concat('oficios').map(k=>'habitantes/'+k)].map(async id=>{
    const img=new Image(),url='arte/'+id+'.png';img.src=url;await img.decode();art[url]=img;
  }));
  await Promise.all([MoveisVale.bedding,MoveisVale.sheet,MoveisVale.dining].map(img=>img.decode()));
  function button(parent,text,click,title=text){
    const b=document.createElement('button');b.textContent=text;b.title=title;b.setAttribute('aria-label',title);
    b.onclick=click;parent.append(b);return b;
  }
  function canvas(b,w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;b.prepend(c);return c;
  }
  function draw(c,k,id,i,t,z,base=.79,preview=true){
    const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
    g.save();g.imageSmoothingEnabled=false;
    g.translate(Math.round(c.width/2),Math.round(c.height*base));g.scale(z,z);
    const task=id.startsWith('job')?+id.slice(3):undefined;
    if(task==null&&id!=='sleep'){
      g.fillStyle='#13292044';g.beginPath();g.ellipse(0,0,12,3,0,0,7);g.fill();
    }
    desenharMorador(g,art,{key:k,id,job:task,study:preview?studyFor(k,id):undefined},t,i);
    g.restore();
  }
  for(const k of keys){
    const short=k==='npc_nymiriano'?'Nymiriano':k==='npc_vaalara_wanderer_01'?'Peregrino':k[4].toUpperCase()+k.slice(5);
    const b=button($('list'),short,()=>select(k),label(k));
    buttons.set(k,b);draw(canvas(b,82,80),k,'idle',1,0,1.16,.91,false);
  }
  for(let i=0;i<8;i++){
    const b=button($('views'),small[i],()=>direction(i),names[i]);
    views.push({b,c:canvas(b,128,100)});
  }
  const notice=document.createElement('span');$('views').append(notice);
  let comparing=new URLSearchParams(location.search).has('comparar');
  $('compare').onclick=()=>{comparing=!comparing;render()};
  function compareWalk(z){
    const g=large.getContext('2d'),w=large.width,h=large.height;
    const t=elapsed*profiles[key].speed,{frame,flip}=H.gait(key,angle,t);
    const sprite=art['arte/habitantes/'+key+'.png'],size=H.porte(key,'town');
    const foot=Math.round(h*.8),mid=Math.round(w/2);
    z=Math.min(z,w/145,(foot-40)/size);
    if(z<=0)return;
    g.clearRect(0,0,w,h);
    g.save();g.imageSmoothingEnabled=false;
    g.font='bold 13px system-ui';g.textAlign='center';
    for(const [j,title] of ['Original',studyFor(key,'walk')?'Por camadas':key==='npc_sael'?'Versão anterior':'Articulado'].entries()){
      const x=Math.round((j+.5)*mid);
      g.fillStyle='#132920';g.fillText(title,x,h-9);
      g.save();g.translate(x,foot);g.scale(z,z);
      if(j===0){
        if(flip)g.scale(-1,1);
        g.scale(size/96,size/96);
        g.drawImage(sprite,frame%5*96,Math.floor(frame/5)*96,96,96,-48,-93,96,96);
      }else desenharMorador(g,art,{key,id:'walk',study:studyFor(key,'walk')},elapsed,angle);
      g.restore();
      g.fillStyle='#102b3655';g.fillRect(x,40,1,Math.max(0,foot-40));
    }
    // Guias do peito e quadril do manequim, sem redimensionar o resultado para igualá-lo à fonte.
    const actor=H.body(key,'npc',{dx:Math.cos(angle*Math.PI/4),dy:Math.sin(angle*Math.PI/4),moving:true,distance:t},size,elapsed);
    if(studyFor(key,'walk'))actor.previewRig={study:SaelCamadas};
    const {opt,frame:step,height,lift}=ElencoArticulado.options(actor,null,sprite,url=>art[url]);
    const pose=Piloto.pose(opt,step),factor=height*size/72;
    g.fillStyle='#102b36ab';g.fillRect(0,foot,w,1);
    g.setLineDash([5,5]);g.strokeStyle='#f5dfa299';
    for(const joint of key==="npc_brumdar"?[]:[pose.chest,pose.hip]){
      const y=Math.round(foot+(joint[1]-lift)*factor*z)+.5;
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
    }
    g.restore();
  }
  function render(){
    $('study').hidden=key!=='npc_sael'||!['walk','idle','fish'].includes(move.value);
    $('study').classList.toggle('active',study);
    $('study').setAttribute('aria-pressed',String(study));
    $('compare').hidden=move.value!=='walk';
    $('compare').classList.toggle('active',comparing);
    $('compare').setAttribute('aria-pressed',String(comparing));
    const combat=job>=9;
    const n=Math.min(frames-1,Math.floor(elapsed/cycle*frames));
    const z=Math.min(large.height/(combat?161:fixed?87:move.value==='sleep'?119:84),large.width/(combat?198:130));
    if(comparing&&move.value==="walk")compareWalk(z);
    else draw(large,key,move.value,angle,elapsed,z,combat?.65:fixed?.72:.81);
    if(!fixed)views.forEach(({c},i)=>draw(c,key,move.value,i,elapsed,combat?.62:1.33,combat?.65:.84));
    phase.value=n;$('counter').value=(n+1)+' / '+frames;
  }
  function resize(){
    large.width=Math.max(1,large.clientWidth);large.height=Math.max(1,large.clientHeight);render();
  }
  function direction(i){
    dir=i;angle=fixed?(job==null?2:1):i;
    $('angle').textContent=names[angle]+' · '+move.selectedOptions[0].text;
    views.forEach(({b},j)=>b.classList.toggle('active',i===j));
    history.replaceState(null,'',location.href.split('#')[0]+'#'+key+'/'+move.value+'/'+dir);
    render();
  }
  function action(id,keep=false){
    const progress=keep?elapsed/cycle:0;
    move.value=id;job=id.startsWith('job')?+id.slice(3):undefined;
    fixed=id==='sleep'||job<9;
    cycle=job>=9?1.45:job===6?(OficioVisual.actions.skill_crafting_quick_repair.end+650)/1000:
      job===4?2.25:job<9?1.7:id==='walk'?20/profiles[key].speed:id==='idle'?ElencoArticulado.cast[key.slice(4)][3]:H.period(id);
    frames=id==='walk'?20:Math.ceil(cycle*24);phase.max=frames-1;elapsed=progress*cycle;
    views.forEach(({b})=>b.hidden=fixed);
    $('views').classList.toggle('single',fixed);notice.hidden=!fixed;
    notice.textContent=id==='sleep'?'Vista fixa da cama':'Vista fixa de trabalho na fazenda';
    for(const b of $('quick').children)b.classList.toggle('active',b.dataset.id===id);
    direction(dir);
  }
  function select(k){
    key=k;tourTime=0;
    $('name').textContent=label(k);$('position').textContent='Morador '+String(keys.indexOf(k)+1).padStart(2,'0')+' / '+keys.length;
    buttons.forEach((b,id)=>b.classList.toggle('active',id===k));
    const b=buttons.get(k),list=$('list');
    if(!b.hidden){
      const r=b.getBoundingClientRect(),l=list.getBoundingClientRect();
      if(r.bottom>l.bottom||r.top<l.top)list.scrollTop+=r.top-l.top-(l.height-r.height)/2;
      if(r.right>l.right||r.left<l.left)list.scrollLeft+=r.left-l.left-(l.width-r.width)/2;
    }
    $('quick').replaceChildren();
    for(const id of new Set(['walk','idle',profiles[k].work[0],profiles[k].after[0],'greet','sleep'])){
      if(emotes[id])button($('quick'),emotes[id],()=>action(id)).dataset.id=id;
    }
    action(move.value,true);
  }
  function skip(n){
    if(filtered.length)select(filtered[(filtered.indexOf(key)+n+filtered.length)%filtered.length]);
  }
  function step(n){action(move.options[(move.selectedIndex+n+move.length)%move.length].value)}
  function play(on){playing=on;$('play').textContent=on?'Pausar':'Reproduzir'}
  function seek(n){play(false);elapsed=(Number(n)+frames)%frames*cycle/frames+1e-7;render()}
  function filter(){
    const s=normalize($('search').value.trim());
    filtered=keys.filter(k=>normalize(k+' '+label(k)+(k==='npc_vaalara_wanderer_01'?' andarilho':'')).includes(s));
    buttons.forEach((b,k)=>b.hidden=!filtered.includes(k));
    $('total').textContent=filtered.length+' / '+keys.length;
    $('back').disabled=$('next').disabled=filtered.length<2;
    if(filtered.length)select(filtered.includes(key)?key:filtered[0]);
  }
  $('search').oninput=filter;$('back').onclick=()=>skip(-1);$('next').onclick=()=>skip(1);
  move.onchange=()=>{action(move.value);move.blur()};$('prevMove').onclick=()=>step(-1);$('nextMove').onclick=()=>step(1);
  $('play').onclick=()=>play(!playing);phase.oninput=()=>seek(phase.value);
  $('nextFrame').onclick=()=>seek(+phase.value+1);$('prevFrame').onclick=()=>seek(+phase.value-1);
  $('tour').onclick=()=>{tour=!tour;tourTime=0;$('tour').classList.toggle('active',tour);$('tour').textContent=tour?'Parar passeio':'Passeio';if(tour)play(true)};
  let palette=0;
  $('bg').onclick=()=>{$('stage').className=['','dark','light'][++palette%3]};
  document.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return;
    const f={ArrowLeft:()=>skip(-1),ArrowRight:()=>skip(1),ArrowUp:()=>step(-1),ArrowDown:()=>step(1),' ':()=>play(!playing),',':()=>seek(+phase.value-1),'.':()=>seek(+phase.value+1)}[e.key];
    if(f){e.preventDefault();f()}else if(!fixed&&/^[1-8]$/.test(e.key))direction(+e.key-1);
  };
  let start;
  large.onpointerdown=e=>start=e.clientX;
  large.onpointerup=e=>{if(start!=null&&Math.abs(e.clientX-start)>42)skip(e.clientX<start?1:-1);start=null};
  $('status').hidden=true;document.querySelector('.layout').hidden=false;
  filter();resize();new ResizeObserver(resize).observe(large);
  let last=performance.now();
  function tick(now){
    const dt=Math.min(.12,(now-last)/1000);
    if(dt>=1/40){
      last=now;
      if(playing){
        elapsed=(elapsed+dt*Number($('speed').value))%cycle;
        if(tour&&(tourTime+=dt)>=5)skip(1);
        render();
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})().catch(error=>{
  document.getElementById('status').hidden=false;
  document.getElementById('status').textContent='Falha ao carregar os movimentos. '+error.message;
  console.error(error);
});
