// Captura isolada em Chromium. A IA roda separadamente em duelos-alcance.cjs.
globalThis.bancoAlcance=(()=>{
  const s=Estado.novo();s.scene='cave';s.intro=-1;Aventura.init(s);
  const a=s.adv;a.world=713;a.heading='right';a.left=null;s.bag.item_ammo_arrow_wood=100;
  Aventura.view(s);
  const floor=a.visited['1-1'],e=floor.enemies.find(x=>x.type==='enemy_kobold_scout');
  if(!e)throw Error('Alvo ausente');
  const nativeHp=e.hp;floor.enemies=[e];e.hp=e.maxHp=200;a.target=e.id;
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
      if(globalThis.criarDuelo)return render.call(this,ctx,...rest);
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
  // IA parada, mesmo relógio para pose e impacto, cenário sem obstáculos no laboratório.
  function contactSheet(id,boundary=false,angles=false){
    const types=['enemy_cave_mite','enemy_kobold_scout','enemy_construct_sentry',
      'enemy_corrupted_bone_knight','enemy_lava_bulwark','boss_ithryndor'];
    const headings=['right','downright','down','downleft','left','upleft','up','upright'];
    const sheet=document.createElement('canvas'),log=[];
    sheet.width=8*180;sheet.height=(angles?4:boundary?3:6)*200;
    const c=sheet.getContext('2d'),now=Date.now,perf=performance.now;
    c.imageSmoothingEnabled=false;
    floor.nodes=[];floor.sites=[];
    floor.terrain={...floor.terrain,mine:{...floor.terrain.mine,rows:Array(64).fill('.'.repeat(96))},formations:[]};
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    try{
      a.right='weapon_'+id;a.durability[a.right]=100;
      const reach=Aventura.stats(s).find(x=>x.id==='reach').value;
      const cases=angles||boundary?Array(angles?4:3).fill('enemy_kobold_scout'):types;
      for(const [row,type] of cases.entries())for(const [i,heading] of headings.entries()){
        const flight=/^(bow|crossbow|wand|staff)_/.test(id);
        const degrees=angles?[6,19,50,67][row]:0;
        if(angles){a.right=row<2?'weapon_spear_steel':'weapon_sword_steel';a.durability[a.right]=100;}
        const angle=i*Math.PI/4+degrees*Math.PI/180,d=angles?(row<2?60:38):boundary?[44.2,47.2,48.2][row]:
          Math.min(94,reach+[2,4,7,11,16,21][row]-(flight?4:0)-.5);
        const dx=Math.cos(angle)*d,dy=Math.sin(angle)*d;
        const unit={id:type+i,type,x:s.x+dx/3072,y:s.y+dy/2048,boss:row===5,hp:500,maxHp:500,next:1e6,phase:1};
        floor.enemies=[unit];a.target=angles?null:unit.id;a.heading=heading;s.energy=100;
        a.clock+=5;t+=5000;draw();t+=300;draw();
        a.heading=heading;
        const msg=Aventura.act(s,'av:light');
        const miss=angles?row%2===1:boundary&&row===2;
        if(msg!==(miss?'Golpe no ar.':''))throw Error([id,type,i,msg].join(' '));
        world.effect('av:light');
        const swing=Aventura.effects(s).findLast(ev=>ev.kind==='light');
        for(let k=0;k<120&&!swing.done;k++){
          t+=10;a.clock+=.01;Aventura.advanceWeapons(s,.01);
        }
        if(!swing.done)throw Error('Golpe sem resolução');
        draw();
        const damage=500-unit.hp;
        log.push({type,heading,damage,miss});
        const x=i*180,y=row*200;
        const side=row===5?264:row===4?208:180;
        c.drawImage(canvas,Math.round(480+dx*.45-side/2),Math.round(302+dy*.45-side/2-18-row*6),side,side,x,y,180,180);
        c.fillStyle='#13242b';c.fillRect(x,y+180,180,20);
        c.font='12px sans-serif';c.fillStyle=damage?'#fde1ab':'#ff7368';
        const label=angles?(row<2?'Lança ':'Espada ')+degrees+'°':d.toFixed(1)+' px';
        c.fillText(['E','SE','S','SO','O','NO','N','NE'][i]+'   '+label+'    −'+damage+' PV',x+8,y+194);
      }
      return {log,png:sheet.toDataURL()};
    }finally{Date.now=now;performance.now=perf}
  }
  // Câmera, movimento, piso e IA do jogo. Só o elenco e as entradas são controlados.
  function skirmish(pack){
    const sheet=document.createElement('canvas');sheet.width=1200;sheet.height=600;
    const c=sheet.getContext('2d'),now=Date.now,perf=performance.now;
    const A=Aventura,P=PisoCaverna,log=[],events=new Set();
    Date.now=()=>Math.floor(epoch+t);performance.now=()=>t;
    try{
      Object.assign(s,{x:start.x+72/3072,y:start.y,hp:100,energy:100});
      a.grace=0;a.clock+=6;t+=6000;a.right=pack?'weapon_spear_steel':'weapon_sword_steel';
      a.durability[a.right]=100;floor.trap=false;
      floor.enemies=(pack?[[17,0],[9,14],[-10,14],[-17,0],[-10,-14],[9,-14]]:[[120,24]]).map(([dx,dy],i)=>{
        const x=s.x+dx/3072,y=s.y+dy/2048,type=pack?'enemy_kobold_scout':'enemy_lava_bulwark';
        if(!P.clear(x,y,floor.nodes))throw Error('Posição inicial bloqueada');
        return {type,id:type+i,x,y,postX:x,postY:y,hp:260,maxHp:260,next:0,phase:1,level:1};
      });
      a.target=floor.enemies[0].id;
      const initial=s.x,unit=floor.enemies[0],gap=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
      let hero=0,mobs=0,overlaps=0,touches=0,damage=0,attacks=0,escape=0;
      for(let i=0;i<120&&!a.dead;i++){
        const before={x:s.x,y:s.y},positions=floor.enemies.map(o=>({x:o.x,y:o.y}));
        const [dx,dy]=pack?(i<42?[1,0]:i<58?[0,1]:[-1,0]):
          (i<19?[1,0]:i<29?[0,1]:i<51?[-1,0]:i<64?[0,-1]:i<95?[1,0]:[-1,0]);
        if(!pack&&i>=85&&i<105)world.steer((unit.x-s.x)*3072,(unit.y-s.y)*2048);
        else world.steer(dx,dy);
        if(i>5&&A.weaponTargetInReach(s,unit.id)&&!(a.cooldowns.weapon>a.clock)){
          const prior=s.energy;A.act(s,'av:light');if(prior>s.energy)world.effect('av:light');
        }
        t+=32;draw();A.tick(s,.032);
        hero+=gap(s,before);escape=Math.max(escape,(s.x-initial)*3072);
        floor.enemies.forEach((o,j)=>{
          mobs+=gap(o,positions[j]);
          if(o.hp>0&&!P.separado(s,o))overlaps++;
        });
        for(const ev of A.effects(s))if(!events.has(ev)){
          events.add(ev);
          if(ev.kind==='impact'&&ev.target==='player'){
            if(ev.art==='bodyContact'){touches++;damage+=ev.amount;}else attacks++;
          }
        }
        if([0,7,12,16,20,25,32,41,50,62,75,86,94,104,119].includes(i)){
          const x=log.length%5*240,y=Math.floor(log.length/5)*200;
          c.drawImage(canvas,360,187,240,178,x,y,240,178);
          c.fillStyle='#172a28';c.fillRect(x,y+178,240,22);
          c.fillStyle='#ffdf98';c.font='13px sans-serif';
          c.fillText(((i+1)*.032).toFixed(2)+' s    PV '+Math.ceil(s.hp)+'    Alvo '+unit.hp+'    Toques '+touches,x+5,y+194);
          log.push(i);
        }
      }
      return {png:sheet.toDataURL(),result:{pack,hero,mobs,escape,overlaps,touches,damage,attacks,hp:s.hp,enemy:unit.hp}};
    }finally{world.steer(0,0);Date.now=now;performance.now=perf}
  }
  function duel(){
    return criarDuelo({s,a,e,nativeHp,floor,start,draw,canvas,world,now:()=>t,advance:ms=>{t+=ms},epoch});
  }
  function wardrobe(){return montarElenco({s,a,floor,world,canvas,draw,advance:ms=>{t+=ms}})}
  return {record,draw,live,contactSheet,skirmish,duel,wardrobe};
})();
