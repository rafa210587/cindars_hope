'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,viewport,assert,errors}){
 const output='prototipo/evidencia/pos-correcoes/campanha-45-r12/proteger-chromium.json';
 await viewport(412,850);
 await evaluate(`(()=>{const s=Estado.novo();Aventura.preset(s,'av-end');s.mana=5;s.hp=11;s.hunger=20;s.fatigue=63;
  if(!Estado.salvar(s,'teste'))throw Error('fixture não salva');})()`);
 async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
 const get=()=>evaluate(`(()=>{const s=Estado.carregar('teste');return {hp:s.hp,maxHp:Aventura.limits(s).hp,mana:s.mana,hunger:s.hunger,fatigue:s.fatigue,water:s.bag.item_consumable_agua_viva||0,day:s.day,benefit:s.adv.epilogueDay,branch:s.adv.branchDone,ending:s.adv.ending}})()`);
 await resume();await press('m','KeyM');await label('Fonte de Anya');
 await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='shrine'",400);
 await label('Proteger a Fonte');await label('Confirmar · Proteger');await label('Encontrar Ithryndor');
 const before=await get();await label('Zelar pela nascente');const grant=await get();
 assert.equal(grant.water,before.water+1);assert.ok(grant.branch);assert.equal(grant.ending,'protect');
 await click('#close');await press('i','KeyI');
 await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='inventory'");
 const id=await evaluate("Estado.carregar('teste').pack.findIndex(v=>v?.id==='item_consumable_agua_viva')");
 await click('[data-slot="'+id+'"]');await label('Consumir');const after=await get();
 assert.equal(after.water,before.water);assert.equal(after.hp,after.maxHp);assert.ok(Math.abs(after.fatigue-Math.max(0,grant.fatigue-40))<.5);
 assert.ok(Math.abs(after.hunger-Math.min(100,grant.hunger+20))<.5);
 await load();await resume();const restored=await get();assert.deepEqual([restored.hp,restored.water,restored.benefit],[after.hp,after.water,after.benefit]);
 assert.equal(restored.ending,'protect');assert.deepEqual(errors,[]);
 fs.writeFileSync(output,JSON.stringify({viewport:[412,850],mode:'Chromium, cópia preparada antes da escolha, botões da Fonte e inventário',before,grant,after,restored},null,2)+'\n');
};
