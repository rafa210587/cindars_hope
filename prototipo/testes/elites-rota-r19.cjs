'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,sleep,until,capture,record,errors}){
  const mode=process.env.PROTO_ELITES_ROTA_R19,slam=mode==='pancada';
  const root='prototipo/evidencia/pos-correcoes',relative='campanha-45-r19/'+(slam?'golpes-perigosos/':'elites/'),folder=path.join(root,relative);
  const requested=mode.startsWith('assassino')?'enemy_veilkin_voidassassin':mode==='campeao'||slam?'enemy_corrupted_orc_champion':'enemy_puzzle_golem';
  const prior=mode.startsWith('assassino')?'campanha-45-r18':'campanha-45-r17';
  const depth=mode.startsWith('assassino')?75:65,explosion=mode==='golem-explosao';
  fs.mkdirSync(folder,{recursive:true});
  const raw=fs.readFileSync(path.join(root,prior,'partida-final.json'),'utf8'),inputs={};
  const startSha=crypto.createHash('sha256').update(raw).digest('hex');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
  await evaluate('('+function(requested,depth){
    const tick=Aventura.tick,log=window.eliteRun={notes:[],requested,depth};
    Aventura.tick=function(s,dt){
      log.s=s;
      const result=tick(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(q=>q.eliteAffix&&q.type===requested);
      if(a.floor===depth&&e){
        const named=Aventura.view(s).enemies.find(q=>q.id===e.id)?.name;
        const state={clock:a.clock,x:s.x,y:s.y,foeX:e.x,foeY:e.y,hero:s.hp,foe:e.hp,affix:e.eliteAffix,name:named,
          firstStatusResisted:!!e.wardSpent,focus:a.target,distance:Math.round(Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)),
          pending:e.pending?.id||null,actions:e.uses||0,guard:!!(a.guard>a.clock),blast:f.blasts?.[0]?.remaining??null};
        const sig=[state.hero,state.foe,state.pending,state.actions,state.firstStatusResisted,Math.ceil((state.blast??0)*4)].join('/');
        log.last=state;
        if(log.signature!==sig){log.signature=sig;log.notes.push(state);}
      }
      return result;
    };
  }.toString()+')('+JSON.stringify(requested)+','+depth+')');
  await click('#start');await until('!!eliteRun.s');
  const panel=()=>evaluate('document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel');
  async function close(){if(await panel())await click('#close');}
  async function key(k,code){inputs[k]=(inputs[k]||0)+1;await press(k,code);}
  async function map(n){await close();await key('m','KeyM');await label(n);inputs[n]=(inputs[n]||0)+1;}
  const read=()=>evaluate('('+function(){
    const s=eliteRun.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],near=(f?.enemies||[]).filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e)).map(e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048));
    return {scene:s.scene,run:a.run,floor:a.floor,clock:a.clock,hp:s.hp,energy:s.energy,mana:s.mana,gold:s.gold,x:s.x,y:s.y,level:s.level,weapon:a.right,potions:s.bag.item_consumable_potion_hp_small||0,dead:a.dead,seen:a.kills,closest:near.length?Math.min(...near):null,
      target:eliteRun.last,targeted:a.target};
  }.toString()+')()');
  const initial=await read(),trace=[initial];let clip,stopCapture,firstSeen=false,rootCause='';
  let lastHeal=-Infinity;
  async function fight(s){
    if((mode==='golem-provisoes'||explosion||mode==='campeao'||slam)&&s.hp<=70&&s.potions&&s.clock-lastHeal>=.8){
      await close();await key('i','KeyI');
      const buttons=()=>evaluate("Array.from(document.querySelectorAll('#panelBody button:not(.blocked)'),b=>b.firstChild?.textContent.trim())");
      if((await buttons()).includes('Mochila'))await label('Mochila');
      while(await evaluate("!!document.querySelector('#bag-prev:enabled')"))await click('#bag-prev');
      for(let i=0;i<16;i++){
        const found=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(eliteRun.s.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})");
        if(found){await label('Consumir');inputs['Consumir poção']=(inputs['Consumir poção']||0)+1;break;}
        if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
        await click('#bag-next');
      }
      await close();lastHeal=s.clock;
    }
    if(s.closest===null||s.closest>160||slam&&s.target?.distance<150)return;
    if(s.closest<110&&s.energy>4)await key('x','KeyX');
    if(s.mana>=12)await key('f','KeyF');
    if(s.closest<80&&s.energy>12)await key('1','Digit1');
  }
  async function toward(){
    return evaluate('('+function(){
      const s=eliteRun.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(q=>q.type===eliteRun.requested&&q.eliteAffix&&q.hp>0);
      if(!e)return false;
      const cv=document.querySelector('#world'),box=cv.getBoundingClientRect(),mat=cv.getContext('2d').getTransform();
      const screen=p=>({x:(p.x*1536*mat.a+mat.e)/cv.width,y:(p.y*1024*mat.d+mat.f)/cv.height});
      const visible=p=>{const v=screen(p);return v.x>.04&&v.x<.96&&v.y>.05&&v.y<.92;};
      let point=e;
      if(!visible(e)||!Aventura.sight(s,s,e)){
        eliteRun.nav||={nodes:f.nodes};const path=Mundo.path(eliteRun.nav,s,e,null,true);
        point=path.findLast(p=>visible(p)&&Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>14);
      }
      if(!point)return false;const p=screen(point);
      cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+p.x*box.width,clientY:box.top+p.y*box.height}));return true;
    }.toString()+')()');
  }
  try{
    if(initial.scene!=='cave'){await map('Caverna');await until('eliteRun.s.scene==="cave"',500);}
    await map('Subir um andar');
    const gateEnd=performance.now()+95000;
    while(await panel()!=='ascent'&&performance.now()<gateEnd){const s=await read();if(s.dead)throw Error('Derrota no caminho até a escada de subida');await fight(s);await sleep(110);}
    await label('Marco · andar '+depth);inputs['Marco · andar '+depth]=1;await close();await until('eliteRun.s.adv.floor==='+depth);
    const entry=await read();trace.push(entry);
    const end=performance.now()+155000;let lastRoute=-Infinity,lastNote=-Infinity;
    while(performance.now()<end){
      const s=await read();if(s.dead||s.target?.foe===0)break;
      if(await panel())await close();
      if(performance.now()-lastNote>2500){trace.push(s);lastNote=performance.now();}
      if(!firstSeen&&s.target?.distance<220){firstSeen=true;await capture('pos-correcoes/'+relative+mode+'-aproximacao');}
      if(!clip&&s.target?.distance<140){
        const duration=explosion||slam?()=>new Promise(resolve=>{
          const timer=setTimeout(resolve,26000);
          stopCapture=()=>{clearTimeout(timer);resolve();};
        }):()=>sleep(5000);
        clip=record('pos-correcoes/'+relative+mode+'-confronto',duration,Infinity);
      }
      if(performance.now()-lastRoute>650){if(await toward())inputs['clique no mapa']=(inputs['clique no mapa']||0)+1;lastRoute=performance.now();}
      if(slam&&s.target?.actions>=2){await sleep(600);break;}
      await fight(s);await sleep(125);
    }
    await sleep(1050);
  }catch(error){rootCause=String(error);}
  if(stopCapture)stopCapture();
  if(clip)await clip;
  const last=await read(),observed=await evaluate('eliteRun.notes');trace.push(last);
  let restoration=null;
  if(!last.dead&&last.floor===depth){
    await close();await click('#settings');await label('Salvar agora');await load();
    await evaluate("(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.eliteReload=s;return tick(s,dt);};})()");
    await click('#start');await until('!!window.eliteReload');
    restoration=await evaluate('('+function(type,depth){
      const s=eliteReload,a=s.adv;
      const e=a.visited[a.run+'-'+depth]?.enemies.find(q=>q.eliteAffix&&q.type===type);
      return e?{floor:a.floor,id:e.id,hp:e.hp,maxHp:e.maxHp,affix:e.eliteAffix,wardSpent:!!e.wardSpent}:null;
    }.toString()+')('+JSON.stringify(requested)+','+depth+')');
  }
  const out={source:prior,startSha,requested,depth,inputs,trace,observed,last,rootCause,restoration,errors};
  fs.writeFileSync(path.join(folder,mode+'-percurso.json'),JSON.stringify(out,null,2)+'\n');
  console.log({mode,depth,notes:observed.length,start:initial.floor,end:last.floor,hero:last.hp,foe:last.target?.foe,rootCause,restoration,errors});
  if(errors.length||!observed.length||rootCause)throw Error(rootCause||'Percurso sem leituras');
};
