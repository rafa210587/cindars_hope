(()=>{
 'use strict';
 const pasture=()=>globalThis.Pastagem||require('./pastagem.js');
 const origin=()=>globalThis.Procedencia||require('./procedencia.js');
 const ration='item_animal_feed';
 const prices={1:5,5:25,25:115,50:210};
 const recipes={wheat:4,carrot:5,frost_turnip:6};
 const quantity=id=>pasture().rations(id);
 const portions=id=>pasture().portions(id);
 const needs=v=>Object.keys(v.herd).reduce((total,id)=>total+quantity(id),0);
 const fodder=v=>Object.keys(v.herd).reduce((total,id)=>total+portions(id),0);
 const automatic=v=>v.hay.auto&&v.buildingLevels?.barn>=3;
 // O plano do dia é somente leitura. O fechamento aplica o mesmo plano ao pasto
 // realmente consumido e nunca desconta feno ou ração de uma refeição incompleta.
 function plan(s,day=s.day,grass=pasture().meals(s,day)){
   const v=s.village,h=v.hay,meals=new Map();
   let reserve=automatic(v)?h.n:h.reserved,required=0,cut=0,uncovered=0;
   for(const [id,p] of Object.entries(v.herd)){
     const n=portions(id);
     if(p.fed===day)meals.set(id,'ração');
     else if(pasture().boarded(v,id,day))meals.set(id,'serviço de Eiran');
     else if(grass.has(id))meals.set(id,'pasto');
     else if(n&&reserve>=n){meals.set(id,'feno');cut+=n;reserve-=n;}
     else {required+=quantity(id);uncovered+=n;}
   }
   return {meals,required,cut,uncovered};
 }
 function buy(s,n){
   const cost=prices[n];
   if(!cost||s.gold<cost)return 'Ouro insuficiente.';
   s.gold-=cost;
   const P=origin();
   P.give(s,'bag',ration,P.purchased(n,cost));
   s.bag[ration]=(s.bag[ration]||0)+n;
   return n+(n===1?' ração recebida':' rações recebidas')+' · '+cost+' ouro.';
 }
 function supply(s,area){
   const out=[];
   for(const n of [1,5,25,50]){
     const cost=prices[n],suffix=n===5?'feedbag':'supply:'+n;
     out.push({id:'v:'+area+':'+(area==='hay'&&n>1?'feed:'+n/5:suffix),
       label:n===5?'Comprar ração':n===1?'Ração avulsa':'Fardo · '+n+' rações',
       detail:n+' un. · '+cost+' ouro'+(n>5?' · poupe '+(prices[1]*n-cost)+' no lote':''),
       disabled:s.gold<cost?'Faltam '+(cost-s.gold)+' de ouro.':'',run:()=>buy(s,n)});
   }
   for(const [key,n] of Object.entries(recipes)){
     const input='item_crop_'+key,db=globalThis.AldeiaDados||require('./aldeia-dados.js');
     const unit=id=>db.items[id].value;
     out.push({id:'v:'+area+':mix:'+key,label:'Preparar '+n+' rações · '+db.items[input].name,
       detail:'1 unidade · 2 vigor · venda base '+unit(input)+' ouro · substitui '+(n*prices[1])+' de compra avulsa',
       disabled:!s.bag[input]?'Falta '+db.items[input].name+' comum.':s.energy<2?'Sem vigor.':'',run(){
         const P=origin(),lots=P.derive(s,{[input]:1},n,unit);
         if(!--s.bag[input])delete s.bag[input];
         s.energy-=2;P.give(s,'bag',ration,lots);s.bag[ration]=(s.bag[ration]||0)+n;
         return 'Mistura pronta · '+n+' rações.';
       }});
   }
   return out;
 }
 // Até a capacidade do primeiro galinheiro a família cobre a manutenção.
 // Primeira sala livre. Cada vaga cultivada nas alas consome cerca de
 // um quinto da receita diária base de uma videira (2 × 36 / 5).
 const bedFee=3;
 function upgradeFee(id,level){
   if(id==='greenhouse'&&level>=2)return bedFee+' ouro/noite por canteiro plantado nesta ala';
   if((id==='coop'||id==='barn')&&level===3)return '+'+prices[1]+' ouro/noite por animal sujeito à manutenção';
   return '';
 }
 function fees(v){
   const ids=Object.keys(v.herd),extra=Math.max(0,ids.length-4);
   const advanced=extra?ids.filter(id=>v.buildingLevels?.[globalThis.Aldeia.shelterFor(id)]===3).length:0;
   const beds=(v.plots||[]).filter(p=>p.zone==='greenhouse'&&p.slot>=8&&p.seed).length;
   const animals=extra*2*prices[1]+Math.min(extra,advanced)*prices[1],glass=beds*bedFee;
   return {animals,glass,total:animals+glass};
 }
 const upkeep=v=>fees(v).total;
 function maintenance(v){
   const {animals,glass,total}=fees(v);
   return 'Manutenção da fazenda · '+total+' ouro por noite · abrigos '+animals+' · estufa '+glass+
     '. Quatro animais isentos. Demais '+(2*prices[1])+' por animal, mais até '+prices[1]+' em abrigos III. Alas oeste e leste cobram '+bedFee+' por canteiro plantado. Desconto após a remessa, limitado ao saldo disponível.';
 }
 function budget(s){
   const v=s.village,n=needs(v),stock=s.bag[ration]||0;
   if(!n)return [maintenance(v),'Planeje o trato · 1 a 3 rações por animal ao dia. Use a colheita ou compre prontas.'];
   const {required,cut,meals}=plan(s),missing=Math.max(0,required-stock);
   const hands=Object.keys(v.herd).filter(id=>!meals.has(id)).length;
   const bulk=(n*prices[50]/50).toFixed(2).replace('.',',');
   return [maintenance(v),'Rebanho inteiro · '+n+' rações/dia · '+(n*prices[1])+' ouro/dia na compra avulsa ou '+bulk+' por dia em fardos de 50 · mochila para '+Math.floor(stock/n)+' dia(s) sem pasto nem feno.',
     'Hoje · '+required+' rações pendentes · '+hands+' de vigor se alimentar à mão · '+cut+' porções de feno destinadas'+(missing?' · faltam '+missing+' rações.':'.')];
 }
 const winter=day=>(day-1)%112>=84;
 function prepare(s){s.village.hay??={capacity:0,n:0,reserved:0,last:0,auto:false};}
 function valid(v){
   const h=v.hay;
   if(h?.eiranUid!=null&&(!Number.isSafeInteger(h.eiranUid)||h.eiranUid<0||h.eiranUid>=v.husbandry?.nextUid))return false;
   return !h||[0,60,120].includes(h.capacity)&&[h.n,h.reserved,h.last].every(i=>Number.isSafeInteger(i)&&i>=0)&&h.n<=h.capacity&&h.reserved<=h.n&&typeof h.auto==='boolean'&&(h.autoCoop===undefined||typeof h.autoCoop==='boolean');
 }
 function draw(ctx,s,t){
   const h=s.village?.hay;if(!h?.capacity)return;
   ctx.save();ctx.translate(672,684);
   function box(color,x,y,w,l){ctx.fillStyle=color;ctx.fillRect(x,y,w,l);}
   const r=h.capacity===120?16:12;
   box('#352219',-r,-32,2*r,44);
   for(let i=1;i<2*r-1;i++)box(['#693829','#a85b36','#bf7642','#d89955','#9c5135'][Math.min(4,Math.floor(5*i/(2*r)))],i-r,-31,1,41);
   for(let j of [-28,-11,6]){box('#332b2a',-r,j,2*r,4);box('#9b9a81',1-r,j,2*r-2,2);}
   for(let i=0;i<=r+3;i++){box('#343234',-i,-47+i,2*i+1,4);if(i>1){box('#385361',1-i,-46+i,2*i-1,2);box('#799b95',1-i,-46+i,i,1);}}
   box('#3b2e22',-3,-22,7,22);box('#f4be4c',-2,-1,5,-Math.round(20*h.n/h.capacity));
   box('#513224',0,-54,2,9);box('#f4d178',2,-54,7+Math.round(Math.sin(t*4)*2),4);
   ctx.restore();
 }
 function next(v){
   return v.hay.capacity===0?[75,6,0,1,60]:[205,6,8,1,120];
 }
 function actions(s){
   const v=s.village,h=v.hay,out=[];
   const opt=(id,label,detail,disabled,run)=>out.push({id:'v:hay:'+id,label,detail,disabled,run});
   if(h.capacity<120){
     const [price,wood,stone,nights,cap]=next(v);
     opt('build:'+cap,cap===60?'Tulha com foice · 60 porções':'Ampliar para silo · 120 porções',
       price+' ouro · '+wood+' madeiras · '+stone+' pedras · 1 noite',
       !v.homesBuilt.includes('barn')?'Construa o celeiro.':v.construction?'Obra em andamento.':s.gold<price?'Ouro insuficiente.':(s.bag.item_material_wood||0)<wood||(s.bag.item_material_stone||0)<stone?'Faltam materiais.':'',
       ()=>{s.gold-=price;for(const [key,n] of [['item_material_wood',wood],['item_material_stone',stone]])if(n&&!(s.bag[key]-=n))delete s.bag[key];
         v.construction={id:'hay'+cap,ready:s.day+nights};return 'Entrega amanhã.';});
   }
   if(h.capacity){
     const south=v.farmArea==='south',reserved=new Set([...pasture().meals(s,s.day).values()].flat());
     const list=(south?v.forage||[]:v.paddock?.grass||[]).filter(g=>g.ready<=s.day&&!reserved.has(g)&&
       Math.hypot(g.x-s.x*1500,g.y-s.y*1000)<=55).slice(0,Math.min(3,h.capacity-h.n));
     const regrowth=pasture().nights(s.day);
     opt('cut','Foice · cortar '+list.length+' porções','1 vigor · capim livre próximo'+(regrowth===1?' · Alihana faz rebrotar amanhã.':''),
       winter(s.day)?'Capim em repouso no Gelo.':h.n>=h.capacity?'Reserva cheia.':!list.length||v.anexo||v.inGreenhouse||globalThis.FazendaVisual?.room(s)?'Aproxime-se do capim maduro sem animais reservados.':s.energy<1?'Sem vigor.':'',
       ()=>{s.energy--;h.n+=list.length;for(const g of list)g.ready=s.day+regrowth;return 'Feno guardado · '+h.n+'/'+h.capacity;});
     const {uncovered,cut}=plan(s);
     for(const amount of new Set([0,1,2,Math.min(h.n,cut+uncovered),cut+uncovered]))opt('reserve:'+amount,'Manjedoura · '+amount+' porções','Para esta noite · 2 por vaca, 1 por cabra ou ovelha',amount>h.n?'Feno insuficiente.':automatic(v)?'Distribuição automática ativa.':'',()=>{h.reserved=amount;return 'Reserva atualizada.';});
     if(v.buildingLevels?.barn>=3)opt('auto','Distribuição automática · '+(h.auto?'ligada':'desligada'),'Feno, depois ração da mochila','',()=>{h.auto=!h.auto;return 'Distribuição ajustada.';});
   }
   out.push(...supply(s,'hay'));
   return out;
 }
 function info(s){
   const v=s.village,h=v.hay,n=fodder(v),d=(s.day-1)%112;
   return [...budget(s),'Feno · '+h.n+'/'+h.capacity+' · Manjedoura · '+h.reserved,
     'Pasto · '+(v.paddock?.grass.length||0)+' de '+(2*n)+' touceiras para sustentar os ruminantes fora do Gelo.',
     'Gelo · '+n+' porções de feno por dia · '+(n?Math.floor(h.n/n):0)+' dias cobertos · faltam '+Math.max(0,n*Math.min(28,112-d)-h.n)+' porções de feno'];
 }
 function feed(s,grazed){
   const v=s.village,h=v.hay;
   if(h.last===s.day)return;
   h.last=s.day;
   if(winter(s.day-1))for(const g of [...(v.paddock?.grass||[]),...(v.forage||[])])if(g.ready>=s.day)g.ready++;
   const auto=automatic(v),{meals,cut}=plan(s,s.day-1,grazed);
   h.n-=cut;
   for(const [id,a] of Object.entries(v.herd)){
     if(a.fed===s.day-1||pasture().boarded(v,id,s.day-1)||grazed.has(id))continue;
     if(meals.get(id)==='feno')grazed.add(id);
     else if((auto&&/^animal_(cow|sheep|goat|pig)/.test(id)||v.buildingLevels?.coop>=3&&/^animal_(duck|rabbit|chicken)/.test(id)&&h.autoCoop)&&s.bag[ration]>=quantity(id)){
       if(!(s.bag[ration]-=quantity(id)))delete s.bag[ration];
       origin().changed(s.bag,ration);grazed.add(id);
     }
   }
   h.reserved=0;
 }
 const api={prepare,valid,actions,info,feed,draw,prices,quantity,needs,plan,budget,supply,upkeep,maintenance,upgradeFee};globalThis.ReservaFeno=api;if(typeof module!=='undefined')module.exports=api;
})();
