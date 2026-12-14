'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {dir,raw,sample}=require('./duelos-guardioes-r20.cjs');
module.exports=async function({evaluate,click,label,press,walk,until,load,sleep,capture,record,errors}){
  const mode=process.env.PROTO_DUELOS_R20,field=mode.startsWith('campo'),depth=Number(mode.match(/80|90/)?.[0]||80);
  const prefix='pos-correcoes/campanha-45-r20/duelos/',key='cindars-hope.web.v1.campanha';
  fs.mkdirSync(dir,{recursive:true});
  const write=(name,object)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(object,null,2));
  const exec=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(v=>JSON.stringify(v)).join(',')+')');
  if(mode==='bancada'){
    const rows=[];
    for(const d of [80,90])for(const h of [1,.73,.41])for(const m of ['parado','sair'])
      rows.push(await evaluate('('+sample.toString()+')(Estado,Aventura,PisoCaverna,'+[JSON.stringify(raw),d,h,JSON.stringify(m)].join(',')+')'));
    write('bancada-chromium',{rows,errors});return;
  }
  const source=field&&depth===90?'partida-final':'preparo-36-entrada';
  const sourceRaw=fs.readFileSync(path.join(dir,'../../campanha-45-r19',source+'.json'),'utf8');
  const meta={source,sha256:crypto.createHash('sha256').update(sourceRaw).digest('hex'),mode,inputs:[],errors};
  const save=()=>write(mode,meta);
  await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(sourceRaw)+')');
  if(!field){
    await exec(function(depth,mode){
      const s=Estado.carregar('campanha'),a=s.adv;
      if(a.floor!==depth)Aventura.act(s,'av:check:'+depth);
      const f=a.visited[a.run+'-'+depth],e=f.enemies.find(x=>x.boss);
      for(const other of f.enemies)if(other!==e)other.sealed=true;
      f.trap=false;f.shots=[];Object.assign(a,{conflict:null,grace:0,dot:null,barrier:0,fonteExposure:null});
      s.hp=100;
      Object.assign(e,{next:a.clock+.65,hp:Math.floor(e.maxHp*(mode.includes('borda')||mode.includes('fenda')?.25:.55)),pending:null});
      const radius=mode.includes('borda')?154:36;
      let start;
      for(let i=0;i<32;i++){
        const theta=i*Math.PI/16,p={x:e.x+Math.cos(theta)*radius/3072,y:e.y+Math.sin(theta)*radius/2048};
        if(!PisoCaverna.clear(p.x,p.y,f.nodes)||!Aventura.sight(s,e,p))continue;
        const can=['a','d','w','s'].find(k=>[10,30,50,68].every(n=>PisoCaverna.clear(p.x+(k==='a'?-n:k==='d'?n:0)/3072,p.y+(k==='w'?-n:k==='s'?n:0)/2048,f.nodes)));
        if(can){start=p;break;}
      }
      if(!start)throw Error('Sala sem aproximação');Object.assign(s,start);
      if(!Estado.salvar(s,'campanha'))throw Error('Cópia isolada não gravada');
    },depth,mode);
  }
  await load();
  await exec(function(depth){
    const r=window.duel20={events:[],steps:[],hero:null},seen=new WeakSet(),tick=Aventura.tick;
    r.read=function(){
      const s=r.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(e=>e.boss);
      const range=o=>Math.hypot((s.x-o.x)*3072,(s.y-o.y)*2048);
      return {clock:a.clock,scene:s.scene,run:a.run,floor:a.floor,level:s.level,weapon:a.right,hp:s.hp,vigor:s.energy,mana:s.mana,
        pos:[s.x,s.y],gold:s.gold,xp:s.xp,potions:s.bag.item_consumable_potion_hp_small||0,dead:a.dead,
        phase:e?.phase,id:e?.id,foe:e?.hp,max:e?.maxHp,prepared:e?.pending||null,uses:e?.uses||0,
        distance:e?range(e):null,sight:e&&Aventura.sight(s,s,e),near:f?.enemies.some(o=>o.hp&&!o.sealed&&range(o)<120),
        blind:a.confusedUntil>a.clock,eye:e?.coreExposed>a.clock,panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel};
    };
    Aventura.tick=function(s,dt){
      r.hero=s;const msg=tick(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(o=>o.boss);
      if(s.scene==='cave'&&a.floor===depth&&e){
        const now=r.read(),state=[s.hp,e.hp,e.uses,e.phase,e.pending?.id].join();
        if(state!==r.last){r.steps.push(now);r.last=state;}
        for(const ev of Aventura.effects(s)){
          if(seen.has(ev))continue;seen.add(ev);
          if(ev.actor===e.id||ev.target===e.id)r.events.push({kind:ev.kind,art:ev.art,actor:ev.actor,target:ev.target,time:a.clock,amount:ev.amount,phase:e.phase,hp:s.hp,boss:e.hp});
        }
      }
      return msg;
    };
  },depth);
  const read=()=>evaluate('duel20.read()'),close=async()=>{if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');};
  const input=async(k,c)=>{meta.inputs.push({k});await press(k,c);};
  const map=async dest=>{await close();await input('m','KeyM');await label(dest);};
  await click('#start');await until('!!duel20.hero');
  try{
    if(field&&depth===90){
      if((await read()).scene==='town'){await map('Fazenda');await until("duel20.hero.scene==='farm'",1300);}
      if((await read()).scene==='farm'){await map('Caverna');await until("duel20.hero.scene==='cave'",1300);}
      await map('Subir um andar');await until("document.querySelector('#shade').dataset.panel==='ascent'&&!document.querySelector('#shade').hidden",1300);
      await label('Marco · andar 90');await close();
    }
    const initial=meta.initial=await read();if(initial.floor!==depth||!initial.foe)throw Error('Início sem guardião');
    if(!field){
      await record(prefix+mode,async()=>{
        await until("duel20.read().prepared?.gatePhase");
        if(mode.includes('desvio')){
          const key=await exec(function(){
            const s=duel20.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(x=>x.boss),p=e.pending;
            const choices=[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]].filter(([,dx,dy])=>[12,24,48,68].every(n=>PisoCaverna.clear(s.x+dx*n/3072,s.y+dy*n/2048,f.nodes)));
            choices.sort((u,v)=>{
              const score=t=>Math.hypot((s.x-p.x)*3072+t[1]*68,(s.y-p.y)*2048+t[2]*68);
              return p.safeRadiusPx?score(u)-score(v):score(v)-score(u);
            });return choices[0]?.[0];
          });
          if(!key)throw Error('Desvio sem saída livre');meta.inputs.push({walk:key,ms:720});await walk(key,720);
        }
        await until('duel20.read().uses>'+initial.uses);await sleep(400);
      },Infinity);
    }else{
      let s=initial,last=-100,video;
      for(let i=0;i<1000&&!s.dead&&s.foe>0&&s.clock-initial.clock<105;i++){
        if(!video&&s.distance<245)video=record(prefix+mode,()=>sleep(8500),Infinity);
        if(s.hp<62&&s.potions){
          await close();await input('i','KeyI');
          if(await evaluate("Array.from(document.querySelectorAll('#panelBody button'),b=>b.firstChild?.textContent.trim()).includes('Mochila')"))await label('Mochila');
          for(let j=0;j<6;j++){
            const picked=await exec(function(){const s=duel20.hero,b=[...document.querySelectorAll('button[data-slot]')].find(b=>s.pack[Number(b.dataset.slot)]?.id==='item_consumable_potion_hp_small');if(b)b.click();return !!b;});
            if(picked){await label('Consumir');break;}
            if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
          }
          await close();
        }
        if(s.clock-last>1.15){
          const moved=await exec(function(){
            const s=duel20.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(q=>q.boss),cv=document.querySelector('#world'),m=cv.getContext('2d').getTransform(),b=cv.getBoundingClientRect();
            const coords=p=>({x:(p.x*1536*m.a+m.e)/cv.width,y:(p.y*1024*m.d+m.f)/cv.height});
            const visible=p=>{const c=coords(p);return c.x>.04&&c.x<.96&&c.y>.05&&c.y<.95;};
            let p=e;
            if(!visible(e)||!Aventura.sight(s,s,e)){duel20.nav||={nodes:f.nodes};p=Mundo.path(duel20.nav,s,e).findLast(q=>visible(q)&&Math.hypot((q.x-s.x)*3072,(q.y-s.y)*2048)>16);}
            if(!p)return null;const v=coords(p);cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:b.left+v.x*b.width,clientY:b.top+v.y*b.height}));return p.id||[p.x,p.y];
          });meta.inputs.push({pointer:moved});last=s.clock;
        }
        if(s.near&&s.mana>=12)await input('f','KeyF');
        if(s.near&&s.vigor>7)await input('x','KeyX');
        if(s.sight&&s.distance<135&&s.vigor>4)await input('q','KeyQ');
        await sleep(100);s=await read();
      }
      if(video)await video;
    }
    meta.end=await read();meta.events=await evaluate('duel20.events');meta.steps=await evaluate('duel20.steps');save();
    await capture(prefix+mode+'-final');
    if(field&&!meta.end.foe&&meta.end.hp>0){
      await click('#settings');await label('Salvar agora');const before=await evaluate("JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'))");
      await load();const resumed=await evaluate("(()=>{const s=Estado.carregar('campanha'),a=s.adv,f=a.visited[a.run+'-'+a.floor];return {hp:s.hp,boss:f.enemies.find(o=>o.boss)?.hp,xp:s.xp,run:a.run}})()");
      meta.restored=resumed;if(before.xp!==resumed.xp||resumed.boss!==0)throw Error('Retomada divergente');save();
    }
    if(errors.length)throw Error(errors.join('\n'));
    console.log(JSON.stringify({mode,elapsed:meta.end.clock-initial.clock,hp:meta.end.hp,foe:meta.end.foe,phases:[...new Set(meta.steps.map(x=>x.phase))],moves:meta.events.filter(e=>e.kind==='release').map(e=>e.art),restored:meta.restored}));
  }catch(error){meta.error=String(error);try{meta.last=await read();meta.events=await evaluate('duel20.events');meta.steps=await evaluate('duel20.steps');}catch{}save();throw error;}
};
