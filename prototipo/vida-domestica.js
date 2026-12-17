(()=>{
 'use strict';
 const db=globalThis.AldeiaDados||require('./aldeia-dados.js'),P=globalThis.Procedencia||require('./procedencia.js');
 const pack=()=>globalThis.Mochila||require('./mochila.js');
 const inside=s=>s.scene==='farm'&&s.village.farmArea==='farm'&&!s.village.anexo&&globalThis.FazendaVisual?.room(s)==='farmhouse';
 function prepare(s){s.village.archive??={best:0,qualities:{},recipes:[]};}
 function valid(v){
   const a=v.archive;
   return !a||Number.isSafeInteger(a.best)&&a.best>=0&&Array.isArray(a.recipes)&&a.recipes.every(id=>Object.hasOwn(db.recipes,id))&&
    !!a.qualities&&Object.entries(a.qualities).every(([id,n])=>Object.hasOwn(db.items,id)&&[0,1,2].includes(n));
 }
 function cooking(s,id){
   const v=s.village,bag={...s.bag},copy={...s,bag,village:{...v,station:3}};
   for(const [k,n] of Object.entries(v.chest))bag[k]=(bag[k]||0)+n;
   const plan=Aldeia.workshopPlan(copy,'workshop',id,1);
   const rows=plan.rows.map(({id,required})=>{const carry=Math.min(required,s.bag[id]||0);return {id,carry,pull:required-carry};});
   return {plan,rows};
 }
 function actions(s){
   const v=s.village,h=v.home,out=[];
   const opt=(k,label,detail,disabled,run)=>out.push({id:'v:domestic:'+k,label,detail,disabled,run});
   if(h.roomId==='houseSuite'&&v.homesBuilt.includes('houseSuite')){
     const max=s.adv&&globalThis.Aventura?Aventura.limits(s).energy:100;
     opt('bath','Tomar banho','30 minutos · +'+Math.max(0,Math.min(15,max-s.energy))+' vigor',h.bathDay===s.day?'Banho já usado hoje.':s.hour>=23.5?'Muito tarde.':s.energy>=max?'Vigor cheio.':'',()=>{
       h.bathDay=s.day;Aldeia.advanceHours(s,.5);s.energy=Math.min(max,s.energy+15);CasaAmpliada.steam(s);return 'Banho concluído.';
     });
   }
   if(!inside(s))return out;
   const mesa=v.cabana&&!v.cabana.legacy?globalThis.MobiliaCabana?.hasTable(s):v.homesBuilt.includes('pantry');
   if(mesa)for(const [id,n] of Object.entries(s.bag))if(n&&pack().consumable(id)&&db.items[id]?.food)
     opt('eat:'+id,'Servir '+Aldeia.label(id),'Mesa · uma porção',pack().consumableBlock(s,id),()=>{
       const msg=pack().act(s,'pack:food:'+id);if((s.bag[id]||0)<n)v.daily.meal=id;return msg;
     });
   if(!v.homesBuilt.includes('kitchen'))return out;
   const job=v.jobs.find(j=>j.station===3);
   if(job)opt('take','Retirar '+Aldeia.label(job.output),'Fogão',job.ready>Date.now()?'Em preparo.':'',()=>{
     v.station=3;return Aldeia.act(s,'v:workshop:collect:'+job.key);
   });
   for(const [id,r] of Object.entries(db.recipes))if(r.station===3){
     const {plan,rows}=cooking(s,id);
     opt('cook:'+id,'Preparar · '+Aldeia.label(plan.output)+' ×'+plan.qty,rows.map(x=>Aldeia.label(x.id)+' · mochila '+x.carry+' + baú '+x.pull+'/'+(v.chest[x.id]||0)).join(' | '),plan.blocked,()=>{
       for(const {id,pull} of rows)if(pull){
         P.move(s,'chest','bag',id,pull);
         if(!(v.chest[id]-=pull))delete v.chest[id];s.bag[id]=(s.bag[id]||0)+pull;
       }
       v.station=3;return Aldeia.orderCraft(s,plan);
     });
   }
   return out;
 }
 function tableHint(s,count){
   if(!globalThis.MobiliaCabana?.hasTable(s))return 'Instale uma cadeira ao lado da mesa para servir uma refeição.';
   return count?'Escolha um alimento da mochila para servir uma porção.':'Leve comida na mochila para servir uma porção.';
 }
 function info(s){
   const v=s.village,a=v.archive;
   if(v.home.roomId==='houseLibrary')return ['Melhor remessa paga · '+a.best+' ouro',a.recipes.map(k=>Aldeia.label(db.recipes[k].output)).join(', ')||'Prepare uma receita para registrá-la.',...Object.entries(a.qualities).map(([k,n])=>Aldeia.label(k)+' · '+['comum','prata','ouro'][n])];
   if(v.home.roomId==='houseSuite')return ['Banheiro · um banho por dia'];
   if(inside(s)&&v.cabana&&!v.cabana.legacy&&!v.homesBuilt.includes('kitchen'))
     return [tableHint(s)];
   return [inside(s)?'Ao preparar uma receita, você usa primeiro os ingredientes da mochila e retira o restante do baú.':'Entre na cozinha, suíte ou biblioteca da sua casa.'];
 }
 const api={prepare,valid,actions,info,tableHint};
 globalThis.VidaDomestica=api;if(typeof module!=='undefined')module.exports=api;
})();
