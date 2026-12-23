'use strict';
// Só entram textos da interface e o dia. A política não importa o jogo.
module.exports=function leitura(semente){
  let rng=semente;
  function sorteio(n){
    rng=(Math.imul(rng,1664525)+1013904223)>>>0;
    return Math.floor(rng/4294967296*n);
  }
  const palavras=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]{4,}/g)||[];
  const comum=(a,b)=>palavras(a).filter(x=>palavras(b).includes(x)).length;
  function escolher(texto,opcoes){
    const pontos=opcoes.map(op=>comum(op,texto)+Number(/ouvir|examinar|ler |perguntar|procurar|copiar/i.test(op)));
    const melhores=pontos.flatMap((p,i)=>p===Math.max(...pontos)?[i]:[]);
    return melhores[sorteio(melhores.length)];
  }
  function destinos(texto,nomes){
    return nomes.flatMap((nome,i)=>comum(nome,texto)>0?[i]:[]);
  }
  function assunto(texto,rotulos){
    const i=escolher(texto,rotulos);
    return i!=null&&comum(texto,rotulos[i])?i:-1;
  }
  return {escolher,destinos,assunto,sorteio};
};
