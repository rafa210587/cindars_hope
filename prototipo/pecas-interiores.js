// Tempo de apresentação local à peça. As cenas e os saves não guardam quadros de animação.
(()=>{
 'use strict';
 const pulses=new WeakMap(),quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function use(piece){
   if(piece&&!quiet?.matches)pulses.set(piece,performance.now());
 }
 function activity(piece){
   const start=pulses.get(piece);
   if(start==null||quiet?.matches)return 0;
   const elapsed=(performance.now()-start)/1000;
   if(elapsed>=1.3){pulses.delete(piece);return 0}
   return Math.min(1,elapsed*6,(1.3-elapsed)*2.5);
 }
 function pack(address,p){
   const house=address?.replace(/^House_/,'');
   return [globalThis.ExclusivosOficios,globalThis.ExclusivosServicos,globalThis.ExclusivosMoradias]
     .find(group=>group?.catalog[house]?.[p.name]);
 }
 function draw(g,address,p,t){
   if(p.facing&&globalThis.GiroPecas?.draw(g,address,p,quiet?.matches?0:t,activity(p)))return true;
   if(p.acervo){AcervoCidade.draw(g,p);return true;}
   const house=address?.replace(/^House_/,'');
   if(p.name==='meal_table'&&globalThis.ExclusivosOficios?.bancada(g,house,p))return true;
   const group=pack(house,p);
   return !!group?.draw(g,house,p,quiet?.matches?0:t,activity(p));
 }
 globalThis.PecasInteriores={draw,use,activity,pack};
})();
