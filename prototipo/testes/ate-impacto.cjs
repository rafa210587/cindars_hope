// Testes de dano, postura e saque com alvo imóvel. Não avança a IA nem a regeneração.
const A=require('../aventura');
module.exports=function ateImpacto(s,cmd,dispatch=A.act){
  const msg=dispatch(s,cmd);
  if(!/^av:(light|heavy|release)$/.test(cmd)||msg&&msg!=='Golpe no ar.')return msg;
  const report=A.advanceWeapons(s,4);
  if(dispatch!==A.act)globalThis.Mochila?.sync(s,true);
  return report||msg;
};
