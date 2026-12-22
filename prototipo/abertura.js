'use strict';
globalThis.AberturaVaalara=(()=>{
  const cenas=[
    ['A viagem','The journey','Depois de tantos dias na estrada, finalmente avistei Cindar’s Hope.','After so many days on the road, I finally caught sight of Cindar’s Hope.'],
    ['A carta','The letter','Duas coisas vieram no envelope. A chave da fazenda e uma carta de Dário, irmão mais velho da minha mãe.','The envelope held two things. The farm key and a letter from Dário, my mother’s older brother.'],
    ['A fazenda','The farm','A chave ainda girava. As botas boas do meu tio estavam junto à porta.','The key still turned. My uncle’s good boots stood by the door.'],
    ['A fonte de Anya','Anya’s spring','Enchi a caneca na primeira bacia e despejei na segunda. Três pancadas vieram de baixo.','I filled the cup in one basin and poured it into the other. Three knocks came from underneath.'],
    ['O templo de Kanthor','The temple of Kanthor','“Procure Corvus, no templo da cidade. Ele sabe cuidar de quem chega.”','“Find Corvus at the town temple. He looks after newcomers.”']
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
