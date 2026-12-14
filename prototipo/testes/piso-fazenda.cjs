'use strict';
module.exports=async function({c,viewport,load,evaluate,click,label,until,sleep,capture,assert,errors}){
  await viewport(412,780);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(api){
      mundo=api;const montar=api.mount;
      api.mount=(cv,game)=>{window.estadoDaFazenda=game.state;return montar(cv,game);};
    }});
  `});
  async function iniciar(x,y,anexo=null,casaAberta=false){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'farm',x:${x}/1500,y:${y}/1000,hour:12,intro:-1,tutorial:false});Aldeia.init(s);
      s.village.farmHouseDoor=${casaAberta};
      const id=${JSON.stringify(anexo)};
      if(id){s.village.homesBuilt.push(id);s.village.anexo=id;Object.assign(s,AnexosFazenda.ponto(AnexosFazenda.planos[id],${x},${y}));}
      Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('window.estadoDaFazenda?.()?.scene==="farm"&&document.querySelector("#shade").hidden');
  }
  async function andar(key,condicao){
    const code='Key'+key.toUpperCase();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
    try{await until(condicao);}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
  }
  async function contraBorda(key){
    const code='Key'+key.toUpperCase();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
    try{await sleep(620);}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
    return evaluate('estadoDaFazenda().y*1000');
  }
  await iniciar(914,645);
  await andar('d','estadoDaFazenda().x*1500>=1014');
  const cais=await contraBorda('w');assert.ok(cais>=626.95&&cais<631,'borda norte do píer '+cais);
  await andar('s','estadoDaFazenda().y*1000>=644');
  await andar('a','estadoDaFazenda().x*1500<=916');
  await iniciar(990,535);
  await andar('s','estadoDaFazenda().y*1000>=646');
  await andar('w','estadoDaFazenda().y*1000<=535');
  await iniciar(957,752);
  await andar('w','estadoDaFazenda().y*1000<=666');
  await capture('fazenda/caminho-ao-lado-da-vinicola');
  await andar('w','estadoDaFazenda().y*1000<=646');
  await andar('d','estadoDaFazenda().x*1500>=990');
  await andar('a','estadoDaFazenda().x*1500<=958');
  await andar('s','estadoDaFazenda().y*1000>=752');
  await iniciar(1225,446);
  await andar('d','estadoDaFazenda().x*1500>=1280');
  const ponte=await contraBorda('w');assert.ok(ponte>=434.95&&ponte<439,'guarda-corpo norte '+ponte);
  await andar('d','estadoDaFazenda().x*1500>=1345');
  await iniciar(720,229);
  const cerca=await contraBorda('s');assert.ok(cerca>230&&cerca<243,'cerca do poço '+cerca);
  await iniciar(302,431);
  const pilar=await contraBorda('s');assert.ok(pilar>=431&&pilar<437,'pilar dianteiro da fonte '+pilar);
  await iniciar(1396,474);
  const placa=await contraBorda('w');assert.ok(placa>=467&&placa<471,'apoio da placa '+placa);
  await c('Input.dispatchKeyEvent',{type:'keyDown',key:'e',code:'KeyE'});
  await c('Input.dispatchKeyEvent',{type:'keyUp',key:'e',code:'KeyE'});
  await until('estadoDaFazenda().scene==="town"');
  console.log('PASS · cerca, pilar, placa e chegada à cidade. Contatos y:',cerca,pilar,placa);
  await iniciar(990,212,null,true);
  const cozinha=await contraBorda('w');assert.ok(cozinha>=190&&cozinha<194,'ponta da bancada da cozinha '+cozinha);
  await iniciar(1144,289);
  const leito=await contraBorda('w');assert.ok(leito>=277.95&&leito<282,'borda sul do canteiro elevado '+leito);
  for(const id of ['coop','barn','cheese','wine']){
    const largura=await evaluate('AnexosFazenda.planos['+JSON.stringify(id)+'].largura');
    await iniciar(largura/2,21,id);
    await contraBorda('w');
    const y=await evaluate('((estadoDaFazenda().y-.5)*1024+AnexosFazenda.dentro(estadoDaFazenda()).profundidade/2)');
    assert.ok(y>=4-1e-6&&y<8,id+' na parede do fundo '+y);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · teclado no píer, ponte, bancada da cozinha, canteiro da estufa e paredes dos quatro anexos. Contatos y:',cais,ponte,cozinha,leito);
};
