'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors,sleep}){
  const report='prototipo/evidencia/pos-correcoes/forja-organica.json', rows=[], start=Date.now();
  const state=()=>evaluate("Estado.carregar('campanha')"),ore='item_material_iron_ore',sword='item_shop_weapon_sword_iron';
  async function note(action){const s=await state(),a=s.adv;
    const row={action,elapsedSeconds:Math.round((Date.now()-start)/1000),day:s.day,hour:s.hour,gold:s.gold,ore:s.bag[ore]||0,swords:s.bag[sword]||0,station:s.village.station,jobs:s.village.jobs,right:a.right,source:a.weaponSource?.[a.right],stats:await evaluate('Object.fromEntries(Aventura.stats(Estado.carregar("campanha")).filter(v=>["lightDamage","heavyDamage","reach","attackCooldown","attackEnergy"].includes(v.id)).map(v=>[v.id,v.value]))')};
    rows.push(row);fs.writeFileSync(report,JSON.stringify(rows,null,2));console.log(action,row.gold,row.ore,row.swords,row.right);return row;}
  async function close(){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function button(n){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',600);await label(n);}
  async function choose(command){await evaluate('(()=>{const el=document.querySelector(".equipment-compare select");el.value='+JSON.stringify(command)+';el.dispatchEvent(new Event("change"));})()');const l=await evaluate('document.querySelector(".equipment-compare select").selectedOptions[0].text');await button(l);}
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await note('Campanha nova');
  await press('i','KeyI');await button('Equipamento e reparo');await choose('av:right:weapon_staff_apprentice');await note('Cajado inicial na mão principal');
  await map('Cindar’s Hope');await map('Mercado');while((await state()).hour<10)await button('Aguardar 1 hora');
  const npc='npc_dagna',name=await evaluate('AldeiaDados.people.npc_dagna.name');
  await map('Moradores');await button(name);
  for(let i=0;i<180;i++){
    if(await evaluate('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent==='+JSON.stringify('Conversar com '+name)+')'))break;
    const s=await state(),place=await evaluate('RotinasCidade.plan(Estado.carregar("campanha"),"npc_dagna").place');
    if(s.village.door&&s.village.door===place){await press('e','KeyE');await until("Estado.carregar('campanha').scene==='interior'");await map(name);break;}await sleep(140);
  }
  await button('Conversar com '+name);await button('Consultar o comércio de '+name);
  const mineral=await evaluate('Aldeia.label("item_material_iron_ore")'),blade=await evaluate('Aldeia.label("item_shop_weapon_sword_iron")');
  const before=await note('Balcão de '+name);
  await button('Comprar · '+mineral);await button('Comprar · '+mineral);const bought=await note('Dois minérios comprados');assert.equal(bought.ore-before.ore,2);assert.equal(before.gold-bought.gold,30);
  if((await state()).scene==='interior')await map('Cindar’s Hope');await map('Fazenda');await map('Oficina');await button('Forja');await button('Fabricar · '+blade);
  const job=await note('Forja em andamento');assert.equal(bought.ore-job.ore,2);
  await load();await click('#start');await map('Oficina');await button('Recolher · '+blade);const forged=await note('Espada recolhida após reabrir o jogo');assert.equal(forged.swords,bought.swords+1);
  await close();await press('i','KeyI');await button('Mochila');await button(blade);await choose('av:equipRight:'+sword);const equipped=await note('Espada forjada equipada');assert.equal(equipped.right,'weapon_sword_iron');assert.equal(equipped.source,sword);assert.notDeepEqual(equipped.stats,forged.stats);
  await load();await click('#start');const persisted=await note('Equipamento e atributos após nova recarga');assert.deepEqual(persisted.stats,equipped.stats);assert.equal(persisted.source,sword);assert.equal(persisted.swords,equipped.swords);assert.deepEqual(errors,[]);
};
