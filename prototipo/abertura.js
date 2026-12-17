'use strict';
globalThis.AberturaVaalara=(()=>{
  const cenas=[
    ['A viagem','The journey','Depois de tantos dias na estrada, finalmente avistei Cindar’s Hope.','After so many days on the road, I finally caught sight of Cindar’s Hope.'],
    ['A herança','The inheritance','Tudo começou com uma carta de alguém que já havia partido.','It all began with a letter from someone who was already gone.'],
    ['A fazenda','The farm','Ele me deixou uma terra esquecida pelo tempo.','He left me a patch of land that time had forgotten.'],
    ['A fonte de Anya','Anya’s spring','Mas havia algo naquela terra que ainda permanecia vivo.','But something in that soil was still alive.'],
    ['O templo de Kanthor','The temple of Kanthor','“Procure Corvus, no templo da cidade. Ele guarda o que eu não pude contar.”','“Find Corvus at the town temple. He holds the secret I could never share.”']
  ];
  function mount(body,start,{text,save,finish}){
    let index=start>=0&&start<cenas.length?start:0,paused=false,elapsed=0,last=performance.now(),frame,active=true;
    function add(parent,tag,cls,label=''){
      const el=document.createElement(tag);el.className=cls;el.textContent=label;parent.append(el);return el;
    }
    const art=add(body,'div','arrival-art');
    art.setAttribute('aria-hidden','true');
    const panels=cenas.map((_,i)=>{
      const panel=add(art,'div','arrival-scene');
      panel.dataset.scene=i+1;
      const img=add(panel,'img','');img.alt='';img.src='arte/abertura/'+(i+1)+'.webp';
      add(panel,'i','arrival-light');
      return panel;
    });
    const caption=add(body,'div','arrival-caption');
    caption.setAttribute('aria-live','polite');
    const title=add(caption,'div','arrival-title'),line=add(caption,'p','arrival-line');
    const actions=add(body,'div','arrival-controls');
    const next=add(actions,'button','arrival-next'),hold=add(actions,'button','arrival-hold'),skip=add(actions,'button','arrival-skip',text('Pular introdução','Skip intro'));
    const progress=add(body,'div','arrival-progress');
    const bars=cenas.map(()=>add(progress,'i',''));
    function show(){
      const [pt,en,story,storyEn]=cenas[index];
      panels.forEach((p,i)=>p.classList.toggle('current',i===index));
      bars.forEach((b,i)=>b.style.setProperty('--progress',i<index?1:0));
      title.textContent=text(pt,en);line.textContent=text(story,storyEn);
      next.textContent=index===cenas.length-1?text('Chegar à fazenda','Arrive at the farm'):text('Continuar','Continue');
      hold.textContent=paused?text('Retomar','Resume'):text('Pausar','Pause');
      elapsed=0;last=performance.now();
    }
    function advance(){
      if(!active)return;
      if(index===cenas.length-1){finish();return;}
      save(++index);show();
    }
    next.onclick=advance;skip.onclick=finish;
    hold.onclick=()=>{
      paused=!paused;art.classList.toggle('paused',paused);
      hold.textContent=paused?text('Retomar','Resume'):text('Pausar','Pause');
    };
    function tick(now){
      if(!active)return;
      if(!paused&&!document.hidden){
        elapsed+=Math.max(0,Math.min(250,now-last));
        bars[index].style.setProperty('--progress',Math.min(1,elapsed/9000));
        if(elapsed>=9000)advance();
      }
      last=now;
      if(active)frame=requestAnimationFrame(tick);
    }
    show();frame=requestAnimationFrame(tick);
    return ()=>{active=false;cancelAnimationFrame(frame);art.remove();};
  }
  return {mount};
})();
