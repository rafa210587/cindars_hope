'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep}){
  const base='prototipo/evidencia/pos-correcoes/',source='campanha-45-r9/partida-final.json',origin=JSON.parse(fs.readFileSync(base+source)),rows=[],potion='item_consumable_potion_hp_small',mushroom='item_material_glowcap';
  const read=()=>evaluate('(()=>{const s=Estado.carregar("teste"),f=s.adv.visited[s.adv.run+"-"+s.adv.floor];return {floor:s.adv.floor,scene:s.scene,day:s.day,hp:s.hp,gold:s.gold,potions:s.bag.item_consumable_potion_hp_small||0,fiber:s.bag.item_material_fiber||0,glowcap:s.bag.item_material_glowcap||0,delivered:s.deliveries?.item_material_glowcap||0,kills:Object.values(s.adv.kills).reduce((a,b)=>a+b,0),free:s.pack.filter(x=>!x).length,targets:f?.enemies.filter(e=>!e.dead).map(e=>e.type).filter(id=>id.includes("puffball")||id.includes("shaman")).length||0,hist:s.history[0]?.msg};})()');
  const gathering=!!process.env.PROTO_COLETA_R10,trade=!!process.env.PROTO_GIRO_R10,night=!!process.env.PROTO_NOITE_R10,clean=!!process.env.PROTO_LOTE_LIMPO_R10,r11=!!process.env.PROTO_PROCEDENCIA_R11,started=Date.now();
  async function note(action){const s=await read();rows.push({action,...s,seconds:Math.round((Date.now()-started)/1000),hour:await evaluate('Estado.carregar("teste").hour')});console.log(action,s);fs.writeFileSync(base+(r11?'revenda-procedencia-r11':clean?'revenda-lote-limpo-r10':night?'revenda-noturna-r10':trade?'revenda-r10':gathering?'coleta-alquimia-r10':'alquimia-r10')+'.json',JSON.stringify({source,setup:'Cópia integral orgânica da R9 no slot de teste.',rows},null,2));return s;}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function close(){for(let i=0;i<5&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  const panel=id=>'!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(id);
  async function ready(n){await until('[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',600);await label(n);}
  await evaluate('Estado.salvar('+JSON.stringify(origin)+',"teste")');await resume();await note('Retomada no andar 84');
  if(trade){
    const state=()=>evaluate('Estado.carregar("teste")'),visible=label=>'[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(label)+')';
    async function market(){await map('Mercado');await until(panel('market'),650);
      if(!await evaluate(visible('Vender da mochila'))&&!await evaluate(visible('Ver mercadorias')))await label('Banca de mantimentos');
      if(await evaluate(visible('Vender da mochila')))await label('Vender da mochila');
    }
    await map('Fazenda');await map('Cindar’s Hope');await market();
    while((await read()).gold<300)await ready('Vender · Couro');
    const beforeLicense=await note('Capital para licença e viagem, após vender couro da campanha');
    await map('Distritos e endereços');await ready('Mercado oeste');await ready('Caminhar até · Casa de Tovin');
    for(let i=0;i<350;i++){const s=await state();if(s.house==='House_Tovin')break;
      if(s.village.door==='House_Tovin')await press('e','KeyE');await sleep(150);}
    assert.equal((await state()).house,'House_Tovin');await map('Licença de barraca');await ready('Emitir por 200 moedas');
    const licensed=await note('Licença comprada de Tovin');assert.equal(beforeLicense.gold-licensed.gold,200);await map('Cindar’s Hope');
    if(night){
      await map('Fazenda');await map('Descanso');await until(panel('bed'),650);
      while((await state()).hour<20)await ready('Aguardar 1 hora');
      await map('Cindar’s Hope');await market();
      assert.ok(await evaluate('[...document.querySelectorAll("#panelBody button.blocked")].some(b=>b.firstChild?.textContent.trim()==="Vender · Poção de vida")'));
      const before=await note('Após 20h no dia sem festival, loja fechada e banca licenciada aberta');
      await ready('Na sua barraca · Poção de vida');await resume();const result=await note('Venda de uma poção após o expediente confirmada após recarga');
      assert.equal(result.gold,before.gold+40);assert.equal(result.potions,before.potions-1);assert.deepEqual(errors,[]);return;
    }
    await market();
    if(clean){while((await read()).potions>0)await ready('Na sua barraca · Poção de vida');}
    const cityStart=await note('Início do circuito na banca da praça'),margin=r11?-2:20;
    for(let i=1;i<=2;i++){
      await map('Fazenda');await map('Caverna');
      if((await read()).floor!==26){await map('Subir um andar');await until(panel('ascent'),850);await ready('Marco · andar 25');await map('Descer um andar');await until(panel('descent'),850);await ready('Descer ao andar 26');}
      await map('Mercador errante');await until(panel('wanderingMerchant'),850);await ready('Comprar · Poção de vida');
      await note('Lote '+i+' adquirido na caverna');await map('Fazenda');await map('Cindar’s Hope');await market();
      if(r11){
        const preview=await evaluate(`(()=>{const input=document.querySelector('input[aria-label="Quantidade · Na sua barraca · Poção de vida"]');const row=input?.closest('.sale-row');if(!row)return '';row.querySelector('button:last-child').click();return row.querySelector('small').textContent;})()`);
        assert.match(preview,/total 58 ouro · revenda limitada em 2 un/);await note('Prévia da barraca: '+preview);
      }else await ready('Na sua barraca · Poção de vida');
      await ready('Na sua barraca · Poção de vida');
      const end=await note('Volta '+i+' à mesma banca urbana após revender as duas poções');assert.equal(end.gold,cityStart.gold+i*margin);assert.equal(end.potions,cityStart.potions);
    }
    await resume();const end=await note('Dois circuitos conferidos após recarga');assert.equal(end.gold,cityStart.gold+2*margin);assert.ok((await state()).village.flags.license);assert.deepEqual(errors,[]);return;
  }
  await map('Fazenda');await map('Oficina');await ready('Alquimia');
  assert.ok(await evaluate('Array.from(document.querySelectorAll("#panelBody button.blocked")).some(b=>b.innerText.includes("Fabricar · Poção de vida")&&b.innerText.includes("Cogumelo luminoso"))'));
  await note('Alquimia mostrou a falta dos dois cogumelos');
  if(gathering){
    await close();await press('i','KeyI');await label('Equipamento e reparo');await ready('Principal · Espada de mithril');
    await map('Descanso');await ready('Dormir até amanhã');await map('Caverna');await map('Subir um andar');await until(panel('ascent'),850);await ready('Marco · andar 1');
    await map('Descer um andar');await until(panel('descent'),850);await ready('Descer ao andar 2');await note('Entrou na sala de cogumelos com a espada de mithril');
    for(let i=0;i<360;i++){
      const s=await read();if(s.glowcap>=2)break;
      if(s.hp<69&&s.potions){await close();await press('i','KeyI');if(await evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent==="Mochila")'))await label('Mochila');
        for(let p=0;p<15;p++){if(await evaluate('[...document.querySelectorAll("button[data-slot]")].some(b=>{if(b.firstChild?.textContent.trim()!=="Poção de vida")return false;b.click();return true})'))break;
          if(!await evaluate('!!document.querySelector("#bag-next:enabled")'))break;await click('#bag-next');}
        await ready('Consumir');await close();
      }
      if(i%8===0)await map('Combate');
      await close();await press('x','KeyX');if(i%4===0)await press('f','KeyF');if(i%7===0)await press('1','Digit1');await sleep(350);
      if(i%25===24)await note('Combate '+(i+1));
    }
    const gathered=await note('Fim da coleta');assert.ok(gathered.glowcap>=2);
    await map('Fazenda');await map('Oficina');await until(panel('workshop'),650);const before=await read();
    await ready('Fabricar · Poção de vida');await ready('Recolher · Poção de vida');await resume();const after=await note('Poção de vida fabricada e recarregada');
    assert.equal(after.glowcap,before.glowcap-2);assert.equal(after.fiber,before.fiber-1);assert.equal(after.potions,before.potions+1);assert.equal(after.gold,before.gold);assert.deepEqual(errors,[]);return;
  }
  const oil='item_consumable_oil_fire',fang='item_material_ember_fang';
  const inventory=()=>evaluate('Estado.carregar("teste").bag');
  const before=await inventory();await ready('Fabricar · Óleo de fogo');await ready('Recolher · Óleo de fogo');
  await resume();const after=await inventory();assert.equal(after[oil],(before[oil]||0)+1);assert.equal(after[fang],before[fang]-1);assert.equal(after.item_material_fiber,before.item_material_fiber-1);
  await note('Óleo de fogo fabricado e preservado após recarga');
  await map('Caverna');await map('Subir um andar');await until(panel('ascent'),850);await ready('Marco · andar 5');
  await map('Mercador errante');await until(panel('wanderingMerchant'),850);
  const offerSnapshot=()=>evaluate('(()=>{const s=Estado.carregar("teste");return s.adv.visited[s.adv.run+"-"+s.adv.floor].merchant})()');
  const stall=await offerSnapshot(),beforeBuy=await read(),bread=(await inventory()).item_consumable_food_bread||0;
  assert.equal(stall.offers.length,3);assert.ok(stall.offers.some(o=>o[0]==='item_consumable_food_bread'&&o[1]===5&&o[2]===45));
  await ready('Comprar · Pão');assert.equal((await inventory()).item_consumable_food_bread,bread+5);assert.equal((await read()).gold,beforeBuy.gold-45);
  const bought=await note('Mercador do andar 5 entregou cinco pães por 45');Object.assign(rows.at(-1),{stock:stall.offers,merchant:{x:stall.x,y:stall.y}});
  await resume();await map('Mercador errante');await until(panel('wanderingMerchant'),850);assert.deepEqual(await offerSnapshot(),stall);
  assert.equal((await read()).gold,bought.gold);assert.equal((await inventory()).item_consumable_food_bread,bread+5);
  await note('Mercador, oferta e compra confirmados após recarregar');
  await map('Subir um andar');await until(panel('ascent'),850);await ready('Marco · andar 25');
  await map('Descer um andar');await until(panel('descent'),850);await ready('Descer ao andar 26');
  await map('Mercador errante');await until(panel('wanderingMerchant'),850);
  const blue=await offerSnapshot(),beforePotion=await read();
  assert.ok(blue.offers.some(o=>o[0]===potion&&o[1]===2&&o[2]===60));
  await ready('Comprar · Poção de vida');await resume();
  const result=await note('Lote de duas poções comprado no andar 26 e preservado após recarga');
  assert.equal(result.potions,beforePotion.potions+2);assert.equal(result.gold,beforePotion.gold-60);assert.deepEqual(await offerSnapshot(),blue);
  assert.deepEqual(errors,[]);
};
