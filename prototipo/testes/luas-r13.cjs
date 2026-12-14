'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',sealed=!!process.env.PROTO_LUAS_SELAR_R13;
  const source=sealed?'campanha-45-r13/base-festival-das-luas.json':'campanha-45-r12/partida-final.json',rows=[];
  const title='Festival das Luas',mission='fq_luas_y6',gift='item_gift_moon_charm',dish='item_dish_moon_cake';
  const read=()=>evaluate('Estado.carregar("teste")');
  async function note(action){const s=await read(),row={action,day:s.day,hour:s.hour,scene:s.scene,gold:s.gold,xp:s.xp,level:s.level,
    points:s.adv.points,ending:s.adv.ending,branchDone:s.adv.branchDone,dish:s.bag[dish]||0,gift:s.bag[gift]||0,
    mission:s.village.events[mission],liora:s.village.friend.npc_liora||0,
    giftGiven:!!s.village.daily.giftnpc_liora,echoes:Object.keys(s.village.daily).filter(id=>id.startsWith('echo/'))};
    rows.push(row);console.log(row);fs.writeFileSync(dir+(sealed?'luas-selar-r13':'luas-pos-jogo-r13')+'.json',JSON.stringify({source,rows},null,2));return row;}
  async function map(n){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');await press('m','KeyM');await label(n);}
  const visible=(n,blocked=false)=>'[...document.querySelectorAll("#panelBody button'+(blocked?'.blocked':':not(.blocked)')+'")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  async function button(n){await until(visible(n),700);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  await evaluate('Estado.salvar('+fs.readFileSync(dir+source,'utf8')+',"teste")');await resume();const start=await note('Campanha após o desfecho');assert.ok(start.branchDone);assert.equal(start.ending,sealed?'seal':'protect');
  await map('Fazenda');await map('Descanso');while((await read()).day<602)await button('Dormir até amanhã');
  await map('Cindar’s Hope');await map(title);await button('Participar · '+title);await button('Receber o prato e o presente');const enrolled=await note('Inscrição e brindes');
  assert.equal(enrolled.gift,start.gift+1);assert.equal(enrolled.dish,start.dish+1);assert.ok(!enrolled.mission.done);assert.equal(enrolled.day,602);
  assert.ok(await evaluate(visible('Entregar · '+title,true)));
  await map('Fonte de Anya');await until(visible('Ouvir eco de Alihana',true),700);await note('Ainda de dia na Fonte');
  await click('#close');await press('Escape','Escape');await button('Calendário');
  while((await read()).hour<18)await button('Aguardar 1 hora');
  await map('Fonte de Anya');await button('Ouvir eco de Alihana');await button('Ouvir eco de Senya');await resume();
  const partial=await note('Dois ecos persistiram');assert.equal(partial.echoes.length,2);
  await map('Fonte de Anya');await button('Ouvir eco de Nyx');await map(title);const before=await note('Três ecos na barraca');
  await button('Entregar · '+title);await resume();const end=await note('Recompensa após recarga');assert.ok(end.mission.done);assert.equal(end.gold-before.gold,50);
  assert.equal(end.level,before.level);assert.equal(end.xp-before.xp,90);assert.ok(end.branchDone);assert.equal(end.ending,start.ending);
  await map(title);await until(visible('Receber o prato e o presente',true),700);
  assert.ok(!await evaluate(visible('Entregar · '+title)));assert.equal((await read()).gold,end.gold);
  if(sealed){
    await map('Moradores');await button('Liora Canta-Rio');await button('Conversar com Liora Canta-Rio');
    const greeting=await note('Liora na praça após o concerto');await button('Presentear · Pingente lunar');
    await resume();const friend=await note('Amizade com Liora e presente persistiram');
    assert.equal(friend.liora,greeting.liora+2);assert.equal(friend.gift,end.gift-1);assert.ok(friend.giftGiven);assert.equal(friend.gold,end.gold);
  }
  assert.deepEqual(errors,[]);
};
