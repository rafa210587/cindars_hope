'use strict';

// O controlador lê o sinal visível e usa os mesmos controles de direção e guarda do teclado.
module.exports=async function faceAndGuard({evaluate,press,event,s}){
 const threat=await evaluate(`(()=>{
   const s=ultimoEstadoObservado,a=s.adv;
   if(Aventura.guardActive(s)||s.energy<4)return null;
   const rows=(a.visited[a.run+'-'+a.floor]?.enemies||[])
     .filter(e=>e.hp>0&&e.pending&&e.pending.at>=a.clock&&Aventura.sight(s,s,e))
     .map(e=>({id:e.type,dx:(e.x-s.x)*3072,dy:(e.y-s.y)*2048,remaining:e.pending.at-a.clock}));
   return rows.filter(r=>Math.hypot(r.dx,r.dy)<160&&r.remaining<=.8)
     .sort((a,b)=>a.remaining-b.remaining)[0]||null;
 })()`);
 if(!threat)return false;
 const [key,code]=Math.abs(threat.dx)>Math.abs(threat.dy)
   ?threat.dx<0?['ArrowLeft','ArrowLeft']:['ArrowRight','ArrowRight']
   :threat.dy<0?['ArrowUp','ArrowUp']:['ArrowDown','ArrowDown'];
 await evaluate(`(async()=>{const init={key:${JSON.stringify(key)},code:${JSON.stringify(code)},bubbles:true};
   window.dispatchEvent(new KeyboardEvent('keydown',init));await new Promise(ok=>setTimeout(ok,90));
   window.dispatchEvent(new KeyboardEvent('keyup',init));})()`);
 const result=await evaluate(`(async()=>{
   const s=ultimoEstadoObservado,a=s.adv,begin=a.clock,energy=s.energy,hp=s.hp;
   const init={key:'Shift',code:'ShiftLeft',shiftKey:true,bubbles:true,cancelable:true};
   window.dispatchEvent(new KeyboardEvent('keydown',init));
   const raised=Aventura.guardActive(s),heading=a.heading;
   try{await new Promise(ok=>setTimeout(ok,${Math.max(190,Math.min(900,Math.round(threat.remaining*1000)+90))}));}
   finally{window.dispatchEvent(new KeyboardEvent('keyup',{...init,shiftKey:false}));}
   return {heading,guard:raised,hp,afterHP:s.hp,energy,afterEnergy:s.energy,heldGameSeconds:a.clock-begin,released:!Aventura.guardActive(s),feedback:s.history[0]?.msg};
 })()`);
 if(result.guard)event('Guarda direcionada por teclado',{run:s.run,floor:s.floor,weapon:s.weapon,foe:threat.id,dx:threat.dx,dy:threat.dy,timeToImpact:threat.remaining,...result});
 return result.guard;
};
