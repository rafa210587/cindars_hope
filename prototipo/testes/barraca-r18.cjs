'use strict';
const fs=require('node:fs'), crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
 const root='prototipo/evidencia/pos-correcoes/', dir=root+'campanha-45-r18/vale/';
 const source=root+'campanha-45-r17/partida-final.json', raw=fs.readFileSync(source,'utf8');
 const startHash=crypto.createHash('sha256').update(raw).digest('hex'), rows=[];
 const wool='item_animal_wool',premium=wool+'_premium';
 fs.mkdirSync(dir,{recursive:true});
 const state=()=>evaluate('Estado.carregar("teste")');
 const names='[...document.querySelectorAll("#panelBody button:not(.blocked)")].map(b=>b.firstChild?.textContent.trim())';
 const shown=n=>names+'.includes('+JSON.stringify(n)+')';
 async function close(){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
 async function map(n){await close();await press('m','KeyM');await label(n);}
 async function op(n){await until(shown(n),650);await label(n);}
 async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
 async function note(action){const s=await state(),v=s.village;
   const row={action,scene:s.scene,house:s.house,day:s.day,hour:s.hour,gold:s.gold,wool:s.bag[wool]||0,premium:s.bag[premium]||0,license:!!v.flags.license,charter:!!v.flags.service_unlock_tovin_farm_charters,history:s.history[0]?.msg};
   rows.push(row);console.log(row);fs.writeFileSync(dir+'barraca.json',JSON.stringify({source,startHash,rows},null,2));return row;
 }
 await evaluate('Estado.salvar('+raw+',"teste")');await resume();
 const initial=await note('Retomada integral da R17');assert.ok(initial.charter&&!initial.license&&initial.premium>0);
 await map('Cindar’s Hope');await map('Distritos e endereços');
 await until(shown('Mercado oeste')+'||'+shown('Caminhar até · Casa de Tovin'),650);
 if(!await evaluate(shown('Caminhar até · Casa de Tovin')))await op('Mercado oeste');
 await op('Caminhar até · Casa de Tovin');
 for(let i=0;i<350;i++){const s=await state();if(s.house==='House_Tovin')break;if(s.village.door==='House_Tovin')await press('e','KeyE');await sleep(150);}
 assert.equal((await state()).house,'House_Tovin');await map('Licença de barraca');await op('Emitir por 130 moedas');
 const license=await note('Licença com desconto emitida por Tovin no escritório');assert.equal(license.gold,initial.gold-130);assert.ok(license.license);
 await map('Cindar’s Hope');await map('Mercado');
 await until(shown('Banca de mantimentos')+'||'+shown('Vender da mochila'),650);
 if(await evaluate(shown('Banca de mantimentos')))await op('Banca de mantimentos');
 await op('Vender da mochila');
 const price=async id=>evaluate('AldeiaDados.items['+JSON.stringify(id)+'].value');
 const stall=async id=>'Na sua barraca · '+await evaluate('Aldeia.label('+JSON.stringify(id)+')');
 const special=await stall(premium),regular=await stall(wool);
 await until(shown(special),650);await capture('pos-correcoes/campanha-45-r18/vale/barraca');
 await op(special);const high=await note('Venda de uma lã de primeira pela carta comercial');assert.equal(high.premium,license.premium-1);assert.equal(high.gold-license.gold,Math.floor((await price(premium))*1.1));
 await op(regular);const common=await note('Venda de uma lã comum na mesma barraca');assert.equal(common.wool,license.wool-1);assert.equal(common.gold-high.gold,await price(wool));
 await resume();const restored=await note('Recarga após a venda');assert.equal(restored.gold,common.gold);assert.equal(restored.wool,common.wool);assert.equal(restored.premium,common.premium);assert.ok(restored.license);assert.deepEqual(errors,[]);
};
