'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r25/mana'),rows=[];
  fs.mkdirSync(dir,{recursive:true});
  const source=fs.readFileSync(path.join(base,'campanha-45-r24/partida-final.json'),'utf8');
  const potion='item_consumable_potion_mp_small',spores='item_material_spores',thread='item_material_mycel_thread';
  const state=()=>evaluate("(()=>{const s=heroMana;return {day:s.day,floor:s.adv.floor,scene:s.scene,mana:s.mana,cap:Aventura.limits(s).mana,gold:s.gold,free:s.pack.filter(p=>!p).length,spores:s.bag.item_material_spores||0,thread:s.bag.item_material_mycel_thread||0,reserveSpores:s.deliveries.item_material_spores||0,reserveThread:s.deliveries.item_material_mycel_thread||0,potions:s.bag.item_consumable_potion_mp_small||0,station:s.village.station,quick:s.quick.slice(),jobs:s.village.jobs.map(j=>({id:j.id,n:j.qty})),dead:s.adv.dead};})()");
  async function record(action,detail={}){const s=await state();rows.push({action,...s,...detail});fs.writeFileSync(path.join(dir,'percurso.json'),JSON.stringify(rows,null,2));console.log(action,s.scene,s.mana,s.potions);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroMana=s;return old(s);};})()");await click('#start');await until('!!window.heroMana');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1000);await label(t);}
  async function map(t){await close();await press('m','KeyM');const clicked=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');assert.ok(clicked,t);}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1100);}
  async function bag(){await close();await press('i','KeyI');if(await evaluate("[...document.querySelectorAll('#panelBody button')].some(b=>b.firstChild?.textContent==='Mochila')"))await btn('Mochila');}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await open();await record('Cópia da R24 retomada');
  const start=await state();assert.equal(start.free,0);assert.equal(start.mana,15);
  await map('Fazenda');await btn('Retornar à superfície');
  if((await state()).scene!=='farm'){await map('Fazenda');await until("heroMana.scene==='farm'");}
  await place('Caixa de remessas','shipping');
  const stones=await evaluate("heroMana.pack.filter(p=>p?.id==='item_material_stone').slice(-3).reduce((sum,p)=>sum+p.n,0)");
  await manifest.send({evaluate,label,until},'Pedra',stones);await record('Espaço liberado via remessa',{stones});
  await bag();
  for(const [id,n] of [[spores,4],[thread,2]]){
    const name=await evaluate('Mochila.nome('+JSON.stringify(id)+')');for(let i=0;i<n;i++)await btn('Recolher · '+name);
  }
  await record('Retirada dos materiais');const materials=await state();assert.equal(materials.spores,4);assert.equal(materials.thread,2);
  assert.equal(start.reserveSpores-materials.reserveSpores,4);assert.equal(start.reserveThread-materials.reserveThread,2);
  await place('Oficina','workshop');if((await state()).station!==4)await btn('Alquimia');
  await click('[data-recipe-id="recipe_potion_mp_small"]');
  await evaluate("(()=>{const input=document.querySelector('#craft-batches');input.value='2';input.dispatchEvent(new Event('input',{bubbles:true}));})()");
  const quote=await evaluate("({materials:document.querySelector('.craft-materials').innerText,facts:document.querySelector('.craft-facts').innerText,enabled:!document.querySelector('#craft-confirm').disabled})");
  await record('Orçamento para duas poções',quote);assert.ok(quote.enabled);await capture('pos-correcoes/campanha-45-r25/mana/lote');
  await click('#craft-confirm');await open();assert.ok((await state()).jobs.some(j=>j.id==='recipe_potion_mp_small'&&j.n===2));
  await place('Oficina','workshop');await click('[data-craft-job]');const made=await state();assert.equal(made.potions,2);assert.equal(made.spores,0);assert.equal(made.thread,0);await record('Lote recolhido após recarga');
  await bag();const slot=await evaluate('heroMana.pack.findIndex(p=>p?.id==='+JSON.stringify(potion)+')');
  for(let j=0;j<16&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');j++){const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');}
  await click('[data-slot="'+slot+'"]');await evaluate("(()=>{const e=document.querySelector('select[aria-label=\"Atribuir à barra rápida\"]');e.value='1';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await close();await map('Caverna');await until("heroMana.scene==='cave'");await close();
  const result=await evaluate("(()=>{const s=heroMana,id='item_consumable_potion_mp_small',mana=s.mana,expected=Mochila.recovery(s,id).mana,n=s.bag[id];document.querySelector('#quickHud button[title=\"Atalho 2\"]').click();return {mana,expected,after:s.mana,used:n-s.bag[id],floor:s.adv.floor};})()");
  assert.ok(result.expected>0);assert.equal(result.after-result.mana,result.expected);assert.equal(result.used,1);await record('Poção usada no atalho 2',result);
  await open();const end=await state();assert.equal(end.potions,1);assert.equal(end.quick[1],potion);assert.equal(end.mana,result.after);assert.equal(end.gold,start.gold);await record('Mana e poção restante após recarga');assert.deepEqual(errors,[]);
};
