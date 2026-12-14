'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

module.exports=async function({c,load,viewport,evaluate,click,label,until,sleep,assert,errors,base,out}){
  const evidence=path.join(out,'refino-13','rural-13');
  fs.mkdirSync(evidence,{recursive:true});
  const original=path.join(base,'index.html');
  const temporary=path.join(base,'rural-13-before.html');
  const rooms=[
    ['casa','house'],['estufa','greenhouse'],['galinheiro','coop'],
    ['celeiro','barn'],['queijaria','cheese'],['vinicola','wine']
  ];
  const html=fs.readFileSync(original,'utf8')
    .replace('src="mundo.js"','src="evidencia/refino-13/base/mundo.js"')
    .replace('src="interiores-fazenda.js"','src="evidencia/refino-13/base/interiores-fazenda.js"')
    .replace('src="fazenda-visual.js"','src="evidencia/refino-13/base/fazenda-visual.js"');
  fs.writeFileSync(temporary,html);

  async function openPage(before){
    if(before){
      await c('Page.navigate',{url:pathToFileURL(temporary).href});
      await until('document.readyState==="complete" && !!globalThis.Mundo');
    }else await load();
  }
  async function setRoom(id){
    await evaluate(`(()=>{
      const s=Estado.novo();s.intro=-1;s.tutorial=false;s.hour=11;
      if(${JSON.stringify(id)}==='house'){s.x=984/1500;s.y=240/1000;}
      else if(${JSON.stringify(id)}==='greenhouse'){s.village.homesBuilt.push('greenhouse');s.x=1159/1500;s.y=240/1000;}
      else {const p=AnexosFazenda.planos[${JSON.stringify(id)}];s.village.homesBuilt.push(p.id);s.village.anexo=p.id;Object.assign(s,AnexosFazenda.ponto(p,p.largura/2,p.profundidade-16));}
      Estado.salvar(s,'teste');
    })()`);
    await click('#secondary');
    await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');
    await sleep(450);
    const state=await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste"))');
    assert.equal(state.scene,'farm','interior rural permanece na cena da fazenda');
    if(['coop','barn','cheese','wine'].includes(id))assert.equal(state.village.anexo,id,'anexo aberto: '+id);
    else assert.ok(FazendaInterior(state,id),'interior aberto: '+id);
  }
  function FazendaInterior(state,id){
    return id==='house'?state.x*1500>878&&state.x*1500<1091&&state.y*1000>=167&&state.y*1000<302:
      state.village.homesBuilt.includes('greenhouse')&&state.x*1500>1123&&state.x*1500<1240&&state.y*1000>=188&&state.y*1000<305;
  }
  async function capture(name){
    const shot=await c('Page.captureScreenshot',{format:'webp',quality:90});
    fs.writeFileSync(path.join(evidence,name+'.webp'),Buffer.from(shot.data,'base64'));
  }

  try{
    await viewport(1280,800);
    for(const [title,id] of rooms){
      await openPage(true);await setRoom(id);await capture('antes-'+title);
    }
    for(const [title,id] of rooms){
      await openPage(false);await setRoom(id);await capture('depois-'+title);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS · comparativo real dos seis interiores; evidências em '+evidence);
  }finally{
    try{fs.unlinkSync(temporary);}catch{}
  }
};
