'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r39/pesca');
  fs.mkdirSync(dir,{recursive:true});
  const trace=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_PESCA_R39==='1'&&fs.existsSync(snap);
  const raw=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r38/partida-final.json'),'utf8'),rows=resume?JSON.parse(fs.readFileSync(trace)):[];
  const state=()=>evaluate(`(()=>{const s=heroPescado,v=s.village;return {scene:s.scene,day:s.day,hour:s.hour,weather:v.weather,energy:s.energy,gold:s.gold,receipt:v.lastReceipt,shipment:v.shipment,weapon:s.adv.right,rod:s.bag.item_tool_fishing_rod_basic||0,free:s.pack.filter(p=>!p).length,fish:Object.fromEntries(Object.entries(s.bag).filter(([id])=>id.startsWith('item_fish_'))),casts:v.fishingCasts||0,lure:v.lure};})()`);
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(trace,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroPescado)'));console.log(action,s.day,s.gold,s.fish);}
  const done=action=>rows.some(r=>r.action===action),count=s=>Object.values(s.fish).reduce((n,x)=>n+x,0);
  async function open(){await load();await evaluate("(()=>{const read=Aventura.limits;Aventura.limits=s=>{window.heroPescado=s;return read(s);};})()");await click('#start');await until('!!window.heroPescado');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function map(t,p){for(let i=0;i<9&&await panel();i++)await click('#close');await press('m','KeyM');await label(t,'#panelBody .linkset button');if(p)await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==="+JSON.stringify(p),1050);}
  const body=()=>evaluate("document.querySelector('#panelBody').innerText");
  async function bite(){await until("document.querySelector('#panelBody').innerText.includes('A boia afundou!')",70);}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await open();if(!rows.length)await note('Cópia final R38');
  if((await state()).scene!=='farm'){await map('Fazenda');await until("heroPescado.scene==='farm'");}
  if(!done('Mochila cheia bloqueou o lançamento')){
    await map('Pesca','water');const before=await state();assert.match(await body(),/Mochila cheia para a pesca/);await label('Lançar a linha');const after=await state();assert.equal(after.energy,before.energy);assert.equal(after.casts,before.casts);await note('Mochila cheia bloqueou o lançamento');
  }
  if(!done('Remessa de pedra liquidada')){await map('Caixa de remessas','shipping');await manifest.send({evaluate,label,until},'Pedra',297);await map('Descanso','bed');await label('Dormir até amanhã');await note('Remessa de pedra liquidada');}
  await map('Pesca','water');
  if(!done('Linha recolhida cedo')){const b=await state();await label('Lançar a linha');await label('Recolher a linha');const a=await state();assert.equal(count(a),count(b));assert.equal(a.energy,b.energy-2);assert.equal(a.casts,b.casts+1);await note('Linha recolhida cedo');}
  if(!done('Janela expirada')){
    const b=await state();await label('Lançar a linha');await bite();await until("document.querySelector('#panelBody').innerText.includes('O peixe escapou.')",90);
    const a=await state();assert.equal(count(a),count(b));assert.equal(a.energy,b.energy-2);await note('Janela expirada');
  }
  if(!done('Capturas no cais')){
    const b=await state(),catches=[];
    for(let i=0;i<3;i++){await label('Lançar a linha');const ready=await state();await bite();if(!i)await capture('pos-correcoes/campanha-45-r39/pesca/fisgada');await label('Recolher a linha');catches.push({id:ready.lure.fish,windowMs:ready.lure.end-ready.lure.bite});}
    const a=await state();assert.equal(count(a),count(b)+3);assert.equal(a.energy,b.energy-6);assert.equal(a.casts,b.casts+3);await note('Capturas no cais',{catches});
    await open();assert.deepEqual((await state()).fish,a.fish);await note('Capturas preservadas');
  }
  if(!done('Peixes em remessa')){await map('Caixa de remessas','shipping');const before=await state();
    for(const [id,n] of Object.entries(before.fish)){const name=await evaluate('Mochila.nome('+JSON.stringify(id)+')');await manifest.send({evaluate,label,until},name,n);}
    const quote=Number((await evaluate("document.querySelector('.manifest-total dd').innerText")).replace(/\D/g,''));assert.ok(quote>0);assert.equal(count(await state()),0);await note('Peixes em remessa',{quote});}
  const shipped=rows.find(r=>r.action==='Peixes em remessa');
  if(!done('Pescado pago')){await open();assert.deepEqual((await state()).shipment,shipped.shipment);assert.equal((await state()).gold,shipped.gold);await map('Descanso','bed');await label('Dormir até amanhã');const paid=await state();assert.equal(paid.receipt,shipped.quote);assert.equal(paid.gold-shipped.gold,shipped.quote);await note('Pescado pago');}
  const paid=rows.find(r=>r.action==='Pescado pago');await open();const end=await state();assert.equal(end.gold,paid.gold);assert.deepEqual(end.shipment,{});assert.equal(count(end),0);await note('Pagamento preservado');assert.deepEqual(errors,[]);
};
