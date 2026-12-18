// Pressão só nas vagas de grupos comuns de um andar novo. A ficha do save
// conserva o PV e o multiplicador originais ao revisitar ou recarregar.
(function(){
 'use strict';
 const data=globalThis.AventuraDados||require('./aventura-dados');
 const original=Object.freeze({hp:1,damage:1});
 function factors(e,depth){
   const d=data.enemies[e.type];
   if(!d||d.boss||d.mini||d.elite||e.boss||!(depth>20&&depth<=100))return original;
   // Mais tempo para o bando reagir na transição para a patente III.
   // Nos últimos andares a pressão de profundidade já aumenta o dano recebido.
   const weight=depth<=50?(depth-20)/30:Math.max(.5,1-(depth-50)/80);
   return {hp:1+.16*weight,damage:1+.06*weight};
 }
 const api={factors};
 globalThis.PressaoEscolas=api;
 if(typeof module!=='undefined')module.exports=api;
})();
