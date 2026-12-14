'use strict';
const fs=require('node:fs'),path=require('node:path');
const {performance}=require('node:perf_hooks');
module.exports=async function({load,evaluate,click,label,press,until,sleep,capture,record,assert,errors}){
  const attempt=process.env.PROTO_WYRM_R18,finale=attempt.startsWith('ithryndor'),opponent=finale?'boss_ithryndor':'enemy_cindershard_wyrm';
  const root='prototipo/evidencia/pos-correcoes',folder=path.join(root,'campanha-45-r18',finale?'ithryndor':'wyrm');
  fs.mkdirSync(folder,{recursive:true});
  const bowFinal=attempt.startsWith('ithryndor-arco');
  const potionBudget=attempt==='ithryndor-arco-cinco'?5:Infinity;
  const source=bowFinal?'campanha-45-r17/arquivista-provisoes/travessia-101-checkpoint.json':finale?'campanha-45-r14/antes-da-escolha.json':'campanha-45-r16/partida-final.json';
  const raw=fs.readFileSync(path.join(root,source),'utf8');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
  await evaluate('('+function(opponent){
    const original=Aventura.tick;
    window.wyrmR18={events:[],prev:null,opponent};
    Aventura.tick=function(s,dt){
      const result=original(s,dt),a=s.adv,w=window.wyrmR18;w.hero=s;
      const e=a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.type===opponent&&e.boss);
      if(e&&s.scene==='cave'){
        const signature=[e.hp,e.phase,e.pending?.id,e.uses,s.hp,a.dead].join('/');
        if(w.prev!==signature){
          w.events.push({clock:a.clock,hero:s.hp,foe:e.hp,max:e.maxHp,phase:e.phase,preparing:e.pending?.id||null,
            uses:e.uses||0,airborne:e.airborneUntil>a.clock,exposed:e.landedUntil>a.clock,defeated:a.dead});w.prev=signature;
        }
      }
      return result;
    };
  }.toString()+')('+JSON.stringify(opponent)+')');
  await click('#start');await until('!!wyrmR18.hero');
  const close=async()=>{if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');};
  const options=()=>evaluate("Array.from(document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)'),b=>b.firstChild?.textContent.trim())");
  const map=async text=>{await close();await press('m','KeyM');await label(text);};
  const stocked=attempt!=='espada';
  const focused=finale||['duelo','duelo-com-prioridade','curva-por-andar','sopro-e-pouso'].includes(attempt);
  const preparation=[];
  async function enterFireCave(){
    if(stocked){
      await map('Cindar’s Hope');await until("wyrmR18.hero.scene==='town'");
      await map('Mercado');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='market'",550);
      for(let i=0;i<70;i++){
        const ops=await options(),state=await evaluate("({shop:wyrmR18.hero.village.shop,potions:wyrmR18.hero.bag.item_consumable_potion_hp_small||0})");
        if(state.potions>=5)break;
        const purchase=ops.find(op=>/^Comprar · Poção (pequena )?de vida$/i.test(op));
        const choice=purchase||ops.find(op=>op==='Banca de mantimentos')||(state.shop!=='shop_general_store'&&ops.find(op=>op==='Escolher comerciante'))||ops.find(op=>op==='Ver mercadorias')||ops.find(op=>op==='Aguardar 1 hora');
        if(choice){await label(choice);preparation.push(choice);}else if(i%4===0)await map('Mercado');
        await sleep(180);
      }
      assert.ok(await evaluate('wyrmR18.hero.bag.item_consumable_potion_hp_small>=5'),JSON.stringify((await options()).slice(0,18)));
      await close();
    }
    await press('i','KeyI');await label('Equipamento e reparo');
    const sword=(await options()).find(x=>/^Principal · Espada de aço/i.test(x));
    assert.ok(sword);await label(sword);
    if(focused)await label('Equipar Armadura média de liga bromeciana');
    await close();
    await press('k','KeyK');
    await evaluate("(()=>{const select=document.querySelector('#prepared-spell');select.value="+JSON.stringify(focused?'spell_ice_nova':'spell_heal')+";select.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await close();if(stocked){await map('Fazenda');await until("wyrmR18.hero.scene==='farm'");}
    await map('Caverna');
    await until("wyrmR18.hero.scene==='cave'");
    await map('Subir um andar');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent'");
    await label('Marco · andar 50');await close();await until('wyrmR18.hero.adv.floor===50');
  }
  if(finale){
    await map('Fonte de Anya');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='shrine'");
    for(const action of ['Purificação avançada','Usar a Fonte','Confirmar · Usar','Encontrar Ithryndor']){
      await label(action);preparation.push(action);
    }
    await close();await until("wyrmR18.hero.scene==='cave'&&wyrmR18.hero.adv.ending==='use'");
  }else await enterFireCave();
  const read=()=>evaluate('('+function(){
    const s=wyrmR18.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f.enemies.find(e=>e.boss&&e.type===wyrmR18.opponent);
    const foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e));
    const distance=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);
    return {scene:s.scene,dead:a.dead,hp:s.hp,energy:s.energy,mana:s.mana,clock:a.clock,weapon:a.right,guard:a.guard>a.clock,
      level:s.level,xp:s.xp,gold:s.gold,branchDone:!!a.branchDone,ending:a.ending||null,
      potions:s.bag.item_consumable_potion_hp_small||0,prep:foes.some(e=>e.pending&&e.pending.at-a.clock<.22&&distance(e)<155),nearest:foes.length?Math.min(...foes.map(distance)):null,
      bossHp:boss.hp,max:boss.maxHp,distance:distance(boss),phase:boss.phase,used:boss.uses||0,air:boss.airborneUntil>a.clock,landing:boss.landedUntil>a.clock,
      panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel};
  }.toString()+')()');
  const start=await read(),shots=new Set(),where='pos-correcoes/campanha-45-r18/'+path.basename(folder)+'/';
  async function towardsBoss(){
    return evaluate('('+function(){
      const s=wyrmR18.hero,a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f.enemies.find(e=>e.type===wyrmR18.opponent&&e.boss);
      const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect(),mat=canvas.getContext('2d').getTransform();
      const screen=p=>({x:(p.x*1536*mat.a+mat.e)/canvas.width,y:(p.y*1024*mat.d+mat.f)/canvas.height});
      const visible=p=>{const q=screen(p);return q.x>.03&&q.x<.97&&q.y>.04&&q.y<.96;};
      let point=boss;
      if(!visible(boss)||!Aventura.sight(s,s,boss)){
        wyrmR18.nav||={nodes:f.nodes};const path=Mundo.path(wyrmR18.nav,s,boss);
        point=path.findLast(p=>visible(p)&&Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>15);
      }
      if(!point)return false;const p=screen(point);
      canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+p.x*box.width,clientY:box.top+p.y*box.height}));
      return true;
    }.toString()+')()');
  }
  let lastRoute=-Infinity,current=start,clip,potionsUsed=0;
  const end=performance.now()+180000;
  while(performance.now()<end&&!current.dead&&current.bossHp>0){
    if(current.panel)await close();
    if(attempt==='sopro-e-pouso'&&!clip&&current.distance<185)
      clip=record(where+'sopro-e-pouso',()=>sleep(8000),Infinity);
    if(current.hp<66&&current.potions&&stocked&&potionsUsed<potionBudget){
      await press('i','KeyI');if((await options()).includes('Mochila'))await label('Mochila');
      while(await evaluate("!!document.querySelector('#bag-prev:enabled')"))await click('#bag-prev');
      for(let i=0;i<16;i++){
        if(await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(wyrmR18.hero.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})")){
          await label('Consumir');potionsUsed++;break;
        }
        if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
        await click('#bag-next');
      }
      await close();
    }
    if((focused?current.distance<135:current.hp<64)&&current.mana>=20)await press('f','KeyF');
    if(current.prep&&!current.guard&&current.energy>(bowFinal?3:focused?25:3))await press('Shift','ShiftLeft');
    if(bowFinal&&current.energy>18&&current.distance<600)await press('q','KeyQ');
    else if(focused&&current.energy>=13&&current.distance<62)await press('q','KeyQ');
    else if(!focused&&current.energy>6&&current.nearest!==null&&current.nearest<100)await press('x','KeyX');
    if(performance.now()-lastRoute>=((attempt==='rastro'||focused)?700:4200)){
      if(attempt==='rastro'||focused)await towardsBoss();else await map(!stocked&&current.nearest!==null&&current.nearest<260?'Combate':'Descer um andar');
      lastRoute=performance.now();
    }
    const pose=finale?'fase-'+current.phase:current.landing?'pouso':current.air?'voo':'';
    if(pose&&current.distance<350&&!shots.has(pose)){shots.add(pose);await capture(where+attempt+'-'+pose);}
    await sleep(85);current=await read();
  }
  const trace=await evaluate('wyrmR18.events');
  if(clip)await clip;
  await capture(where+attempt+'-desfecho');
  let restored=false;
  if(finale&&current.branchDone){
    await click('#settings');await label('Salvar agora');await load();
    await evaluate("(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.ithAfterLoad=s;return tick(s,dt);};})()");
    await click('#start');await until("window.ithAfterLoad?.adv.ending==='use'&&ithAfterLoad.adv.branchDone");
    restored=await evaluate("ithAfterLoad.adv.kills.boss_ithryndor>0");
    assert.ok(restored);
  }
  fs.writeFileSync(path.join(folder,attempt+'.json'),JSON.stringify({source,preparation,start,end:current,potionBudget:Number.isFinite(potionBudget)?potionBudget:null,potionsUsed,restored,trace,errors},null,2));
  assert.deepEqual(errors,[]);assert.ok(start.max>124);console.log(JSON.stringify({start,end:current,samples:trace.length}));
};
