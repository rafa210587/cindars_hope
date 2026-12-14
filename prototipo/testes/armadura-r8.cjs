'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const base='prototipo/evidencia/pos-correcoes/',source=process.env.PROTO_ARMADURA_R8,raw=JSON.parse(fs.readFileSync(source)),original=raw.save?JSON.parse(raw.save):raw;
  const control=process.env.PROTO_ARMADURA_CONTROLE==='1';
  if(control)original.village.unlocks.recipe_unlock_bromecian_work=true;
  assert.ok(original.village.unlocks.recipe_unlock_bromecian_work,'aguardar a primeira derrota orgânica do guardião 75');
  const armor='item_armor_medium_bromecian',alloy='item_material_bromecian_alloy',rows=[];
  const read=()=>evaluate("Estado.carregar('teste')");
  async function note(action,extra={}){const s=await read(),row={action,day:s.day,scene:s.scene,gold:s.gold,alloy:s.bag[alloy]||0,armorCount:s.bag[armor]||0,worn:s.adv.worn?.armor,occupied:s.pack.filter(Boolean).length,...extra};rows.push(row);fs.writeFileSync(base+'armadura-bromeciana-r8'+(control?'-controle':'')+'.json',JSON.stringify({source,setup:control?'Controle de interface com a receita habilitada só nesta cópia.':'Cópia integral da campanha R8 após desbloqueio orgânico, navegação pelo mapa e por botões.',rows},null,2));return row;}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function close(){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function button(n){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',650);await label(n);}
  await evaluate('Estado.salvar('+JSON.stringify(original)+',"teste")');await resume();const initial=await note('Cópia carregada');
  if(original.adv.worn?.armor===armor){
    await close();await press('i','KeyI');await label('Equipamento e reparo');await button('Equipar Armadura de couro');
    await note('Armadura de couro antiga reequipada para comparar o mesmo exemplar forjado na R8');
  }else{
  if(original.scene==='interior')await map('Cindar’s Hope');
  if((await read()).scene!=='farm')await map('Fazenda');
  if(initial.occupied>=39){
    await map('Baú');const s=await read(),spare=s.pack.find(slot=>slot?.n===1&&slot.id!==alloy&&(s.village.chest[slot.id]||Object.keys(s.village.chest).length<24));
    if(spare){const name=await evaluate('Aldeia.label('+JSON.stringify(spare.id)+')');await button('Guardar · '+name);}
  }
  await map('Oficina');if((await read()).village.station!==2)await button('Forja');await button('Fabricar · Armadura média de liga bromeciana');
  const ordered=await note('Trabalho registrado');assert.equal(initial.alloy-ordered.alloy,5);assert.equal(initial.gold,ordered.gold);
  await resume();await map('Oficina');await button('Recolher · Armadura média de liga bromeciana');const got=await note('Armadura recolhida após recarregar');assert.equal(got.armorCount,initial.armorCount+1);
  }
  const react=()=>evaluate(`(()=>{const s=Estado.carregar('teste'),a=s.adv,options=Object.entries(a.visited).filter(([key])=>key.startsWith(a.run+'-')).flatMap(([,f])=>f.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.boss).map(e=>({depth:f.depth,e}))).sort((l,r)=>(AventuraDados.enemies[r.e.type].damage||0)-(AventuraDados.enemies[l.e.type].damage||0));
    for(const {depth,e} of options){s.scene='cave';a.floor=depth;s.x=e.x;s.y=e.y;a.target=e.id;a.guard=0;a.barrier=0;a.grace=0;delete a.cooldowns.breathe;s.hp=100;const hostile=Aventura.view(s).enemies.find(n=>n.id===e.id&&!n.neutral);if(!hostile)continue;
      const msg=Estado.dispatch(s,'av:breathe');return {enemy:e.type,id:e.id,floor:depth,damage:100-s.hp,msg};}throw Error('Sem inimigo vivo no snapshot para a contraprova');})()`);
  const old=await react();await close();await press('i','KeyI');await label('Equipamento e reparo');
  const preview=await evaluate('(()=>{const p=document.querySelector(".equipment-compare select");p.value="av:wear:item_armor_medium_bromecian";p.dispatchEvent(new Event("change"));return Object.fromEntries(Array.from(document.querySelectorAll(".comparison-result tr[data-stat]"),r=>[r.dataset.stat,[r.cells[1].textContent,r.cells[2].textContent]]));})()');assert.ok(preview.defense);
  await button('Equipar Armadura média de liga bromeciana');await resume();const worn=await note('Peça equipada após recarregar',{preview});assert.equal(worn.worn,armor);
  const next=await react();assert.equal(next.id,old.id);assert.ok(next.damage<old.damage,JSON.stringify({old,next}));
  await press('k','KeyK');await click('.character-stats summary');const sheet=await evaluate('Object.fromEntries(Array.from(document.querySelectorAll(".character-stats dd"),v=>[v.dataset.stat,v.textContent]))');
  for(const [id,comparison]of Object.entries(preview))assert.equal(sheet[id],comparison[1],id);
  await note('Ficha após recarga e contraprova física',{effectSetup:'Em duas cópias transitórias, posicionamos o jogador diante do mesmo inimigo vivo do save e acionamos Recuperar o fôlego sem barreira ou guarda. Nenhuma cópia de combate foi salva.',beforeHit:old,afterHit:next,expectedAndActual:preview});assert.deepEqual(errors,[]);
};
