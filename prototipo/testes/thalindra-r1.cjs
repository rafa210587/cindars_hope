'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',file=dir+'campanha-45/partida-final.json';
  const s=JSON.parse(fs.readFileSync(file));s.scene='town';s.x=.50;s.y=.56;
  const before=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
  await evaluate('Estado.salvar('+JSON.stringify(s)+',"teste")');
  const rows=[],npc='Thalindra Véu-de-Lua';
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
  async function map(name){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press('m','KeyM');await label(name);}
  const ready=name=>until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(name)+')',600);
  async function note(action){
    const state=await evaluate("(()=>{const s=Estado.carregar('teste');return {scene:s.scene,house:s.house,gold:s.gold,level:s.level,hour:s.hour,day:s.day,known:s.adv.grimoire,ranks:s.adv.ranks}})()");
    rows.push({action,...state});console.log(action,state.gold,state.known);return state;
  }
  await resume();await note('Cópia R1 posicionada na cidade, horário original');
  await map('Moradores');await ready(npc);await label(npc);
  await until("Estado.carregar('teste').village.door==='House_Archive'",650);await press('e','KeyE');
  await until("Estado.carregar('teste').house==='House_Archive'&&Estado.carregar('teste').scene==='interior'");
  await map(npc);const trade='Consultar o comércio de '+npc;await ready(trade);await label(trade);
  await ready('Aprender Bola de Fogo');await capture('pos-correcoes/thalindra-r1-loja');
  for(const name of ['Aprender Eco de Anya','Aprender Ruptura de Senya']){
    assert.ok(await evaluate('[...document.querySelectorAll("#panelBody .blocked")].some(b=>b.firstChild?.textContent==='+JSON.stringify(name)+')'));
    await label(name);const row=await note(name+' bloqueado');assert.equal(row.gold,32);assert.deepEqual(row.known,s.adv.grimoire);
  }
  await label('Aprender Bola de Fogo');const bought=await note('Compra por clique');assert.equal(bought.gold,7);assert.ok(bought.known.includes('spell_fireball'));
  await load();await resume();const end=await note('Reabertura da cópia de teste');assert.equal(end.gold,7);assert.deepEqual(end.known,bought.known);
  assert.equal(await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')"),before);assert.deepEqual(errors,[]);
  fs.writeFileSync(dir+'thalindra-r1-loja.json',JSON.stringify({source:file,adjustment:'Somente cena e coordenadas iniciais. Menu de moradores, caminhada, porta, conversa e compras por clique.',rows},null,2));
};
