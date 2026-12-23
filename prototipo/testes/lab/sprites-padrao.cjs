'use strict';
const fs=require('node:fs');
async function simulate(){
  if(!await globalThis.rigsProntos)throw Error('Rig ausente na entrada padrão');
  const H=HabitantesAnimados,G=GrupoCampanha,keys=Object.keys(RotinasCidade.profiles);
  const images={},load=name=>images[name];
  await Promise.all(['arte/personagem.png','arte/habitantes/oficios.png',...keys.map(k=>'arte/habitantes/'+k+'.png')].map(async name=>{
    const img=images[name]=new Image();
    img.src=ArteHD.fontes.includes(name)?'arte-hd/'+name.replace(/\.png$/,'.webp'):name;
    await img.decode();
  }));
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=2200;canvas.height=1440;
  ctx.fillStyle='#45584b';ctx.fillRect(0,0,2200,1440);
  const missing=[],counts={},paint=Oficina.paint;
  let seen;
  Oficina.paint=function(c,b,opt,...args){
    const atlas=opt.atlasIndividual||opt.costume?.atlasIndividual;
    if(atlas)seen='npc_'+atlas;
    else if(['npc_gurd','npc_brumdar','npc_sael','hero'].includes(opt.rigKey))seen=opt.rigKey;
    return paint.call(this,c,b,opt,...args);
  };
  function check(key,mode,dir,render){
    seen=null;
    ctx.save();
    if(dir===2)ctx.translate(110+220*(keys.indexOf(key)%10),150+160*(Math.floor(keys.indexOf(key)/10)+3*['walk','work','attack'].indexOf(mode)));
    else ctx.translate(-300,-300);
    render();ctx.restore();
    if(seen!==key)missing.push([key,mode,dir,seen]);
    counts[mode]=(counts[mode]||0)+1;
  }
  try{
    for(const key of keys){
      const actor=G.create(key);
      for(let i=0;i<8;i++){
        for(const mode of ['walk','work','idle']){
          const moving=mode==='walk',t=.42;
          const a=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),moving,distance:16,sinceStop:t},H.porte(key,'town'),t);
          if(mode==='work')a.activity=RotinasCidade.profiles[key].work[0];
          check(key,mode,i,()=>H.draw(ctx,{...a,x:0,y:0,world:true,height:a.height*2},load));
        }
        check(key,'attack',i,()=>G.draw(ctx,{key,actor,gear:actor.gear,x:0,y:0,dir:i,attack:{action:'light',start:0,impact:.4,end:1}},0,0,2,load,.4));
      }
    }
    for(const [mode,right,left] of [['explore','weapon_sword_iron'],['empty',null],['dual','weapon_sword_iron','weapon_dagger_copper']]){
      for(const [i,dir] of Piloto.dirs.entries()){
        const s=Estado.novo();s.adv.right=right;s.adv.left=left;
        check('hero',mode,i,()=>HeroiEquipado.draw(ctx,load('arte/personagem.png'),0,0,84,s.adv,{dir,world:true,rural:true,time:1,walking:true,distance:15}));
      }
    }
  }finally{Oficina.paint=paint}
  canvas.style='position:fixed;inset:0;z-index:999999;width:2200px;height:1440px';
  document.body.append(canvas);
  // O mesmo chão e a mesma escala em todas as fases de cada linha.
  globalThis.reverMovimento=(page)=>{
    ctx.fillStyle='#45584b';ctx.fillRect(0,0,canvas.width,canvas.height);
    const detail=page>=2;
    const heavy=page===3;
    const list=detail?Array(8).fill('npc_gurd'):[...keys,'hero'].slice(page*16,page*16+16);
    list.forEach((key,row)=>{
      const actor=key==='hero'?null:G.create(key),s=actor?null:Estado.novo();
      if(s)s.adv.right='weapon_sword_iron';
      const scale=detail?2:1;
      const render=(x,i,t,mode)=>{
        const dir=Piloto.dirs[i];
        ctx.save();ctx.translate(x,detail?row*180+148:row*90+68);
        if(!actor){
          const tool=mode==='work'?'pick':undefined;
          HeroiEquipado.draw(ctx,load('arte/personagem.png'),0,0,42,s.adv,{dir,world:true,time:t,walking:mode==='walk',distance:t*70,action:mode==='attack'?'sword':tool,tool,pose:tool?{action:tool,t,dir,age:t*1000}:undefined,age:t,recovery:1});
        }else if(mode==='attack'){
          const ranged=/^weapon_(bow|crossbow|staff|wand)_/.test(actor.gear.id);
          const attack={action:/^weapon_(bow|crossbow)_/.test(actor.gear.id)?'shot':'light',ranged,start:0,impact:ranged?.84:.48,end:1,
            x:Math.cos(i*Math.PI/4)*48/1536,y:Math.sin(i*Math.PI/4)*48/1024};
          if(heavy)Object.assign(attack,{intent:'heavy',action:'heavy',impact:.65});
          G.draw(ctx,{key,actor,gear:actor.gear,x:0,y:0,dir:i,attack},0,0,scale,load,t);
        }else{
          const job=RotinasCidade.profiles[key].work[0],time=H.period(job)*t;
          const a=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),moving:mode==='walk',distance:t*20,sinceStop:time},H.porte(key,'town'),time);
          if(mode==='work')a.activity=job;
          H.draw(ctx,{...a,x:0,y:0,world:true},load);
        }
        ctx.restore();
      };
      if(detail){
        if(row===2){
          const frames=new Set();
          Oficina.paint=function(c,b,opt,f,layer,p){
            if(opt.rigKey===key&&p?.joined&&p.cut){
              const [support,main]=p.limbs;
              const error=Math.hypot(...[0,1].map(k=>support.hand[k]-main.hand[k]-p.blade[k]*p.gripDistance));
              if(!Number.isFinite(error)||error>1.5)throw Error('Mão fora do cabo '+opt.action+' '+f+' '+error);
              frames.add(f);
            }
            return paint.apply(this,arguments);
          };
          try{
            for(let j=0;j<=100;j++)render(-300,row,j/100,'attack');
          }finally{Oficina.paint=paint}
          if(frames.size<10)throw Error('Amostra de empunhadura incompleta');
          console.log('Gurd',heavy?'pesado':'leve',frames.size);
        }
        const phases=heavy?[.02,.28,.44,.56,.65,.72,.85,.98]:[.02,.2,.32,.42,.48,.6,.76,.95];
        phases.forEach((t,j)=>render(137+275*j,row,t,'attack'));
      }else{
        ctx.fillStyle='#fff';ctx.fillText(key.replace('npc_',''),3,row*90+13);
        for(let n=0;n<4;n++){
          render(80+n*76,1,n/4,'walk');
          render(400+n*85,2,n/4,'work');
        }
        [.06,.3,.48,.66,.84,.98].forEach((t,j)=>render(792+j*138,2,t,'attack'));
      }
    });
  };
  return {counts,missing};
}
async function peregrino(){
  if(!await globalThis.rigsProntos)throw Error('Rig ausente');
  const s=Estado.novo();s.scene='cave';s.intro=-1;Aventura.init(s);
  const a=s.adv;a.world=713;a.heading='down';a.left=null;Aventura.view(s);
  const f=a.visited['1-1'],W=PisoCaverna.width,H=PisoCaverna.height;
  f.enemies=[];a.target=null;
  const p=PisoCaverna.arenaPoint(f,{x:.5,y:.5});
  Object.assign(s,p);
  const m=f.merchant={x:s.x+40/W,y:s.y,offers:[]};
  const canvas=document.createElement('canvas');
  canvas.style.cssText='width:960px;height:560px;position:absolute;left:-2000px;top:0';document.body.append(canvas);
  const raf=window.requestAnimationFrame,draw=HabitantesAnimados.draw,pose=MercadorCaverna.pose;
  const key='npc_vaalara_wanderer_01',expected=HabitantesAnimados.porte('npc_renko','cave');
  let next,height,t=performance.now();
  const manual=fn=>{window.requestAnimationFrame=cb=>{next=cb;return 1};try{return fn()}finally{window.requestAnimationFrame=raf}};
  HabitantesAnimados.draw=function(ctx,actor,...args){
    if(actor.key===key)height=actor.height;
    return draw.call(this,ctx,actor,...args);
  };
  try{
    const world=manual(()=>Mundo.mount(canvas,{state:()=>s,blocked:()=>false,near(){},save(){}}));
    world.zoomBy(4);
    const paint=()=>manual(()=>next(t+=100));
    paint();await new Promise(r=>setTimeout(r,1000));
    const cv=document.createElement('canvas');cv.width=320;cv.height=240;
    const g=cv.getContext('2d'),samples=[];
    cv.style.cssText='position:fixed;inset:0;width:320px;height:240px;z-index:999999';
    for(let i=0;i<8;i++){
      const rad=i*Math.PI/4;
      MercadorCaverna.pose=v=>v===m?{dx:Math.cos(rad),dy:Math.sin(rad),moving:i!==2,distance:12}:pose(v);
      height=null;paint();paint();
      samples.push(height);
      if(i===2){
        g.drawImage(canvas,Math.round(canvas.width/2)-110,Math.round(canvas.height/2)-160,320,240,0,0,320,240);
        document.body.append(cv);
      }
    }
    return {samples,expected};
  }finally{HabitantesAnimados.draw=draw;MercadorCaverna.pose=pose;canvas.remove()}
}
module.exports=async({load,evaluate,assert,errors,c,viewport})=>{
  await viewport(2200,1440);
  await load();
  if(process.argv.includes('--peregrino')){
    const {samples,expected}=await evaluate('('+peregrino+')()');
    const {data:shot}=await c('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:320,height:240,scale:1}});
    fs.mkdirSync('Library',{recursive:true});
    fs.writeFileSync('Library/peregrino-caverna.png',Buffer.from(shot,'base64'));
    console.log({samples,expected});
    assert.deepEqual(errors,[]);
    assert.deepEqual(samples,Array(8).fill(expected));
    return;
  }
  const {counts,missing}=await evaluate('('+simulate+')()');
  const png=await c('Page.captureScreenshot',{format:'png'});
  fs.mkdirSync('Library',{recursive:true});
  fs.writeFileSync('Library/sprites-padrao.png',Buffer.from(png.data,'base64'));
  if(process.argv.includes('--movimento')){
    for(const [page,name] of ['elenco-1','elenco-2','gurd','gurd-pesado'].entries()){
      await evaluate('reverMovimento('+page+')');
      const shot=await c('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:page>=2?2200:1560,height:1440,scale:1}});
      fs.writeFileSync('Library/movimento-'+name+'.png',Buffer.from(shot.data,'base64'));
    }
  }
  console.log(counts,[...new Set(missing.map(([key,mode])=>key+'/'+mode))].slice(0,24));
  assert.deepEqual(errors,[]);
  assert.equal(missing.length,0);
  assert.equal(counts.walk,240);
};
