'use strict';
const fs=require('node:fs'),path=require('node:path'),manifest=require('./operar-manifesto.cjs');
module.exports=async function({load,evaluate,click,label,press,c,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r27/oferenda');
  fs.mkdirSync(dir,{recursive:true});const trace=path.join(dir,'percurso.json'),snap=path.join(dir,'checkpoint.json');
  const resume=process.env.PROTO_RETOMAR_OFERENDA_R27==='1'&&fs.existsSync(snap),rows=resume?JSON.parse(fs.readFileSync(trace)):[],src=fs.readFileSync(resume?snap:path.join(base,'campanha-45-r26/checkpoint-primeiro-91.json'),'utf8');
  const title='Oferenda ao Guardião do Silêncio',state=()=>evaluate("(()=>{const s=heroOferta,a=s.adv,flags=s.village.flags,f=a.visited[a.run+'-'+a.floor],enemies=f?.enemies||[];return {day:s.day,scene:s.scene,run:a.run,floor:a.floor,x:s.x,y:s.y,hp:s.hp,dead:a.dead,mana:s.mana,free:s.pack.filter(p=>!p).length,water:(s.bag.item_consumable_agua_viva||0)+(s.bag.item_agua_viva||0),engraving:(s.bag.item_key_nymirian_engraving||0)+(s.deliveries.item_key_nymirian_engraving||0),peace:!!flags.warden_peaceful_forever,owned:!!flags.nymirian_engraving_owned,wardens:enemies.filter(e=>e.type==='enemy_silence_warden'&&e.hp>0).map(e=>({id:e.id,hp:e.hp,x:e.x,y:e.y,dist:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048),sight:Aventura.sight(s,s,e),pending:e.pending?.id||null})).sort((a,b)=>a.dist-b.dist),threat:enemies.some(e=>e.pending&&e.pending.at-a.clock<.32&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<140),msg:s.history[0]?.msg};})()");
  async function record(action,detail={}){const s=await state();rows.push({action,...s,...detail});fs.writeFileSync(trace,JSON.stringify(rows,null,2));if(!s.dead)fs.writeFileSync(snap,await evaluate('JSON.stringify(heroOferta)'));console.log(action,s.scene,s.run,s.floor,s.hp,s.water,s.wardens[0]?.dist,s.msg);}
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroOferta=s;return old(s);};})()");await click('#start');await until('!!window.heroOferta');}
  async function close(){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');}
  async function btn(t){await until('!document.querySelector("#shade").hidden&&[...document.querySelectorAll("#panelBody button:not(.blocked):enabled")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(t)+')',1100);await label(t);}
  async function map(t){await close();await press('m','KeyM');await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent.trim()==='+JSON.stringify(t)+').click()');}
  async function place(t,p){await map(t);await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(p),1150);}
  const offer=()=>evaluate("[...document.querySelectorAll('#panelBody button')].filter(b=>b.firstChild?.textContent.trim()==='Oferenda ao Guardião do Silêncio').map(b=>({enabled:!b.disabled&&!b.classList.contains('blocked'),text:b.innerText}))");
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(src)+')');await open();await record('Campanha retomada');
  if(!(await state()).water&&!(await state()).peace){
    if((await state()).scene==='cave'){await place('Fazenda','ascent');await btn('Retornar à superfície');}
    if((await state()).free<2){await place('Caixa de remessas','shipping');const n=await evaluate("heroOferta.pack.filter(p=>p?.id==='item_material_stone').slice(-2).reduce((v,p)=>v+p.n,0)");await manifest.send({evaluate,label,until},'Pedra',n);await record('Espaço preparado para frasco e gravura');}
    await place('Fonte de Anya','shrine');await btn('Encher frasco de água viva');assert.equal((await state()).water,1);await record('Água Viva engarrafada');
  }
  if((await state()).scene!=='cave'){await map('Caverna');await until("heroOferta.scene==='cave'",1000);await record('Retorno à expedição');}
  if((await state()).floor===90){await place('Descer um andar','descent');await btn('Descer ao andar 91');await record('Retorno ao andar 91');}
  assert.equal((await state()).floor,91);await place('Preparar combate','battle');
  const before=await state(),far=await offer();await record('Consulta longe do guardião',{actions:far});
  if(far.some(r=>r.enabled)){console.log('A oferta remota ainda está disponível, aguardando o ajuste de proximidade');return;}
  assert.ok(before.wardens[0].dist>150);assert.equal(before.water,1);
  await close();const held=new Set();
  async function keys(list){for(const k of held)if(!list.includes(k)){await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});held.delete(k);}for(const k of list)if(!held.has(k)){await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});held.add(k);}}
  try{
    for(let i=0;i<950;i++){
      const s=await state();if(s.dead){await record('Derrota na aproximação');throw Error('Derrota na rota');}
      if(s.wardens.some(e=>e.sight&&e.dist<53)&&await evaluate("document.querySelector('#near').textContent.includes('Oferecer Água Viva')"))break;
      const dirs=await evaluate("(()=>{const s=heroOferta,a=s.adv,f=a.visited[a.run+'-'+a.floor],d=o=>Math.hypot((s.x-o.x)*3072,(s.y-o.y)*2048),e=f.enemies.filter(o=>o.type==='enemy_silence_warden'&&o.hp>0).sort((u,v)=>d(u)-d(v))[0];const nav=window.ofertaNav??={nodes:f.nodes},route=Mundo.path(nav,s,e),p=route.find(q=>d(q)>18)||e,dx=(p.x-s.x)*3072,dy=(p.y-s.y)*2048;return [...(Math.abs(dx)>Math.abs(dy)*.4?[dx>0?'d':'a']:[]),...(Math.abs(dy)>Math.abs(dx)*.4?[dy>0?'s':'w']:[])];})()");
      await keys(dirs);
      if(s.hp<=75&&await evaluate("heroOferta.bag.item_consumable_potion_hp_small>0"))await click('#quickHud button[title="Atalho 1"]');
      if(s.threat)await press('Shift','ShiftLeft');
      if(i%50===0)console.log('aproximação',i,s.hp,s.wardens[0].dist);
      await sleep(110);
    }
  }finally{await keys([]);}
  await press('e','KeyE');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='caveChest'",70);await record('Interação E no guardião',{actions:await offer()});await capture('pos-correcoes/campanha-45-r27/oferenda/guardiao');
  await btn(title);const paid=await state();assert.ok(paid.peace&&paid.owned);assert.equal(paid.water,0);assert.equal(paid.engraving,before.engraving+1);await record('Guardião pacificado');await open();const end=await state();assert.ok(end.peace&&end.owned);assert.equal(end.engraving,paid.engraving);assert.equal(end.water,0);await record('Paz e gravura após recarga');assert.deepEqual(errors,[]);
};
