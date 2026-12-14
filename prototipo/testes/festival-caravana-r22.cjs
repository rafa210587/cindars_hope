'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,walk,until,stored,assert,errors,sleep,capture}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r22/festival');
  const original=fs.readFileSync(path.join(base,'campanha-45-r21/partida-final.json'),'utf8');
  const title='Festival da Caravana',rows=[];
  fs.mkdirSync(dir,{recursive:true});
  const trace=path.join(dir,'resultado.json'),save=path.join(dir,'checkpoint.json');
  const resume=process.env.PROTO_RETOMAR_FESTIVAL_R22==='1'&&fs.existsSync(save);
  if(resume)rows.push(...JSON.parse(fs.readFileSync(trace)).rows);
  const observe=()=>evaluate("(()=>{const s=window.festaAtiva,a=s.adv,e=a.festivalMatch?.arena.enemies[0];return {day:s.day,hour:s.hour,scene:s.scene,run:a.run,level:s.level,xp:s.xp,gold:s.gold,hp:s.hp,weapon:a.right,free:s.pack.filter(p=>!p).length,festival:Aldeia.calendar(s).festival||null,record:s.village.events.fq_caravana_y11||null,post:Aldeia.festivalCheckpoint(s)?.label,match:e&&{id:e.id,hp:e.hp,dist:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)},gift:s.village.daily.festival||false,feedback:s.history[0]?.msg};})()");
  async function mark(action){
    const s=await observe();rows.push({action,...s});
    fs.writeFileSync(trace,JSON.stringify({source:'R21 partida-final.json. Cópia isolada, comandos de jogo no Chromium, recompensas conferidas ao reabrir.',rows},null,2));
    if(!s.match)fs.writeFileSync(save,await evaluate('JSON.stringify(festaAtiva)'));
    console.log(action,s.day,s.scene,s.gold,s.record?.wins||0,s.feedback);
  }
  async function open(){
    await load();
    await evaluate("(()=>{const load=Estado.carregar;Estado.carregar=(...args)=>{const s=load(...args);if(args[0]==='teste')window.festaAtiva=s;return s;};})()");
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('!!window.festaAtiva');
  }
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function close(){for(let i=0;i<8&&await panel();i++)await click('#close');}
  async function btn(n){await until('[...document.querySelectorAll("#panelBody button:not(.blocked):not(:disabled)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')',1300);await label(n);}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  await evaluate('Estado.salvar('+(resume?fs.readFileSync(save,'utf8'):original)+',"teste")');await open();await mark(resume?'Retomada da cópia':'Partida R21 reaberta');
  if((await observe()).day<1141){
    if((await observe()).scene!=='farm'){
      await map('Fazenda');
      await until("festaAtiva.scene==='farm'||festaAtiva.adv.dead||(!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent')",1000);
      if(await evaluate('festaAtiva.adv.dead')){
        await mark('Derrota na retirada');
        if(!['corpse','battle'].includes(await panel()))await map('Preparar combate');
        await btn('Despertar na Fonte');await map('Fazenda');
      }
      if((await observe()).scene==='cave')await btn('Retornar à superfície');
      await until("festaAtiva.scene==='farm'");await mark('Retorno à fazenda pela escada');
    }
    if((await observe()).free<2){
      await map('Caixa de remessas');await until("!!document.querySelector('#manifest-item')",1000);
      const stock=await evaluate("Object.entries(festaAtiva.bag).filter(([id,n])=>id.startsWith('item_material_')&&n<=99).sort((a,b)=>a[1]-b[1]).map(([id,n])=>({n,name:Aldeia.label(id)}))");
      for(const item of stock){
        if((await observe()).free>=2)break;
        if((await evaluate(manifest.choices)).includes(item.name)){await manifest.send({evaluate,label,until},item.name,item.n);await mark('Remessa de '+item.n+' × '+item.name);}
      }
    }
    await map('Descanso');
    while((await observe()).day<1141){await btn('Dormir até amanhã');await mark('Sono público');}
  }
  if((await observe()).scene!=='town'){await map('Cindar’s Hope');await until("festaAtiva.scene==='town'",1000);}
  await map(title);
  if(!(await observe()).record){await btn('Participar · '+title);await mark('Inscrição no estande');}
  if(!(await observe()).gift){await btn('Receber o prato e o presente');await mark('Prato e presente');}
  while((await observe()).post){
    const post=(await observe()).post;
    await map(post);await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='festival'",1300);
    await btn(post);await until('!!festaAtiva.adv.festivalMatch');await close();await mark('Emboscada '+post);
    for(let i=0;i<150&&(await observe()).match;i++){
      const s=await observe();
      if(i===0)await walk('d',210);
      if(s.match.dist>100&&i%2===0)await press('f','KeyF');
      await press('x','KeyX');await sleep(130);
    }
    if((await observe()).match)throw Error('Emboscada permanece ativa '+JSON.stringify(await observe()));
    await mark('Combate encerrado '+post);
    if((await observe()).post===post)throw Error('Combate encerrado sem uma vitória');
  }
  if(!(await observe()).record.done){
    await map(title);await btn('Entregar · '+title);await mark('Pagamento da missão');
  }
  const end=await observe();await open();const restored=await observe();
  assert.deepEqual(restored.record,end.record);assert.equal(end.record.wins,2);assert.ok(end.record.done);assert.equal(end.gold,restored.gold);
  await mark('Recompensa após reabrir');await map(title);await until("document.querySelector('#shade').dataset.panel==='festival'");
  assert.equal(await evaluate("[...document.querySelectorAll('#panelBody button')].some(b=>b.firstChild?.textContent.trim()==='Entregar · Festival da Caravana')"),false);
  const payment=rows.findIndex(r=>r.action==='Pagamento da missão');
  assert.equal(rows[payment].gold-rows[payment-1].gold,60);assert.equal(rows[payment].xp-rows[payment-1].xp,80);
  assert.deepEqual(errors,[]);await capture('pos-correcoes/campanha-45-r22/festival/entrega-conferida');
};
