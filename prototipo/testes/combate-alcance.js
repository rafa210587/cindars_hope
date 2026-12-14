// Captura isolada em Chromium. A IA roda separadamente em duelos-alcance.cjs.
globalThis.bancoAlcance=(()=>{
  const s=Estado.novo();s.scene='cave';s.intro=-1;Aventura.init(s);
  const a=s.adv;a.world=713;a.heading='right';a.left=null;s.bag.item_ammo_arrow_wood=100;
  Aventura.view(s);
  const floor=a.visited['1-1'],e=floor.enemies.find(x=>x.type==='enemy_kobold_scout');
  if(!e)throw Error('Alvo ausente');
  floor.enemies=[e];e.hp=e.maxHp=200;a.target=e.id;
  let start;
  for(let j=21;j<=43&&!start;j++)for(let i=23;i<67&&!start;i++){
    const pt={x:(i+.5)/96,y:(j+.5)/64};
    if([-32,0,32].every(d=>Array.from({length:20},(_,k)=>PisoCaverna.clear(pt.x+(16*k-48)/3072,pt.y+d/2048,floor.nodes)).every(Boolean))&&Aventura.sight(s,pt,{x:pt.x+224/3072,y:pt.y}))start=pt;
  }
  if(!start)throw Error('Galeria ausente');
  Object.assign(s,start);e.x=s.x+40/3072;e.y=s.y;
  const canvas=document.createElement('canvas');
  canvas.style.cssText='width:960px;height:560px;position:absolute;left:-2000px;top:0';
  document.body.append(canvas);
  let next,t=performance.now(),epoch=Date.now()-t;
  const raf=window.requestAnimationFrame;
  function manual(fn){
    window.requestAnimationFrame=f=>{next=f;return 1};
    try{return fn()}finally{window.requestAnimationFrame=raf}
  }
  const world=manual(()=>Mundo.mount(canvas,{state:()=>s,blocked:()=>false,near:()=>{},save:()=>{}}));
  // Repete só as imagens dos dois atores, na transformação original, sem texto, sombra ou rastro.
  function mask(api,key){
    const layer=document.createElement('canvas');layer.width=180;layer.height=80;
    const m=layer.getContext('2d',{willReadFrequently:true});m.imageSmoothingEnabled=false;
    const render=api[key];
    api[key]=function(ctx,...rest){
      if(ctx.canvas!==canvas)return render.call(this,ctx,...rest);
      m.resetTransform();m.clearRect(0,0,180,80);
      const orig=ctx.drawImage;
      ctx.drawImage=function(...args){
        const p=ctx.getTransform();m.setTransform(p.a,p.b,p.c,p.d,p.e-440,p.f-238);
        m.drawImage(...args);return orig.apply(ctx,args);
      };
      try{return render.call(this,ctx,...rest)}finally{ctx.drawImage=orig}
    };
    return ()=>m.getImageData(0,0,180,80).data;
  }
  const hero=mask(HeroiEquipado,'draw'),foe=mask(CombateAnimado,'drawEnemy');
  function gap(){
    const l=hero(),r=foe();let best=Infinity;
    for(let y=0;y<80;y++){
      let a=-1,b=180;
      for(let x=0;x<180;x++){
        const j=4*(180*y+x)+3;
        if(l[j]>127)a=x;
        if(r[j]>127)b=Math.min(b,x);
      }
      if(a>=0&&b<180)best=Math.min(best,Math.max(0,b-a-1));
    }
    return best;
  }
  function draw(){manual(()=>next(t))}
  draw();
  const groups=[
    [['Espada','sword_steel'],['Espada grande','sword_blackstone'],['Adagas','dagger_steel']],
    [['Machado','axe_steel'],['Martelo','hammer_steel'],['Maça','mace_steel']],
    [['Lança','spear_steel'],['Mangual','flail_steel'],['Cajado','staff_meteoric']],
    [['Varinha','wand_fire'],['Arco','bow_steel'],['Besta','crossbow_steel']]
  ];
  function record(group,preview=false){
    const count=[56,56,56,104][group];
    const sheet=document.createElement('canvas');sheet.width=480*8;sheet.height=540*(preview?1:count/8);
    const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
    const now=Date.now,perf=performance.now;
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    const log=[];
    try{
      for(const [row,[name,id]] of groups[group].entries()){
        a.right='weapon_'+id;a.durability[a.right]=100;s.energy=100;e.hp=200;
        const range=Aventura.stats(s).find(x=>x.id==='reach').value;
        e.x=s.x+(range-1)/3072;e.y=s.y;
        if(!Aventura.weaponTargetInReach(s,e.id))throw Error('Fora de alcance '+id);
        t+=3000;a.clock+=3;draw();t+=300;draw();
        let mode='',heavyAt=0;
        for(let i=0;i<count;i++){
          if(i===4||i===heavyAt&&i>4){
            const cmd=i===4?'av:light':'av:heavy',hp=e.hp;
            mode=i===4?'Leve':'Pesado';
            const msg=Aventura.act(s,cmd);world.effect(cmd);
            if(e.hp!==hp||msg)throw Error(id+' '+msg);
            const ev=Aventura.effects(s).findLast(x=>x.kind==='light'||x.kind==='heavy');
            if(i===4)heavyAt=group===3?35:22;
            const delay=ev.delaySeconds*1000;
            log.push({id,mode,dist:range-1,damage:hp-e.hp,start:i,delay:Math.round(delay),gap:Infinity});
          }
          draw();
          if(mode&&group!==3&&row+(group*3)<8){
            const entry=log.at(-1),g=gap();
            if(g<entry.gap){entry.gap=g;entry.nearest=(i-entry.start)*40;}
          }
          if(!preview||i%10===0){
            const k=preview?i/10:i;
            c.save();c.translate(k%8*480,Math.floor(k/8)*540+180*row);
            c.fillStyle='#172a28';c.fillRect(0,0,480,180);
            c.font='bold 17px Georgia';c.fillStyle='#f6da97';c.fillText(name,12,21);
            c.font='15px Arial';c.fillStyle='#ffffff';c.fillText(mode,186,21);
            c.textAlign='right';c.fillText((range-1).toFixed(1).replace('.',',')+' px  ·  '+e.hp+' PV',468,21);
            const w=range>100?320:224,h=w*150/480;
            c.drawImage(canvas,Math.round(480+range/2-w/2),Math.round(302-25-h/2),w,h,0,30,480,150);
            c.restore();
          }
          t+=40;a.clock+=.04;
          const before=e.hp;
          Aventura.advanceWeapons(s,.04);
          if(before>e.hp){
            const entry=log.at(-1);entry.damage=before-e.hp;entry.contact=(i+1-entry.start)*40;
          }
        }
      }
      if(log.some(x=>!x.damage))throw Error(JSON.stringify(log));
      return {log,png:sheet.toDataURL()};
    }finally{Date.now=now;performance.now=perf}
  }
  function live(){
    const sheet=document.createElement('canvas');sheet.width=480*8;sheet.height=540*13;
    const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
    const now=Date.now,perf=performance.now,base=structuredClone(e),log=[];
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    try{
      for(const [row,[name,id]] of [['Espada grande','sword_blackstone'],['Machado','axe_steel'],['Lança','spear_steel']].entries()){
        a.right='weapon_'+id;a.durability[a.right]=100;s.energy=100;s.hp=100;
        a.target=e.id;a.grace=0;a.cooldowns.weapon=0;a.heading='right';
        Object.assign(s,start);
        for(const k of Object.keys(e))delete e[k];
        Object.assign(e,base,{x:s.x+100/3072,y:s.y,hp:175,maxHp:175,next:0});
        e.postX=e.x;e.postY=e.y;
        t+=3000;a.clock+=3;draw();t+=300;draw();
        let hits=0;
        for(let i=0;i<104;i++){
          if(e.hp>0&&Aventura.weaponTargetInReach(s,e.id)&&(a.cooldowns.weapon||0)<=a.clock){
            const cmd=hits%2?'av:light':'av:heavy',energy=s.energy;
            Aventura.act(s,cmd);
            if(s.energy<energy){hits++;world.effect(cmd)}
          }
          draw();
          c.save();c.translate(i%8*480,Math.floor(i/8)*540+180*row);
          c.fillStyle='#172a28';c.fillRect(0,0,480,180);
          c.font='bold 17px Georgia';c.fillStyle='#f6da97';c.fillText(name,12,21);
          c.font='15px Arial';c.fillStyle='#fff';c.textAlign='right';
          c.fillText('Herói '+Math.round(s.hp)+' PV   ·   Kobold '+Math.max(0,Math.round(e.hp))+' PV',466,21);
          c.drawImage(canvas,390,235,256,80,0,30,480,150);c.restore();
          t+=40;Aventura.tick(s,.04);
        }
        log.push([id,hits,s.hp,e.hp,e.x-s.x]);
      }
      return {log,png:sheet.toDataURL()};
    }finally{Date.now=now;performance.now=perf}
  }
  return {record,draw,live};
})();
