// Encontros controlados com IA ativa, seed 713, no piso real e sem tocar no save.
globalThis.batalhasV15=(()=>{
  const cases={
    20:[60,18,'Grupo misto','spear_steel','Lança',['thorn_archer','orc_nyx_stalker','cave_stalker_cat']],
    30:[50,18,'Colosso de gelo','axe_steel','Machado',['rimelock_colossus']],
    45:[53,38,'Grupo avançado','bow_steel','Arco',['orc_kaand_berserker','orc_kaand_ashcaller','lava_bulwark']],
    50:[64,16,'Serpe de fogo','hammer_steel','Martelo',['cindershard_wyrm']],
    60:[36,14,'Artífice','crossbow_steel','Besta',['gravedelver_artificer_lord']],
    100:[62,27,'Dragão ancião','sword_blackstone','Espada grande',['draconic_elder']]
  };
  const canvas=document.createElement('canvas');
  canvas.style.cssText='width:960px;height:560px;position:absolute;left:-2000px;top:0';
  document.body.append(canvas);
  let next,t=performance.now(),epoch=Date.now()-t,s,f;
  const raf=window.requestAnimationFrame;
  function manual(fn){
    window.requestAnimationFrame=callback=>{next=callback;return 1};
    try{return fn()}finally{window.requestAnimationFrame=raf}
  }
  const world=manual(()=>Mundo.mount(canvas,{state:()=>s,blocked:()=>false,near:()=>{},save:()=>{}}));
  function paint(){manual(()=>next(t))}
  const px=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
  function prepare(depth){
    s=Estado.novo();s.scene='cave';s.intro=-1;Aventura.init(s);
    const a=s.adv;a.world=713;a.floor=depth;a.heading='right';a.left=null;
    Aventura.view(s);f=a.visited['1-'+depth];
    const [x,y,,,,names]=cases[depth];
    s.x=(x+.5)/96;s.y=(y+.5)/64;
    const enemies=names.map((id,i)=>{
      const e=f.enemies.find(e=>e.type==='enemy_'+id);
      if(!e)throw Error(id);
      e.x=e.postX=s.x+[125,138,160][i]/3072;e.y=e.postY=s.y+[0,-48,48][i]/2048;
      if(!PisoCaverna.clear(e.x,e.y,f.nodes)||!Aventura.sight(s,s,e))throw Error('Posição de '+id);
      e.pack='amostra';return e;
    });
    f.enemies=enemies;
    const level=Math.min(45,Math.ceil(depth*.65));
    while(s.level<level)Aventura.rewardXp(s,Aventura.nextXp(s.level));
    for(let i=0;i<level-1;i++)Aventura.act(s,'av:attribute:'+['constitution','strength','dexterity','breath'][i%4]);
    Object.assign(s,Aventura.limits(s));
    a.right='weapon_'+cases[depth][3];a.durability[a.right]=100;s.bag.item_ammo_arrow_wood=100;
    a.target=enemies[0].id;a.grace=0;world.steer(0,0);t+=3000;paint();
  }
  function record(active=false){
    let release=0;
    const a=s.adv,depth=a.floor,[,,name,id,weapon]=cases[depth];
    const w=512,h=300,sheet=document.createElement('canvas');sheet.width=w*8;sheet.height=h*16;
    const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
    const now=Date.now,perf=performance.now;
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    const alive=()=>f.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.dead);
    const log={depth,weapon,seed:a.world,level:s.level,attacks:0,signals:[],heroStart:s.hp,opponents:alive().map(e=>[e.type,e.hp])};
    const signals=new Set();
    try{
      const remaining=()=>alive().reduce((n,e)=>n+e.hp,0);
      const start=remaining();
      let end=128,focusX=38,focusY=-23,cropWidth=depth===100?476:depth===45?410:344;
      for(let i=0;i<128;i++){
        for(let sub=0;sub<2;sub++){
          const target=alive().sort((p,q)=>px(p,s)-px(q,s))[0];
          world.steer(0,0);
          if(target&&!a.dead){
            a.target=target.id;
            const inRange=Aventura.weaponTargetInReach(s,target.id);
            if(release&&a.clock>=release){Aventura.endGuard(s);release=0;}
            const incoming=active&&alive().find(o=>o.pending&&o.pending.at-a.clock<=.14&&o.pending.at>a.clock);
            if(incoming&&!release&&!(a.grace>a.clock)){
              const origin={x:s.x,y:s.y};
              const dash=depth===30||depth===45;
              a.heading=dash?'down':incoming.x>s.x?'right':'left';
              const cmd=dash?'av:dodge':'av:block';
              Aventura.act(s,cmd);
              if(dash?a.grace>a.clock:Aventura.guardActive(s)){
                world.effect(cmd,origin);release=a.clock+.32;
                (log.defenses||=[]).push([i,cmd]);
              }
            }
            if(!release&&i>5&&inRange&&(a.cooldowns.weapon||0)<=a.clock){
              const cmd=log.attacks%2?'av:light':'av:heavy',energy=s.energy;
              Aventura.act(s,cmd);
              if(s.energy<energy){log.attacks++;world.effect(cmd)}
            }
            const d=px(target,s),move=inRange?(depth===45&&d<90?-.72:0):1;
            if(!release&&d&&move)world.steer(move*(target.x-s.x)*3072/d,move*(target.y-s.y)*2048/d);
          }else end=Math.min(end,i+9);
          t+=30;Aventura.tick(s,.03);paint();
          for(const e of alive())if(e.pending&&!signals.has(e.pending)){
            signals.add(e.pending);log.signals.push([i,e.type,e.pending.id]);
          }
        }
        c.save();c.translate(i%8*w,Math.floor(i/8)*h);
        c.fillStyle='#142824';c.fillRect(0,0,w,h);
        c.font='bold 18px Georgia';c.fillStyle='#ffdfa7';c.fillText('Andar '+depth+'  ·  '+name,14,24);
        c.font='16px Arial';c.textAlign='right';c.fillStyle='#e6eae4';c.fillText(weapon,w-14,24);
        // A câmera do registro enquadra também quem flanqueia o herói e as asas do dragão.
        const enemies=alive();
        if(enemies.length){
          const xs=[0,...enemies.map(e=>(e.x-s.x)*3072)],ys=[0,...enemies.map(e=>(e.y-s.y)*2048)];
          const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
          const follow=i===0?1:.22;
          focusX+=((left+right)*.5-focusX)*follow;
          focusY+=((top+bottom)*.5-(depth===100?60:depth===50?42:depth===30?33:21)-focusY)*follow;
          const framing=Math.max(depth===100?476:depth===45?410:344,right-left+152,(bottom-top+108)*w/224);
          cropWidth+=(Math.min(546,framing)-cropWidth)*follow;
        }
        const width=Math.round(cropWidth);
        c.drawImage(canvas,Math.round(480+focusX-width/2),Math.round(302+focusY-width*112/w),width,Math.round(width*224/w),0,36,w,224);
        c.fillStyle='#334942';c.fillRect(14,287,223,5);c.fillRect(275,287,223,5);
        c.fillStyle='#96dbae';c.fillRect(14,287,223*Math.min(1,Math.max(0,s.hp)/log.heroStart),5);
        c.fillStyle='#ff986e';c.fillRect(275,287,223*Math.min(1,remaining()/start),5);
        c.fillStyle='#fff';c.font='bold 15px Arial';c.fillText('Inimigos  '+Math.ceil(remaining())+' PV',498,280);
        c.textAlign='left';c.fillText('Herói  '+Math.ceil(s.hp)+' PV',14,280);c.restore();
        if(i+1>=end)break;
      }
      Object.assign(log,{frames:end,heroEnd:s.hp,enemyEnd:remaining(),remaining:alive().length});
      return {log,png:sheet.toDataURL()};
    }finally{Date.now=now;performance.now=perf}
  }
  return {prepare,paint,record};
})();
