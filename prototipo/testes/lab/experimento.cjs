'use strict';
const assert=require('node:assert/strict');
const eixos=['trigo','vida','dano','xp','premio'];
function validar(opcoes){
  assert.ok(opcoes&&Object.getPrototypeOf(opcoes)===Object.prototype);
  for(const [k,v] of Object.entries(opcoes))
    assert.ok(eixos.includes(k)&&Number.isInteger(v)&&v>=80&&v<=120,'Use percentuais inteiros de 80 a 120 em '+eixos);
  return Object.fromEntries(eixos.map(k=>[k,opcoes[k]??100]));
}
// Apenas o processo filho da partida recebe o catálogo experimental.
function aplicar(opcoes){
  const parametros=validar(opcoes),alterados={};
  function ajustar(k,lista,campo){
    let n=0;
    for(const item of lista){
      const v=item[campo];
      if(!(v>0)||parametros[k]===100)continue;
      const novo=Math.max(1,Math.round(v*parametros[k]/100));
      if(novo!==v){item[campo]=novo;n++;}
    }
    assert.ok(n||parametros[k]===100,'Arredondamento sem efeito em '+k);
    alterados[k]=n;
  }
  const inimigos=Object.values(require('../../aventura-dados').enemies);
  ajustar('trigo',[AldeiaDados.items.item_seed_wheat],'value');
  ajustar('premio',AldeiaDados.story,'gold');
  ajustar('vida',inimigos,'hp');
  ajustar('dano',inimigos,'damage');
  ajustar('xp',inimigos,'xp');
  return {parametros,alterados};
}
module.exports={validar,aplicar};
