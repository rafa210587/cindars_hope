/* Alturas nominais na caverna. A planta dos pés é o pivô; o herói mede 42 px. */
(function(){
  'use strict';
  const dados=globalThis.AventuraDados||(typeof require==='function'?require('./aventura-dados.js'):null);
  const perfis={size_tiny:.65,size_small:.85,size_medium:1,size_large:1.35,size_huge:1.8,size_boss:2.2};
  const dracoes={
    enemy_draconic_ashspitter:43,enemy_draconic_wyrmling:55,enemy_sulfur_wyrmling:53,
    enemy_corrupted_draconic_spawn:62,enemy_corrupt_pseudowyrm:69,enemy_draconic_guardian:78,
    enemy_draconic_void_wyrm:85,enemy_cindershard_wyrm:97,enemy_blackstone_wyvern:103,
    enemy_draconic_elder_kin:108,enemy_draconic_elder:123,boss_ithryndor:138
  };
  function altura(id){
    const perfil=dados?.enemies?.[id]?.size;
    return id==='boss_cindrathel'?98:dracoes[id]??Math.round(39*(perfis[perfil]??1));
  }
  const api={altura};
  globalThis.EscalaCriaturas=api;
  if(typeof module!=='undefined')module.exports=api;
})();
