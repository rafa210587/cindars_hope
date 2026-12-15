(()=>{
 'use strict';
 const plans={
  coop:['Galinheiro',[620,22,6,3,'8 vagas · incubadora'],[1500,42,16,4,'12 vagas · coleta em lote']],
  barn:['Celeiro',[1300,40,16,4,'10 vagas · maternidade'],[3200,70,30,5,'16 vagas · manjedoura automática']],
  greenhouse:['Estufa',[4100,72,24,5,'12 canteiros · ala oeste'],[8400,96,48,7,'24 canteiros · ala leste']],
  cheese:['Queijaria',[1300,32,12,3,'2 cubas'],[3000,54,24,5,'3 cubas']],
  wine:['Vinícola',[2200,44,16,4,'2 prensas'],[4600,68,32,6,'3 prensas']]
 };
 const south={
   mill:['Moinho',480,20,10,3,'4 postos','industry'],shed:['Galpão',900,30,12,3,'6 bases de máquinas','industry'],
   stable:['Estábulo',1200,36,14,4,'Montaria','south'],pond:['Viveiro',720,12,24,4,'6 peixes','industry'],
   compostBin:['Composteira',120,6,0,1,'Adubo','industry']
 };
 for(let i=1;i<=4;i++)south['apiary#'+i]=['Apiário '+i,240,8,0,1,'Mel e polinização','orchard'];
 const nivel=(v,id)=>v.buildingLevels?.[id]||(v.homesBuilt.includes(id)?1:0);
 const capacidade=(v,id)=>({coop:[0,4,8,12],barn:[0,6,10,16],greenhouse:[0,4,12,24]})[id]?.[nivel(v,id)]??nivel(v,id);
 function prepare(s){
   const v=s.village;
   v.buildingLevels??={};v.stationJobs??={};v.glassRoom??=0;v.farmArea??='farm';v.forage??=[];
   for(const id of v.homesBuilt)v.buildingLevels[id]??=1;
 }
 function valid(v){
   if(!v.buildingLevels)return true;
   if(!Number.isSafeInteger(v.glassRoom)||v.glassRoom<0||v.glassRoom>=Math.max(1,nivel(v,'greenhouse')))return false;
   if(!Object.entries(v.buildingLevels).every(([id,l])=>Number.isInteger(l)&&l>=1&&l<=(Object.hasOwn(plans,id)?3:1)))return false;
   return Object.entries(v.stationJobs||{}).every(([key,j])=>{
     const [id,index]=key.split(':');
     if(!['cheese','wine'].includes(id))return true;
     return /^[12]$/.test(index)&&Number(index)<nivel(v,id)&&Number.isInteger(j.ready)&&j.ready>0&&[0,1,2].includes(j.quality);
   });
 }
 function quote(s,id,target){
   const v=s.village,l=nivel(v,id),p=plans[id],extra=south[id];
   if(target!==l+1||(!extra&&!p?.[l])||extra&&l||p&&!l)return null;
   const [name,gold,wood,stone,days,benefit,feature]=extra||[p[0]+' '+['','II','III'][l],...p[l]];
   const cost=Math.ceil(gold*(v.flags.service_unlock_nimble_move_discount&&s.bag.nimble_pocket_level?.8:1));
   const disabled=feature&&!globalThis.GestaoFazenda.modules[feature]?'Em projeto · '+benefit:
     v.construction?'Obra em andamento.':s.gold<cost?'Faltam '+(cost-s.gold)+' de ouro.':
     (s.bag.item_material_wood||0)<wood?'Madeira insuficiente.':(s.bag.item_material_stone||0)<stone?'Pedra insuficiente.':'';
   return {id,target,name,cost,wood,stone,days,benefit,disabled,ready:s.day+days};
 }
 function finish(s,job){
   const v=s.village,{id,target}=job;
   if(target!==nivel(v,id)+1)return;
   v.buildingLevels[id]=target;
   if(!v.homesBuilt.includes(id))v.homesBuilt.push(id);
   if(id==='greenhouse')for(let slot=target===2?4:12;slot<capacidade(v,id);slot++)
     v.plots.push({zone:'greenhouse',slot,seed:null,age:0,fert:false,tilled:false,watered:false});
 }
 function actions(s){
   const v=s.village,out=[];
   if(v.farmArea==='farm'&&globalThis.FazendaVisual?.room(s)==='greenhouse'){
     for(let i=0;i<nivel(v,'greenhouse');i++)out.push({id:'v:projects:room:'+i,label:['Estufa · entrada','Ala oeste','Ala leste'][i],
       detail:[4,8,12][i]+' canteiros',disabled:i===v.glassRoom?'Você está aqui.':'',run:()=>{v.glassRoom=i;s.x=1159/1500;s.y=.29;return 'Estufa · sala '+(i+1);}});
   }
   for(const id of [...Object.keys(plans),...Object.keys(south)]){
     const level=nivel(v,id)+1,q=quote(s,id,level);if(!q)continue;
     out.push({id:'v:projects:upgrade:'+id+':'+level,label:q.name+' · '+q.cost+' ouro',
       detail:q.benefit+' · '+q.wood+' madeiras · '+q.stone+' pedras · '+q.days+' noites · saldo '+(s.gold-q.cost),
       disabled:q.disabled,run(){
         const now=quote(s,id,level);if(!now||now.disabled)return now?.disabled||'Orçamento expirado.';
         s.gold-=now.cost;
         for(const [k,n] of [['item_material_wood',now.wood],['item_material_stone',now.stone]])if(n&&!(s.bag[k]-=n))delete s.bag[k];
         v.construction={id,target:level,name:now.name,ready:now.ready};
         return now.name+' · entrega no dia '+now.ready;
       }});
   }
   for(const shelter of ['coop','barn'])if(nivel(v,shelter)===3){
     const flag=shelter==='coop'?'autoCoop':'auto';
     out.push({id:'v:projects:auto:'+shelter,label:plans[shelter][0]+' · alimentação '+(v.hay[flag]?'automática':'manual'),detail:'Usar a reserva autorizada e depois a ração da mochila',run:()=>{v.hay[flag]=!v.hay[flag];return 'Distribuição alterada.';}});
     const pets=Object.keys(v.herd).filter(k=>globalThis.Aldeia.shelterFor(k)===shelter&&v.herd[k].stock>0);
     out.push({id:'v:projects:collect:'+shelter,label:'Recolher tudo · '+plans[shelter][0],detail:pets.length+' animais',disabled:pets.length?'':'Sem produção disponível.',run:()=>{
       for(const key of pets)globalThis.Aldeia.act(s,'v:animals:collect:'+key);
       return 'Coleta concluída.';
     }});
   }
   return out;
 }
 function info(s){
   const v=s.village,j=v.construction;
   return [j?'Em obras · '+(j.name||j.id)+' até o dia '+j.ready:'Uma obra por vez · '+s.gold+' ouro · '+(s.bag.item_material_wood||0)+' madeiras · '+(s.bag.item_material_stone||0)+' pedras',
     Object.keys(plans).filter(id=>nivel(v,id)).map(id=>plans[id][0]+' '+nivel(v,id)).join(' · ')||'Construa os abrigos iniciais em Construções.'];
 }
 const api={prepare,valid,quote,nivel,capacidade,actions,info,finish,plans,south};
 globalThis.ProjetosRurais=api;if(typeof module!=='undefined')module.exports=api;
})();
