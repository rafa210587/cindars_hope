'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep}){
  const dir='prototipo/evidencia/pos-correcoes',source=dir+'/campanha-45-r15/partida-final.json',out=dir+'/campanha-45-r16';
  fs.mkdirSync(out,{recursive:true});
  const initial=fs.readFileSync(source,'utf8'),sourceHash=crypto.createHash('sha256').update(initial).digest('hex'),rows=[];
  const live='(globalThis.observed||Estado.carregar("teste"))', names='[...document.querySelectorAll("#panelBody button:not(.blocked)")].map(b=>b.firstChild?.textContent.trim())';
  async function note(action){
    const row=await evaluate('('+function(s){const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies||[],living=e.filter(e=>!e.dead);
      return {day:s.day,hour:s.hour,scene:s.scene,run:a.run,floor:a.floor,gold:s.gold,health:s.hp,mana:s.mana,energy:s.energy,
        potions:s.bag.item_consumable_potion_hp_small||0,corpse:a.corpse&&{gold:a.corpse.gold,slots:Object.keys(a.corpse.items||{}).length},
        dead:a.dead,layout:f?.layout,living:living.length,defeated:e.length-living.length,
        nearest:living.length?Math.round(Math.min(...living.map(e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)))):null,
        telegraph:living.filter(e=>e.windup||e.cast||e.move?.phase==='windup').length,barrier:a.barrier,
        hpLostEnemies:living.reduce((n,e)=>n+(e.maxHp-e.hp),0),location:[s.x,s.y],checkpoints:a.checkpoints};
    }.toString()+')('+live+')');rows.push({action,...row});
    fs.writeFileSync(out+'/recuo.json',JSON.stringify({source,sourceHash,rows},null,2));console.log(action,row.scene,row.run,row.floor,row.gold,row.health,row.nearest);return row;
  }
  async function resume(raw){await load();if(raw)await evaluate('Estado.salvar('+raw+',"teste")');
    await evaluate('(()=>{const tick=Aventura.tick,save=Estado.salvar;Aventura.tick=function(s,...args){globalThis.observed=s;return tick.call(this,s,...args)};Estado.salvar=function(s,...args){globalThis.observed=s;return save.call(this,s,...args)}})()');
    await click('#secondary');await label('Retomar a última cópia de teste');}
  const shown=n=>names+'.includes('+JSON.stringify(n)+')';
  async function close(){for(let i=0;i<4&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  async function act(n){await until(shown(n),900);await label(n);}
  async function use(){await close();await press('i','KeyI');if(await evaluate(shown('Mochila')))await label('Mochila');
    while(await evaluate('!!document.querySelector("#bag-prev:enabled")'))await click('#bag-prev');
    for(let i=0;i<20;i++){if(await evaluate('[...document.querySelectorAll("button[data-slot]")].some(b=>{if(b.firstChild?.textContent.trim()!=="Poção de vida")return false;b.click();return true})'))break;
      if(!await evaluate('!!document.querySelector("#bag-next:enabled")'))break;await click('#bag-next');}await act('Consumir');}
  await resume(initial);const origin=await note('R15');
  await map('Baú');const item=await evaluate('Aldeia.label("item_material_warden_core")');await act('Guardar · '+item);
  await map('Cindar’s Hope');await map('Mercado');
  await until('('+shown('Banca de mantimentos')+'||'+shown('Comprar · Poção de vida')+'||'+shown('Escolher comerciante')+')',900);
  if(!await evaluate(shown('Comprar · Poção de vida'))){if(!await evaluate(shown('Banca de mantimentos')))await act('Escolher comerciante');await act('Banca de mantimentos');}
  await act('Comprar · Poção de vida');await act('Comprar · Poção de vida');const bought=await note('Compra de duas poções');assert.equal(bought.gold,origin.gold-80);
  await use();const prepared=await note('Primeira poção de preparação');assert.ok(prepared.health>origin.health);
  await map('Fazenda');await map('Caverna');await map('Combate');
  await until(live+'.hp<'+prepared.health+'&&'+live+'.hp>0',1800);
  await press('m','KeyM');const common=await note('Primeiro dano do encontro, mapa aberto');
  assert.equal(common.scene,'cave');assert.ok(common.health>0&&common.nearest<400);
  const checkpoint=await evaluate('JSON.stringify('+live+')');
  await label('Fazenda');const leaving=await note('Mapa inicia percurso sob ataque');assert.equal(leaving.scene,'cave');assert.equal(leaving.gold,common.gold);
  await until('('+shown('Retornar à superfície')+'||'+live+'.adv.dead)',1800);
  const route=await note('Chegada à escada ou KO durante a retirada');
  if(route.dead){
    await resume(initial);await map('Descanso');await act('Dormir até amanhã');await map('Caverna');await map('Fazenda');
    await until(shown('Retornar à superfície'),1800);
  }
  const atExit=await note('Diante da escada');await act('Retornar à superfície');
  const withdrawn=await note('Retirada física');assert.equal(withdrawn.scene,'farm');assert.equal(withdrawn.gold,atExit.gold);assert.equal(withdrawn.health,atExit.health);
  await map('Descanso');await act('Dormir até amanhã');const rested=await note('Sono na fazenda após recuo');assert.equal(rested.day,atExit.day+1);assert.equal(rested.gold,atExit.gold);assert.equal(rested.health,100);
  await map('Caverna');const back=await note('Retorno ao andar');assert.equal(back.run,atExit.run);assert.equal(back.layout,atExit.layout);assert.equal(back.defeated,atExit.defeated);
  await resume(checkpoint);await use();const healed=await note('Segunda poção no mesmo encontro');assert.equal(healed.potions,common.potions-1);assert.ok(healed.health>common.health);
  await resume();const loaded=await note('Recarga após poção');assert.equal(loaded.potions,healed.potions);
  await resume(checkpoint);await map('Combate');await until(live+'.adv.dead',1800);
  const ko=await note('KO efetivamente recebido');assert.equal(ko.gold,0);assert.equal(ko.corpse.gold,common.gold);
  if(!await evaluate(shown('Despertar na Fonte')))await map('Recuperação');await act('Despertar na Fonte');const awake=await note('Despertar na Fonte');assert.ok(awake.run>common.run);
  if(awake.scene==='farm')await map('Cindar’s Hope');await map('Fonte de Anya');await act('Pedir recuperação a Anya');
  const payment=await note('Pertences devolvidos por Anya');assert.equal(payment.gold,common.gold-50);assert.equal(payment.corpse,null);
  await resume();const final=await note('Recarga após resgate');assert.equal(final.gold,payment.gold);assert.deepEqual(errors,[]);
};
