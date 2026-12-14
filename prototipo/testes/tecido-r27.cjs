'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r27/fazenda');
  fs.mkdirSync(dir,{recursive:true});const trace=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json');
  const resume=process.env.PROTO_RETOMAR_LA_R27==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(trace)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r26/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroLa,v=s.village,b=s.bag;return {day:s.day,hour:s.hour,scene:s.scene,gold:s.gold,wool:b.item_animal_wool||0,cloth:b.item_material_cloth||0,feed:b.item_animal_feed||0,sheep:v.herd.animal_sheep||null,pasture:v.pastureUntil||0,station:v.station,barn:v.homesBuilt.includes('barn'),job:v.jobs.find(j=>j.id==='recipe_cloth_from_wool')||null,receipt:v.lastReceipt||0,msg:s.history[0]?.msg};})()");
  async function record(action,detail={}){const s=await state();rows.push({action,...s,...detail});fs.writeFileSync(trace,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroLa)'));console.log(action,s.day,s.gold,s.feed,s.wool,s.cloth,s.msg);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroLa=s;return old(s);};})()");await click('#start');await until('!!window.heroLa');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  const has=t=>evaluate('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')');
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1000);await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1200);}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await record('Campanha retomada');
  if(!(await state()).sheep){
    if((await state()).gold<185){
      await close();await press('i','KeyI');if(await has('Mochila'))await btn('Mochila');
      await btn('Recolher · Icor do vazio');await btn('Recolher · Icor do vazio');await btn('Recolher · Icor do vazio');await record('Três icores retirados das entregas');
      if((await state()).scene!=='farm'){await map('Fazenda');await until("heroLa.scene==='farm'",1200);}
      await place('Caixa de remessas','shipping');await manifest.send({evaluate,label,until},'Icor do vazio',3);
      await place('Descanso','bed');await btn('Dormir até amanhã');await record('Receita do icor para capital inicial');assert.ok((await state()).gold>=185);
    }
    await place('Criação de animais','animals');const initial=await state();await btn('Adotar · Ovelha');await btn('Comprar ração');const bought=await state();assert.equal(initial.gold-bought.gold,185);assert.equal(bought.feed,5);await record('Ovelha e cinco rações compradas');
  }
  if(!rows.some(r=>r.action==='Lã recolhida')){
    while(!(await state()).sheep.stock){
      await place('Criação de animais','animals');const before=await state();
      if(before.sheep.fed!==before.day){await btn('Alimentar · Ovelha 1');await record('Ovelha alimentada');assert.ok(!await has('Alimentar · Ovelha 1'));}
      await place('Descanso','bed');await btn('Dormir até amanhã');await record('Dia de produção');
    }
    await open();const ready=await state();assert.ok(ready.sheep.stock>=2);await place('Criação de animais','animals');await capture('pos-correcoes/campanha-45-r27/fazenda/ovelha');
    await btn('Ovelha 1 · recolher Lã');await record('Lã recolhida');assert.equal((await state()).sheep.stock,0);assert.ok(!await has('Ovelha 1 · recolher Lã'));
  }
  if(!rows.some(r=>r.action==='Tecido recolhido')){
    await place('Oficina','workshop');if((await state()).station!==6)await btn('Alfaiataria');
    const before=await state();await click('[data-recipe-id="recipe_cloth_from_wool"]');await capture('pos-correcoes/campanha-45-r27/fazenda/tecido');
    await click('#craft-confirm');const ordered=await state();assert.equal(before.wool-ordered.wool,2);assert.equal(ordered.job.qty,1);await open();assert.equal((await state()).job.qty,1);
    await place('Oficina','workshop');await click('[data-craft-job]');await record('Tecido recolhido');assert.equal((await state()).cloth,1);
  }
  await place('Caixa de remessas','shipping');const before=await state();assert.ok(before.wool>=1);
  const q=await evaluate("({cloth:Aldeia.shipmentQuote(heroLa,'item_material_cloth',1).added,wool:Aldeia.shipmentQuote(heroLa,'item_animal_wool',1).added})");
  await manifest.send({evaluate,label,until},'Tecido',1);await manifest.send({evaluate,label,until},'Lã',1);await record('Tecido e lã enviados',q);await place('Descanso','bed');await btn('Dormir até amanhã');const paid=await state();assert.equal(paid.gold-before.gold,q.cloth+q.wool);await open();assert.equal((await state()).gold,paid.gold);assert.equal((await state()).cloth,0);await record('Pagamento após recarga',{gain:q.cloth+q.wool});assert.deepEqual(errors,[]);
};
