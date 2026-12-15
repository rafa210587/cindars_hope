'use strict';
const temporada=require('./temporada-fazenda.cjs');
module.exports=async function({load,viewport,evaluate,press,click,label,until,capture,stored,assert,errors,fs,path,out}){
  await viewport(1152,740);await load();
  const run=await evaluate(`(${temporada})({observar(s,row){
    if(row.dia!==14&&row.dia!==28)return;
    if(!Estado.salvar(s,'teste'))throw Error('Não salvou no dia '+s.day);
    const copy=Estado.carregar('teste');
    if(!copy||copy.day!==s.day||copy.gold!==s.gold||copy.village.plots.length!==s.village.plots.length)
      throw Error('Recarga divergente no dia '+s.day);
  }})`);
  assert.equal(run.diario.length,28);assert.equal(run.diario[0].abertura,100);
  assert.equal(run.dia,29);assert.equal(run.estacao,'Brasa');
  for(const row of run.diario){
    assert.equal(row.abertura-row.custos+row.remessa,row.fechamento);
    assert.ok(row.abertura>=row.custos);assert.equal(row.acoes.at(-1),'v:bed:sleep');
  }
  console.log(run.ouro,run.totais,run.obras,run.animais);
  await load();
  await evaluate(`(()=>{const s=Estado.carregar('teste');s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste')})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#shade").hidden');
  const saved=await stored('teste');
  assert.equal(saved.gold,run.ouro);assert.equal(saved.day,29);
  await capture('temporada-brasa');
  await press('m','KeyM');await label('Construções');
  await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="buildings"',500);
  await capture('temporada-projetos');
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'temporada-semeio.json'),JSON.stringify(run,null,2)+'\n');
  console.log('PASS · Semeio completo, 28 balanços e save retomado em Brasa');
};
