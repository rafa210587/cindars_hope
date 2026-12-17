(()=>{
  'use strict';
  const {Sistemas:S,Narrativa:N,Efeitos:E}=typeof module==='undefined'?globalThis:{
    Sistemas:require('./sistemas'),Narrativa:require('./narrativa'),Efeitos:require('./efeitos')};
  const casa=['.........','.B.....C.','....A....','.........','.........','.........','.........','....@....','....D....'];
  const vila=['...T..TT.','.H....N.T','....T....','T.*.F..*.','..@...G..','..n..~..P','T...~~...','.*....T..','T..*.T..T'];
  const serra=['..T.T..T.','T..M...*.','.~....X..','.~.T....T','P@..M.T..','.T...~...','...X.~.M.','.M....T..','T..T....T'];
  function modelo(guerra){
    const narrativa={...N.padrao(),nome:guerra?'Breno':'Caio',
      saudacao:guerra?'A passagem precisa de um guardião.':'A vila precisa de uma nova horta.',
      despedida:guerra?'As trilhas estão seguras.':'Já temos alimento para o inverno.',
      missoes:guerra?[
        {titulo:'Forje e equipe uma espada',campo:'equipado',meta:1,ouro:4},
        {titulo:'Vença uma criatura',campo:'vitorias',meta:1,ouro:10}
      ]:[
        {titulo:'Recolha duas frutas',campo:'frutas',meta:2,ouro:3},
        {titulo:'Faça a primeira colheita',campo:'colheitas',meta:1,ouro:8}
      ],eventos:[{titulo:'Auxílio da vila',campo:'dia',meta:2,ouro:2}]};
    return {versao:2,nome:guerra?'A guarda de Âmbar':'O pomar do vale',
      locais:guerra?['Posto da guarda','Refúgio','Desfiladeiro']:['Vila das Fontes','Cabana','Serra Azul'],
      mapas:[guerra?vila.map(l=>[...l].reverse().join('')):vila.slice(),casa.slice(),serra.slice()],
      areia:guerra?0:2,narrativa,sistemas:S.padrao(),efeitos:E.padrao()};
  }
  const modelos=[modelo(false),modelo(true)];
  if(typeof module!=='undefined')module.exports=modelos;
  else globalThis.ModelosLab=modelos;
})();
