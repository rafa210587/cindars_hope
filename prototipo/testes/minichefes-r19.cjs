'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cases={
  matriarca:{round:5,floor:55,type:'enemy_ashwing_matriarch'},
  orc:{round:9,floor:80,type:'enemy_orc_warlord'}
};
module.exports=async function({load,evaluate,click,label,press,walk,until,sleep,capture,record,assert,errors}){
  const name=process.env.PROTO_MINICHEFES_R19,config=cases[name.split('-')[0]],probe=name.endsWith('-combate')?'':name.split('-')[1]||'',guardProbe=name.endsWith('-guarda');
  const root='prototipo/evidencia/pos-correcoes',relative='pos-correcoes/campanha-45-r19/minichefes/';
  const folder=path.join('prototipo/evidencia',relative);
  fs.mkdirSync(folder,{recursive:true});
  const barrierProbe=name.includes('-barreira'),evadeExecute=barrierProbe&&name.endsWith('-esquiva');
  const round=name.includes('-novo-')?11:config.round;
  const source=barrierProbe?'campanha-45-r19/minichefes/orc-executar-guarda-save.json':'campanha-45-r'+round+'/partida-final.json',raw=fs.readFileSync(path.join(root,source),'utf8');
  const hash=crypto.createHash('sha256').update(raw).digest('hex');
  const trace={source,hash,config,probe,guardProbe,inputs:[],events:[],errors};
  const write=()=>fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify(trace,null,2));
  const bind=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
  async function hook(){
    await bind(function(config,saveDive){
      const tick=Aventura.tick,w=window.mini19={config,rows:[],nav:null};
      w.read=function(){
        const s=w.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(e=>e.type===config.type);
        const distance=target=>Math.hypot((s.x-target.x)*3072,(s.y-target.y)*2048);
        const nearby=f?.enemies.filter(o=>o.hp>0&&!o.sealed&&Aventura.sight(s,s,o)&&distance(o)<220)||[];
        return {scene:s.scene,run:a.run,floor:a.floor,hp:s.hp,mana:s.mana,energy:s.energy,x:s.x,y:s.y,clock:a.clock,xp:s.xp,level:s.level,gold:s.gold,weapon:a.right,integrity:a.durability[a.right],dead:!!a.dead,guard:a.guard>a.clock,
          orcHit:e&&Aventura.effects(s).findLast(ev=>ev.actor===e.id&&ev.target==='player'&&(ev.kind==='impact'||ev.kind==='deflect'))||null,
          bag:{...s.bag},carried:[...a.carried],kills:a.kills[config.type]||0,totalKills:Object.values(a.kills).reduce((x,y)=>x+y,0),
          ashRemaining:Math.max(0,(a.ashBlindUntil||0)-a.clock),landedRemaining:Math.max(0,(e?.landedUntil||0)-a.clock),
          nearby:nearby.length,imminent:nearby.some(o=>o.pending&&o.pending.at-a.clock<.19&&distance(o)<150),
          enemy:e?{id:e.id,hp:e.hp,max:e.maxHp,uses:e.uses||0,pending:e.pending?.id||null,execution:!!e.pending?.execution,missUntil:e.chargeMissUntil||0,next:e.next,heading:a.heading,foeX:e.x,foeY:e.y,sealed:!!e.sealed,distance:distance(e),sight:Aventura.sight(s,s,e)}:null};
      };
      Aventura.tick=function(s,dt){
        const out=tick(s,dt);w.hero=s;
        if(audit()){
          const r=w.read(),signature=[r.enemy.hp,r.enemy.uses,r.enemy.pending,r.enemy.missUntil,r.enemy.execution,r.hp,r.kills,r.dead].join('|');
          if(saveDive&&!w.diveSave&&r.enemy.pending==='action_ashwing_matriarch_special')w.diveSave=JSON.stringify(s);
          if(signature!==w.last){w.rows.push(r);w.last=signature;}
        }
        return out;
        function audit(){return s.scene==='cave'&&s.adv.floor===config.floor&&s.adv.visited[s.adv.run+'-'+config.floor]?.enemies.some(e=>e.type===config.type);}
      };
    },config,name==='matriarca-cinzas-video');
  }
  const input=async(key,code)=>{trace.inputs.push({key});await press(key,code);};
  const close=async()=>{if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');};
  const read=()=>evaluate('mini19.read()');
  const options=()=>evaluate("Array.from(document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)'),b=>b.firstChild?.textContent.trim())");
  async function map(destination){await close();await input('m','KeyM');await label(destination);}
  async function prepare(){
    await map('Subir um andar');
    await until("document.querySelector('#shade').dataset.panel==='ascent'&&!document.querySelector('#shade').hidden",1000);
    await label('Retornar à superfície');await close();await until("mini19.hero.scene==='farm'");
    await map('Descanso');await until("document.querySelector('#shade').dataset.panel==='bed'&&!document.querySelector('#shade').hidden",1000);
    await label('Dormir até amanhã');await close();await map('Cindar’s Hope');await until("mini19.hero.scene==='town'");
    await map('Mercado');await until("document.querySelector('#shade').dataset.panel==='market'&&!document.querySelector('#shade').hidden",1000);
    for(let i=0;i<45;i++){
      if(((await read()).bag.item_consumable_potion_hp_small||0)>=5)break;
      const selector='[data-pair-source=shop][data-pair-item=item_consumable_potion_hp_small]';
      if(await evaluate('!!document.querySelector('+JSON.stringify(selector)+')'))await click(selector);
      const ops=await options(),shop=await evaluate('mini19.hero.village.shop');
      const choice=ops.find(x=>/^Comprar · Poção (pequena )?de vida$/i.test(x))||
        (shop!=='shop_general_store'&&(ops.find(x=>x==='Banca de mantimentos')||ops.find(x=>x==='Escolher comerciante')))||
        ops.find(x=>x==='Ver mercadorias')||ops.find(x=>x==='Aguardar 1 hora')||ops.find(x=>x==='Banca de mantimentos');
      if(!choice)throw Error('Banca indisponível: '+ops.slice(0,8));
      await label(choice);
    }
    trace.supplies=await read();
    assert.ok(trace.supplies.bag.item_consumable_potion_hp_small>=5);
    await map('Fazenda');await until("mini19.hero.scene==='farm'");await map('Caverna');await until("mini19.hero.scene==='cave'");
  }
  async function drink(){
    await input('i','KeyI');if((await options()).includes('Mochila'))await label('Mochila');
    for(let i=0;i<5;i++){
      const picked=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(mini19.hero.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})");
      if(picked){await label('Consumir');break;}
      if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
      await click('#bag-next');
    }
    await close();
  }
  const nav=()=>bind(function(){
    const w=mini19,s=w.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],foe=f.enemies.find(e=>e.type===w.config.type);
    const canvas=document.querySelector('#world'),rect=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
    const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
    const on=p=>{const q=screen(p);return q.x>.04&&q.x<.96&&q.y>.05&&q.y<.95;};
    let next=foe;
    if(!on(foe)||!Aventura.sight(s,s,foe)){
      w.nav||={nodes:f.nodes};next=Mundo.path(w.nav,s,foe).findLast(p=>on(p)&&Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>15);
    }
    if(!next)return null;
    const p=screen(next);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:rect.left+p.x*rect.width,clientY:rect.top+p.y*rect.height}));
    return {x:next.x,y:next.y,target:next===foe};
  });
  try{
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
    await load();await hook();await click('#start');await until('!!mini19.hero');
    trace.start=await read();
    if(name.includes('-preparo-'))await prepare();
    if(barrierProbe){
      await input('k','KeyK');
      await evaluate("(()=>{const select=document.querySelector('#prepared-spell');select.value='spell_arcane_barrier';select.dispatchEvent(new Event('change',{bubbles:true}));})()");
      await close();await input('f','KeyF');
    }else{
      await close();await input('m','KeyM');await label('Subir um andar');
    await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent'",750);
      await label('Marco · andar '+config.floor);await close();
    }
    await until('mini19.hero.adv.floor==='+config.floor);
    let s=trace.arrival=await read(),nextWalk=0,screen=false;
    let clip=name.endsWith('-video')&&config===cases.orc?record(relative+'executar-em-combate',()=>sleep(6200),Infinity):null;
    const deadline=Date.now()+100000;
    while(Date.now()<deadline&&!s.dead&&s.enemy?.hp>0){
      await close();
      if(!clip&&name==='matriarca-cinzas-video'&&s.enemy.pending==='action_ashwing_matriarch_special')
        clip=record(relative+'matriarca-mergulho',()=>sleep(6800),Infinity);
      if(name.includes('-preparo-')&&s.hp<65&&s.bag.item_consumable_potion_hp_small){await drink();s=await read();}
      if(probe==='cinzas'&&s.ashRemaining>0&&!trace.ashSeen){
        trace.ashSeen=s;await capture(relative+name+'-efeito');break;
      }
      if(probe){
        if(guardProbe&&s.imminent&&!s.guard&&s.energy>=3)await input('Shift','ShiftLeft');
        if(guardProbe&&s.hp<30&&!trace.lowCheckpoint){
          await click('#settings');await label('Salvar agora');
          const raw=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
          fs.writeFileSync(path.join(folder,name+'-save.json'),raw);
          trace.lowCheckpoint=true;await close();
        }
        if(s.enemy.execution&&!trace.executeSeen){
          trace.executeSeen=await read();await capture(relative+name+'-sinal');
        }
        if(!trace.dodge&&(probe==='esquiva'&&s.enemy.pending==='action_orc_warlord_special'||evadeExecute&&s.enemy.execution)){
          const key=await bind(function(){
            const s=mini19.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],foe=f.enemies.find(e=>e.type===mini19.config.type);
            const dx=(s.x-foe.x)*3072,dy=(s.y-foe.y)*2048;
            const choices=Math.abs(dx)>Math.abs(dy)?[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]]:[['a',-1,0],['d',1,0],['w',0,-1],['s',0,1]];
            return choices.find(([,x,y])=>[12,24,48,64].every(n=>PisoCaverna.clear(s.x+x*n/3072,s.y+y*n/2048,f.nodes)))?.[0]||choices[0][0];
          });
          trace.dodge={before:s,key};await walk(key,140);await input(' ','Space');await walk(key,200);trace.dodge.after=await read();
        }
        if(trace.dodge&&s.enemy.missUntil>s.clock)break;
        if(trace.executeSeen&&!s.enemy.pending)break;
        if(probe==='executar'&&s.enemy.sight&&s.enemy.distance<=250&&s.enemy.distance>30){
          const dx=(s.enemy.foeX-s.x)*3072,dy=(s.enemy.foeY-s.y)*2048;
          const key=Math.abs(dx)>Math.abs(dy)?(dx>0?'d':'a'):(dy>0?'s':'w');
          if(s.hp>=30&&s.imminent&&!s.guard&&s.energy>8)await input('Shift','ShiftLeft');
          await walk(key,90);trace.inputs.push({walk:key,clock:s.clock});
        }
        if(Date.now()>=nextWalk&&s.enemy.distance>245){
          trace.inputs.push({pointer:await nav(),clock:s.clock});nextWalk=Date.now()+550;
        }
        await sleep(35);s=await read();continue;
      }
      if(s.enemy.distance<270&&!screen){await capture(relative+name+'-aproximacao');screen=true;}
      if(s.imminent&&!s.guard&&s.energy>7)await input('Shift','ShiftLeft');
      if(s.enemy.distance<270&&s.enemy.sight&&s.mana>=25)await input('f','KeyF');
      if(Date.now()>=nextWalk){trace.inputs.push({pointer:await nav(),clock:s.clock});nextWalk=Date.now()+650;}
      if(s.enemy.distance<(s.weapon?.includes('bow')?620:70)&&s.enemy.sight&&s.energy>4)await input('q','KeyQ');
      else if(s.nearby&&s.energy>9&&s.enemy.distance>=130)await input('q','KeyQ');
      await sleep(85);s=await read();
    }
    trace.final=s;trace.events=await evaluate('mini19.rows');write();
    if(clip)await clip;
    if(name==='matriarca-cinzas-video'){
      const saved=await evaluate('mini19.diveSave');
      if(saved)fs.writeFileSync(path.join(folder,'matriarca-durante-aviso.json'),saved);
    }
    await capture(relative+name+'-final');
    if(!s.enemy?.hp&&!s.dead){
      await click('#settings');await label('Salvar agora');
      trace.saved=await bind(function(config){
        const save=Estado.carregar('campanha'),f=save.adv.visited[save.adv.run+'-'+config.floor];
        return {xp:save.xp,kills:save.adv.kills[config.type],foe:f.enemies.find(e=>e.type===config.type).hp,essences:Object.fromEntries(Object.entries(save.bag).filter(([id])=>id.startsWith('item_essence_')))};
      },config);
      await load();await hook();await click('#start');await until('!!mini19.hero');
      trace.restored=await read();assert.equal(trace.restored.enemy.hp,0);assert.equal(trace.restored.kills,trace.saved.kills);assert.equal(trace.restored.xp,trace.saved.xp);
    }
    write();assert.deepEqual(errors,[]);console.log(JSON.stringify({name,dead:s.dead,foe:s.enemy,restored:!!trace.restored}));
  }catch(err){trace.error=String(err);try{trace.events=await evaluate('mini19.rows');trace.last=await read();}catch{}write();throw err;}
};
