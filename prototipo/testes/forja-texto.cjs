'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const mode=process.env.PROTO_FORJA_TEXTO,source=process.env.PROTO_FORJA_SAVE||'prototipo/evidencia/pos-correcoes/campanha-45-r5/partida-final.json';
  const input=JSON.parse(fs.readFileSync(source)),snapshot=input.save?JSON.parse(input.save):input,copy={...snapshot,scene:'farm',house:null,intro:-1,tutorial:false};
  if(mode==='r7-liga-controle')copy.village={...snapshot.village,unlocks:{...snapshot.village.unlocks,recipe_unlock_bromecian_work:true}};
  if(mode==='r6-arsenal'){
    const weapon='weapon_sword_mithril',id='item_weapon_sword_mithril';
    assert.equal(snapshot.adv.weaponSource[weapon],id);
    // A coleta e o equipamento ocorreram entre dois checkpoints. Recolocamos o mesmo exemplar na mochila somente nesta cópia.
    copy.adv.right='weapon_sword_iron';delete copy.adv.weaponSource[weapon];delete copy.adv.durability[weapon];delete copy.adv.weaponMax[weapon];
    await evaluate('(()=>{const s='+JSON.stringify(copy)+';s.bag['+JSON.stringify(id)+']=(s.bag['+JSON.stringify(id)+']||0)+1;Mochila.sync(s);Estado.salvar(s,"teste")})()');
    await load();await click('#secondary');await label('Retomar a última cópia de teste');await press('i','KeyI');await label('Equipamento e reparo');await label('Preparar Espada de mithril');
    const feedback=await evaluate('document.querySelector("#toast").textContent');assert.equal(feedback,'Espada de mithril disponível no arsenal.');
    await label('Principal · Espada de mithril');await load();await click('#secondary');await label('Retomar a última cópia de teste');
    const right=await evaluate('Estado.carregar("teste").adv.right');assert.equal(right,weapon);
    fs.writeFileSync('prototipo/evidencia/pos-correcoes/forja-arsenal-mithril-r6.json',JSON.stringify({source,setup:'Cópia R6 pós-forja. Recolocamos a espada orgânica já equipada na mochila da cópia e restauramos a espada de ferro como principal para reproduzir o aviso.',feedback,rightAfterReload:right},null,2));
    assert.deepEqual(errors,[]);return;
  }
  await evaluate('Estado.salvar('+JSON.stringify(copy)+',"teste")');await load();await click('#secondary');await label('Retomar a última cópia de teste');
  await press('m','KeyM');await label('Oficina');await until('document.querySelector("#shade").dataset.panel==="workshop"',650);
  if(await evaluate('Estado.carregar("teste").village.station!==2'))await label('Forja');
  const rows=await evaluate('Array.from(document.querySelectorAll("#panelBody button")).filter(b=>b.firstChild.textContent.startsWith("Fabricar · ")).map(b=>({name:b.firstChild.textContent,caption:b.innerText,reason:b.title}))');
  fs.writeFileSync('prototipo/evidencia/pos-correcoes/forja-texto-'+mode+'.json',JSON.stringify({source,setup:'Cópia de teste situada na fazenda. Inventário, marcos e receitas preservados.',floor:snapshot.adv.floor,unlocked:!!snapshot.village.unlocks.recipe_unlock_mithril_work,rows},null,2));
  assert.equal(rows.length,15);if(mode!=='antes'){assert.ok(!JSON.stringify(rows).match(/_work|Mithril Light Armor|Blackstone Heavy Armor|Kite Shield|Meteoric Robe|Medium Armor/));const mithril=rows.find(r=>r.name==='Fabricar · Armadura leve de mithril');assert.ok(mithril);if(!snapshot.village.unlocks.recipe_unlock_mithril_work)assert.match(JSON.stringify(mithril),/guardião do andar 60/);else assert.doesNotMatch(JSON.stringify(mithril),/guardião do andar 60/);}
  if(mode==='r7-liga'||mode==='r7-liga-controle'){
    const alloy='item_material_bromecian_alloy',hammer='item_weapon_hammer_bromecian',read=()=>evaluate("Estado.carregar('teste')");
    const before=await read();assert.ok(before.village.unlocks.recipe_unlock_bromecian_work);assert.ok(before.bag[alloy]>=5);
    await label('Fabricar · Martelo de liga bromeciana');const ordered=await read();assert.equal(before.bag[alloy]-ordered.bag[alloy],5);assert.equal(before.gold,ordered.gold);
    await load();await click('#secondary');await label('Retomar a última cópia de teste');await press('m','KeyM');await label('Oficina');
    await until('[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild.textContent==="Recolher · Martelo de liga bromeciana")',650);
    await label('Recolher · Martelo de liga bromeciana');const got=await read();assert.equal(got.bag[hammer],(before.bag[hammer]||0)+1);
    async function map(n){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(n);}
    const buttons=()=>evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild?.textContent.trim())');
    await map('Cindar’s Hope');await map('Mercado');await until('document.querySelector("#shade").dataset.panel==="market"',650);
    while((await read()).hour<9||(await read()).hour>=22)await label('Aguardar 1 hora');
    if(!(await buttons()).includes('Banca de armas e armaduras')&&(await buttons()).includes('Escolher comerciante'))await label('Escolher comerciante');
    await label('Banca de armas e armaduras');await label('Vender da mochila');
    const quote=id=>evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(r=>r.id==="+JSON.stringify('v:market:sell:'+id)+").sale.unit");
    const raw=await quote(alloy),price=await quote(hammer),sale=await read();await label('Vender · Martelo de liga bromeciana');
    await load();await click('#secondary');await label('Retomar a última cópia de teste');const sold=await read();assert.equal(sold.gold-sale.gold,price);assert.equal(sold.bag[hammer]||0,before.bag[hammer]||0);
    fs.writeFileSync('prototipo/evidencia/pos-correcoes/forja-liga-venda-'+mode+'.json',JSON.stringify({source,unlock:mode==='r7-liga-controle'?'Habilitado apenas na cópia para controlar o valor do produto antes da derrota orgânica do guardião.':'Obtido na campanha.',setup:'Cópia da campanha indicada em source, situada na fazenda para comparar a venda da matéria-prima e do produto. Materiais, ouro e integridade originais.',day:sold.day,floor:before.adv.floor,alloyBefore:before.bag[alloy],alloyAfter:sold.bag[alloy],costInCoins:before.gold-ordered.gold,unitAlloyQuote:raw,ingredientsQuote:5*raw,hammerSale:price,valueAdded:price-5*raw,goldBeforeSale:sale.gold,goldAfterReload:sold.gold},null,2));
  }  assert.deepEqual(errors,[]);console.log(mode,rows.length,rows.find(r=>r.name.includes('mithril')||r.name.includes('Mithril Light Armor')));
};
