'use strict';
module.exports=async function({load,viewport,evaluate,press,click,label,until,stored,capture,assert,errors}){
  await viewport(960,720);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();
    Object.assign(s,{intro:-1,tutorial:false});Estado.salvar(s,'teste');
  })()`);
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');}
  async function visit(name,panel){
    if(!await evaluate('document.querySelector("#shade").hidden'))await click('#close');
    await press('m','KeyM');await label(name);
    await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(panel),350);
  }
  async function finish(days){
    await visit('Descanso','bed');
    for(let i=0;i<days;i++)await label('Dormir até amanhã');
    assert.equal((await stored('teste')).village.construction,null);
  }
  await resume();
  await visit('Bosque','forest');
  await label('Derrubar árvore');await label('Derrubar árvore');
  assert.equal((await stored('teste')).bag.item_material_wood,8);
  await visit('Estufa · obras','buildings');
  assert.equal(await evaluate('document.querySelectorAll(".farm-project canvas").length'),8);
  await viewport(412,780);
  assert.ok(await evaluate('document.querySelector("#panelBody").scrollWidth<=document.querySelector("#panelBody").clientWidth+1'));
  await capture('obras-celular');
  await label('Ampliar casa · Cozinha');
  assert.equal((await stored('teste')).village.construction,null);
  await viewport(960,720);
  // Recursos de teste apenas depois de conferir o bloqueio da campanha inicial.
  await evaluate(`(()=>{const s=Estado.carregar('teste');s.gold=4200;s.bag.item_material_wood=104;Mochila.sync(s);Estado.salvar(s,'teste');})()`);
  await load();await resume();await visit('Construções','buildings');
  await capture('obras-projetos');
  await label('Ampliar casa · Cozinha');
  const paid=await stored('teste');
  assert.equal(paid.village.construction.id,'kitchen');assert.equal(paid.gold,3400);
  assert.equal(paid.bag.item_material_wood,80);
  await load();await resume();await visit('Descanso','bed');
  await click('#close');await capture('obras-casa-inicial');await finish(3);
  await visit('Cozinha da casa','workshop');
  assert.equal(await evaluate('document.querySelector("#panelBody").innerText.includes("Cozinha")'),true);
  await visit('Construções','buildings');await label('Ampliar casa · Despensa');
  await finish(3);await visit('Despensa','chest');
  const ledger=await evaluate('document.querySelector("#panelBody").textContent');
  assert.match(ledger,/48 tipos/i);
  await click('#close');await capture('obras-casa-ampliada');
  await visit('Construções','buildings');await label('Construir · Vinícola');await finish(4);
  await click('#close');await press('m','KeyM');await label('Vinícola');
  await until('document.querySelector("#place").textContent==="Vinícola"',400);
  assert.deepEqual(errors,[]);console.log('PASS · estufa fechada, contratação, recarga, cozinha, despensa e entrada na vinícola');
};
