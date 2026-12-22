'use strict';
const people=require('../aldeia-dados.js').people;

module.exports=function tovinCampaign(trace){
 let done=trace.some(e=>e.action==='Carta comercial de Tovin reconhecida'),lastWalk=-1e6,lastProbe=-1e6;
 async function step({s,nav,map,buttons,close,label,read,press,evaluate,event,capture,name}){
  const look=()=>evaluate("(()=>{const s=ultimoEstadoObservado,v=s.village;return {friend:v.friend.npc_tovin||0,chosen:v.chosen,talk:!!v.daily.talknpc_tovin,gift:!!v.daily.giftnpc_tovin,steps:[1,2,3].map(i=>v.chainLog['sq_tovin_'+i]).map(x=>x?{n:x.n,done:x.done,contacts:x.contacts}:null),form:s.bag.item_quest_stamped_forms||0,charter:!!v.flags.service_unlock_tovin_farm_charters,available:RotinasCidade.peopleAt(s,s.scene==='interior'?s.house:s.scene).filter(id=>RotinasCidade.plan(s,id)?.activity!=='sleep')};})()");
  const a=await look(),opts=await buttons(),i=a.steps.findIndex(q=>!q?.done),q=a.steps[i];let explicit=false;
  const use=async op=>{await label(op);explicit=true;const after=await look(),now=await read();event('Ação da carta comercial de Tovin',{op,day:s.day,part:i+1,before:a,after,gold:[s.gold,now.gold],xp:[s.xp,now.xp],feedback:now.feedback});};
  const normal=async()=>{if(s.scene==='interior')await map('Cindar’s Hope');else if(s.scene==='farm')await map('Cindar’s Hope');else if(s.panel==='market'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');else await nav('Mercado');};
  let id='npc_tovin';
  if(q&&i===1&&!q.n)id='npc_yael';
  if(q&&i===2&&q.n<5)id=(s.panel==='residents'&&!q.contacts?.[a.chosen]&&opts.includes('Conversar com '+people[a.chosen]?.name))?a.chosen:['npc_tovin','npc_zrix','npc_dagna','npc_pip','npc_renko'].find(n=>!q.contacts?.[n]);
  const target=people[id]?.name;
  if(q&&i===2&&performance.now()-lastProbe>7000){
   lastProbe=performance.now();
   event('Destino da assinatura',{id,target,contacts:q.contacts,day:s.day,hour:s.hour,scene:s.scene,house:s.house,panel:s.panel,x:s.x,y:s.y,buttons:s.panel?opts.slice(0,30):[],prompt:await evaluate("document.querySelector('#interact')?.textContent")});
  }
  if(a.charter){done=true;event('Carta comercial de Tovin reconhecida',{day:s.day,quests:a.steps,friend:a.friend});await capture('pos-correcoes/'+name+'/carta-comercial-tovin');await close();}
  else if(q&&i===2&&q.n>=5&&s.scene==='town'&&s.hour>=8&&s.hour<18){
   const prompt=await evaluate("document.querySelector('#interact')?.textContent||''");
   if(opts.includes('Atravessar · Casa de Tovin')){await label('Atravessar · Casa de Tovin');explicit=true;lastWalk=-1e6;}
   else if(opts.includes('Abrir · Casa de Tovin')){await label('Abrir · Casa de Tovin');explicit=true;}
   else if(!s.panel&&/Casa de Tovin/.test(prompt)){await press('e','KeyE');explicit=true;lastWalk=-1e6;}
   else if(s.panel==='doors'&&opts.includes('Caminhar até · Casa de Tovin')){await label('Caminhar até · Casa de Tovin');lastWalk=performance.now();}
   else if(s.panel==='doors'&&opts.includes('Mercado oeste'))await label('Mercado oeste');
   else if(performance.now()-lastWalk>24000)await nav('Distritos e endereços');
  }
  else if(q&&i===0&&!a.form){if(s.scene==='farm'||s.scene==='interior')await map('Cindar’s Hope');else if(s.panel==='services'&&opts.includes('Buscar · Formulário carimbado')){await use('Buscar · Formulário carimbado');await close();}else await nav('Serviços da cidade');}
  else if(!q&&i>0&&a.friend<30&&a.talk&&a.gift){
   if(s.scene==='interior')await map('Cindar’s Hope');else if(s.scene!=='farm')await map('Fazenda');else if(s.panel!=='bed')await nav('Descanso');else if(opts.includes('Dormir até amanhã')){await label('Dormir até amanhã');explicit=true;await close();lastWalk=-1e6;}
  }else if(s.scene==='farm')await map('Cindar’s Hope');
  else if(id==='npc_yael'&&s.hour>=5&&s.hour<20||id!=='npc_yael'&&(s.hour<9||s.hour>=17))await normal();
  else if(s.panel==='residents'&&a.chosen===id&&opts.includes('Conversar com '+target)){
   let op;
   const choices=['Pedir que ele compare com outros lacres','Aceitar o testemunho de Tovin','Riscar as linhas com Tovin'];
   if(q&&(i===0&&a.form||i===1&&q.n>=1||i===2&&q.n>=5))op=choices[i];
   else if(!q&&(i===0||a.friend>=30))op='Pedido pessoal '+(i+1)+'/3 · '+target;
   else if(id!=='npc_tovin'||!a.talk||q&&i===2)op='Conversar com '+target;
   else if(!a.gift)op=opts.find(n=>/^Presentear · (Minério|Pão|Peixe comum|Fibra)/.test(n))||opts.find(n=>n.startsWith('Presentear · '));
   if(op&&opts.includes(op)){await use(op);if(op.startsWith('Pedido pessoal')||op===choices[i]||i===2&&op.startsWith('Conversar')){await close();lastWalk=-1e6;}}
  }else if(s.panel==='residents'&&opts.some(n=>n.startsWith('Conversar com '))){await close();lastWalk=-1e6;await nav('Moradores');}
  else if(s.panel==='residents'&&opts.includes(target)){await label(target);lastWalk=performance.now();}
  else if(!s.panel&&s.scene==='town'&&await evaluate("(()=>{const b=document.querySelector('#interact');return !!b&&!b.hidden&&/Entrar ·/.test(b.textContent||'')})()")&&(performance.now()-lastWalk<60000||id==='npc_renko'&&await evaluate("/Armazém de Renko/.test(document.querySelector('#interact')?.textContent||'')"))){await press('e','KeyE');explicit=true;lastWalk=performance.now();}
  else if(opts.some(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · '))){await label(opts.find(n=>n.startsWith('Atravessar · ')||n.startsWith('Abrir · ')));lastWalk=performance.now();}
  else if(s.scene==='interior'&&performance.now()-lastWalk>8000){await close();await press('m','KeyM');if((await buttons()).includes(target))await label(target);else await map('Cindar’s Hope');lastWalk=performance.now();}
  else if(s.scene==='town'&&performance.now()-lastWalk>60000)await nav('Moradores');
  return {explicit,action:'Jornada da carta comercial'};
 }
 return {done:()=>done,step};
};
