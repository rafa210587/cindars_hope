(()=>{
 'use strict';
 const pasture=()=>globalThis.Pastagem||require('./pastagem.js');
 const eligible=id=>/^animal_(cow|goat|sheep)(#|$)/.test(id);
 const winter=day=>(day-1)%112>=84;
 function prepare(s){s.village.hay??={capacity:0,n:0,reserved:0,last:0,auto:false};}
 function valid(v){
   const h=v.hay;
   return !h||[0,60,120].includes(h.capacity)&&[h.n,h.reserved,h.last].every(i=>Number.isSafeInteger(i)&&i>=0)&&h.n<=h.capacity&&h.reserved<=h.n&&typeof h.auto==='boolean';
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
   const v=s.village,h=v.hay,out=[],count=Object.keys(v.herd).filter(eligible).length;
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
     const south=v.farmArea==='south',reserved=new Set(pasture().meals(s,s.day).values());
     const list=(south?v.forage||[]:v.paddock?.grass||[]).filter(g=>g.ready<=s.day&&!reserved.has(g)&&
       Math.hypot(g.x-s.x*1500,g.y-s.y*1000)<=55).slice(0,Math.min(3,h.capacity-h.n));
     opt('cut','Foice · cortar '+list.length+' porções','1 vigor · capim livre próximo',
       winter(s.day)?'Capim em repouso no Gelo.':h.n>=h.capacity?'Reserva cheia.':!list.length||v.anexo?'Aproxime-se do capim maduro sem animais reservados.':s.energy<1?'Sem vigor.':'',
       ()=>{s.energy--;h.n+=list.length;for(const g of list)g.ready=s.day+2;return 'Feno guardado · '+h.n+'/'+h.capacity;});
     for(const amount of new Set([0,1,count]))opt('reserve:'+amount,'Manjedoura · '+amount+' porções','Para esta noite',amount>h.n?'Feno insuficiente.':'',()=>{h.reserved=amount;return 'Reserva atualizada.';});
     if(v.buildingLevels?.barn>=3)opt('auto','Distribuição automática · '+(h.auto?'ligada':'desligada'),'Feno, depois ração da mochila','',()=>{h.auto=!h.auto;return 'Distribuição ajustada.';});
   }
   for(const packs of [1,5,10]){
     const n=packs*5;
     opt('feed:'+packs,'Comprar '+n+' rações',n+' ouro',s.gold<n?'Ouro insuficiente.':'',()=>{s.gold-=n;const id='item_animal_feed';
       const p=globalThis.Procedencia||require('./procedencia.js');p.give(s,'bag',id,p.purchased(n,n));s.bag[id]=(s.bag[id]||0)+n;return 'Ração recebida.';});
   }
   return out;
 }
 function info(s){
   const v=s.village,h=v.hay,n=Object.keys(v.herd).filter(eligible).length,d=(s.day-1)%112;
   return ['Feno · '+h.n+'/'+h.capacity+' · Manjedoura · '+h.reserved,'Gelo · '+n+' ruminantes · '+(n?Math.floor(h.n/n):0)+' dias cobertos · faltam '+Math.max(0,n*Math.min(28,112-d)-h.n)+' porções de feno'];
 }
 function feed(s,grazed){
   const v=s.village,h=v.hay;
   if(h.last===s.day)return;
   h.last=s.day;
   if(winter(s.day-1))for(const g of [...(v.paddock?.grass||[]),...(v.forage||[])])if(g.ready>=s.day)g.ready++;
   const auto=h.auto&&v.buildingLevels?.barn>=3;
   for(const [id,a] of Object.entries(v.herd)){
     if(a.fed===s.day-1||v.pastureUntil>=s.day||grazed.has(id))continue;
     if(eligible(id)&&h.n&&(h.reserved||auto)){h.n--;if(h.reserved)h.reserved--;grazed.add(id);}
     else if((auto&&/^animal_(cow|sheep|goat|pig)/.test(id)||v.buildingLevels?.coop>=3&&/^animal_(duck|rabbit|chicken)/.test(id)&&h.autoCoop)&&s.bag.item_animal_feed){
       if(!--s.bag.item_animal_feed)delete s.bag.item_animal_feed;grazed.add(id);
     }
   }
   h.reserved=0;
 }
 const api={prepare,valid,actions,info,feed,draw};globalThis.ReservaFeno=api;if(typeof module!=='undefined')module.exports=api;
})();
