'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
  const base=path.resolve(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r38/pos-anciao');
  fs.mkdirSync(dir,{recursive:true});
  const trace=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json'),resume=process.env.PROTO_RETOMAR_ANCIAO_R38==='1'&&fs.existsSync(snap);
  const source=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r37/apos-guardiao-189-100.json'),'utf8'),rows=resume?JSON.parse(fs.readFileSync(trace)):[];
  const state=()=>evaluate(`(()=>{const s=heroElder,a=s.adv,f=a.visited[a.run+'-'+a.floor];return {scene:s.scene,floor:a.floor,run:a.run,day:s.day,hp:s.hp,dead:a.dead,gold:s.gold,xp:s.xp,points:a.points,ending:a.ending,branchDone:a.branchDone,gate:a.gate,fragments:a.fragments,alloy:(s.bag.item_material_bromecian_alloy||0)+(s.deliveries?.item_material_bromecian_alloy||0),scales:s.bag.item_material_wyrmling_scale||0,epilogueDay:a.epilogueDay,corruption:a.corruption,guardians:(f?.enemies||[]).filter(e=>e.boss).map(e=>({type:e.type,hp:e.hp,sealed:!!e.sealed})),kills:Object.fromEntries(Object.entries(a.kills).filter(([k])=>k.startsWith('boss_')||k==='enemy_draconic_elder'))};})()`);
  async function note(action){const s=await state();rows.push({action,...s});fs.writeFileSync(trace,JSON.stringify(rows,null,2));fs.writeFileSync(snap,await evaluate('JSON.stringify(heroElder)'));console.log(action,s.floor,s.scene,s.hp,s.gold,s.xp);}
  const done=t=>rows.some(row=>row.action===t);
  async function open(){await load();await evaluate('(()=>{const previous=Aventura.limits;Aventura.limits=s=>{window.heroElder=s;return previous(s);};})()');await click('#start');await until('!!window.heroElder');}
  const panel=()=>evaluate("document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel");
  async function map(t,p){for(let i=0;i<8&&await panel();i++)await click('#close');await press('m','KeyM');await label(t,'#panelBody .linkset button');if(p)await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==="+JSON.stringify(p),1000);}
  async function action(t){await until('[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')');await label(t);}
  async function visit(){await map('Descer um andar','descent');await action('Descer ao andar 101');await until("heroElder.adv.floor===101");assert.ok((await state()).guardians.every(e=>e.sealed||e.hp===0));}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await open();
  if(!rows.length)await note('Ancião derrotado no checkpoint');
  const first=rows[0];assert.ok(first.branchDone&&first.ending==='use');assert.equal(first.guardians.find(e=>e.type==='enemy_draconic_elder').hp,0);
  if(!done('Primeira passagem ao 101')){await visit();await note('Primeira passagem ao 101');}
  if(!done('Retorno ao 100')){await map('Subir um andar','ascent');await action('Subir ao andar 100');await until('heroElder.adv.floor===100');assert.equal((await state()).guardians.find(e=>e.type==='enemy_draconic_elder').hp,0);await note('Retorno ao 100');}
  if(!done('Revisita do 101 após recarga')){await open();await visit();await note('Revisita do 101 após recarga');const s=await state();for(const key of ['xp','points','scales','gold','kills','fragments'])assert.deepEqual(s[key],first[key],key);}
  if(!done('Saída para a superfície')){await map('Subir um andar','ascent');await action('Retornar à superfície');await until("heroElder.scene==='farm'");await note('Saída para a superfície');}
  const benefit='Explorar o filão bromeciano';
  if(!done('Filão extraído')){
    if((await state()).scene!=='town')await map('Cindar’s Hope');
    await until("heroElder.scene==='town'");await map('Fonte de Anya','shrine');const before=await state();
    await note('Fonte antes da extração');await action(benefit);let after=await state();
    if(after.epilogueDay!==after.day){
      const message=await evaluate("document.querySelector('#toast').innerText");assert.match(message,/Mochila cheia/);
      assert.equal(after.alloy,before.alloy);assert.equal(after.corruption,before.corruption);
      await note('Mochila cheia preservou a extração e a corrupção');
      await map('Fazenda');await until("heroElder.scene==='farm'");await map('Caixa de remessas','shipping');
      const pile=await evaluate("Math.min(...heroElder.pack.filter(p=>p?.id==='item_material_stone').map(p=>p.n))");
      await require('./operar-manifesto.cjs').send({evaluate,label,until},'Pedra',pile);
      await map('Cindar’s Hope');await until("heroElder.scene==='town'");await map('Fonte de Anya','shrine');
      await action(benefit);after=await state();
    }
    assert.equal(after.epilogueDay,after.day);assert.equal(after.alloy,before.alloy+1);assert.equal(after.corruption,before.corruption+1);await note('Filão extraído');
  }
  await open();await map('Fonte de Anya','shrine');await label(benefit);const end=await state(),paid=rows.find(r=>r.action==='Filão extraído');assert.equal(end.alloy,paid.alloy);assert.equal(end.corruption,paid.corruption);assert.equal(end.epilogueDay,end.day);assert.ok(end.branchDone);await note('Repetição recusada após recarga');await capture('pos-correcoes/campanha-45-r38/pos-anciao/fonte');assert.deepEqual(errors,[]);
};
