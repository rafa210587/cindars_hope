'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
 const base='prototipo/evidencia/pos-correcoes/',dir=base+'campanha-45-r18/vale/';
 const save=dir+'gruta-checkpoint.json',timeline=dir+'gruta-percurso.json',src=base+'campanha-45-r17/partida-final.json';
 const persisted=fs.existsSync(save),raw=fs.readFileSync(persisted?save:src,'utf8');
 const rows=persisted?JSON.parse(fs.readFileSync(timeline)):[],fish='item_fish_mirrorfin',feast='item_dish_harvest_feast',grape='item_crop_brigandini_grape';
 const state=()=>evaluate('Estado.carregar("teste")');
 const names='[...document.querySelectorAll("#panelBody button:not(.blocked)")].map(b=>b.firstChild?.textContent.trim())';
 const shown=n=>names+'.includes('+JSON.stringify(n)+')';
 
 async function close(){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
 async function map(n){await close();await press('m','KeyM');await label(n);}
 async function op(n){await until(shown(n),450);await label(n);}
 async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
 async function note(action){const s=await state(),v=s.village;const row={action,day:s.day,hour:s.hour,scene:s.scene,house:s.house,gold:s.gold,xp:s.xp,friend:v.friend.npc_gruta||0,grapes:s.bag[grape]||0,fish:s.bag[fish]||0,casts:v.fishingCasts,banquets:s.bag[feast]||0,soup:s.bag.item_consumable_food_pumpkin_soup||0,meals:s.bag.item_consumable_food_hearty_omelette||0,flags:[1,2,3].map(i=>v.chainLog['sq_gruta_'+i]?.done??null),history:s.history[0]?.msg};rows.push(row);
   fs.writeFileSync(save,JSON.stringify(s));fs.writeFileSync(timeline,JSON.stringify(rows,null,2));console.log(action,row.day,row.friend,row.grapes,row.fish,row.banquets,row.flags,row.history);return row;}
 async function farm(){let s=await state();if(s.scene==='interior')await map('Cindar’s Hope');if((await state()).scene==='town')await map('Fazenda');}
 async function ship(items){
   await map('Caixa de remessas');
   for(const id of items){
     const qty=(await state()).bag[id];if(!qty)continue;
     const name=await evaluate('Aldeia.label('+JSON.stringify(id)+')');
     await require('./operar-manifesto.cjs').send({evaluate,label,until},name,qty);
   }
 }
 async function bed(){await farm();await map('Descanso');await op('Dormir até amanhã');while((await state()).hour<10)await op('Aguardar 1 hora');const morning=await state();if((morning.day-1)%112+1===63&&!morning.bag[feast]){await map('Cindar’s Hope');await map('Festival da Colheita');await op('Receber o prato e o presente');await note('Banquete recebido no Festival da Colheita');await farm();}}
 async function meet(id){
   const name=await evaluate('AldeiaDados.people['+JSON.stringify(id)+'].name');
   let s=await state();if(s.scene==='interior'){
     if(await evaluate('RotinasCidade.plan(Estado.carregar("teste"),'+JSON.stringify(id)+').place===Estado.carregar("teste").house')){await map(name);await op('Conversar com '+name);return name;}
     await map('Cindar’s Hope');
   }
   if((await state()).scene==='farm')await map('Cindar’s Hope');
   await map('Moradores');await op(name);
   for(let i=0;i<230;i++){
     if(await evaluate(shown('Conversar com '+name))){await op('Conversar com '+name);return name;}
     const loc=await evaluate('(()=>{const s=Estado.carregar("teste");return s.village.door&&s.village.door===RotinasCidade.plan(s,'+JSON.stringify(id)+').place})()');
     if(loc){await press('e','KeyE');await until('Estado.carregar("teste").scene==="interior"',160);await map(name);await op('Conversar com '+name);return name;}
     await sleep(150);
   }
   throw Error('Encontro pendente '+name+' '+await evaluate('document.body.innerText.slice(-750)'));
 }
 await evaluate('Estado.salvar('+raw+',"teste")');await resume();let s=await state();
 async function showEffects(){
   await close();await press('k','KeyK');await click('.char-see-stats');
   await until('document.querySelector("#panelBody").innerText.includes("resistência ao frio")&&document.querySelector("#panelBody").innerText.includes("vigor máximo")');
   await capture('pos-correcoes/campanha-45-r18/vale/gruta-refeicoes');
 }
 if(process.env.PROTO_GRUTA_R18==='efeitos'){await showEffects();return;}
 if(process.env.PROTO_GRUTA_R18==='consumir'){
   const before=s.adv.meals||{};
   for(const [dish,key,amount] of [['item_consumable_food_hearty_omelette','energyMax',10],['item_consumable_food_pumpkin_soup','cold',.25]]){
     const display=await evaluate('Aldeia.label('+JSON.stringify(dish)+')');
     await close();await press('i','KeyI');if(await evaluate(shown('Mochila')))await op('Mochila');
     while(await evaluate('!!document.querySelector("#bag-prev:enabled")'))await click('#bag-prev');
     for(let page=0;page<32;page++){
       if(await evaluate('[...document.querySelectorAll("button[data-slot]")].some(b=>{if(b.firstChild?.textContent.trim()!=='+JSON.stringify(display)+')return false;b.click();return true})'))break;
       if(!await evaluate('!!document.querySelector("#bag-next:enabled")'))throw Error('Prato ausente: '+display);
       await click('#bag-next');
     }
     await op('Consumir');const buff=(await state()).adv.meals[key];assert.equal(buff.value,amount);await note('Consumido · '+display);
   }
   const effects=(await state()).adv.meals;await resume();assert.deepEqual((await state()).adv.meals,effects);
   await showEffects();
   fs.writeFileSync(dir+'gruta-efeitos.json',JSON.stringify({before,afterReload:effects},null,2));assert.deepEqual(errors,[]);return;
 }
 if(!s.village.chainLog.sq_gruta_1?.done){
   if(s.bag[grape]<5){
     await bed();await map('Canteiros');
     for(let i=0;i<22&&((await state()).bag[grape]||0)<5;i++){
       if(await evaluate(shown('Colher Uva Brigandini')))await op('Colher Uva Brigandini');
       else await op('Próximo canteiro');
     }
     assert.ok((await note('Colheita dos canteiros maduros')).grapes>=5);
   }
   const name=await meet('npc_gruta');if(!(await state()).village.chainLog.sq_gruta_1)await op('Pedido pessoal 1/3 · '+name);
   await op('Contar a Liora uma coisa boa que aconteceu');await note('Cinco uvas entregues à cozinheira');
 }
 s=await state();
 while((s.village.friend.npc_gruta||0)<30){
   if(s.village.daily.giftnpc_gruta)await bed();
   await meet('npc_gruta');const choices=await evaluate(names);
   const gift=choices.find(n=>n.startsWith('Presentear · ')&&/Peixe comum|Perca de rio/.test(n))||'Presentear · Trigo';
   await op(gift);await note('Visita e presente · '+gift);s=await state();
 }
 if(!s.village.chainLog.sq_gruta_2?.done){
   if(!s.village.chainLog.sq_gruta_2){
     const name=await meet('npc_gruta');await op('Pedido pessoal 2/3 · '+name);await note('Encomenda de barbatana-espelho aceita');
   }
   if(!(await state()).bag[fish]){
     await farm();
     if((await state()).pack.filter(slot=>!slot).length<5&&!Object.keys((await state()).bag).some(id=>id.startsWith('item_fish_'))){
       if((await state()).energy<2)await bed();
       await map('Pesca');await until('document.querySelector("#panelBody").innerText.includes("Mochila cheia para a pesca")',450);
       const before=await state();await label('Lançar a linha');const refused=await state();
       assert.equal(refused.energy,before.energy);assert.equal(refused.village.fishingCasts,before.village.fishingCasts);
       await capture('pos-correcoes/campanha-45-r18/vale/pesca-mochila-cheia');
       await ship(['item_material_wood','item_material_stone','item_material_fiber']);
       assert.ok((await state()).pack.filter(slot=>!slot).length>=5);await note('Madeira, pedra e fibra despachadas para liberar espaço');
     }
     for(let night=0;night<25&&!(await state()).bag[fish];night++){
       const catchIds=Object.keys((await state()).bag).filter(id=>id.startsWith('item_fish_')&&id!==fish);
       if(catchIds.length){await ship(catchIds);await note('Peixes comuns e de estação enviados na remessa');}
       await map('Descanso');
       if((await state()).energy<4)await op('Dormir até amanhã');
       while((await state()).hour<20)await op('Aguardar 1 hora');
       await map('Pesca');
       for(let i=0;i<50;i++){
         const status=await evaluate('(()=>{const s=Estado.carregar("teste");return {energy:s.energy,caught:s.bag.item_fish_mirrorfin||0,hour:s.hour}})()');
         if(status.caught||status.energy<2||status.hour>=6&&status.hour<20)break;
         const totalFish=()=>evaluate('Object.entries(Estado.carregar("teste").bag).reduce((n,[id,qty])=>n+(id.startsWith("item_fish_")?qty:0),0)');
         const previous=await totalFish();
         await op('Lançar a linha');await until('document.querySelector("#panelBody").innerText.includes("A boia afundou!")',140);await op('Recolher a linha');
         assert.equal(await totalFish(),previous+1);
         if(i%10===9)await note('Lote de dez fisgadas recolhidas');
       }
       await note('Pesca noturna no lago da fazenda');
       if(!(await state()).bag[fish])await bed();
     }
   }
   assert.ok((await state()).bag[fish]);await bed();await meet('npc_gruta');await op('Cobrar com prazo');await note('Peixe raro entregue pessoalmente');
 }
 s=await state();
 if(!s.village.chainLog.sq_gruta_3?.done){
   const name=await meet('npc_gruta');if(!(await state()).village.chainLog.sq_gruta_3)await op('Pedido pessoal 3/3 · '+name);
   while(!(await state()).bag[feast])await bed();
   await meet('npc_gruta');await note('Gruta conferiu o banquete do Festival da Colheita');
   if(!await evaluate(shown('Guardar o segredo dela'))){
     await capture('pos-correcoes/campanha-45-r18/vale/gruta-recusa');throw Error('Gruta recusou o banquete trazido do Festival da Colheita');
   }
   await op('Guardar o segredo dela');await note('Banquete entregue e serviço da cozinha liberado');
 }
 await meet('npc_gruta');const before=await note('Antes do serviço de Gruta');await op('Buscar prato de Gruta');await note('Primeiro serviço do dia');
 await resume();await meet('npc_gruta');await op('Buscar prato de Gruta');assert.ok(!await evaluate(shown('Buscar prato de Gruta')));
 const after=await note('Após recolher os pratos do dia');await capture('pos-correcoes/campanha-45-r18/vale/gruta-cozinha');
 await resume();assert.deepEqual((await note('Recarga após retirar os pratos')).meals,after.meals);
 assert.equal(after.meals-before.meals,1);assert.equal(after.soup-before.soup,1);
 await bed();await meet('npc_gruta');await op('Buscar prato de Gruta');const tomorrow=await note('Nova porção na manhã seguinte');assert.equal(tomorrow.meals,after.meals+1);assert.deepEqual(errors,[]);
};
