'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r34/servico');
  fs.mkdirSync(dir,{recursive:true});
  const log=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_FERREIRO_R34==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(log)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r33/partida-final.json'),'utf8');
  const state=()=>evaluate("(()=>{const s=heroSmith,v=s.village;return {day:s.day,hour:s.hour,scene:s.scene,house:s.house,door:v.door,gold:s.gold,friend:v.friend.npc_brumdar||0,flag:!!v.flags.repairDiscount,iron:s.bag.item_material_iron_ore||0,free:s.pack.filter(p=>!p).length,discount:v.flags.repairDiscount||false,quest:v.chainLog.sq_brumdar_1?.done??null,dead:s.adv.dead,integrity:s.adv.durability.weapon_sword_mithril,quote:parseInt(Aventura.actions(s,'characterEquipment').find(r=>r.id==='av:repair:weapon_sword_mithril')?.detail)||null};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(log,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroSmith)'));console.log(action,s.day,s.hour,s.scene,s.house,s.gold,s.friend);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroSmith=s;return old(s);};})()");await click('#start');await until('!!window.heroSmith');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function close(){for(let i=0;i<10&&await panel();i++)await click('#close');}
  const ops=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1150);await label(t);}
  async function map(t){await close();await press('m','KeyM');const options=await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].map(x=>x.firstChild?.textContent.trim())');assert.ok(options.includes(t),t+' '+options.join('|'));await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1250);}
  async function town(){if((await state()).scene!=='town'){await map('Cindar’s Hope');await until("heroSmith.scene==='town'",1000);}}
  async function recipient(id){
    const name=await evaluate('AldeiaDados.people['+JSON.stringify(id)+'].name'),talk='Conversar com '+name,where=()=>evaluate('RotinasCidade.plan(heroSmith,'+JSON.stringify(id)+').place');
    if((await ops()).includes(talk))return;
    if((await state()).scene==='interior'&&(await state()).house===await where())await map(name);
    else{await town();await place('Moradores','residents');await btn(name);}
    for(let i=0;i<440;i++){
      if((await ops()).includes(talk))return;
      const s=await state(),p=await where(),buttons=await ops(),cross=buttons.find(t=>t.startsWith('Atravessar · ')),unlock=buttons.find(t=>t.startsWith('Abrir · '));
      if(s.scene==='town'&&cross){await btn(cross);if((await state()).scene==='interior')await map(name);}else if(s.scene==='town'&&unlock){await btn(unlock);}else if(s.scene==='town'&&!(await panel())&&(s.door===p||await evaluate("/(?:Entrar|Abrir) · .*Ferraria/.test(document.querySelector('#interact')?.textContent||'')"))){await press('e','KeyE');await sleep(240);if((await state()).scene==='interior')await map(name);}
      else if(s.scene==='interior'&&s.house===p&&i%50===49)await map(name);
      await sleep(100);
    }throw Error('Falha ao chegar a '+name+' '+JSON.stringify(await state()));
  }
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Campanha retomada');
  const smith=await evaluate("AldeiaDados.people.npc_brumdar.name");
  if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
  if(!rows.some(r=>r.action==='Minério para Brumdar')){
    await place('Caixa de remessas','shipping');
    if((await state()).free===0){const stones=await evaluate("heroSmith.pack.filter(p=>p?.id==='item_material_stone').at(-1).n");await manifest.send({evaluate,label,until},'Pedra',stones);}
    await close();await press('i','KeyI');if((await ops()).includes('Mochila'))await btn('Mochila');
    while((await state()).iron<20)await btn('Recolher · Minério de ferro');await note('Minério para Brumdar');
  }
  async function nextDay(){
    await close();if((await state()).scene==='interior')await town();
    if((await state()).scene!=='farm'){await map('Fazenda');await until("heroSmith.scene==='farm'");}
    await place('Descanso','bed');await btn('Dormir até amanhã');await btn('Aguardar 1 hora');
  }
  async function furniture(id,expected){
    await close();
    for(let i=0;i<200;i++){
      if((await panel())===expected)return;
      await evaluate('('+function(id){
        const s=heroSmith,dst=Mundo.interiorSpots(s).find(p=>p.furniture===id);if(!dst)throw Error(id);
        const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
        const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
        const visible=p=>{const q=screen(p);return q.x>.03&&q.x<.97&&q.y>.05&&q.y<.95;};
        const point=visible(dst)?dst:Mundo.path('interior:'+s.house,s,dst).findLast(p=>visible(p)&&Math.hypot((s.x-p.x)*1536,(s.y-p.y)*1024)>10);
        if(!point)return;const q=screen(point);
        canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+q.x*box.width,clientY:box.top+q.y*box.height}));
      }.toString()+')('+JSON.stringify(id)+')');
      await sleep(190);
    }
    throw Error('Atendimento inacessível: '+id+' '+JSON.stringify(await ops()));
  }
  while(!(await state()).flag){
    await recipient('npc_brumdar');
    if((await state()).scene==='interior'&&(await state()).friend<60&&!rows.some(r=>r.action==='Serviço bloqueado por amizade')){
      await furniture('service_brumdar_repair_discount','services');
      const offer=await evaluate("document.querySelector('#panelBody').innerText");assert.match(offer,/Requer amizade nível 3/);assert.match(offer,/30% de desconto permanente/);await note('Serviço bloqueado por amizade',{offer});await capture('pos-correcoes/campanha-45-r34/servico/antes');
      await recipient('npc_brumdar');
    }
    const before=await state();
    if((await ops()).includes('Pedido pessoal 1/3 · '+smith))await btn('Pedido pessoal 1/3 · '+smith);
    if((await ops()).includes('Concluir pedido 1/3')){await btn('Concluir pedido 1/3');await note('Primeiro pedido concluído');}
    await btn('Conversar com '+smith);if((await ops()).includes('Presentear · Minério de ferro'))await btn('Presentear · Minério de ferro');
    await note('Atendimento de Brumdar',{previousFriend:before.friend});
    if((await state()).friend>=60){
      if(!(await ops()).includes('Desconto em reparos')){
        if((await state()).scene==='interior'){
          await furniture('service_brumdar_repair_discount','services');
        }
      }
      const old=await state(),offer=await evaluate("document.querySelector('#panelBody').innerText");assert.match(offer,/30% de desconto permanente/);await capture('pos-correcoes/campanha-45-r34/servico/desconto');await btn('Desconto em reparos');const after=await state();
      assert.equal(after.gold,old.gold);assert.ok(after.flag);assert.ok(after.quote<old.quote);await note('Desconto conquistado',{oldQuote:old.quote,newQuote:after.quote,offer});await open();assert.equal((await state()).quote,after.quote);break;
    }
    await nextDay();
  }
  if((await state()).integrity<100){
    await recipient('npc_brumdar');await furniture('counter_npc_brumdar','market');
    await close();await press('i','KeyI');if((await ops()).includes('Equipamento e reparo'))await btn('Equipamento e reparo');
    const detail=await evaluate("(()=>{const el=document.querySelector('.equipment-compare select');el.value='av:repair:weapon_sword_mithril';el.dispatchEvent(new Event('change'));return document.querySelector('.comparison-result').innerText;})()");
    const before=await state();assert.ok(detail.includes('Custo do reparo · '+before.quote+' moedas'));assert.ok(detail.includes('Integridade · '+before.integrity+' → 100'));await capture('pos-correcoes/campanha-45-r34/servico/reparo');await btn('Reparar Espada de mithril');const paid=await state();assert.equal(before.gold-paid.gold,before.quote);assert.equal(paid.integrity,100);await note('Espada reparada no balcão',{price:before.quote,detail});await open();const end=await state();assert.equal(end.gold,paid.gold);assert.equal(end.integrity,100);assert.ok(end.flag);await note('Desconto e reparo preservados');
  }
  assert.deepEqual(errors,[]);
};
