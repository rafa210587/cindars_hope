'use strict';
const {send}=require('./operar-manifesto.cjs');
const fs=require('node:fs');
module.exports=async function({click,label,press,evaluate,load,until,sleep,assert,errors}){
  const log=[],start=Date.now(),out='prototipo/evidencia/pos-correcoes/campanha-pip-organica.json';
  async function sample(action){
    const s=await evaluate(`(()=>{const s=Estado.carregar('campanha'),v=s.village;return {day:s.day,hour:s.hour,scene:s.scene,friend:v.friend.npc_pip||0,gold:s.gold,wood:s.bag.item_material_wood,shipment:v.shipment,chain:Object.fromEntries(Object.entries(v.chainLog).filter(([key])=>key.startsWith('sq_pip'))),bagReward:s.bag.pip_patched_backpack||0,unlocked:!!v.flags.service_unlock_pip_express_runs,history:s.history[0]?.msg};})()`);
    log.push({action,seconds:Math.floor((Date.now()-start)/1000),...s});fs.writeFileSync(out,JSON.stringify(log,null,2));console.log(action,s.day,s.friend,s.gold,s.history);return s;
  }
  async function close(){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');}
  async function walk(name){await close();await press('m','KeyM');await label(name);}
  async function button(name){await until(`!document.querySelector('#shade').hidden&&[...document.querySelectorAll('#panelBody button:not(:disabled)')].some(b=>b.firstChild?.textContent.trim()===${JSON.stringify(name)})`,520);await label(name);}
  async function visitPip(){await walk('Moradores');await button('Pip Semente-Solta');await button('Conversar com Pip Semente-Solta');}
  try{
    await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await sample('Campanha nova');
    await walk('Bosque');await button('Derrubar árvore');await button('Derrubar árvore');await button('Derrubar árvore');
    await walk('Cindar’s Hope');await visitPip();await button('Presentear · Madeira');await button('Pedido pessoal 1/3 · Pip Semente-Solta');await sample('Aceite da encomenda');
    await walk('Serviços da cidade');await button('Buscar · Encomenda de sementes');await visitPip();await button('Devolver sem ler');await sample('Primeira entrega');
    for(let n=0;n<5;n++){
      await walk('Fazenda');await walk('Descanso');await button('Dormir até amanhã');await walk('Cindar’s Hope');await visitPip();await button('Presentear · Madeira');
      if((await sample('Conversa e presente')).friend>=30)break;
    }
    await button('Pedido pessoal 2/3 · Pip Semente-Solta');
    // A cena do jardim acontece no fim da tarde.
    await walk('Mercado');while(!await evaluate("(h=>h>=18&&h<23)(Estado.carregar('campanha').hour)"))await button('Aguardar 1 hora');
    await visitPip();await button('Procurar a origem do som com ele');await button('Pedido pessoal 3/3 · Pip Semente-Solta');
    await walk('Serviços da cidade');await button('Buscar · Carta trocada');await visitPip();await button('Propor que os três conversem juntos');assert.ok((await sample('Carteiro liberado')).unlocked);
    await walk('Fazenda');await walk('Caixa de remessas');await send({evaluate,label,until},'Madeira',3);await walk('Cindar’s Hope');await visitPip();
    const before=await sample('Remessa preparada');await button('Enviar remessa expressa');const settled=await sample('Remessa paga');assert.equal(settled.gold-before.gold,4);
    await load();await click('#start');const after=await sample('Após reabrir');assert.equal(after.gold,settled.gold);assert.ok(after.unlocked);assert.deepEqual(after.shipment,{});assert.deepEqual(errors,[]);
  }catch(e){await sample('Último estado');throw e;}
};
