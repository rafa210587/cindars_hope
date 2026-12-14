'use strict';
module.exports=async function({load,evaluate,click,label,until,assert,errors}){
  async function change(id,lang){
    await evaluate('(()=>{const select=document.getElementById('+JSON.stringify(id)+');select.value='+JSON.stringify(lang)+';select.dispatchEvent(new Event("change",{bubbles:true}));})()');
    await until('document.documentElement.lang==='+JSON.stringify(lang));
  }
  await load();
  await change('title-language','en');
  await load();
  assert.equal(await evaluate('document.getElementById("title-language").value'),'en');
  await until("document.getElementById('start').textContent.includes('Start campaign')");
  await click('#start');
  await until("document.querySelector('.intro-text')?.textContent.startsWith('The road ends here.')");
  await label('Skip introduction');
  await until("document.getElementById('date').textContent==='Day 1 of Sowing'");
  await click('#settings');
  await label('Sound and display');
  await change('settings-language','pt-BR');
  assert.equal(await evaluate("document.getElementById('settings-language').selectedOptions[0].textContent"),'Português');
  await until("document.getElementById('panelTitle').textContent==='Som e tela'");
  await until("document.getElementById('date').textContent==='Dia 1 de Semeio'");
  await load();
  await until("document.getElementById('start').textContent.includes('Continuar campanha')");
  assert.equal(await evaluate("document.getElementById('title-language').value"),'pt-BR');
  assert.deepEqual(errors,[]);
  console.log('Idioma no título e na pausa, introdução em inglês, HUD nos dois idiomas e persistência da campanha e da preferência OK.');
};
