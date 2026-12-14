'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');

module.exports=async function({load,evaluate,click,label,press,until,sleep,capture,errors}){
  const output=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r19/provisoes');
  fs.mkdirSync(output,{recursive:true});
  const budget=Number(process.env.PROTO_PROVISOES_R19);
  const source=process.env.PROTO_SAVE_PROVISOES||path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r18/partida-final.json');
  const raw=fs.readFileSync(source,'utf8'),digest=crypto.createHash('sha256').update(raw).digest('hex');
  const opts=()=>evaluate("Array.from(document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)'),b=>b.firstChild?.textContent.trim())");
  const close=async()=>{if(await evaluate("!document.getElementById('shade').hidden"))await click('#close');};
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
  await load();
  await evaluate('('+function(){
    const tick=Aventura.tick;
    const record=window.provisions={hero:null,events:[],previous:''};
    Aventura.tick=function(s,dt){
      const msg=tick(s,dt);record.hero=s;
      const a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f?.enemies.find(e=>e.boss);
      if(s.scene==='cave'&&a.floor===80){
        const key=[s.hp,boss?.hp,boss?.uses,a.dead].join('/');
        if(key!==record.previous)record.events.push({clock:a.clock,hp:s.hp,boss:boss?.hp,uses:boss?.uses||0});
        record.previous=key;
      }
      return msg;
    };
  }.toString()+')()');
  await click('#start');await until('!!provisions.hero');
  const project=function(){
    const s=provisions.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f?.enemies.find(e=>e.boss);
    const distance=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);
    const live=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed);
    const near=live.filter(e=>Aventura.sight(s,s,e)).sort((u,v)=>distance(u)-distance(v))[0];
    return {floor:a.floor,run:a.run,scene:s.scene,hp:s.hp,energy:s.energy,mana:s.mana,clock:a.clock,level:s.level,xp:s.xp,weapon:a.right,
      potions:s.bag.item_consumable_potion_hp_small||0,boss:boss?.hp,bossMax:boss?.maxHp,bossRange:boss?distance(boss):null,
      kills:Object.values(a.kills).reduce((n,k)=>n+k,0),dead:a.dead,near:near?distance(near):null,enemy:near?.id,
      position:[s.x,s.y],panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel};
  };
  const read=()=>evaluate('('+project.toString()+')()');
  const initial=await read();
  if(initial.scene!=='cave')throw Error('Requer save orgânico dentro da caverna.');
  if(initial.floor!==80){
    await press('m','KeyM');await label('Subir um andar');await until("document.querySelector('#shade').dataset.panel==='ascent'&&!document.querySelector('#shade').hidden",1200);
    await label('Marco · andar 80');await close();
  }
  const start=await read();if(!start.boss)throw Error('O guardião já havia caído.');
  if(start.potions<budget)throw Error('Estoque inferior ao orçamento pedido.');
  const approach=function(){
    const s=provisions.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f.enemies.find(e=>e.boss);
    const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
    const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
    const visible=p=>{const b=screen(p);return b.x>.04&&b.x<.96&&b.y>.05&&b.y<.95;};
    let p=boss;
    if(!visible(boss)||!Aventura.sight(s,s,boss)){
      provisions.nav||={nodes:f.nodes};const route=Mundo.path(provisions.nav,s,boss);
      p=route.findLast(q=>visible(q)&&Math.hypot((q.x-s.x)*3072,(q.y-s.y)*2048)>15);
    }
    if(!p)return;
    const v=screen(p);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+v.x*box.width,clientY:box.top+v.y*box.height}));
  };
  let used=0,s=start,routeAt=-1e6,nextStair=-1e6,steps=0,reason;
  while(!(reason=s.dead?'derrota':s.floor===81?'saída':s.clock-start.clock>=180?'limite de três minutos de jogo':null)&&steps++<1900){
    if(s.hp<66&&s.potions&&used<budget){
      await close();await press('i','KeyI');if((await opts()).includes('Mochila'))await label('Mochila');
      for(let i=0;i<5;i++){
        const picked=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(provisions.hero.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})");
        if(picked){await label('Consumir');break;}
        if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
        await click('#bag-next');
      }
      await close();const after=await read();if(after.potions<s.potions)used++;
      s=after;
    }
    if(s.panel==='descent'){
      const choices=await opts();
      const down=choices.find(x=>x==='Descer ao andar 81');
      if(down)await label(down);await close();
    }else if(s.panel){await close();}
    if(s.near!=null&&s.near<350&&s.mana>=10)await press('f','KeyF');
    if(s.near!=null&&s.near<130&&s.energy>5)await press('x','KeyX');
    if(s.boss>0&&s.clock-routeAt>1.25){await evaluate('('+approach.toString()+')()');routeAt=s.clock;}
    if(s.boss===0&&s.clock-nextStair>8){await close();await press('m','KeyM');await label('Descer um andar');nextStair=s.clock;}
    await sleep(115);s=await read();
  }
  const file='limite-'+budget;
  const events=await evaluate('provisions.events');
  const result={source:path.basename(source),sha256:digest,initial,start,end:s,reason:reason||'limite de entradas',budget,used,steps,
    duration:+(s.clock-start.clock).toFixed(2),kills:s.kills-start.kills,events,errors};
  fs.writeFileSync(path.join(output,file+'.json'),JSON.stringify(result,null,2));
  await capture('pos-correcoes/campanha-45-r19/provisoes/'+file);
  console.log(JSON.stringify({budget,used,reason,duration:result.duration,kills:result.kills,hp:s.hp,boss:s.boss}));
  if(errors.length)throw Error(errors.join('\n'));
};
