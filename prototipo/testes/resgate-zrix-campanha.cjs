'use strict';
module.exports=function createRescue(trace){
 let done=trace.some(r=>r.action==='Desconto de resgate de Zrix liberado'),lastWalk=-1e6;
 const target='Zrix das Estradas';
 async function step({s,nav,map,buttons,usePotion,press,close,label,read,sleep,event,capture,name,evaluate}){
  const observe=()=>evaluate("(()=>{const s=globalThis.ultimoEstadoObservado||Estado.carregar('campanha'),v=s.village,id='npc_zrix',pick=st=>st?{n:st.n,done:st.done}:null;return {friend:v.friend[id]||0,q2:pick(v.chainLog.sq_zrix_2),q3:pick(v.chainLog.sq_zrix_3),talk:!!v.daily['talk'+id],gift:!!v.daily['gift'+id],discount:!!v.flags.service_unlock_zrix_rescue_discount,chosen:v.chosen};})()");
  const c=await observe(),opts=await buttons(),q=c.q2?.done?c.q3:c.q2,part=c.q2?.done?3:2,goal=part===3?40:5;let explicit=false,action='Cadeia do socorrista Zrix';
  const use=async op=>{await label(op);explicit=true;const now=await read(),after=await observe();event('Ação da cadeia de Zrix',{op,run:s.run,floor:s.floor,day:s.day,part,before:c,after,coins:[s.gold,now.gold],xp:[s.xp,now.xp],feedback:now.feedback});return after;};
  const surface=async()=>{if(s.panel==='ascent'&&opts.includes('Retornar à superfície')){await label('Retornar à superfície');await close();explicit=true;}else{await nav('Subir um andar');if(s.distance!=null&&s.distance<170&&s.arrows&&s.energy>9){await press('x','KeyX');action='Ataque';}}};
  if(c.discount){done=true;event('Desconto de resgate de Zrix liberado',{day:s.day,run:s.run,friend:c.friend,q2:c.q2,q3:c.q3});await capture('pos-correcoes/'+name+'/zrix-resgate');}
  else if(s.scene==='cave'&&s.hp<68&&s.potions){explicit=await usePotion();}
  else if(s.scene==='cave'&&s.hp<65&&s.mana>=35){if(s.spell!=='spell_heal'){await close();await press('k','KeyK');await evaluate("(()=>{const el=document.querySelector('#prepared-spell');if(el){el.value='spell_heal';el.dispatchEvent(new Event('change',{bubbles:true}));}})()");await close();}else{await press('f','KeyF');action='Magia';}}
  else if(q&&!q.done&&(q.n||0)<1){
   if(s.scene==='farm'&&(s.hp<85||s.energy<50)){if(s.panel==='bed'){await label('Dormir até amanhã');await close();explicit=true;}else await nav('Descanso');}
   else if(s.scene!=='cave')await map(s.scene==='farm'?'Caverna':s.scene==='interior'?'Cindar’s Hope':'Fazenda');
   else if(s.floor!==goal){if(s.panel!=='ascent')await nav('Subir um andar');else if(opts.includes('Marco · andar '+goal)){await label('Marco · andar '+goal);explicit=true;await close();}}
   else if(s.panel==='caveChest'){const op=opts.find(n=>n.startsWith('Investigar · '));if(op){await use(op);await close();}else{await close();await nav('Baú do andar');}}
   else{await nav('Baú do andar');if(s.distance!=null&&s.distance<115&&s.energy>12){await press('x','KeyX');action='Ataque';}}
  }else if(s.scene==='cave')await surface();
  else if(c.friend<30&&c.talk&&c.gift){
   if(s.scene==='interior')await map('Cindar’s Hope');else if(s.scene!=='farm')await map('Fazenda');else if(s.panel!=='bed')await nav('Descanso');else{await label('Dormir até amanhã');explicit=true;await close();lastWalk=-1e6;}
  }else if(s.scene==='farm')await map('Cindar’s Hope');
  else if((s.hour<10||s.hour>=16)&&s.scene==='town'){if(s.panel==='market'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');}
  else if(s.panel==='residents'&&c.chosen==='npc_zrix'&&opts.some(x=>x.includes(target)||x.startsWith('Presentear · '))){
   const op=q&&(q.n||0)>=1?opts.find(n=>n==='Concluir pedido '+part+'/3'):c.friend>=30?opts.find(n=>n==='Pedido pessoal '+part+'/3 · '+target):!c.talk?opts.find(n=>n==='Conversar com '+target):!c.gift?opts.find(n=>/^Presentear · (Peixe comum|Pão|Trigo|Uva|Minério|Couro|Fibra)/.test(n))||opts.find(n=>n.startsWith('Presentear · ')):null;
   if(op){await use(op);if(op.startsWith('Pedido pessoal')||op.startsWith('Concluir pedido'))await close();}
   else if(opts.includes(target)){await label(target);lastWalk=performance.now();}
  }else if(s.panel==='residents'&&opts.includes(target)){await label(target);lastWalk=performance.now();}
  else if(s.panel&&opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));lastWalk=performance.now();}
  else if(s.scene==='interior'&&performance.now()-lastWalk>6000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');lastWalk=performance.now();}
  else if(s.scene==='town'&&performance.now()-lastWalk>12000)await nav('Moradores');
  return {action,explicit};
 }
 return {complete:()=>done,step};
};
