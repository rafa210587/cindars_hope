'use strict';

module.exports=async function archerStep({s,press,evaluate,event,checkReach=false,reserveVigor=0}){
 if(s.panel||s.distance===null||s.distance>485)return false;
 if(checkReach&&!await evaluate("Aventura.view(ultimoEstadoObservado).enemies.some(e=>Aventura.weaponTargetInReach(ultimoEstadoObservado,e.id))"))return false;
 if(s.energy>=8+reserveVigor)await press('x','KeyX');
 const move=await recuar(evaluate);
 if(move&&move.moved>3)event('Arqueiro recuou depois do disparo',{run:s.run,floor:s.floor,arrows:s.arrows,...move});
 if(s.threat&&s.mana>=20&&!s.barrier)await press('f','KeyF');
 return true;
};

async function recuar(evaluate){
 return evaluate(`(async()=>{
   const s=ultimoEstadoObservado,a=s.adv,items=a.visited[a.run+'-'+a.floor]?.enemies||[];
   const foes=items.filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e))
     .map(e=>({x:(e.x-s.x)*3072,y:(e.y-s.y)*2048})).filter(e=>Math.hypot(e.x,e.y)<205);
   if(!foes.length)return null;
   const candidates=[['ArrowLeft',-1,0],['ArrowRight',1,0],['ArrowUp',0,-1],['ArrowDown',0,1]];
   const open=candidates.filter(([,x,y])=>Aventura.sight(s,s,{x:s.x+72*x/3072,y:s.y+72*y/2048}));
   const score=([,x,y])=>Math.min(...foes.map(e=>Math.hypot(e.x-72*x,e.y-72*y)));
   open.sort((l,r)=>score(r)-score(l));if(!open.length)return null;
   const [key]=open[0],x=s.x,y=s.y,init={key,code:key,bubbles:true,cancelable:true};
   window.dispatchEvent(new KeyboardEvent('keydown',init));
   try{await new Promise(ok=>setTimeout(ok,430));}
   finally{window.dispatchEvent(new KeyboardEvent('keyup',init));}
   return {key,nearby:foes.length,moved:Math.hypot((s.x-x)*3072,(s.y-y)*2048)};
 })()`);
}
module.exports.recuar=recuar;
