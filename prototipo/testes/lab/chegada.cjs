'use strict';
// Somente o suporte visual é substituído. A abertura recebe o clique em Continuar.
module.exports=function chegada(s,log){
  const elementos={};
  const criar=()=>({append(el){elementos[el.className]=el;},dataset:{},classList:{toggle(){}},
    style:{setProperty(){}},setAttribute(){},remove(){}});
  const ui={document:{createElement:criar},performance,requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
  require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../../abertura.js'),'utf8'),ui);
  let terminou=false;
  const fechar=ui.AberturaVaalara.mount(criar(),s.intro,{text:pt=>pt,save:i=>s.intro=i,finish(){s.intro=-1;terminou=true;}});
  for(let i=0;!terminou&&i<20;i++){
    log('Prólogo · '+elementos['arrival-title'].textContent);
    elementos['arrival-next'].onclick();
  }
  fechar();
  require('../../fazenda-visual');
  log(Estado.dispatch(s,'farm:letter'));
  if(!terminou||!s.village.flags.letter_read)throw Error('Chegada incompleta');
};
