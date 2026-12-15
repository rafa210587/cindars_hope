'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r32/criacao'),snap=path.join(dir,'checkpoint.json'),trace=path.join(dir,'percurso.json');
  fs.mkdirSync(dir,{recursive:true});
  const resume=process.env.PROTO_RETOMAR_OVOS_R32==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(trace)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r31/partida-final.json'),'utf8');
  const egg='item_animal_egg',dish='item_consumable_food_egg_breakfast',recipe='recipe_egg_breakfast';
  const state=()=>evaluate("(()=>{const s=heroOvos,v=s.village,b=s.bag;return {day:s.day,gold:s.gold,wood:b.item_material_wood||0,egg:b.item_animal_egg||0,dish:b.item_consumable_food_egg_breakfast||0,feed:b.item_animal_feed||0,free:s.pack.filter(p=>!p).length,coop:v.homesBuilt.includes('coop'),building:v.construction,chicken:v.herd.animal_chicken||null,station:v.station,receipt:v.lastReceipt,job:v.jobs.find(j=>j.id==='recipe_egg_breakfast')||null};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(trace,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroOvos)'));console.log(action,s);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroOvos=s;return old(s);};})()");await click('#start');await until('!!window.heroOvos');}
  const ops=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){assert.ok((await ops()).includes(t),t+' entre '+(await ops()).join('|'));await label(t);}
  async function map(t){
    for(let i=0;i<10&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');
    await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');
  }
  async function place(t,p){
    await map(t);
    await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1200);
  }
  async function dawn(){await place('Descanso','bed');await btn('Dormir até amanhã');}
  const named=id=>evaluate('Aldeia.label('+JSON.stringify(id)+')');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Campanha retomada');
  if(!(await state()).coop){
    await place('Criação de animais','animals');assert.ok(!(await ops()).includes('Adotar · Galinha'));
    if((await state()).free<3){
      await place('Caixa de remessas','shipping');const stones=await evaluate("heroOvos.pack.filter(p=>p?.id==='item_material_stone').slice(-3).reduce((a,p)=>a+p.n,0)");
      await manifest.send({evaluate,label,until},'Pedra',stones);await note('Pedras despachadas',{stones});
    }
    if(!(await state()).building){
      await place('Bosque','forest');while((await state()).wood<12)await btn('Derrubar árvore');
      await place('Construções','buildings');const before=await state();await btn('Construir · Galinheiro');const order=await state();assert.equal(before.gold-order.gold,250);assert.equal(before.wood-order.wood,12);await note('Galinheiro encomendado');
      await open();assert.deepEqual((await state()).building,order.building);
    }
    await dawn();if(!(await state()).coop)await dawn();assert.ok((await state()).coop);await note('Galinheiro pronto');
  }
  if(!(await state()).chicken){
    await place('Criação de animais','animals');const before=await state();await btn('Adotar · Galinha');await btn('Comprar ração');const bought=await state();assert.equal(before.gold-bought.gold,85);assert.equal(bought.feed-before.feed,5);await note('Galinha e ração compradas');
  }
  if(!rows.some(r=>r.action==='Ovos recolhidos')){
    while((await state()).chicken.stock<2){
      await place('Criação de animais','animals');const before=await state();
      if(before.chicken.fed!==before.day){await btn('Alimentar · Galinha 1');assert.equal((await state()).feed,before.feed-1);assert.ok(!(await ops()).includes('Alimentar · Galinha 1'));await note('Galinha alimentada');}
      await dawn();await note('Postura ao amanhecer');
    }
    await open();assert.equal((await state()).chicken.stock,2);await place('Criação de animais','animals');const collect='Galinha 1 · recolher '+await named(egg);
    await btn(collect);assert.ok(!(await ops()).includes(collect));assert.equal((await state()).egg,2);await note('Ovos recolhidos',{eggQuote:await evaluate("Aldeia.shipmentQuote(heroOvos,'item_animal_egg',2).added")});
  }
  if(!rows.some(r=>r.action==='Prato recolhido')){
    await place('Oficina','workshop');if((await state()).station!==3)await btn('Cozinha');
    if(!(await state()).job){
      await click('[data-recipe-id="'+recipe+'"]');await capture('pos-correcoes/campanha-45-r32/criacao/cozinha');await click('#craft-confirm');const cooking=await state();assert.equal(cooking.egg,0);assert.equal(cooking.job.qty,1);await note('Dois ovos preparados');await open();assert.deepEqual((await state()).job,cooking.job);await place('Oficina','workshop');
    }
    await click('[data-craft-job]');assert.equal((await state()).dish,1);await note('Prato recolhido');
  }
  if(!rows.some(r=>r.action==='Prato enviado')){
    await place('Caixa de remessas','shipping');const dishQuote=await evaluate("Aldeia.shipmentQuote(heroOvos,'item_consumable_food_egg_breakfast',1).added");await manifest.send({evaluate,label,until},await evaluate('Mochila.nome('+JSON.stringify(dish)+')'),1);assert.equal((await state()).dish,0);await note('Prato enviado',{dishQuote});
  }
  const shipment=rows.find(r=>r.action==='Prato enviado');if((await state()).day===shipment.day)await dawn();
  if(!rows.some(r=>r.action==='Pagamento e galinha preservados')){
    const paid=await state();assert.equal(paid.gold-shipment.gold,shipment.dishQuote);await open();assert.equal((await state()).gold,paid.gold);assert.equal((await state()).dish,0);assert.equal((await state()).feed,shipment.feed-1);assert.ok((await state()).coop);await note('Pagamento e galinha preservados',{paid:paid.gold-shipment.gold});
  }
  if(!rows.some(r=>r.action==='Dois cuidadores')){
    await place('Criação de animais','animals');await btn('Comprar ração');await map('Cindar’s Hope');await until("heroOvos.scene==='town'",1000);
    await place('Companheiros','companions');await btn(await evaluate("AldeiaDados.people.npc_dagna.name"));await btn('Cuidado animal');await note('Dois cuidadores',{roles:await evaluate('heroOvos.village.companions')});
  }
  if(!rows.some(r=>r.action==='Uma ração para dois cuidadores')){
    if(await evaluate("heroOvos.scene!=='farm'")){await map('Fazenda');await until("heroOvos.scene==='farm'",1000);}
    const before=await state();await dawn();const after=await state();assert.equal(before.feed-after.feed,1);assert.equal(after.chicken.fed,after.day);await open();assert.equal((await state()).feed,after.feed);await note('Uma ração para dois cuidadores',{feedBefore:before.feed});
  }
  assert.deepEqual(errors,[]);
};
