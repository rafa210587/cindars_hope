'use strict';
const fs=require('node:fs'),path=require('node:path');
const manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r23/social');
  const trace=path.join(dir,'resultado.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_MIRELA_R23==='1'&&fs.existsSync(snap);
  fs.mkdirSync(dir,{recursive:true});
  const rows=resume?JSON.parse(fs.readFileSync(trace)).rows:[];
  const source=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r22/partida-final.json'),'utf8'),npc='Mirela dos Laços';
  const read=()=>evaluate("(()=>{const s=mirelaHero,v=s.village,r=RotinasCidade.plan(s,'npc_mirela');return {day:s.day,hour:s.hour,scene:s.scene,house:s.house,activity:r.activity,place:r.place,gold:s.gold,xp:s.xp,friend:v.friend.npc_mirela||0,talk:v.daily.talknpc_mirela||false,gift:v.daily.giftnpc_mirela||false,steps:[1,2,3].map(i=>v.chainLog['sq_mirela_'+i]?.done??null),flag:!!v.flags.service_unlock_mirela_backpack_upgrade,slots:s.pack.length,free:s.pack.filter(x=>!x).length,expanded:s.pack.slice(40).filter(Boolean),fiber:s.bag.item_material_fiber||0,cloth:s.bag.item_quest_veil_cloth||0,dress:s.bag.item_quest_midnight_dress_order||0,door:v.door,feedback:s.history[0]?.msg};})()");
  async function note(action){const r=await read();rows.push({action,...r});fs.writeFileSync(trace,JSON.stringify({source:'Partida final R22. Navegação, diálogo, presentes, coleta e revisão do save pelo Chromium.',rows},null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(mirelaHero)'));console.log(action,r.day,r.scene,r.friend,r.steps,r.feedback);}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  const btns=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent?.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):not(:disabled)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',750);await label(t);}
  async function close(){for(let i=0;i<8&&await panel();i++)await click('#close');}
  async function map(t){await close();await press('m','KeyM');
    const found=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');
    if(!found)throw Error('Destino de viagem ausente: '+t);
  }
  async function travel(scene){
    const r=await read();if(r.scene===scene)return;
    if(r.scene==='interior'){await map('Cindar’s Hope');await until("mirelaHero.scene==='town'");}
    if((await read()).scene===scene)return;
    await map(scene==='town'?'Cindar’s Hope':'Fazenda');await until('mirelaHero.scene==='+JSON.stringify(scene));
  }
  async function open(){
    await load();await evaluate("(()=>{const limits=Aventura.limits;Aventura.limits=s=>{window.mirelaHero=s;return limits(s);};})()");
    await click('#start');await until('!!window.mirelaHero');
  }
  async function contact(){
    if((await btns()).includes('Conversar com '+npc))return;
    const r=await read();
    if(r.scene==='farm'&&r.hour<9){await map('Descanso');while((await read()).hour<9)await btn('Aguardar 1 hora');}
    if(r.scene==='interior'&&r.house===r.place)await map(npc);
    else{
      await travel('town');await map('Moradores');await btn(npc);
    }
    for(let i=0;i<190;i++){
      const ops=await btns();if(ops.includes('Conversar com '+npc))return;
      const a=await read();
      if(a.scene==='town'&&ops.some(t=>t?.startsWith('Atravessar · '))){await label(ops.find(t=>t.startsWith('Atravessar · ')));await map(npc);}
      else if(a.scene==='town'&&ops.some(t=>t?.startsWith('Abrir · '))){await label(ops.find(t=>t.startsWith('Abrir · ')));}
      else if(a.scene==='town'&&!(await panel())&&await evaluate("/(?:Entrar|Abrir) · .*Mirela/.test(document.querySelector('#interact')?.textContent||'')")&&a.hour>=9){await press('e','KeyE');if((await read()).scene==='interior')await map(npc);}
      else if(a.scene==='interior'&&i%24===23&&a.house===a.place)await map(npc);
      await sleep(220);
    }throw Error('Mirela fora do alcance '+JSON.stringify(await read())+' '+(await btns()).slice(0,12));
  }
  async function sleepNight(){
    await travel('farm');await map('Descanso');await btn('Dormir até amanhã');await note('Sono no leito');
  }
  async function offerings(){
    await contact();let r=await read();
    if(!r.talk)await btn('Conversar com '+npc);
    if(!r.gift){const gifts=await btns(),choice=['Presentear · Cenoura','Presentear · Uva Brigandini','Presentear · Pedra'].find(t=>gifts.includes(t))||gifts.find(t=>t.startsWith('Presentear · '));
      if(!choice)throw Error('Sem presente');await btn(choice);}
    await note('Conversa e presente');
  }
  await evaluate('Estado.salvar('+source+',"campanha")');await open();await note(resume?'Retomada':'Início R22');
  if(!(await read()).steps[0]){
    await offerings();
    let r=await read();if(r.steps[0]===null)await btn('Pedido pessoal 1/3 · '+npc);
    await btn('Concluir pedido 1/3');await note('Entrega de cinco fibras');
  }
  while((await read()).friend<30){if((await read()).gift)await sleepNight();await offerings();}
  for(const [i,destination,route,amount] of [[2,'farm','Bosque',3],[3,'town','Serviços da cidade',1]]){
    let r=await read();if(r.steps[i-1])continue;
    if(r.steps[i-1]===null){await contact();await btn('Pedido pessoal '+i+'/3 · '+npc);await note('Pedido '+i+' aceito');}
    await close();await press('j','KeyJ');await click('[data-quest-id="sq_mirela_'+i+'"]');
    assert.match(await evaluate("document.querySelector('#quest-detail').innerText"),i===2?/Bosque da fazenda/:/Serviços da cidade/);
    await capture('pos-correcoes/campanha-45-r23/social/diario-mirela-'+i);
    await close();
    if((await read()).free===0&&!(i===2?r.cloth:r.dress)){
      await travel('farm');await map('Caixa de remessas');await until("!!document.querySelector('#manifest-item')",750);
      const possible=await evaluate("Object.entries(mirelaHero.bag).filter(([id,n])=>id.startsWith('item_material_')&&n<=99).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({n,name:Aldeia.label(id)}))");
      const offered=await evaluate(manifest.choices),chosen=possible.find(x=>offered.includes(x.name));
      await manifest.send({evaluate,label,until},chosen.name,chosen.n);await note('Espaço para a encomenda');
    }
    await travel(destination);await map(route);
    await until("!document.querySelector('#shade').hidden&&[...document.querySelectorAll('#panelBody button:not(.blocked)')].some(b=>b.firstChild?.textContent.startsWith('Buscar · '))",750);
    const find=(await btns()).find(t=>t.startsWith('Buscar · ')&&/veil|véu|midnight|meia.noite/i.test(t));
    if(!find)throw Error('Objetivo da alfaiate ausente em '+route+' '+(await btns()).filter(t=>t.startsWith('Buscar')));
    while((i===2?(await read()).cloth:(await read()).dress)<amount)await btn(find);
    await note('Material '+i+' recolhido');await contact();await btn('Concluir pedido '+i+'/3');await note('Entrega do pedido '+i);
  }
  const win=await read();assert.equal(win.slots,48);assert.ok(win.flag);await close();await press('i','KeyI');
  if((await btns()).includes('Mochila'))await btn('Mochila');
  while(!(await read()).expanded.length){
    const text=await evaluate("(()=>{const s=mirelaHero,ids=Object.keys(s.deliveries).filter(id=>s.deliveries[id]>0&&!s.bag[id]&&Mochila.roomFor(s,id)>0);return ids.length?'Recolher · '+Mochila.nome(ids[0]):null;})()");
    if(!text)throw Error('Sem entrega para os espaços extra');await btn(text);
  }
  await note('Entrega guardada nos espaços novos');
  const before=await read();await open();const after=await read();assert.deepEqual(before.expanded,after.expanded);assert.ok(after.flag);assert.equal(after.slots,48);await note('Reabertura com a mochila ampliada');assert.deepEqual(errors,[]);await press('i','KeyI');
  if((await btns()).includes('Mochila'))await btn('Mochila');
  while(await evaluate("!!document.querySelector('#bag-next:enabled')&&!document.querySelector('button[data-slot=\"40\"]')"))await click('#bag-next');
  await click('button[data-slot="40"]');await capture('pos-correcoes/campanha-45-r23/social/mochila-ampliada');
};
