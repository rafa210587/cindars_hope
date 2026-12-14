'use strict';
const fs=require('node:fs');
module.exports=async function({click,label,press,evaluate,load,until,sleep,capture,assert,errors}){
  const folder='prototipo/evidencia/pos-correcoes/',file=folder+'historia-inicial-organica.json',checkpoint=folder+'checkpoint-historia-inicial.json';
  const hook='mq_act1_00',source='mq_act1_01_fonte_adormecida',next='mq_act1_02_registros_perdidos';
  const log=[],start=Date.now();
  const state=()=>evaluate("Estado.carregar('campanha')");
  async function note(action){const s=await state();const row={action,seconds:Math.round((Date.now()-start)/1000),gold:s.gold,day:s.day,hour:s.hour,xp:s.xp,scene:s.scene,house:s.house,letter:!!s.village.flags.letter_read,quests:s.village.quests,history:s.history[0]?.msg};log.push(row);fs.writeFileSync(file,JSON.stringify(log,null,2));fs.writeFileSync(checkpoint,JSON.stringify(s));console.log(action,row.seconds,s.gold);return s;}
  async function button(name){await until(`!document.querySelector('#shade').hidden&&[...document.querySelectorAll('#panelBody button:not(:disabled)')].some(b=>b.firstChild?.textContent.trim()===${JSON.stringify(name)})`,450);await label(name);}
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function walk(name){await close();await press('m','KeyM');await label(name);}
  async function journal(){await close();await press('j','KeyJ');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='quests'");}
  async function meet(npc){
    const name=await evaluate('AldeiaDados.people['+JSON.stringify(npc)+'].name');
    if((await state()).scene==='interior')await walk('Cindar’s Hope');
    await walk('Moradores');await button(name);
    if(await evaluate('RotinasCidade.plan(Estado.carregar("campanha"),'+JSON.stringify(npc)+').place?.startsWith("House_")')){
      await until('Estado.carregar("campanha").village.door===RotinasCidade.plan(Estado.carregar("campanha"),'+JSON.stringify(npc)+').place',500);
      await press('e','KeyE');await until("Estado.carregar('campanha').scene==='interior'");await walk(name);
    }
    await button('Conversar com '+name);
  }
  async function reload(){await load();await click('#start');}
  try{
    await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
    let s=await note('Campanha vazia com chamado de Corvus');assert.equal(s.village.quests[hook].spoken,false);assert.equal(s.village.quests[hook].done,false);
    await journal();const title='Concluir · Cartas de Cindar’s Hope';
    assert.ok(await evaluate('document.querySelector("#quest-action").disabled && document.querySelector("#quest-detail").innerText.includes("Corvus")'));
    await walk('Carta da fazenda');await until("Estado.carregar('campanha').village.flags.letter_read===true",550);await note('Carta lida dentro da casa');
    await walk('Cindar’s Hope');await walk('Mercado');while((await state()).hour<10)await button('Aguardar 1 hora');
    await meet('npc_pip');assert.equal((await note('Pip não satisfaz o chamado')).village.quests[hook].spoken,false);
    await meet('npc_corvus');assert.equal((await note('Conversa com Corvus no templo')).village.quests[hook].spoken,true);
    await reload();assert.equal((await note('Objetivo preservado após reabrir')).village.quests[hook].spoken,true);
    await journal();await button(title);s=await note('Primeiro capítulo concluído');assert.ok(s.village.quests[hook].done);
    await click('[data-quest-id="'+source+'"]');await button('Campanha · A Fonte Adormecida');assert.equal((await state()).village.quests[source].spoken,false);
    await meet('npc_thalindra');assert.equal((await note('Conversa com Thalindra no arquivo')).village.quests[source].spoken,true);
    await journal();await button('Concluir · A Fonte Adormecida');s=await note('Segundo capítulo concluído');assert.ok(s.village.quests[source].done);
    await capture('pos-correcoes/historia-inicial-diario');
    await reload();s=await note('Diário após reabrir');assert.ok(s.village.quests[source].done&&s.village.quests[hook].done);assert.equal(s.gold,100);assert.equal(s.xp,0);assert.ok(!s.village.quests[next]);
    await journal();assert.ok(await evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>!b.disabled&&b.textContent.includes("Registros Perdidos"))'));
    assert.deepEqual(errors,[]);
  }catch(e){await note('Diagnóstico');throw e;}
};
