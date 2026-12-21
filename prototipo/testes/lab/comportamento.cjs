'use strict';
const nomes=['iniciante','explorador','colecionador','improvisador'];

// Fluxo próprio para não consumir a sequência de sorteios do mundo.
module.exports=function comportamento(nome,seed,rel){
  if(!nomes.includes(nome))throw Error('Comportamento inválido: '+nome);
  const dados=rel.comportamento??={nome,rng:seed,decisoes:{},amostras:[]};
  if(dados.nome!==nome)throw Error('Comportamento incompatível com a partida');
  function sortear(){
    dados.rng=(Math.imul(22695477,dados.rng)+1)>>>0;
    return dados.rng/4294967296;
  }
  function registrar(andar,decisao,detalhe){
    dados.decisoes[decisao]=(dados.decisoes[decisao]||0)+1;
    if(dados.amostras.length<16)dados.amostras.push({andar,decisao,detalhe});
  }
  return {
    hesitar(andar,inimigo){
      if(nome!=='iniciante'||sortear()>=.15)return false;
      registrar(andar,'defesaAtrasada',inimigo);
      return true;
    },
    estoque(andar,id,meta){
      if(nome!=='improvisador')return meta;
      const alvo=Math.max(0,meta+(sortear()<.5?-1:1));
      registrar(andar,alvo<meta?'comprarMenos':'comprarMais',{id,meta,alvo});
      return alvo;
    },
    desviar(andar,tipo){
      if(nome!==tipo||sortear()>=.7)return false;
      registrar(andar,'desvio',tipo);
      return true;
    },
    registrar
  };
};
module.exports.nomes=nomes;
