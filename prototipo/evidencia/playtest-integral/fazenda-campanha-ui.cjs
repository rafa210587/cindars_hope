'use strict';
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const template=path.resolve(__dirname,'../../testes/navegador.cjs');
const entry=async function(){
  await viewport(412,820);
  const start=Date.now(),outFile=path.join(out,'playtest-integral/fazenda-campanha-ui.jsonl');
  fs.writeFileSync(outFile,'');
  async function log(step){
    const s=await stored(),line={seg:Math.round((Date.now()-start)/1000),dia:s?.day,hora:s?.hour,ouro:s?.gold,energia:s?.energy,acao:step,plantas:s?.village?.plots.filter(p=>p.seed).length,bolsa:s?.bag,obra:s?.village?.homesBuilt,rebanho:s?.village?.herd,retorno:s?.history?.[0]?.msg};
    fs.appendFileSync(outFile,JSON.stringify(line)+'\n');console.log([line.seg,line.dia,step,line.ouro].join(' '));return s;
  }
  async function option(prefix,required=false){
    const name=await evaluate('Array.from(document.querySelectorAll("#panelBody button:not(.blocked)"),b=>b.firstChild?.textContent.trim()).find(t=>t?.startsWith('+JSON.stringify(prefix)+'))');
    if(!name){if(required)throw Error('Opção ausente '+prefix);return false;}await label(name);await log(name);return true;
  }
  async function visit(name,panel){
    if(!await evaluate('document.querySelector("#shade").hidden'))await click('#close');
    await press('m','KeyM');await label(name);
    await until('!document.querySelector("#shade").hidden && document.querySelector("#shade").dataset.panel==='+JSON.stringify(panel),950);
    await log(name);
  }
  await click('#start');await label('Pular introdução');if(await evaluate('!document.querySelector("#tutorial").hidden'))await click('#dismiss');
  await log('Início · campanha nova');await visit('Bosque','forest');
  await option('Derrubar árvore',true);await option('Derrubar árvore');await option('Quebrar rocha');await option('Colher uvas silvestres');await option('Colher uvas silvestres');await option('Colher uvas silvestres');
  await visit('Construções','buildings');await option('Construir · Galinheiro',true);
  await visit('Canteiros','plots');await option('Preparar a terra',true);await option('Plantar Semente de trigo',true);await option('Regar');await option('Adubar');
  await visit('Pesca','water');await option('Encher o regador',true);await option('Lançar a linha',true);await sleep(2050);await option('Recolher a linha',true);
  await visit('Caixa de remessas','shipping');
  const ship=async()=>{for(let i=0;i<55;i++){const ok=await evaluate('(()=>{const list=Array.from(document.querySelectorAll("#panelBody button:not(.blocked)"));const item=list.find(b=>/Despachar · (Trigo|Wheat|Peixe|Common Fish|Brigandini Grape|Egg|Pale|Crystal Berry)/i.test(b.firstChild?.textContent));if(!item)return false;item.click();return true})()');if(!ok)break;}await log('Despachar produtos disponíveis');};
  await ship();await visit('Descanso','bed');await option('Dormir até amanhã',true);
  for(let d=0;d<14&&Date.now()-start<720000;d++){
    try{
      const state=await stored();
      if(state.day===3){await load();await click('#start');await log('Retomar após reload');}
      if(state.day<=7){await visit('Criação de animais','animals');await option('Adotar · Galinha');await option('Comprar ração');await option('Alimentar · Galinha');await option('Recolher · Egg');}
      await visit('Canteiros','plots');await option('Colher ');await option('Preparar a terra');await option('Plantar Semente de trigo');await option('Plantar Semente de cenoura');await option('Regar');
      await visit('Pesca','water');await option('Encher o regador');await option('Lançar a linha');await sleep(1950);await option('Recolher a linha');
      await visit('Caixa de remessas','shipping');await ship();
      await visit('Descanso','bed');await option('Dormir até amanhã');
    }catch(e){await log(e.message);await capture('playtest-integral/fazenda-campanha-parada');throw e;}
  }
  await capture('playtest-integral/fazenda-campanha-fim');await log('Final · '+errors.length+' erros de console');assert.deepEqual(errors,[]);
};
let runner=fs.readFileSync(template,'utf8').replace("  if(process.env.PROTO_FLUIDEZ", '  await ('+entry.toString()+')();return;\n  if(process.env.PROTO_FLUIDEZ');
const mod=new Module(template,module);mod.filename=template;mod.paths=Module._nodeModulePaths(path.dirname(template));mod._compile(runner,template);
