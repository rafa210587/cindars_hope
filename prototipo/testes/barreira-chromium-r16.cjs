'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,viewport,assert,errors,capture}){
  const base='prototipo/evidencia/pos-correcoes',source=base+'/campanha-45-r15/partida-final.json',raw=fs.readFileSync(source,'utf8');
  const dir='pos-correcoes/campanha-45-r16',rows=[],events=[];
  const observer=function(){
    const tick=Aventura.tick;globalThis.barrierEvents=[];
    globalThis.measureBarrier=s=>({scene:s.scene,day:s.day,hp:s.hp,mana:s.mana,barrier:s.adv.barrier,
      points:s.adv.spellBarrier?.points||0,until:s.adv.spellBarrier?.until||0,clock:s.adv.clock,prepared:s.adv.spell,
      learned:s.adv.grimoire.includes('spell_arcane_barrier'),pending:s.adv.pendingSpell?.id||null});
    Aventura.tick=function(s,dt){
      globalThis.agentBarrierState=s;const before=measureBarrier(s),result=tick.call(this,s,dt),after=measureBarrier(s);
      if(before.points!==after.points)barrierEvents.push({before,after});return result;
    };
  };
  async function resume(){await evaluate('('+observer.toString()+')()');await click('#secondary');await label('Retomar a última cópia de teste');await until('!!globalThis.agentBarrierState');}
  async function read(action){const row=await evaluate('measureBarrier(agentBarrierState)');rows.push({action,...row});console.log(action,row.hp,row.mana,row.barrier);return row;}
  async function close(){for(let i=0;i<4&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  const visible=n=>'[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  async function act(n){await until(visible(n),800);await label(n);}
  async function cast(){await close();await press('k','KeyK');await act('Conjurar Barreira Arcana');await close();await until('agentBarrierState.adv.spellBarrier?.points>0');}
  await viewport(412,850);await evaluate('Estado.salvar('+raw+',"teste")');await resume();
  const start=await read('Cópia da R15');assert.equal(start.learned,true);
  await map('Descanso');await act('Dormir até amanhã');
  await map('Cindar’s Hope');await map('Fonte de Anya');await act('Purificação menor');
  const blessed=await read('Purificação menor na Fonte');assert.equal(blessed.barrier,8);
  await close();await press('k','KeyK');
  await evaluate('(()=>{const el=document.querySelector("#prepared-spell");el.value="spell_arcane_barrier";el.dispatchEvent(new Event("change",{bubbles:true}))})()');
  await close();await cast();const shield=await read('Conjuração concluída');assert.equal(shield.barrier,48);assert.equal(shield.hp,blessed.hp);
  await until('barrierEvents.some(e=>e.before.points>0&&e.after.points===0)');
  const expired=await read('Após o vencimento natural');assert.equal(expired.barrier,8);assert.equal(expired.hp,shield.hp);
  events.push(...await evaluate('barrierEvents.splice(0)'));const begin=events[0].after,end=events[1];
  assert.ok(Math.abs(begin.until-begin.clock-6)<.00001);assert.ok(end.before.clock<begin.until&&end.after.clock>=begin.until-1e-9);
  await cast();const again=await read('Segunda conjuração');assert.equal(again.barrier,48);
  await press('Escape','Escape');await act('Salvar agora');const copy=await evaluate('measureBarrier(Estado.carregar("teste"))');
  rows.push({action:'Registro em disco antes da recarga',...copy});assert.equal(copy.barrier,8);
  assert.equal((await read('Estado vivo durante a pausa')).barrier,48);await load();await resume();
  const restored=await read('Retomada do slot de teste');assert.equal(restored.barrier,8);assert.equal(restored.points,0);assert.equal(restored.hp,again.hp);
  await press('k','KeyK');await capture(dir+'/barreira-apos-reabrir');assert.deepEqual(errors,[]);
  fs.writeFileSync('prototipo/evidencia/'+dir+'/barreira-chromium.json',JSON.stringify({source,sha256:crypto.createHash('sha256').update(raw).digest('hex'),rows,events},null,2));
};
