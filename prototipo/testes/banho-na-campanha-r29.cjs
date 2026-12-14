'use strict';
module.exports=function bathing(trace){
 let done=trace.some(e=>e.action==='Banho da estalagem pago na campanha'||e.action==='Visita ao banho encerrada');
 let started=null,doorUntil=0,tapped=0;
 return async function({s,phase,active,map,nav,press,label,buttons,close,evaluate,event}){
  if(done||phase!==1||s.scene==='cave')return null;
  const read=()=>evaluate("(()=>{const s=ultimoEstadoObservado;return {scene:s.scene,house:s.house,door:s.village.door,room:s.village.room,gold:s.gold,day:s.day,hour:s.hour,fatigue:s.fatigue,regen:Aventura.stats(s).find(x=>x.id==='vigorRegen').value,near:document.querySelector('#near').textContent};})()");
  const at=await read(),now=active(),opts=await buttons(),res=(action,explicit=false)=>({action,explicit});
  if(started==null){started=now;event('Visita à estalagem via cidade R29',at);}
  if(now-started>115000){event('Visita ao banho encerrada',{...at,panel:s.panel,options:opts});done=true;await close();if(s.scene==='interior')await map('Cindar’s Hope');return null;}
  if(s.scene!=='town'&&s.scene!=='interior'){await map('Cindar’s Hope');return res('Ir à cidade para visitar a estalagem');}
  if(s.scene==='town'){
   if(s.panel==='tavern'&&opts.includes('Ir à Estalagem')){await label('Ir à Estalagem');doorUntil=now+18000;return res('Seguir à porta da estalagem',true);}
   if(!s.panel&&now<doorUntil){if(at.near.includes('Panela-Funda')||at.door==='House_Inn')await press('e','KeyE');return res('Entrar pela porta da estalagem');}
   await nav('Hospedaria');return res('Localizar a estalagem na cidade');
  }
  if(at.house!=='House_Inn'){await map('Cindar’s Hope');return res('Sair para localizar a estalagem');}
  if(at.room!=='bath'){
   if(opts.includes('Visitar · Banho')){await label('Visitar · Banho');return res('Caminhar até o cômodo de banho',true);}
   await nav('Interior');return res('Consultar os cômodos da estalagem');
  }
  if(s.panel==='services'&&opts.includes('Banho termal')){
   await label('Banho termal');const after=await read();event('Banho da estalagem pago na campanha',{before:at,after,cost:at.gold-after.gold});done=true;
   await close();await map('Cindar’s Hope');return res('Pagar o banho e voltar à cidade',at.gold>after.gold);
  }
  if(at.near.includes('Banho termal')){await press('e','KeyE');return res('Usar a banheira física');}
  if(now-tapped>3500){
   await close();await evaluate("(()=>{const s=ultimoEstadoObservado,p=Mundo.interiorSpots(s).find(x=>x.furniture==='service_gruta_thermal_bath');if(!p)return;const c=document.querySelector('#world'),r=c.getBoundingClientRect(),v=c.getContext('2d').getTransform().transformPoint(new DOMPoint(p.x*1536,p.y*1024));c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'mouse',clientX:r.left+v.x*r.width/c.width,clientY:r.top+v.y*r.height/c.height}));})()");tapped=now;
  }
  return res('Aproximar-se da banheira');
 };
};
