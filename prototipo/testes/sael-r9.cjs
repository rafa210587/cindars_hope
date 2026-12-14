'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep}){
  const base='prototipo/evidencia/pos-correcoes/',source=base+'campanha-45-r8/partida-final.json',snapshot=JSON.parse(fs.readFileSync(source)),rows=[],npc='npc_sael',name='Sael Maré-Quieta';
  const read=()=>evaluate("Estado.carregar('teste')");
  const fish=s=>Object.fromEntries(Object.entries(s.bag).filter(([id,n])=>id.startsWith('item_fish_')&&n>0)),total=s=>Object.values(fish(s)).reduce((a,b)=>a+b,0);
  async function note(action,extra={}){const s=await read(),row={action,day:s.day,hour:s.hour,scene:s.scene,house:s.house,friend:s.village.friend[npc]||0,gifted:!!s.village.daily['gift'+npc],fish:fish(s),energy:s.energy,history:s.history[0]?.msg,...extra};rows.push(row);fs.writeFileSync(base+'sael-r9.json',JSON.stringify({source,setup:'Cópia integral da R8 no slot de teste, sem edição de itens, afinidade, relógio ou localização.',rows},null,2));console.log(action,row.friend,row.fish);return row;}
  async function close(){for(let i=0;i<8&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  const dom=n=>'!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  async function button(n){await until(dom(n),650);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function meet(){
    if((await read()).scene==='interior')await map('Cindar’s Hope');
    await map('Moradores');await button(name);
    for(let i=0;i<220;i++){
      if(await evaluate(dom('Conversar com '+name))){await button('Conversar com '+name);return;}
      const s=await read(),place=await evaluate('RotinasCidade.plan(Estado.carregar("teste"),"npc_sael").place');
      if(s.village.door&&s.village.door===place){await press('e','KeyE');await until("Estado.carregar('teste').scene==='interior'",130);await map(name);await button('Conversar com '+name);return;}
      await sleep(150);
    }
    throw Error('Não alcançou o ponto de trabalho de Sael.');
  }
  async function gift(){const before=await read();const id=Object.keys(fish(before)).find(i=>i!=='item_fish_common')||Object.keys(fish(before))[0],title=await evaluate('Aldeia.label('+JSON.stringify(id)+')');
    await button('Presentear · '+title);const out=await note('Peixe oferecido a Sael',{item:id,label:title,previousFriend:before.village.friend[npc]});assert.equal(out.friend-before.village.friend[npc],6);assert.equal(total(await read()),total(before)-1);return out;}
  await evaluate('Estado.salvar('+JSON.stringify(snapshot)+',"teste")');await resume();await note('Campanha retomada');
  await map('Pesca');let attempts=0;
  while(total(await read())<3||Object.keys(fish(await read())).every(id=>id==='item_fish_common')&&attempts<8){
    const s=await read();await button('Lançar a linha');const hooked=(await read()).village.lure.fish;
    if(!attempts){await resume();assert.equal((await read()).village.lure.fish,hooked);await press('e','KeyE');}
    await until("!document.querySelector('#shade').hidden&&document.querySelector('#panelBody').innerText.includes('A boia afundou!')",90);
    await button('Recolher a linha');const after=await read();assert.equal(total(after),total(s)+1);assert.equal(after.bag[hooked],(s.bag[hooked]||0)+1);attempts++;
    await note(attempts===1?'A mesma fisgada sobreviveu à recarga e entregou o peixe':'Peixe capturado no lago da fazenda',{hooked});
  }
  await resume();await note('Pescado persistiu após recarga');await map('Cindar’s Hope');await meet();const first=await gift();await resume();await meet();
  assert.ok(await evaluate('Array.from(document.querySelectorAll("#panelBody button")).some(b=>b.firstChild?.textContent.startsWith("Presentear · ")&&b.classList.contains("blocked"))'));assert.equal((await read()).village.friend[npc],first.friend);await note('Segundo presente bloqueado no mesmo dia após recarga');
  if((await read()).scene==='interior')await map('Cindar’s Hope');await map('Fazenda');await map('Descanso');await button('Dormir até amanhã');await map('Cindar’s Hope');await map('Mercado');
  while((await read()).hour<10)await button('Aguardar 1 hora');await meet();const second=await gift();assert.equal(second.day,first.day+1);await resume();const end=await note('Amizade e consumo do segundo peixe após recarga');assert.equal(end.friend,second.friend);
  if((await read()).scene==='interior')await map('Cindar’s Hope');await map('Fazenda');await map('Oficina');await button('Cozinha');
  const beforeCooking=await read();assert.ok(beforeCooking.bag.item_fish_common>0);assert.ok(!beforeCooking.bag.item_fish_river_perch);
  await button('Fabricar · Peixe grelhado');await button('Recolher · Peixe grelhado');await resume();const cooked=await read();assert.equal(cooked.bag.item_fish_common||0,beforeCooking.bag.item_fish_common-1);assert.equal(cooked.bag.item_consumable_food_grilled_fish,(beforeCooking.bag.item_consumable_food_grilled_fish||0)+1);await note('Peixe comum grelhado e guardado após recarregar',{porções:cooked.bag.item_consumable_food_grilled_fish});assert.deepEqual(errors,[]);
};
