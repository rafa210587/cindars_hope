'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,walk,until,sleep,capture,assert,errors}){
  const mode=process.env.PROTO_OFICINA_R19,branch=mode.split('-')[0],root='prototipo/evidencia/pos-correcoes',archive=root+'/campanha-45-r19/oficina';
  const where=mode==='bancada'?'oficina-vaalara/':'pos-correcoes/campanha-45-r19/oficina/',folder='prototipo/evidencia/'+where;
  fs.mkdirSync(folder,{recursive:true});
  const source=mode==='coleta'?root+'/campanha-45-r14/partida-final.json':archive+'/'+({bancada:'apos-producao',laboratorio:'apos-coleta',reparo:'apos-coleta',escolha:'apos-producao',validade:'apos-producao',venda:'apos-producao',sem:'antes-do-golpe',com:'antes-do-golpe'})[branch]+'.json';
  const raw=fs.readFileSync(source,'utf8'),hash=crypto.createHash('sha256').update(raw).digest('hex');
  const trace={source,hash,mode,steps:[],errors};
  const write=()=>fs.writeFileSync(path.join(folder,mode+'.json'),JSON.stringify(trace,null,2));
  const bind=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
  const close=async()=>{for(let i=0;i<5&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');};
  const ops=()=>evaluate("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent.trim())");
  const ready=async text=>{await until("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].some(b=>b.firstChild?.textContent.trim()==="+JSON.stringify(text)+")",700);await label(text);};
  const map=async text=>{await close();await press('m','KeyM');await label(text);};
  const view=()=>evaluate('o19.read()');
  async function note(action){trace.steps.push({action,state:await view()});write();}
  async function save(file){await close();await click('#settings');await label('Salvar agora');const v=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");fs.writeFileSync(path.join(folder,file+'.json'),v);await close();}
  async function equip(regex){
    await close();await press('i','KeyI');await ready('Equipamento e reparo');
    const w=(await ops()).find(name=>regex.test(name));assert.ok(w,JSON.stringify(await ops()));await label(w);await close();
  }
  async function oilSlot(){
    await close();await press('i','KeyI');if((await ops()).includes('Mochila'))await label('Mochila');
    while(await evaluate("!!document.querySelector('#bag-prev:enabled')"))await click('#bag-prev');
    for(let i=0;i<18;i++){
      const selected=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(o19.s.pack[Number(b.dataset.slot)]?.id!=='item_consumable_oil_fire')return false;b.click();return true;})");
      if(selected)return;if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
    }
    throw Error('Óleo de fogo ausente na mochila.');
  }
  async function floor(n){await map('Subir um andar');await ready('Marco · andar '+n);await close();await until('o19.s.adv.floor==='+n);}
  const approach=(id,stopBeforeHit=false)=>bind(function(id,stopBeforeHit){
    const s=o19.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],enemy=f.enemies.find(e=>e.id===id);
    if(!enemy||enemy.hp<=0)return;
    const canvas=document.querySelector('#world'),rect=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
    const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
    const on=p=>{const q=screen(p);return q.x>.04&&q.x<.96&&q.y>.05&&q.y<.95;};
    const distance=x=>Math.hypot((x.x-s.x)*3072,(x.y-s.y)*2048);
    let next=enemy;
    if(!on(enemy)||!Aventura.sight(s,s,enemy)||stopBeforeHit){
      const nav=o19.nav||(o19.nav={nodes:f.nodes}),path=Mundo.path(nav,s,enemy);
      next=path.findLast(p=>on(p)&&distance(p)>16&&(!stopBeforeHit||Math.hypot((p.x-enemy.x)*3072,(p.y-enemy.y)*2048)>47));
    }
    if(!next)return;const p=screen(next);
    canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:rect.left+p.x*rect.width,clientY:rect.top+p.y*rect.height}));
  },id,stopBeforeHit);
  try{
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
    await bind(function(){
      const w=window.o19={};const load=Estado.carregar;
      Estado.carregar=function(...args){const s=load(...args);if(args[0]==='campanha')w.s=s;return s;};
      const old=Aventura.tick;Aventura.tick=function(s,dt){w.s=s;return old(s,dt);};
      w.read=()=>{
        const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor];
        const res={scene:s.scene,house:s.house,door:s.village.door,panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel,
          floor:a.floor,run:a.run,x:s.x,y:s.y,hp:s.hp,mana:s.mana,energy:s.energy,day:s.day,clock:a.clock,dead:a.dead,gold:s.gold,level:s.level,xp:s.xp,
          weapon:a.right,integrity:a.durability[a.right],station:s.village.station,fang:s.bag.item_material_ember_fang||0,fiber:s.bag.item_material_fiber||0,oil:s.bag.item_consumable_oil_fire||0,coating:a.coating,
          free:s.pack.filter(x=>!x).length,arrows:s.bag.item_ammo_arrow_wood||0,kills:{hound:a.kills.enemy_ember_hound||0,shambler:a.kills.enemy_undead_shambler||0},target:a.target};
        if(s.scene==='cave')res.enemies=f.enemies.filter(e=>/enemy_(ember_hound|undead_shambler|oathless_shade|frostshard_wisp|puzzle_golem)$/.test(e.type)).map(e=>({id:e.id,hp:e.hp,max:e.maxHp,type:e.type,distance:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),sight:Aventura.sight(s,s,e),inReach:Aventura.weaponTargetInReach(s,e.id),recover:e.recoverUntil,core:e.coreExposed,screen:(()=>{const c=document.querySelector('#world'),m=c.getContext('2d').getTransform(),x=(e.x*1536*m.a+m.e)/c.width,y=(e.y*1024*m.d+m.f)/c.height;return x>.06&&x<.94&&y>.06&&y<.94;})()}));
        return res;
      };
    });
    await click('#start');await until('!!o19.s');await note('Checkpoint de origem');
    if(mode==='coleta'){
      await map('Descanso');await ready('Dormir até amanhã');await close();await note('Descanso antes da incursão');
      await map('Caixa de remessas');const qty=await evaluate("o19.s.bag.item_material_wood||0");
      if(qty)await require('./operar-manifesto.cjs').send({evaluate,label,until},'Madeira',qty);
      await close();await press('i','KeyI');await ready('Equipamento e reparo');
      const weapon=(await ops()).find(x=>/^Principal · Espada de aço/.test(x));assert.ok(weapon);await label(weapon);
      await close();await map('Caverna');await until("o19.s.scene==='cave'");await floor(40);await map('Descer um andar');await ready('Descer ao andar 41');await close();
      let s=await view();const target=s.enemies.filter(e=>e.type==='enemy_ember_hound'&&e.hp>0).sort((x,y)=>x.distance-y.distance)[0];assert.ok(target);
      const start=s.fang;await note('Matilha de cães e espada de aço');
      for(let i=0;i<120&&s.fang===start&&!s.dead;i++){
        await close();await approach(target.id);
        if(s.enemies.find(e=>e.id===target.id)?.distance<80)await press('q','KeyQ');
        if(s.hp<38&&s.mana>=15)await press('f','KeyF');
        await sleep(220);s=await view();
      }
      await note(s.fang>start?'Presa recebida na caverna':'Coleta interrompida antes da presa');assert.ok(s.fang>start);await capture(where+'presa-na-caverna');await save('apos-coleta');
    }
    if(mode==='laboratorio'){
      await map('Fazenda');await ready('Retornar à superfície');await close();await until("o19.s.scene==='farm'");await map('Cindar’s Hope');await until("o19.s.scene==='town'");
      await map('Distritos e endereços');await ready('Templo e fonte');await ready('Caminhar até · Laboratório de alquimia');
      for(let i=0;i<450;i++){
        const s=await view();if(s.house==='House_AlchemyLab'&&s.scene==='interior')break;
        if(s.door==='House_AlchemyLab')await press('e','KeyE');
        await sleep(100);
      }
      await note('Entrada no laboratório de Ozzra');
    }
    if(mode==='laboratorio'||mode==='bancada'){
      assert.equal((await view()).house,'House_AlchemyLab');
      await close();await press('m','KeyM');const choices=await ops();trace.choices=choices;write();
      if(choices.includes('Oficina'))await label('Oficina');
      else{
        await close();
        for(let i=0;i<160&&(await view()).panel!=='workshop';i++){
          await bind(function(){
            const s=o19.s,dst=Mundo.interiorSpots(s).find(p=>p.furniture==='Station_Alchemy');
            if(!dst)return;const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
            const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
            const on=p=>{const q=screen(p);return q.x>.03&&q.x<.97&&q.y>.05&&q.y<.95;};
            const point=on(dst)?dst:Mundo.path('interior:'+s.house,s,dst).findLast(p=>on(p)&&Math.hypot((s.x-p.x)*1536,(s.y-p.y)*1024)>10);
            if(!point)return;const {x:rx,y:ry}=screen(point);
            if(rx<0||rx>1||ry<0||ry>1)return;
            canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+rx*box.width,clientY:box.top+ry*box.height}));
          });
          await sleep(180);
        }
      }
      const recipe='[data-recipe-id="recipe_oil_fire"]';
      await until('!!document.querySelector('+JSON.stringify(recipe)+')',700);
      const before=await view();
      await click(recipe);
      const reviewing=await view();
      assert.equal(reviewing.fang,before.fang);
      assert.equal(reviewing.fiber,before.fiber);
      await until("!!document.querySelector('#craft-confirm:enabled')");
      await click('#craft-confirm');
      const ordered=await view();
      assert.equal(ordered.fang,before.fang-1);
      assert.equal(ordered.fiber,before.fiber-1);
      await note('Consumiu os insumos na estação');await ready('Recolher · Óleo de fogo');await note('Recolheu o óleo');
      await capture(where+'estacao-ozzra');
      if(mode==='laboratorio')await save('apos-producao');
    }
    if(mode==='escolha'){
      await map('Cindar’s Hope');await until("o19.s.scene==='town'");await map('Fazenda');await until("o19.s.scene==='farm'");
      await map('Descanso');await ready('Dormir até amanhã');await close();
      await press('i','KeyI');await ready('Equipamento e reparo');
      const weapon=(await ops()).find(x=>/^Principal · Arco básico/.test(x));assert.ok(weapon,'arco disponível: '+JSON.stringify(await ops()));await label(weapon);await close();
      await map('Caverna');await until("o19.s.scene==='cave'");await floor(65);
      let s=await view();const e=s.enemies.filter(e=>e.type==='enemy_oathless_shade'&&e.hp===e.max).sort((x,y)=>x.distance-y.distance)[0];assert.ok(e);
      for(let i=0;i<200&&!s.dead;i++){
        const enemy=s.enemies.find(x=>x.id===e.id);
        if(enemy.inReach&&enemy.sight&&enemy.screen){
          await save('antes-do-golpe');trace.enemy=e.id;
          fs.writeFileSync(path.join(folder,'alvo.json'),JSON.stringify({id:e.id,type:e.type},null,2));break;
        }
        await approach(e.id,true);await sleep(180);s=await view();
      }
      await note('Chegada à sombra do juramento no andar 65');assert.ok(trace.enemy);
    }
    if(branch==='venda'){
      await map('Cindar’s Hope');await until("o19.s.scene==='town'");await map('Fazenda');await until("o19.s.scene==='farm'");
      await map('Caixa de remessas');await until("!document.querySelector('#shade').hidden&&!!document.querySelector('#manifest-item')",700);
      await note('Carteira antes do despacho');trace.beforeManifest=await evaluate("document.querySelector('#panelBody').innerText.slice(0,1800)");
      const ids=mode==='venda-insumos'?['item_material_ember_fang','item_material_fiber']:['item_consumable_oil_fire'];
      for(const id of ids){
        const name=await evaluate('Aldeia.label('+JSON.stringify(id)+')');
        await require('./operar-manifesto.cjs').send({evaluate,label,until},name,1);
      }
      trace.afterManifest=await evaluate("document.querySelector('#panelBody').innerText.slice(0,1800)");
      await note('Remessa de uma receita');await map('Descanso');await ready('Dormir até amanhã');
      await close();await note('Liquidação no amanhecer');
    }
    if(mode==='validade'){
      await map('Cindar’s Hope');await until("o19.s.scene==='town'");
      await map('Fazenda');await until("o19.s.scene==='farm'");await oilSlot();await ready('Consumir');
      const coating=(await view()).coating;assert.equal(coating.weapon,'weapon_sword_steel');
      await note('Espada recebeu a cobertura de 180 s');await close();
      const deadline=Date.now()+360000,keys=['w','d','s','a'];let i=0,checkpoint=false;
      while(Date.now()<deadline&&(await view()).clock<coating.until){
        await walk(keys[i++%4],800);const now=await view();
        if(!checkpoint&&now.clock>coating.until-120){await save('validade-em-curso');await note('Gravação durante a caminhada');checkpoint=true;}
        if(i%32===0){trace.steps.push({action:'Caminhada na fazenda',state:now});write();}
      }
      const after=await view();assert.ok(after.clock>=coating.until);
      trace.activeEffects=await evaluate('Mochila.activeEffects(o19.s)');assert.ok(!trace.activeEffects.some(s=>/Óleo de fogo/.test(s)));
      await note('Prazo esgotado na fazenda');await save('validade-esgotada');
    }
    if(branch==='sem'||branch==='com'){
      let {id}=JSON.parse(fs.readFileSync(path.join(folder,'alvo.json'),'utf8'));
      if(mode.endsWith('-neutro')){
        const enemy=(await view()).enemies.filter(e=>e.type==='enemy_puzzle_golem'&&e.hp===e.max&&e.inReach&&e.sight&&e.screen).sort((a,b)=>a.distance-b.distance)[0];
        assert.ok(enemy);id=enemy.id;
      }
      trace.enemy=id;
      if(mode.endsWith('-troca'))await equip(/^Principal · Espada de aço/);
      await oilSlot();
      trace.itemDetails=await evaluate("document.querySelector('#panelBody').innerText.slice(-1200)");
      if(branch==='com'){await ready('Consumir');assert.ok((await view()).coating);}
      await note('Inventário antes de atacar');await close();
      if(mode.endsWith('-troca'))await equip(/^Principal · Arco básico/);
      let s=await view();trace.attackStart=s;
      const first=s.enemies.find(x=>x.id===id);assert.ok(first&&first.hp>0);
      for(let i=0;i<30&&s.enemies.find(x=>x.id===id)?.hp===first.hp&&!s.dead;i++){
        await approach(id);await sleep(150);s=await view();
      }
      trace.impacts=await evaluate("Aventura.effects(o19.s).filter(e=>e.actor==='player'&&e.kind==='impact')");
      await note('Primeiro acerto registrado');trace.damage=first.hp-s.enemies.find(e=>e.id===id).hp;assert.ok(trace.damage>0);
      await capture(where+'golpe-'+mode);await save('depois-'+mode);assert.ok(trace.impacts.some(x=>x.target===id&&x.art===s.weapon));
    }
    assert.deepEqual(errors,[]);write();console.log(trace.steps.map(r=>[r.action,r.state.scene,r.state.floor,r.state.fang,r.state.oil,r.state.fiber]));
  }catch(err){trace.error=String(err);try{trace.last=await view();trace.options=await ops();}catch{}write();throw err;}
};
