'use strict';
module.exports=async function({load,viewport,evaluate,press,click,label,until,stored,assert,errors}){
  await viewport(412,780);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();Aldeia.init(s);
    Object.assign(s,{scene:'farm',intro:-1,tutorial:false,hour:10});
    s.village.homesBuilt.push('greenhouse');
    for(let i=0;i<4;i++)s.village.plots.push({...s.village.plots[0]});
    const last=FazendaVisual.location(9,s);s.x=last.x;s.y=last.y;
    Estado.salvar(s,'teste');
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  const aberto='!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==="plots"';
  await until('document.querySelector("#shade").hidden');await press('e','KeyE');await until(aberto);
  await label('Próximo canteiro');await until('document.querySelector("#shade").hidden');
  await until(aberto);await label('Preparar a terra');
  const estufa=await stored('teste');
  assert.equal(estufa.village.index,10);assert.equal(estufa.village.plots[10].tilled,true);
  assert.equal(await evaluate('FazendaVisual.room('+JSON.stringify({x:estufa.x,y:estufa.y})+')'),'greenhouse');
  await label('Canteiro anterior');await until('document.querySelector("#shade").hidden');
  await until(aberto);await label('Preparar a terra');
  const exterior=await stored('teste');
  assert.equal(exterior.village.index,9);assert.equal(exterior.village.plots[9].tilled,true);
  assert.ok(Math.hypot(exterior.x*1500-805,exterior.y*1000-415)<15);
  await click('#close');await press('m','KeyM');await label('Caixa de remessas');
  await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==="shipping"');
  assert.deepEqual(errors,[]);console.log('PASS · seleção por E, troca entre campo e estufa e atendimento diante da caixa de remessas');
};
