'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r28/tunica'),source=fs.readFileSync(path.join(dir,'checkpoint.json'),'utf8'),id='item_armor_robe_arcane',rows=[];
  async function setLanguage(lang){await evaluate('(()=>{const e=document.querySelector("#title-language");e.value='+JSON.stringify(lang)+';e.dispatchEvent(new Event("change",{bubbles:true}));})()');}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await load();await setLanguage('pt-BR');await click('#start');await press('k','KeyK');
  await evaluate("(()=>{const e=document.querySelector('.char-gear select');e.value='av:takeOff:armor';e.dispatchEvent(new Event('change',{bubbles:true}));})()");await click('#char-apply');
  for(const [lang,bag,expected] of [['pt-BR','Mochila','Equipar Manto arcano'],['en','Backpack','Equip Arcane Robe']]){
    await load();await setLanguage(lang);await click('#start');await press('i','KeyI');await label(bag);
    const slot=await evaluate('Estado.carregar("campanha").pack.findIndex(p=>p?.id==='+JSON.stringify(id)+')');
    for(let i=0;i<12&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++){
      const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');
    }
    await click('[data-slot="'+slot+'"]');await evaluate("(()=>{const e=document.querySelector('.equipment-compare select');e.value='av:wear:item_armor_robe_arcane';e.dispatchEvent(new Event('change',{bubbles:true}));})()");
    const button=await evaluate("document.querySelector('.compare-controls button').firstChild.textContent.trim()");
    const option=await evaluate("document.querySelector('.equipment-compare select').selectedOptions[0].textContent");
    assert.equal(button,expected);assert.equal(option,expected);rows.push({lang,option,button,slot});await capture('pos-correcoes/campanha-45-r28/tunica/mochila-'+lang);
  }
  await click('.compare-controls button');await load();await setLanguage('pt-BR');await click('#start');assert.equal(await evaluate("Estado.carregar('campanha').adv.worn.armor"),id);
  fs.writeFileSync(path.join(dir,'idiomas.json'),JSON.stringify(rows,null,2));assert.deepEqual(errors,[]);console.log(rows);
};
