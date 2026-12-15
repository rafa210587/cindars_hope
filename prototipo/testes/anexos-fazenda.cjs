'use strict';
module.exports=async function({load,viewport,evaluate,press,click,label,until,stored,capture,fs,path,out,assert,errors}){
  await viewport(412,780);await load();
  fs.mkdirSync(path.join(out,'fazenda'),{recursive:true});
  await evaluate(`(()=>{
    const s=Estado.novo();Aldeia.init(s);const porta=FazendaVisual.portaAnexo('coop');
    Object.assign(s,{scene:'farm',x:porta.x,y:porta.y,hour:20,intro:-1,tutorial:false});
    s.village.homesBuilt.push('barn','coop','greenhouse','cheese','wine');
    for(const tipo of ['cow','goat','sheep','chicken'])s.village.herd['animal_'+tipo]={fed:0,days:0,stock:0,neglect:0};
    s.bag.item_crop_brigandini_grape=5;s.bag.item_animal_goat_milk=2;
    Estado.salvar(s,'teste');
  })()`);
  async function retomar(){await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');}
  async function ir(nome){await press('m','KeyM');await label(nome);}
  await retomar();
  for(const [id,nome,painel] of [['coop','Galinheiro','animals'],['barn','Celeiro','animals'],['cheese','Queijaria','workshop'],['wine','Vinícola','workshop']]){
    await ir(nome);await until('document.querySelector("#place").textContent==='+JSON.stringify(nome));
    assert.equal((await stored('teste')).village.anexo,id);
    await capture('fazenda/interior-'+id);
    if(id==='coop'){
      await load();await retomar();await until('document.querySelector("#place").textContent==="Galinheiro"');
    }
    await ir(painel==='animals'?'Criação de animais':'Oficina');
    await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==='+JSON.stringify(painel));
    const opcoes=await evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild.textContent.trim())');
    if(painel==='workshop'){
      const acao=opcoes.find(n=>n.startsWith(id==='cheese'?'Queijaria ·':'Barril de vinho ·'));
      assert.ok(acao,opcoes.join());await label(acao);assert.ok((await stored('teste')).village.process[id]);
    }else assert.ok(opcoes.some(n=>n.startsWith('Alimentar ·')));
    await click('#close');
    if(id==='barn'){
      for(const [station,count] of [['Ordenhar vacas e cabras',2],['Tosquiar ovelhas',1]]){
        await ir(station);
        await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="animals"');
        const choices=await evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild.textContent.trim()).filter(t=>t.includes(" · recolher "))');
        assert.equal(choices.length,count,choices.join());
        assert.equal(choices.some(t=>t.includes('Lã')),count===1);
        await click('#close');
      }
    }
    await ir('Sair da construção');
    await until('document.querySelector("#place").textContent==="Fazenda"');
    const s=await stored('teste'),porta=await evaluate('FazendaVisual.portaAnexo('+JSON.stringify(id)+')');
    assert.equal(s.village.anexo,undefined);assert.equal(s.x,porta.x);assert.equal(s.y,porta.y);
  }
  await ir('Descanso');
  await until('document.querySelector("#shade").dataset.panel==="bed"&&!document.querySelector("#shade").hidden');
  await label('Dormir até amanhã');await label('Dormir até amanhã');await click('#close');
  for(const [nome,id,item] of [['Queijaria','cheese','item_consumable_food_goat_cheese'],['Vinícola','wine','item_consumable_food_vale_wine']]){
    await ir(nome);await until('document.querySelector("#place").textContent==='+JSON.stringify(nome));
    await ir('Oficina');await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="workshop"');
    const recolher=await evaluate('Array.from(document.querySelectorAll("#panelBody button"),b=>b.firstChild.textContent.trim()).find(t=>t.startsWith("Recolher ·"))');
    assert.ok(recolher);await label(recolher);await click('#close');
    const s=await stored('teste');assert.ok(s.bag[item]>0);assert.ok(!s.village.process[id]);
  }
  assert.deepEqual(errors,[]);console.log('PASS · quatro fachadas, quatro interiores, manejo, recarga, retornos e coleta de queijo e vinho após duas noites');
};
