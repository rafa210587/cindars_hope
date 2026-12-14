'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r37/social'),title='Festival da Colheita';
  fs.mkdirSync(dir,{recursive:true});
  const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_COLHEITA_R37==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r36/checkpoint-nivel-79.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroHarvest,v=s.village,b=s.bag;return {scene:s.scene,house:s.house,door:v.door,day:s.day,hour:s.hour,gold:s.gold,xp:s.xp,hunger:s.hunger,dead:s.adv.dead,free:s.pack.filter(p=>!p).length,plot:v.plots[1],index:v.index,water:v.water,fiber:b.item_material_fiber||0,simple:b.fertilizer_simple||0,improved:b.fertilizer_improved||0,grapes:b.item_crop_brigandini_grape||0,crop:b.item_crop_brigandini_grape_gold||0,dish:b.item_dish_harvest_feast||0,doll:b.item_gift_corn_doll||0,present:!!v.daily.festival,friend:v.friend.npc_sylveth||0,talk:!!v.daily.talknpc_sylveth,gift:!!v.daily.giftnpc_sylveth,quest:v.events.fq_colheita_y18?.done??null,msg:s.history[0]?.msg};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroHarvest)'));console.log(action,s.day,s.hour,s.scene,s.house,s.gold,s.crop);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroHarvest=s;return old(s);};})()");await click('#start');await until('!!window.heroHarvest');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function close(){for(let i=0;i<10&&await panel();i++)await click('#close');}
  const ops=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1150);await label(t);}
  async function map(t){await close();await press('m','KeyM');const options=await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].map(x=>x.firstChild?.textContent.trim())');assert.ok(options.includes(t),t+' '+options.join('|'));await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1250);}
  async function town(){if((await state()).scene!=='town'){await map('Cindar’s Hope');await until("heroHarvest.scene==='town'",1000);}}
  async function recipient(id){
    const name=await evaluate('AldeiaDados.people['+JSON.stringify(id)+'].name'),talk='Conversar com '+name,where=()=>evaluate('RotinasCidade.plan(heroHarvest,'+JSON.stringify(id)+').place');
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
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Cópia do nível 79 retomada');
  const day=1967,who='npc_sylveth';
  async function farm(){if((await state()).scene==='interior')await town();if((await state()).scene!=='farm'){await map('Fazenda');await until("heroHarvest.scene==='farm'");}}
  async function plot(){await place('Canteiros','plots');for(let i=0;i<16&&(await state()).index!==1;i++){const ix=(await state()).index;await btn(ix>1&&ix<9?'Canteiro anterior':'Próximo canteiro');await until('heroHarvest.village.index!=='+ix);}}
  const grapeName=await evaluate("Aldeia.label('item_crop_brigandini_grape')");
  if((await state()).day<day){
    if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
    await farm();
    if((await state()).free<4&&!rows.some(r=>r.action==='Espaço para os produtos da festa')){
      await place('Caixa de remessas','shipping');const n=await evaluate("heroHarvest.pack.filter(p=>p?.id==='item_material_stone').slice(-5).reduce((a,p)=>a+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await note('Espaço para os produtos da festa',{stones:n});
    }
    if(!(await state()).plot.fert){
      await close();await press('i','KeyI');if((await ops()).includes('Mochila'))await btn('Mochila');
      const fiberName=await evaluate("Mochila.nome('item_material_fiber')");while((await state()).fiber<4)await btn('Recolher · '+fiberName);
      await place('Oficina','workshop');while((await state()).simple<2)await btn('Preparar adubo simples');await btn('Preparar adubo melhorado');
      await plot();if((await state()).plot.age>=7)await btn('Colher '+grapeName);await btn('Adubar · ouro');await note('Videira adubada após a primeira colheita');
    }
    while((await state()).day<day){
      const s=await state();if(s.plot.age<7&&!s.plot.watered){
        if(s.water<1){await place('Pesca','water');await btn('Encher o regador');}
        await plot();await btn('Regar');
      }
      await place('Descanso','bed');await btn('Dormir até amanhã');await note('Amanhecer');
    }
  }
  if((await state()).quest===null){
    await town();await place(title,'festival');await btn('Participar · '+title);const s=await state();assert.equal(s.quest,false);assert.equal(s.crop,0);assert.ok(!(await ops()).includes('Entregar · '+title));await note('Inscrição antes de recolher a safra');await capture('pos-correcoes/campanha-45-r37/social/inscricao');
  }
  if(!(await state()).present){await town();await place(title,'festival');await btn('Receber o prato e o presente');await note('Banquete e boneca recebidos');}
  if(!(await state()).talk||!(await state()).gift){
    await recipient(who);const before=await state(),name=await evaluate("AldeiaDados.people.npc_sylveth.name");
    if(!before.talk)await btn('Conversar com '+name);
    if(!before.gift)await btn('Presentear · '+grapeName);
    const after=await state();assert.ok(after.friend>before.friend);assert.ok(after.talk&&after.gift);await note('Conversa e presente com a anfitriã',{friendBefore:before.friend});await open();const restored=await state();assert.equal(restored.friend,after.friend);assert.ok(restored.present&&restored.talk&&restored.gift);await note('Inscrição e relação reabertas');
  }
  if(!(await state()).quest){
    if(!(await state()).crop){await farm();await plot();await btn('Colher '+grapeName);assert.equal((await state()).crop,3);await note('Três uvas douradas colhidas');}
    await town();await place(title,'festival');const before=await state();await capture('pos-correcoes/campanha-45-r37/social/entrega');await btn('Entregar · '+title);const after=await state();assert.equal(after.crop,before.crop-1);assert.equal(after.gold-before.gold,80);assert.equal(after.xp-before.xp,90);assert.ok(!(await ops()).includes('Entregar · '+title));await note('Colheita entregue na praça',{goldReceived:80,xpReceived:90});
  }
  const prior=await state();await open();const end=await state();assert.ok(end.quest&&end.present&&end.talk&&end.gift);assert.equal(end.gold,prior.gold);assert.equal(end.xp,prior.xp);assert.equal(end.friend,prior.friend);assert.equal(end.crop,2);assert.equal(end.doll,prior.doll);assert.equal(end.dish,prior.dish);await note('Pagamento, presentes e amizade preservados');assert.deepEqual(errors,[]);
};
