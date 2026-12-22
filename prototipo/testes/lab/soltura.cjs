'use strict';
// Variante apenas no processo isolado do Game Lab. O navegador continua com o módulo original.
const assert=require('node:assert/strict');
const {registerHooks}=require('node:module');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
module.exports=function instalar(){
 const arquivo=require.resolve('../../aventura.js');
 assert.ok(!require.cache[arquivo],'Ative o ensaio antes de carregar a aventura');
 let fonte=fs.readFileSync(arquivo,'utf8');
 function substituir(antes,depois){
  assert.equal(fonte.split(antes).length,2,'Rever ensaio de soltura em '+antes);
  fonte=fonte.replace(antes,depois);
 }
 // A soltura manual já cria o projétil em prepareSwing. Habilidades usam outro fluxo.
 substituir('if(ranged){spendArrows(s,ammo,1);a.kiteUntil=a.clock+2;}',
   "const adiar=ranged&&cmd!=='release';if(ranged){if(!adiar)spendArrows(s,ammo,1);a.kiteUntil=a.clock+2;}");
 substituir('const status=(ranged&&arrowStatus(s,ammo))', 'const status=(ranged&&!adiar&&arrowStatus(s,ammo))');
 substituir('q.origin={x:s.x,y:s.y};',`if(q.ranged){
          if(!arrowCount(s,q.ammo)){ev.done=ev.cancelled=true;continue;}
          spendArrows(s,q.ammo,1);
          q.status=arrowStatus(s,q.ammo)||(q.heavy?'stun':'');
        }
        q.origin={x:s.x,y:s.y};`);
 const alvo=pathToFileURL(arquivo).href;
 const hook=registerHooks({load(url,ctx,proximo){
  if(url!==alvo)return proximo(url,ctx);
  hook.deregister();
  return {format:'commonjs',source:fonte,shortCircuit:true};
 }});
};
