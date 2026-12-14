'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r31/evento'),title='Festival do Ano Novo',key='fq_anonovo_y15';
  fs.mkdirSync(dir,{recursive:true});
  const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_ANO_NOVO_R31==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r30/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroFesta,v=s.village;return {scene:s.scene,house:s.house,door:v.door,day:s.day,hour:s.hour,gold:s.gold,xp:s.xp,level:s.level,hp:s.hp,dead:s.adv.dead,hunger:s.hunger,free:s.pack.filter(p=>!p).length,festival:Aldeia.calendar(s).festival||null,quest:v.events.fq_anonovo_y15?.done??null,present:!!v.daily.festival,grapes:s.bag.item_crop_brigandini_grape||0,cake:s.bag.item_dish_newyear_cake||0,coin:s.bag.item_gift_lucky_coin||0,recipients:Object.keys(v.daily).filter(k=>k.startsWith('giftnpc_')).map(k=>k.slice(4)).sort(),msg:s.history[0]?.msg};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroFesta)'));console.log(action,s.day,s.hour,s.scene,s.house,s.gold,s.recipients.length);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroFesta=s;return old(s);};})()");await click('#start');await until('!!window.heroFesta');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function close(){for(let i=0;i<10&&await panel();i++)await click('#close');}
  const ops=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1150);await label(t);}
  async function map(t){await close();await press('m','KeyM');const options=await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].map(x=>x.firstChild?.textContent.trim())');assert.ok(options.includes(t),t+' '+options.join('|'));await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1250);}
  async function town(){if((await state()).scene!=='town'){await map('Cindar’s Hope');await until("heroFesta.scene==='town'",1000);}}
  async function recipient(id){
    const name=await evaluate('AldeiaDados.people['+JSON.stringify(id)+'].name'),talk='Conversar com '+name,where=()=>evaluate('RotinasCidade.plan(heroFesta,'+JSON.stringify(id)+').place');
    if((await ops()).includes(talk))return;
    if((await state()).scene==='interior'&&(await state()).house===await where())await map(name);
    else{await town();await place('Moradores','residents');await btn(name);}
    for(let i=0;i<440;i++){
      if((await ops()).includes(talk))return;
      const s=await state(),p=await where();
      if(s.scene==='town'&&s.door&&s.door===p&&!(await panel())){await press('e','KeyE');await sleep(240);if((await state()).scene==='interior')await map(name);}
      else if(s.scene==='interior'&&s.house===p&&i%50===49)await map(name);
      await sleep(100);
    }throw Error('Falha ao chegar a '+name+' '+JSON.stringify(await state()));
  }
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Cópia da campanha retomada');
  if((await state()).day<1680){
    if((await state()).scene==='cave'){
      await map('Fazenda');await until("heroFesta.adv.dead||(!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent')",1250);
      if((await state()).dead){await note('Derrota na retirada');if(!['corpse','battle'].includes(await panel()))await place('Preparar combate','battle');await btn('Despertar na Fonte');}
      else await btn('Retornar à superfície');
    }
    if((await state()).scene!=='farm'){await map('Fazenda');await until("heroFesta.scene==='farm'");}
    if((await state()).free<3){await place('Caixa de remessas','shipping');const n=await evaluate("heroFesta.pack.filter(p=>p?.id==='item_material_stone').slice(-3).reduce((sum,p)=>sum+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await note('Espaço para o presente e o bolo',{stones:n});}
    await place('Descanso','bed');while((await state()).day<1680){await btn('Dormir até amanhã');if((await state()).day%7===0)await note('Amanhecer da semana');}await note('Dia do Festival do Ano Novo');await btn('Aguardar 1 hora');await btn('Aguardar 1 hora');
  }
  if((await state()).quest===null){await town();await place(title,'festival');await btn('Participar · '+title);await note('Inscrição na praça');}
  if(!(await state()).present){await town();await place(title,'festival');await btn('Receber o prato e o presente');await note('Bolo e moeda recebidos');}
  const gift=await evaluate("Aldeia.label('item_crop_brigandini_grape')");
  for(const id of ['npc_pip','npc_ozzra','npc_brumdar','npc_mirela','npc_dagna']){
    const before=await state();if(before.recipients.includes(id))continue;
    await recipient(id);const affinity=()=>evaluate('heroFesta.village.friend['+JSON.stringify(id)+']||0'),old=await affinity();
    await btn('Presentear · '+gift);const after=await state();assert.equal(after.grapes,before.grapes-1);assert.equal(after.recipients.length,before.recipients.length+1);assert.ok(!(await ops()).includes('Presentear · '+gift));await note('Uva entregue a '+id,{friendBefore:old,friendAfter:await affinity()});
    if(after.recipients.length===4){await town();await place(title,'festival');assert.ok(!(await ops()).includes('Entregar · '+title));await capture('pos-correcoes/campanha-45-r31/evento/quatro');await open();assert.deepEqual((await state()).recipients,after.recipients);await note('Quatro destinatários preservados');}
  }
  if(!(await state()).quest){await town();await place(title,'festival');const before=await state();await capture('pos-correcoes/campanha-45-r31/evento/cinco');await btn('Entregar · '+title);const after=await state();assert.equal(after.gold-before.gold,50);assert.equal(after.xp-before.xp,100);assert.ok(!(await ops()).includes('Entregar · '+title));await note('Entrega final na praça',{gain:after.gold-before.gold,xpGain:after.xp-before.xp});}
  await open();const end=await state();assert.equal(end.quest,true);assert.equal(end.recipients.length,5);assert.ok(end.coin>=1);await note('Recompensas preservadas');
  if(end.cake){
    await close();await press('i','KeyI');if((await ops()).includes('Mochila'))await btn('Mochila');
    const slot=await evaluate("heroFesta.pack.findIndex(p=>p?.id==='item_dish_newyear_cake')"),selector='[data-slot="'+slot+'"]';
    for(let i=0;i<16&&!await evaluate('!!document.querySelector('+JSON.stringify(selector)+')');i++){
      const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');
    }
    await click(selector);await btn('Consumir');const fed=await state();assert.equal(fed.cake,end.cake-1);assert.ok(fed.hunger>end.hunger);await note('Bolo de Ano Novo consumido',{priorHunger:end.hunger});
    await open();const restored=await state();assert.equal(restored.cake,fed.cake);assert.equal(restored.coin,fed.coin);assert.equal(restored.gold,fed.gold);assert.equal(restored.xp,fed.xp);assert.ok(restored.quest);await note('Consumo e pagamento preservados');
  }
  assert.deepEqual(errors,[]);
};
