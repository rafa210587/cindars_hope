'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),first=path.join(base,'campanha-45-r29/relacoes'),stage=process.env.PROTO_ETAPA_OZZRA_R29,second=stage==='2',third=stage==='3',dir=third?path.join(first,'terceiro-pedido'):second?path.join(first,'segundo-pedido'):first,npc='Ozzra Fumacazul';
  fs.mkdirSync(dir,{recursive:true});const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_OZZRA_R29==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(resume?snap:third?path.join(first,'segundo-pedido/checkpoint.json'):second?path.join(first,'checkpoint.json'):path.join(base,'campanha-45-r28/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroOzzra,v=s.village;return {scene:s.scene,day:s.day,house:s.house,door:v.door,place:RotinasCidade.plan(s,'npc_ozzra').place,weather:v.weather,hour:s.hour,floor:s.adv.floor,dead:s.adv.dead,gold:s.gold,xp:s.xp,level:s.level,friend:v.friend.npc_ozzra||0,free:s.pack.filter(x=>!x).length,glow:s.bag.item_material_glowcap||0,stored:s.deliveries.item_material_glowcap||0,mission:v.chainLog.sq_ozzra_1?.done??null,msg:s.history[0]?.msg};})()");
  const social=()=>evaluate("(()=>{const s=heroOzzra,v=s.village;return {gifted:!!v.daily.giftnpc_ozzra,talked:!!v.daily.talknpc_ozzra,ice:s.bag.item_essence_ice||0,iceStock:s.deliveries.item_essence_ice||0,arcane:s.bag.item_essence_arcane||0,step2:v.chainLog.sq_ozzra_2?.done??null};})()");
  const hunt=()=>evaluate("(()=>{const s=heroOzzra,a=s.adv,v=s.village,f=a.visited[a.run+'-'+a.floor],witch=f?.enemies.find(e=>e.type==='enemy_veilkin_witch');return {run:a.run,hp:s.hp,cap:Aventura.limits(s).hp,mana:s.mana,witch:witch&&{id:witch.id,hp:witch.hp,distance:Math.hypot((s.x-witch.x)*3072,(s.y-witch.y)*2048)},kills:a.kills.enemy_veilkin_witch||0,quest:v.chainLog.sq_ozzra_3?.done??null,shop:!!v.flags.service_unlock_ozzra_scrolls,scroll:s.bag.scroll_cast_heal_minor||0};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...(second?await social():third?await hunt():{}),...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));if(!s.dead)fs.writeFileSync(snap,await evaluate('JSON.stringify(heroOzzra)'));console.log(action,s.scene,s.house,s.glow,s.mission,s.gold,s.xp,s.friend);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroOzzra=s;return old(s);};})()");await click('#start');await until('!!window.heroOzzra');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function close(){for(let i=0;i<8&&await panel();i++)await click('#close');}
  const ops=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1100);await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1200);}
  async function contact(){if((await ops()).includes('Conversar com '+npc))return;
    if((await state()).scene==='interior')await map(npc);
    else{if((await state()).scene!=='town'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'",1100);}await place('Moradores','residents');await btn(npc);}
    for(let i=0;i<500;i++){const o=await ops();if(o.includes('Conversar com '+npc))return;const s=await state();
      if(s.scene==='town'&&s.door&&s.door===s.place&&!(await panel())){await press('e','KeyE');await sleep(220);if((await state()).scene==='interior')await map(npc);}
      else if(s.scene==='interior'&&i%60===59)await map(npc);
      await sleep(110);
    }throw Error('Ozzra fora de alcance '+JSON.stringify(await state()));}
  async function bag(){await close();await press('i','KeyI');if((await ops()).includes('Mochila'))await btn('Mochila');}
  const fungus=await evaluate("Mochila.nome('item_material_glowcap')");
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Cópia da R28 retomada');
  if(third){
    const finish='Concluir pedido 3/3',service='Comprar pergaminho de cura';
    if((await hunt()).quest===null){await contact();await btn('Pedido pessoal 3/3 · '+npc);await note('Caçada aceita na presença de Ozzra');}
    if(!(await hunt()).quest&&!rows.some(r=>r.action==='Bruxa derrotada na expedição')){
      if((await state()).scene==='interior'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'");}
      if((await state()).scene==='town'){await map('Fazenda');await until("heroOzzra.scene==='farm'");}
      if((await state()).scene==='farm'){await map('Caverna');await until("heroOzzra.scene==='cave'");}
      const f=(await state()).floor;
      if(f>40){await place('Subir um andar','ascent');await btn('Marco · andar 40');await note('Marco conhecido do andar 40');}
      while((await state()).floor>38){const next=(await state()).floor-1;await place('Subir um andar','ascent');await btn('Subir ao andar '+next);await note('Escada ao andar '+next);}
      assert.ok((await hunt()).witch?.hp>0);await close();const previous=(await hunt()).kills;
      const destination=await evaluate("(()=>{const s=heroOzzra,v=Aventura.view(s),e=v.enemies.find(x=>x.type==='enemy_veilkin_witch'&&x.hp>0),places=v.sites.filter(p=>!p.broken&&!p.opened&&['vista','trace'].includes(p.kind));const p=places.sort((x,y)=>Math.hypot((x.x-e.x)*3072,(x.y-e.y)*2048)-Math.hypot((y.x-e.x)*3072,(y.y-e.y)*2048))[0],d=BiomasCaverna.catalog[p.band];return p.kind==='vista'?d.vista:d.traces[p.variant][0];})()");
      await press('m','KeyM');await btn(destination);
      for(let i=0;i<650&&(await hunt()).witch.distance>230;i++){
        const h=await hunt();if((await state()).dead)throw Error('Derrota a caminho de '+destination);
        if(h.hp<75&&await evaluate("heroOzzra.bag.item_consumable_potion_hp_small>0"))await click('#quickHud button[title="Atalho 1"]');
        if(await panel())break;await sleep(120);
      }
      await close();await note('Aproximação pelo ponto de interesse',{destination});
      await evaluate("(()=>{const orig=CombateAnimado.drawEnemy;CombateAnimado.drawEnemy=function(ctx,s,v,t,e,x,y,...rest){if(e.type==='enemy_veilkin_witch'&&e.hp>0){const m=ctx.getTransform(),cv=ctx.canvas,r=cv.getBoundingClientRect(),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;if(px>=12&&px<cv.width-12&&py>=22&&py<cv.height-4)window.ozzraTarget={x:r.left+px*r.width/cv.width,y:r.top+(py-4)*r.height/cv.height,time:performance.now()};}return orig.call(this,ctx,s,v,t,e,x,y,...rest);};})()");
      for(let i=0;i<900;i++){
        const h=await hunt();if(h.kills>previous)break;if((await state()).dead)throw Error('Derrota antes da bruxa');
        if(h.hp<78&&await evaluate("heroOzzra.bag.item_consumable_potion_hp_small>0"))await click('#quickHud button[title="Atalho 1"]');
        const on=await evaluate("(()=>{const p=window.ozzraTarget;if(!p||performance.now()-p.time>300)return false;document.querySelector('#world').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'mouse',clientX:p.x,clientY:p.y}));return true;})()");
        if(on){if(i%6===0)await press('1','Digit1');if(i%5===0)await press('2','Digit2');if(i%3===0)await press('f','KeyF');await press('x','KeyX');}
        if(!on||h.witch.distance>180){await evaluate("(async()=>{const s=heroOzzra,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(x=>x.type==='enemy_veilkin_witch'&&x.hp>0);if(!e)return;const d=p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048),route=Mundo.path(window.ozzraNav??={nodes:f.nodes},s,e),p=route.find(x=>d(x)>18)||e,dx=(p.x-s.x)*3072,dy=(p.y-s.y)*2048;const keys=[...(Math.abs(dx)>Math.abs(dy)*.45?[dx>0?'d':'a']:[]),...(Math.abs(dy)>Math.abs(dx)*.45?[dy>0?'s':'w']:[])];const signal=type=>keys.forEach(k=>window.dispatchEvent(new KeyboardEvent(type,{key:k,code:'Key'+k.toUpperCase(),bubbles:true})));signal('keydown');try{await new Promise(ok=>setTimeout(ok,140));}finally{signal('keyup');}})()");}
        if(i%40===0)console.log('Caçada',i,h.hp,h.witch.distance,h.witch.hp);await sleep(100);
      }
      assert.equal((await hunt()).kills,previous+1);await note('Bruxa derrotada na expedição');
    }
    if(!(await hunt()).quest){
      if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
      await contact();const before=await state(),promise=await evaluate("Aldeia.journal(heroOzzra,'sq_ozzra_3')[0].reward");await btn(finish);const after=await state();assert.equal(after.gold-before.gold,promise.gold);assert.equal(after.xp-before.xp,promise.xp);assert.equal(after.friend-before.friend,8);await note('Caçada entregue e serviço liberado',{promise});
    }
    await open();assert.ok((await hunt()).shop);
    if(!rows.some(r=>r.action==='Serviço e compra persistiram')){
      if(!(await state()).free&&!(await hunt()).scroll){
        if((await state()).scene==='interior'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'");}
        await map('Fazenda');await until("heroOzzra.scene==='farm'");await place('Caixa de remessas','shipping');
        const pile=await evaluate("(()=>{const p=heroOzzra.pack.find(p=>p&&p.n>0&&p.id.startsWith('item_material_'));return {name:Mochila.nome(p.id),n:p.n}})()");
        await manifest.send({evaluate,label,until},pile.name,pile.n);await note('Vaga para o pergaminho');
      }
      await contact();const price=await evaluate("Math.ceil(AldeiaDados.items.scroll_cast_heal_minor.value*1.25)"),before=await state(),stash=(await hunt()).scroll;await btn(service);const after=await state();assert.equal(before.gold-after.gold,price);assert.equal((await hunt()).scroll,stash+1);assert.ok(!(await ops()).includes(service));await note('Pergaminho comprado no novo serviço',{price});await open();assert.equal((await hunt()).scroll,stash+1);await note('Serviço e compra persistiram');
    }
    if((await hunt()).hp>=(await hunt()).cap){
      if((await state()).scene==='interior'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'");}
      if((await state()).scene==='town'){await map('Fazenda');await until("heroOzzra.scene==='farm'");}
      await map('Caverna');await until("heroOzzra.scene==='cave'");await map('Combate');await until('heroOzzra.hp<Aventura.limits(heroOzzra).hp',700);
    }
    await bag();const slot=await evaluate("heroOzzra.pack.findIndex(p=>p?.id==='scroll_cast_heal_minor')");
    for(let i=0;i<15&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++){const firstSlot=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(firstSlot>slot?'#bag-prev':'#bag-next');}
    await click('[data-slot="'+slot+'"]');const use=(await ops()).find(x=>/^Usar .*Cura Menor/i.test(x));assert.ok(use,'Pergaminho usável na mochila');
    const h=await hunt();await btn(use);const healed=await hunt();assert.ok(healed.hp>h.hp);assert.equal(healed.scroll,h.scroll-1);assert.equal(healed.mana,h.mana);await note('Cura do pergaminho em ferimento real',{beforeHP:h.hp,healed:healed.hp-h.hp});
    await open();assert.equal((await hunt()).scroll,healed.scroll);assert.ok((await hunt()).shop);await note('Consumo e serviço restaurados');assert.deepEqual(errors,[]);return;
  }
  if(second){
    const request='Pedido pessoal 2/3 · '+npc,finish='Concluir pedido 2/3';
    const info=async(t)=>evaluate('[...document.querySelectorAll("#panelBody button")].find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')?.innerText');
    while((await state()).friend<30){
      const daily=await social();
      if(daily.gifted){
        if((await state()).scene==='interior'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'");}
        if((await state()).scene!=='farm'){await map('Fazenda');await until("heroOzzra.scene==='farm'");}
        await place('Descanso','bed');await btn('Dormir até amanhã');await btn('Aguardar 1 hora');await btn('Aguardar 1 hora');
      }
      await contact();
      if(!rows.some(r=>r.requirement)){await note('Requisito de amizade no diálogo',{requirement:await info(request)});await capture('pos-correcoes/campanha-45-r29/relacoes/segundo-pedido/amizade');}
      if(!(await social()).talked){await btn('Conversar com '+npc);await note('Conversa diária');}
      if((await state()).friend<30&&!(await social()).gifted){
        const gift=await evaluate("Aldeia.label('item_essence_arcane')"),before=await state(),beforeItem=(await social()).arcane;
        await btn('Presentear · '+gift);const after=await state();assert.equal(after.friend-before.friend,6);assert.equal((await social()).arcane,beforeItem-1);await note('Essência arcana oferecida');
        assert.ok(!(await ops()).includes('Presentear · '+gift));
      }
    }
    await contact();if((await social()).step2===null){await btn(request);await note('Segundo pedido aceito',{objective:await info(finish)});}
    if(!(await social()).step2){
      if(!(await state()).free&&!(await social()).ice){
        if((await state()).scene==='interior'){await map('Cindar’s Hope');await until("heroOzzra.scene==='town'");}
        await map('Fazenda');await until("heroOzzra.scene==='farm'");await place('Caixa de remessas','shipping');
        const n=await evaluate("heroOzzra.pack.filter(p=>p?.id==='item_material_stone').at(-1).n");await manifest.send({evaluate,label,until},'Pedra',n);await note('Espaço liberado para essência de gelo');
      }
      const ice=await evaluate("Mochila.nome('item_essence_ice')");
      await bag();if((await social()).ice<1)await btn('Recolher · '+ice);await contact();assert.ok(!(await ops()).includes(finish));const objective=await info(finish);assert.match(objective,/Essência de gelo.*1\/2/i);await note('Uma essência não completa',{objective});await capture('pos-correcoes/campanha-45-r29/relacoes/segundo-pedido/uma-essencia');
      await bag();await btn('Recolher · '+ice);await open();assert.equal((await social()).ice,2);await contact();const before=await state(),promise=await evaluate("Aldeia.journal(heroOzzra,'sq_ozzra_2')[0].reward");await capture('pos-correcoes/campanha-45-r29/relacoes/segundo-pedido/duas-essencias');
      await btn(finish);const after=await state();assert.equal(after.gold-before.gold,promise.gold);assert.equal(after.xp-before.xp,promise.xp);assert.equal(after.friend-before.friend,promise.friend);assert.equal((await social()).ice,0);await note('Segundo pedido entregue',{promise});
    }
    await open();await contact();assert.equal((await social()).step2,true);assert.ok(!(await ops()).includes(finish));await note('Pagamento e amizade restaurados');assert.deepEqual(errors,[]);return;
  }
  if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
  if((await state()).free<1&&!(await state()).glow){await place('Caixa de remessas','shipping');const n=await evaluate("heroOzzra.pack.filter(p=>p?.id==='item_material_stone').at(-1).n");await manifest.send({evaluate,label,until},'Pedra',n);await note('Espaço para os cogumelos');}
  await contact();if((await state()).mission===null){await btn('Pedido pessoal 1/3 · '+npc);await note('Pedido aceito no laboratório');}
  if(!(await state()).mission){
    await bag();while((await state()).glow<4)await btn('Recolher · '+fungus);
    await contact();assert.ok(!(await ops()).includes('Concluir pedido 1/3'));await note('Entrega indisponível com quatro cogumelos');await capture('pos-correcoes/campanha-45-r29/relacoes/quatro');
    await bag();await btn('Recolher · '+fungus);await open();assert.equal((await state()).glow,5);assert.equal((await state()).mission,false);
    await contact();await capture('pos-correcoes/campanha-45-r29/relacoes/entrega');const before=await state(),promised=await evaluate("Aldeia.journal(heroOzzra,'sq_ozzra_1')[0].reward");await btn('Concluir pedido 1/3');const after=await state();
    assert.equal(before.glow-after.glow,5);assert.equal(after.friend-before.friend,promised.friend);assert.equal(after.gold-before.gold,promised.gold);assert.equal(after.xp-before.xp,promised.xp);await note('Remuneração do primeiro pedido',{promised,goldGain:after.gold-before.gold,xpGain:after.xp-before.xp,affinityGain:after.friend-before.friend});
  }
  await open();const final=await state();assert.ok(final.mission);assert.equal(final.glow,0);await contact();assert.ok(!(await ops()).includes('Concluir pedido 1/3'));await note('Conclusão e estoque após recarga');assert.deepEqual(errors,[]);
};
