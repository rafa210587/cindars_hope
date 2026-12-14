'use strict';
// Executar com node prototipo/testes/auditar-vias-cidade.cjs.
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const {places,path,collision}=require('../mundo.js');

let trajetos=0,amostras=0;
for(const origem of places.town)for(const destino of places.town){
  if(origem===destino)continue;
  const nome=origem.area+' → '+destino.area;
  let anterior=origem;
  for(const passo of path('town',origem,destino)){
    const dx=passo.x-anterior.x,dy=passo.y-anterior.y;
    const n=Math.ceil(Math.hypot(dx*1250,dy*833));
    for(let k=1;k<=n;k++){
      const x=anterior.x+dx*k/n,y=anterior.y+dy*k/n;
      if(!collision('town',x,y))assert.fail(nome+' atravessa sólido em '+Math.round(x*1250)+', '+Math.round(y*833));
      amostras++;
    }
    anterior=passo;
  }
  assert.ok(anterior.x===destino.x&&anterior.y===destino.y,'Destino fora da malha · '+nome);
  trajetos++;
}
console.log(trajetos+' trajetos entre '+places.town.length+' destinos e '+amostras+' amostras de piso livres.');
