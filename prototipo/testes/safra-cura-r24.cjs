'use strict';
const fs=require('node:fs'),path=require('node:path');
const manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r24/economia');
  fs.mkdirSync(dir,{recursive:true});
  const repeat=process.env.PROTO_REPETIR_ALQUIMIA_R24==='1',liquidate=process.env.PROTO_VENDER_SAFRA_R24==='1';
  const trace=path.join(dir,repeat?'repeticao.json':'resultado.json'),snap=path.join(dir,repeat?'checkpoint-repeticao.json':'checkpoint.json'),resume=process.env.PROTO_RETOMAR_SAFRA_R24==='1'&&fs.existsSync(snap);
  const fullPlot=process.env.PROTO_COLHEITA_LOTADA_R24==='1';
  const source=fs.readFileSync(fullPlot?path.join(dir,'colheita-lotada.json'):repeat||liquidate?path.join(dir,'antes-da-alquimia.json'):resume?snap:path.join(base,'campanha-45-r23/partida-final.json'),'utf8');
  const history=repeat?JSON.parse(fs.readFileSync(path.join(dir,'resultado.json'))).rows:[];
  const rows=resume?JSON.parse(fs.readFileSync(trace)).rows:repeat?history.slice(0,history.findIndex(r=>r.action==='Fungo e tendão recuperados das entregas')+1):[];
  const seed='item_seed_crystal_berry',potion='item_consumable_potion_hp_medium',recipe='recipe_potion_hp_medium';
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  const names=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent?.trim())");
  const state=()=>evaluate("(()=>{const s=heroSafra,v=s.village,b=s.bag,a=s.adv;return {day:s.day,hour:s.hour,scene:s.scene,floor:a.floor,run:a.run,level:s.level,xp:s.xp,hp:s.hp,max:Aventura.limits(s).hp,gold:s.gold,seed:b.item_seed_crystal_berry||0,fruit:b.item_crop_crystal_berry||0,fungus:b.item_material_glowcap||0,tendon:b.item_material_sinew||0,stockFungus:s.deliveries?.item_material_glowcap||0,stockTendon:s.deliveries?.item_material_sinew||0,medium:b.item_consumable_potion_hp_medium||0,small:b.item_consumable_potion_hp_small||0,job:v.jobs.find(j=>j.id==='recipe_potion_hp_medium')?.key||null,station:v.station,water:v.water,plot:v.plots[0],selected:v.index,stock:v.stock,free:s.pack.filter(x=>!x).length,receipt:v.lastReceipt||0,dead:a.dead,history:s.history[0]?.msg};})()");
  async function note(action){const r=await state();rows.push({action,...r});fs.writeFileSync(trace,JSON.stringify({source:'Save R23 integral, interface Chromium e relógio normal; cópia independente da campanha.',rows},null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroSafra)'));console.log(action,r.day,r.scene,r.gold,r.hp,r.history);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroSafra=s;return old(s);};})()");await click('#start');await until('!!window.heroSafra');}
  async function close(){for(let i=0;i<8&&await panel();i++)await click('#close');}
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):not(:disabled)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1050);await label(t);}
  async function map(t){await close();await press('m','KeyM');const ok=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');if(!ok)throw Error('Destino indisponível: '+t);}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1050);}
  async function travel(code,label){if((await state()).scene!==code){await map(label);await until('heroSafra.scene==='+JSON.stringify(code));}}
  async function farm(){
    if((await state()).scene==='cave'){await map('Fazenda');await until("heroSafra.adv.dead||(!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent')",1200);
      if((await state()).dead){await note('Derrota na retirada');if(!['corpse','battle'].includes(await panel()))await place('Preparar combate','battle');await btn('Despertar na Fonte');}
      else await btn('Retornar à superfície');
    }
    await travel('farm','Fazenda');
  }
  async function bag(){await close();await press('i','KeyI');if((await names()).includes('Mochila'))await btn('Mochila');}
  async function ensurePlot(){
    await place('Canteiros','plots');
    for(let i=0;i<15&&(await state()).selected!==0;i++){
      const r=await state();await btn(r.selected>7?'Próximo canteiro':'Canteiro anterior');await until("heroSafra.village.index!=="+r.selected);
    }
  }
  async function sendStock(){
    await place('Caixa de remessas','shipping');
    const amount=await evaluate("heroSafra.pack.filter(p=>p?.id==='item_material_stone').slice(-(3-heroSafra.pack.filter(p=>!p).length)).reduce((sum,p)=>sum+p.n,0)");
    await manifest.send({evaluate,label,until},'Pedra',amount);await note('Remessa para financiar o cultivo: '+amount+' × Pedra');
    assert.ok((await state()).free>=3);
  }
  await evaluate('Estado.salvar('+source+',"campanha")');await open();
  if(liquidate){
    const log=[],before=await state();await place('Caixa de remessas','shipping');
    for(const [id,n] of [['item_crop_crystal_berry',1],['item_material_glowcap',3],['item_material_sinew',1]]){
      const item=await evaluate('Aldeia.label('+JSON.stringify(id)+')');
      const quote=await evaluate('Aldeia.shipmentQuote(heroSafra,'+JSON.stringify(id)+','+n+')');
      await manifest.send({evaluate,label,until},item,n);log.push({item,n,added:quote.added,total:quote.total});
    }
    await place('Descanso','bed');await btn('Dormir até amanhã');const paid=await state();
    assert.equal(paid.gold-before.gold,126);assert.equal(log.reduce((total,r)=>total+r.added,0),110);
    if(paid.hour<9)await btn('Aguardar 1 hora');
    await travel('town','Cindar’s Hope');await place('Mercado','market');await btn('Escolher comerciante');await btn('Banca de mantimentos');
    const small='item_consumable_potion_hp_small';
    for(let i=0;i<2;i++){await click('[data-pair-source="shop"][data-pair-item="'+small+'"]');await click('[data-shop-buy="v:market:buy:'+small+'"]');}
    const ended=await state();assert.equal(paid.gold-ended.gold,80);assert.equal(ended.small-before.small,2);
    await open();const restored=await state();assert.equal(restored.gold,ended.gold);assert.equal(restored.small,ended.small);
    fs.writeFileSync(path.join(dir,'venda-alternativa.json'),JSON.stringify({log,initialGold:before.gold,paid:paid.gold,receipt:paid.receipt,finalGold:restored.gold,smallBefore:before.small,smallAfter:restored.small},null,2));
    console.log('Alternativa de remessa e duas poções',log,restored.gold,restored.small);return;
  }
  if(fullPlot){
    await ensurePlot();
    const check=await evaluate("(()=>{const s=heroSafra,b=[...document.querySelectorAll('#panelBody button')].find(b=>b.firstChild?.textContent==='Colher Baga de cristal');return {blocked:b.classList.contains('blocked')||b.disabled,label:b.textContent,age:s.village.plots[0].age,quantity:s.bag.item_crop_crystal_berry||0,free:s.pack.filter(p=>!p).length};})()");
    assert.ok(check.blocked);assert.equal(check.age,5);assert.equal(check.free,0);
    await label('Colher Baga de cristal');assert.deepEqual([check.age,check.quantity],[(await state()).plot.age,(await state()).fruit]);
    await capture('pos-correcoes/campanha-45-r24/economia/safra-sem-vaga');
    fs.writeFileSync(path.join(dir,'safra-sem-vaga.json'),JSON.stringify(check,null,2));console.log(check);return;
  }
  const capacityPhase=process.env.PROTO_ENTREGAS_R24;
  if(capacityPhase){
    await bag();
    const probe=()=>evaluate("(()=>{const s=heroSafra,id='item_material_glowcap',label='Recolher · '+Mochila.nome(id),b=[...document.querySelectorAll('#panelBody button')].find(x=>x.firstChild?.textContent===label);return {room:Mochila.roomFor(s,id),label:b.textContent,blocked:b.disabled||b.classList.contains('blocked'),bag:s.bag[id]||0,pending:s.deliveries[id]||0,stock:Object.keys(s.deliveries).length,gold:s.gold};})()");
    const before=await probe();assert.equal(before.room,0);assert.equal(before.blocked,capacityPhase==='depois');
    await label(await evaluate("'Recolher · '+Mochila.nome('item_material_glowcap')"));const after=await probe();assert.deepEqual(after,before);
    fs.writeFileSync(path.join(dir,'entregas-'+capacityPhase+'.json'),JSON.stringify({before,after,toast:await evaluate("document.querySelector('#toast').textContent")},null,2));console.log(before);return;
  }
  await note(resume?'Retomada':'R23 aberta');
  if(!rows.some(r=>r.action==='Poção recolhida')){
    await farm();
    if(!rows.some(r=>r.action==='Semente comprada')){
      if((await state()).free<3)await sendStock();
      await travel('town','Cindar’s Hope');await place('Mercado','market');
      await btn('Escolher comerciante');await btn('Banca de sementes e utensílios');
      const card='[data-pair-source="shop"][data-pair-item="'+seed+'"]';await click(card);const before=await state();
      await click('[data-shop-buy="v:market:seed:'+seed+'"]');await note('Semente comprada');
      assert.equal((await state()).seed,before.seed+1);
    }
    await farm();
    if(!rows.some(r=>r.action==='Colheita da baga de cristal')){
      await ensurePlot();
      if(!(await state()).plot.seed){const plant=(await names()).find(n=>/Plantar .*baga de cristal/i.test(n));if(!plant)throw Error('Plantio ausente '+(await names()).slice(0,30));await btn(plant);await note('Semente plantada');}
      for(let i=0;i<9&&(await state()).plot.age<5;i++){
        let r=await state();
        if(!r.plot.watered){
          if(!r.water){await place('Pesca','water');await btn('Encher o regador');await ensurePlot();}
          await btn('Regar');await note('Regar a baga');
        }
        await place('Descanso','bed');await btn('Dormir até amanhã');await note('Amanhecer da safra');await ensurePlot();
      }
      if((await state()).free<3){await sendStock();await ensurePlot();}
      const harvest=(await names()).find(n=>/Colher .*baga de cristal/i.test(n));if(!harvest)throw Error('Colheita ausente');
      await btn(harvest);await note('Colheita da baga de cristal');assert.ok((await state()).fruit>0);
    }
    if(!(await state()).job){
      await bag();for(const [k,id,n] of [['fungus','item_material_glowcap',3],['tendon','item_material_sinew',1]]){
        while((await state())[k]<n){const old=(await state())[k],display=await evaluate('Mochila.nome('+JSON.stringify(id)+')');await btn('Recolher · '+display);assert.equal((await state())[k],old+1);}
      }
      await note('Fungo e tendão recuperados das entregas');await place('Oficina','workshop');if((await state()).station!==4)await btn('Alquimia');
      const card='[data-recipe-id="'+recipe+'"]';await click(card);await capture('pos-correcoes/campanha-45-r24/economia/receita');
      await click('#craft-confirm');await note('Poção encomendada');assert.ok((await state()).job);
      await open();assert.ok((await state()).job);await note('Trabalho persistiu ao reabrir');
    }
    await place('Oficina','workshop');if((await state()).station!==4)await btn('Alquimia');
    await click('[data-craft-job]');await note('Poção recolhida');assert.equal((await state()).medium,1);
  }
  if(!rows.some(r=>r.action==='Poção média usada na caverna')){
    await bag();
    const slot=await evaluate('heroSafra.pack.findIndex(s=>s?.id==='+JSON.stringify(potion)+')');
    for(let i=0;i<20&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++)await click('#bag-next');
    await click('[data-slot="'+slot+'"]');
    await evaluate("(()=>{const e=document.querySelector('select[aria-label=\"Atribuir à barra rápida\"]');e.value='1';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await close();await travel('cave','Caverna');await note('Retorno ao andar 65');
    await map('Combate');
    for(let n=0;n<700&&(await state()).hp>60;n++){
      if(await panel()==='battle')await close();
      await sleep(90);
    }
    assert.ok((await state()).hp<=60&&!(await state()).dead,'O encontro precisa deixar dano real para a poção');
    await close();
    const effect=await evaluate("(()=>{const s=heroSafra,id='item_consumable_potion_hp_medium',before={hp:s.hp,n:s.bag[id]},expected=Mochila.recovery(s,id).hp;document.querySelector('#quickHud button[title=\"Atalho 2\"]').click();return {before,expected,after:{hp:s.hp,n:s.bag[id]||0},floor:s.adv.floor};})()");
    assert.equal(effect.after.n,effect.before.n-1);assert.equal(effect.after.hp-effect.before.hp,effect.expected);assert.ok(effect.expected>0);
    fs.writeFileSync(path.join(dir,'cura-observada.json'),JSON.stringify(effect,null,2));await note('Poção média usada na caverna');
  }
  await close();await press('Escape','Escape');await open();const saved=await state();assert.equal(saved.medium,0);await note('Consumo persistiu após recarga');assert.deepEqual(errors,[]);
};
