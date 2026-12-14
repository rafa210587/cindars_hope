'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r28/tunica'),id='item_armor_robe_arcane';
  fs.mkdirSync(dir,{recursive:true});const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_TUNICA_R28==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r27/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroTunica,v=s.village;return {scene:s.scene,day:s.day,floor:s.adv.floor,dead:s.adv.dead,armor:s.adv.worn.armor,weapon:s.adv.right,free:s.pack.filter(x=>!x).length,station:v.station,wool:s.bag.item_animal_wool||0,cloth:s.bag.item_material_cloth||0,robe:s.bag.item_armor_robe_arcane||0,maxMana:Aventura.limits(s).mana,stats:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value])),msg:s.history[0]?.msg};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroTunica)'));console.log(action,s.scene,s.wool,s.cloth,s.robe,s.armor);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroTunica=s;return old(s);};})()");await click('#start');await until('!!window.heroTunica');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  const has=t=>evaluate('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')');
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1000);await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1200);}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Partida existente retomada');
  if((await state()).armor!==id){
  if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
  if((await state()).free<2){await place('Caixa de remessas','shipping');const n=await evaluate("heroTunica.pack.filter(p=>p?.id==='item_material_stone').slice(-2).reduce((n,p)=>n+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await note('Espaço para fabricação');}
  if(!(await state()).robe){
    await place('Oficina','workshop');if((await state()).station!==6)await btn('Alfaiataria');
    if((await state()).cloth<5){
      const start=await state();await click('[data-recipe-id="recipe_cloth_from_wool"]');await evaluate("(()=>{const e=document.querySelector('#craft-batches');e.value='5';e.dispatchEvent(new Event('input',{bubbles:true}));})()");await click('#craft-confirm');await click('[data-craft-job]');await note('Cinco tecidos fabricados');assert.equal((await state()).wool,start.wool-10);assert.equal((await state()).cloth,5);
    }
    await click('[data-recipe-id="recipe_arcane_robe"]');await capture('pos-correcoes/campanha-45-r28/tunica/receita');await click('#craft-confirm');await click('[data-craft-job]');await note('Manto arcano recolhido');assert.equal((await state()).robe,1);assert.equal((await state()).cloth,0);
  }
  await close();await press('i','KeyI');if(await has('Mochila'))await btn('Mochila');
  const slot=await evaluate('heroTunica.pack.findIndex(p=>p?.id==='+JSON.stringify(id)+')');
  for(let i=0;i<15&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++){const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');}
  await click('[data-slot="'+slot+'"]');const prior=await state();
  await evaluate("(()=>{const select=document.querySelector('.equipment-compare select');select.value='av:wear:item_armor_robe_arcane';select.dispatchEvent(new Event('change',{bubbles:true}));})()");
  const ui=await evaluate("document.querySelector('.comparison-result').innerText");assert.ok((await state()).armor===prior.armor);await note('Comparação antes de equipar',{ui});await capture('pos-correcoes/campanha-45-r28/tunica/comparacao');
  await click('.comparison-result .compare-controls button');const equipped=await state();assert.equal(equipped.armor,id);const delta=Object.fromEntries(Object.keys(equipped.stats).filter(k=>equipped.stats[k]!==prior.stats[k]).map(k=>[k,[prior.stats[k],equipped.stats[k]]]));await note('Manto equipado',{delta});await open();assert.equal((await state()).armor,id);await note('Manto persistiu após reabrir');
  }
  await close();await press('k','KeyK');await until("!!document.querySelector('.char-gear select')");const clothed=await state();
  async function change(action){await evaluate('(()=>{const e=document.querySelector(".char-gear select");e.value='+JSON.stringify(action)+';e.dispatchEvent(new Event("change",{bubbles:true}));})()');await click('#char-apply');}
  await change('av:takeOff:armor');const empty=await state();assert.ok(!empty.armor);await note('Comparação com o mesmo mago sem armadura',{delta:Object.fromEntries(Object.keys(empty.stats).filter(k=>empty.stats[k]!==clothed.stats[k]).map(k=>[k,[empty.stats[k],clothed.stats[k]]]))});
  await change('av:wear:'+id);await open();assert.equal((await state()).armor,id);await note('Manto reequipado e salvo');assert.deepEqual(errors,[]);
};
