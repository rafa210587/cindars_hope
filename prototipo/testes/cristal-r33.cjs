'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r33/mineracao'),snap=path.join(dir,'checkpoint.json'),trace=path.join(dir,'percurso.json');
  fs.mkdirSync(dir,{recursive:true});
  const resume=process.env.PROTO_RETOMAR_MINA_R33==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(trace)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r32/partida-final.json'),'utf8');
  const item='item_material_arcane_crystal',node='187-63-n11';
  const state=()=>evaluate("(()=>{const s=heroMina,a=s.adv,n=a.visited['187-63'].nodes.find(n=>n.id==='187-63-n11');return {scene:s.scene,day:s.day,gold:s.gold,level:s.level,xp:s.xp,energy:s.energy,hp:s.hp,dead:a.dead,tool:a.pick,remaining:n.remaining,crystal:s.bag.item_material_arcane_crystal||0,reserve:s.deliveries.item_material_arcane_crystal||0,free:s.pack.filter(p=>!p).length,stone:s.bag.item_material_stone||0,receipt:s.village.lastReceipt,msg:s.history[0]?.msg};})()");
  async function note(action,extra={}){const s=await state();rows.push({action,...s,...extra});fs.writeFileSync(trace,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroMina)'));console.log(action,JSON.stringify(s));}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroMina=s;return old(s);};})()");await click('#start');await until('!!window.heroMina');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  const choices=()=>evaluate("document.querySelector('#shade').hidden?[]:[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].map(b=>b.firstChild?.textContent.trim())");
  async function btn(t){assert.ok((await choices()).includes(t),t+' entre '+(await choices()).join('|'));await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p)+'||heroMina.adv.dead',900);assert.ok(!(await state()).dead);}
  async function bagSlot(id){
    await close();await press('i','KeyI');if((await choices()).includes('Mochila'))await btn('Mochila');
    const slot=await evaluate('heroMina.pack.findIndex(p=>p?.id==='+JSON.stringify(id)+')');assert.ok(slot>=0);
    const selector='[data-slot="'+slot+'"]';
    for(let i=0;i<16&&!await evaluate('!!document.querySelector('+JSON.stringify(selector)+')');i++){
      const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');
    }
    await click(selector);
  }
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await note('Cópia retomada');
  if((await state()).remaining){
    await place('Mineração','mine');
    const pick=async()=>{
      const button=await evaluate("[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].find(b=>/golpes? restantes?/.test(b.textContent)&&/Cristal|Crystal/i.test(b.firstChild?.textContent))?.firstChild?.textContent.trim()");
      assert.ok(button,JSON.stringify(await choices()));await btn(button);
    };
    const blocked=()=>evaluate("[...document.querySelectorAll('#panelBody button.blocked')].some(b=>/Cristal|Crystal/i.test(b.firstChild?.textContent)&&b.textContent.includes('Libere espaço'))");
    while((await state()).remaining){
      if(await blocked()){
        await capture('pos-correcoes/campanha-45-r33/mineracao/mochila-cheia');await note('Último golpe bloqueado por espaço');
        await bagSlot('item_dish_vigil_soup');await btn('Consumir');await place('Mineração','mine');await note('Sopa consumida para abrir uma vaga');
        if(await blocked()){
          await bagSlot('item_seed_wheat');await btn('Descartar pilha…');await click('#bag-confirm-discard');await place('Mineração','mine');await note('Semente comum liberou a segunda vaga');
        }
      }
      const before=await state();await pick();const after=await state();assert.equal(after.remaining,before.remaining-1);await note('Golpe de picareta');
      if(after.remaining===3){await open();assert.equal((await state()).remaining,3);await place('Mineração','mine');}
    }
    await capture('pos-correcoes/campanha-45-r33/mineracao/jazida');await open();const done=await state();assert.equal(done.remaining,0);assert.ok(done.crystal+done.reserve>rows[0].crystal+rows[0].reserve);await note('Jazida esgotada e cristal preservado');
  }
  const extracted=rows.find(r=>r.action==='Jazida esgotada e cristal preservado'),qty=extracted.crystal+extracted.reserve-rows[0].crystal-rows[0].reserve;
  if(!rows.some(r=>r.action==='Cristal enviado')){
    if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
    if((await state()).crystal<qty){
      await place('Caixa de remessas','shipping');const stones=await evaluate("heroMina.pack.filter(p=>p?.id==='item_material_stone').at(-1).n");await manifest.send({evaluate,label,until},'Pedra',stones);await note('Pilha enviada para abrir espaço',{stones});
      await close();await press('i','KeyI');if((await choices()).includes('Mochila'))await btn('Mochila');const name=await evaluate('Mochila.nome('+JSON.stringify(item)+')');
      while((await state()).crystal<qty)await btn('Recolher · '+name);await note('Cristal retirado das entregas');
    }
    await place('Caixa de remessas','shipping');const quote=await evaluate('Aldeia.shipmentQuote(heroMina,'+JSON.stringify(item)+','+qty+')');await manifest.send({evaluate,label,until},await evaluate('Mochila.nome('+JSON.stringify(item)+')'),qty);await note('Cristal enviado',{qty,added:quote.added,total:quote.total});
  }
  const order=rows.find(r=>r.action==='Cristal enviado');if((await state()).day===order.day){await place('Descanso','bed');await btn('Dormir até amanhã');}
  const paid=await state();assert.equal(paid.gold-order.gold,order.total);await open();assert.equal((await state()).gold,paid.gold);assert.equal((await state()).remaining,0);await note('Venda e jazida preservadas',{revenue:order.added});assert.deepEqual(errors,[]);
};
