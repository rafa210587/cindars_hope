'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
module.exports=async function({load,evaluate,click,label,press,until,capture,errors}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r21/social');
  fs.mkdirSync(dir,{recursive:true});
  const source=fs.readFileSync(path.join(base,'campanha-45-r20/partida-final.json'),'utf8');
  const mode=process.env.PROTO_VISITA_R21,trace={sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),rows:[]};
  const report=()=>fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(trace,null,2));
  const panel=id=>'!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(id);
  async function go(place,id){
    for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');
    await press('m','KeyM');await label(place);await until(panel(id),1500);
  }
  async function note(action){
    const row=await evaluate(`(()=>{const s=Estado.carregar('campanha'),v=s.village,id=v.visitor;return {day:s.day,hour:s.hour,scene:s.scene,visitor:id,name:AldeiaDados.people[id]?.name,friend:v.friend[id]||0,bagGrapes:s.bag.item_crop_brigandini_grape||0,gifted:!!v.daily['gift'+id],talked:!!v.daily['talk'+id],text:document.querySelector('#panelBody').innerText.slice(0,1500)};})()`);
    trace.rows.push({action,...row});report();return row;
  }
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await load();await click('#start');
  await go('Visitas na fazenda','visitors');
  const initial=await note('Visita na fazenda');
  await label('Conversar com '+initial.name);const talk=await note('Primeira conversa');assert.equal(talk.friend,initial.friend+1);
  await label('Conversar com '+initial.name);assert.equal((await note('Conversa repetida')).friend,talk.friend);
  const grape=await evaluate('[...document.querySelectorAll("#panelBody button")].map(b=>b.firstChild?.textContent.trim()).find(t=>/^Presentear .*uva/i.test(t))');
  assert.ok(grape,'uva da colheita precisa aparecer no presente');await label(grape);
  const gifted=await note('Presente de uva');assert.equal(gifted.bagGrapes,initial.bagGrapes-1);assert.ok(gifted.gifted);
  await load();await click('#start');await go('Visitas na fazenda','visitors');
  const giftBlocked=await evaluate('[...document.querySelectorAll("#panelBody button")].filter(b=>b.firstChild?.textContent.trim()=== '+JSON.stringify(grape)+').some(b=>b.classList.contains("blocked")||b.disabled)');
  assert.ok(giftBlocked,'o presente não pode ser repetido após recarga');assert.equal((await note('Recarga após o presente')).friend,gifted.friend);
  await go('Descanso','bed');
  const before=await note('Previsão antes de dormir');await capture('pos-correcoes/campanha-45-r21/social/'+mode+'-previsao');
  await label('Dormir até amanhã');const next=await note('Despertar');assert.equal(next.day,before.day+1);assert.notEqual(next.visitor,before.visitor);
  await go('Visitas na fazenda','visitors');await label('Conversar com '+next.name);const met=await note('Encontro com a visitante anunciada');
  assert.equal(met.talked,true);await capture('pos-correcoes/campanha-45-r21/social/'+mode+'-visita');
  trace.forecastMatched=before.text.includes('Visita de '+next.name);
  if(mode!=='antes'){
    await go('Descanso','bed');
    for(let day=next.day+1;day<=1086;day++){
      const previous=await note('Previsão da véspera');
      await label('Dormir até amanhã');const current=await note('Chegada da manhã');assert.equal(current.day,day);
      if(day===1085){assert.equal(current.visitor,null);assert.ok(!previous.text.includes('Visita de '));}
      else assert.ok(previous.text.includes('Visita de '+current.name));
    }
  }
  trace.errors=errors;report();
  assert.deepEqual(errors,[]);assert.equal(trace.forecastMatched,mode!=='antes');
};
