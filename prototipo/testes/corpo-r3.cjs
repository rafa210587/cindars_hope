'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/campanha-45-r3/',source='corpo-andar35-run9.json',original=JSON.parse(fs.readFileSync(dir+source));
  const key='9-35',hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
  const snapshot=s=>{const f=s.adv.visited[key];return hash([f.terrain,f.nodes,f.sites,f.enemies.map(e=>[e.id,e.type])]);};
  const state=()=>evaluate("Estado.carregar('teste')"),resume=async()=>{await click('#secondary');await label('Retomar a última cópia de teste');};
  const pos=s=>({x:s.x,y:s.y});
  await evaluate('Estado.salvar('+JSON.stringify(original)+',"teste")');
  const facts=await evaluate(`(()=>{const s=Estado.carregar('teste');Aventura.view(s);const b=s.adv.corpse;return {clear:PisoCaverna.clear(b.x,b.y,s.adv.visited['9-35'].nodes),sight:Aventura.sight(s,s,b)}})()`);
  assert.equal(facts.clear,false);assert.equal(facts.sight,false);await resume();
  await until("Estado.carregar('teste').adv.corpse.y!=="+original.adv.corpse.y);
  const adjusted=await state();assert.equal(snapshot(adjusted),snapshot(original));
  const negative=await evaluate(`(()=>{const s=Estado.carregar('teste');Object.assign(s,PisoCaverna.patamar('ascent'));const before=JSON.stringify(s.adv.corpse);const message=Estado.dispatch(s,'av:recover');return {message,preserved:before===JSON.stringify(s.adv.corpse)}})()`);
  assert.match(negative.message,/Aproxime/);assert.ok(negative.preserved);
  await press('m','KeyM');await label('Recuperação');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='corpse'",600);
  await capture('pos-correcoes/campanha-45-r3/corpo-alcancavel');await label('Recolher pertences');const claimed=await state();assert.equal(claimed.adv.corpse,null);
  for(const [id,qty] of Object.entries(original.adv.corpse.items)){
    assert.equal((claimed.bag[id]||0)+(claimed.deliveries?.[id]||0)-(original.bag[id]||0)-(original.deliveries?.[id]||0),qty,id);
  }
  assert.equal(snapshot(claimed),snapshot(original));await load();await resume();const end=await state();assert.equal(end.adv.corpse,null);assert.deepEqual(end.bag,claimed.bag);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(dir+'recuperacao-corpo-35.json',JSON.stringify({source,original:pos(original.adv.corpse),player:pos(original),facts,resolved:pos(adjusted.adv.corpse),negative,returned:original.adv.corpse.items,stableFloorHash:snapshot(original),persisted:true},null,2));
  console.log('PASS · recuperação no mesmo snapshot e bloqueio por distância',pos(adjusted.adv.corpse));
};
