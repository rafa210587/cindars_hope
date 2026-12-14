'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,viewport,assert,errors,sleep,capture}){
  const folder='pos-correcoes/campanha-45-r15',node='magic_capstone_elemental_confluence';
  await viewport(412,850);
  await evaluate("(()=>{const s=Estado.novo();Aventura.preview(s,'nodes','magic_capstone_elemental_confluence');const a=s.adv;s.scene='cave';s.hp=10;s.energy=5;s.mana=100;a.grimoire=Object.keys(AventuraDados.spells);a.spell='spell_arcane_barrier';const f=a.visited[a.run+'-'+a.floor];f.enemies=[];f.trap=false;Estado.salvar(s,'teste');})()");
  async function resume(){
    await evaluate("(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{globalThis.magoObservado=s;return tick(s,dt)};})()");
    await click('#secondary');await label('Retomar a última cópia de teste');await until('!!globalThis.magoObservado');
  }
  async function prepare(id){
    await press('k','KeyK');await evaluate("(()=>{const el=document.querySelector('#prepared-spell');el.value="+JSON.stringify(id)+";el.dispatchEvent(new Event('change',{bubbles:true}));})()");
    await click('#close');
  }
  const read=()=>evaluate("(()=>{const s=magoObservado,a=s.adv;return {points:a.points,rank:a.ranks.magic_capstone_elemental_confluence,variant:a.variants?.magic,price:Aventura.spellCost(s,a.spell).mana,barrier:a.barrier,hp:s.hp,mana:s.mana,clock:a.clock,seed:a.confluence};})()");
  await resume();await press('u','KeyU');await click('#tree-magic');await click('#skill-'+node);
  for(let i=0;i<3;i++)await label('Treinar Confluência Elemental');
  await label('Afinidade · anya');await click('#close');
  const before=await read();assert.equal(before.rank,3);assert.equal(before.price,20);
  await press('f','KeyF');await until('magoObservado.adv.barrier===40');
  const barrier=await read();await prepare('anya_echo');await press('f','KeyF');
  await until('magoObservado.adv.confluence?.rank===3');
  await prepare('spell_minor_heal');const armed=await read();assert.equal(armed.price,9);
  await press('f','KeyF');await until('magoObservado.adv.confluence.lockout>magoObservado.adv.clock');
  const consumed=await read();assert.ok(consumed.hp>armed.hp);assert.equal(consumed.price,18);
  await press('Escape','Escape');await label('Salvar agora');await load();await resume();
  const restored=await read();assert.equal(restored.seed.rank,0);assert.ok(restored.seed.lockout>restored.clock);
  await capture(folder+'/confluencia-anya');assert.deepEqual(errors,[]);
  fs.writeFileSync('prototipo/evidencia/'+folder+'/confluencia-anya.json',JSON.stringify({mode:'Controle isolado em Chromium 412 × 850. Pré-requisitos preparados, três compras e conjurações pelos controles do jogo.',before,barrier,armed,consumed,restored},null,2));
};
