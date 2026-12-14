'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r26/evento');
  fs.mkdirSync(dir,{recursive:true});
  const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_LUAS_R26==='1'&&fs.existsSync(snap);
  const source=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r25/partida-final.json'),'utf8'),rows=resume?JSON.parse(fs.readFileSync(log)):[],title='Festival das Luas',cake='item_dish_moon_cake';
  const state=()=>evaluate("(()=>{const s=heroLuas,v=s.village;return {day:s.day,hour:s.hour,season:Aldeia.calendar(s).season,festival:Aldeia.calendar(s).festival,scene:s.scene,gold:s.gold,xp:s.xp,level:s.level,hunger:s.hunger,free:s.pack.filter(x=>!x).length,mission:v.events.fq_luas_y13||null,gifted:!!v.daily.festival,echoes:Object.keys(v.daily).filter(k=>k.startsWith('echo/')),cake:s.bag.item_dish_moon_cake||0,charm:s.bag.item_gift_moon_charm||0,msg:s.history[0]?.msg};})()");
  async function record(action,detail={}){const s=await state();rows.push({action,...s,...detail});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroLuas)'));console.log(action,s.day,s.hour,s.scene,s.echoes,s.msg);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroLuas=s;return old(s);};})()");await click('#start');await until('!!window.heroLuas');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1100);await label(t);}
  async function map(t){await close();await press('m','KeyM');const opts=await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].map(x=>x.firstChild?.textContent.trim())'),dest=opts.find(x=>x===t)||(t==='Fonte de Anya'&&opts.find(x=>/fonte/i.test(x)));if(!dest)throw Error('Destino '+t+': '+opts.join(', '));await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(dest)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1100);}
  async function travel(code,t){if((await state()).scene!==code){await map(t);await until('heroLuas.scene==='+JSON.stringify(code),1100);}}
  const activeButton=t=>evaluate('[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await open();await record('Campanha retomada');
  if((await state()).day<1386){
    if((await state()).free<3){await place('Caixa de remessas','shipping');const n=await evaluate("heroLuas.pack.filter(p=>p?.id==='item_material_stone').slice(-3).reduce((n,p)=>n+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await record('Vagas para o festival',{stone:n});}
    await place('Descanso','bed');while((await state()).day<1386){await btn('Dormir até amanhã');await record('Sono na fazenda');}
  }
  if(!(await state()).mission){await travel('town','Cindar’s Hope');await place(title,'festival');await btn('Participar · '+title);await record('Inscrição na praça');assert.ok(!await activeButton('Entregar · '+title));}
  if(!(await state()).gifted){await place(title,'festival');await btn('Receber o prato e o presente');await record('Bolo da lua e amuleto recebidos');}
  if((await state()).echoes.length<3){
    await travel('farm','Fazenda');
    if((await state()).hour<18){
      await place('Fonte de Anya','shrine');assert.ok(!await activeButton('Ouvir eco de Nyx'));await record('Na Fonte antes da noite');
      await place('Descanso','bed');while((await state()).hour<18)await btn('Aguardar 1 hora');
    }
    await place('Fonte de Anya','shrine');
    for(const moon of ['Alihana','Senya','Nyx'])if(!(await state()).echoes.includes('echo/'+moon)){
      await btn('Ouvir eco de '+moon);await record('Eco de '+moon);assert.ok(!await activeButton('Ouvir eco de '+moon));
      if(moon==='Alihana'){await open();assert.ok((await state()).echoes.includes('echo/Alihana'));await place('Fonte de Anya','shrine');}
    }
    await capture('pos-correcoes/campanha-45-r26/evento/ecos');
  }
  await travel('town','Cindar’s Hope');await place(title,'festival');const before=await state();
  if(!before.mission.done){await btn('Entregar · '+title);const paid=await state();assert.equal(paid.gold-before.gold,50);assert.equal(paid.xp-before.xp,90);await record('Festival entregue',{goldDelta:paid.gold-before.gold,xpDelta:paid.xp-before.xp});}
  assert.ok(!await activeButton('Entregar · '+title));await capture('pos-correcoes/campanha-45-r26/evento/entrega');
  const prior=await state();
  await close();await press('i','KeyI');if(await activeButton('Mochila'))await btn('Mochila');
  const slot=await evaluate('heroLuas.pack.findIndex(p=>p?.id==='+JSON.stringify(cake)+')');
  for(let i=0;i<16&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++){const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');}
  await click('[data-slot="'+slot+'"]');await btn('Consumir');const fed=await state();assert.equal(fed.cake,prior.cake-1);assert.ok(fed.hunger>prior.hunger);await record('Bolo consumido',{priorHunger:prior.hunger});
  await open();const end=await state();assert.equal(end.gold,fed.gold);assert.equal(end.xp,fed.xp);assert.equal(end.cake,fed.cake);assert.equal(end.charm,fed.charm);assert.ok(end.mission.done);assert.equal(end.echoes.length,3);await record('Recompensa persistiu após recarga');assert.deepEqual(errors,[]);
};
