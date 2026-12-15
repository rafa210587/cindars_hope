(()=>{
 'use strict';
 const seed='item_seed_lunar_orchid',flower='item_crop_lunar_orchid',essence='item_artisan_lunar_essence';
 const silver='item_material_silver_ore',crystal='item_material_arcane_crystal',water='item_material_water';
 const P=globalThis.Procedencia||require('./procedencia.js'),tools=['water','hoe','axe'],names={water:'Orvalho',hoe:'Sulco leve',axe:'Fibra viva'};
 const growing=d=>[1,2].includes(Math.floor((d-1)/28)%4);
 const plots=v=>v.plots.filter(p=>p.seed===seed);
 const visual=()=>globalThis.FazendaVisual||require('./fazenda-visual.js');
 const land=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
 function prepare(s){
   const v=s.village;
   v.lunar??={lens:null,order:null,unlocked:[],active:'',lastSwap:0,used:0,moth:null,harvestCount:0,week:0,seeds:0,tea:0,drank:0};
 }
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 function valid(v){
   const l=v.lunar;if(l===undefined)return true;
   if(!l||![l.used,l.lastSwap,l.harvestCount,l.week,l.seeds,l.tea,l.drank].every(nat)||l.seeds>4||!Array.isArray(l.unlocked)||!l.unlocked.every(k=>tools.includes(k))||l.active&&!l.unlocked.includes(l.active))return false;
   if(l.order&&(!nat(l.order.ready)||l.lens||v.tools?.order))return false;
   if(l.moth&&(!nat(l.moth.bond)||!nat(l.moth.pet)||l.moth.bond>100||l.harvestCount<4))return false;
   const p=l.lens;
   if(p&&(p.area==='greenhouse'?![0,1,2].includes(p.room)||p.room>=(v.buildingLevels?.greenhouse||1):!['farm','south'].includes(p.area)||!nat(p.x)||!nat(p.y)||p.x>1500||p.y>1000))return false;
   return plots(v).every(a=>p&&nat(a.age)&&a.age<=6&&nat(a.bloom)&&(!a.bloom||a.bloom%7===0&&a.bloom<=v.lastDay&&a.age===6)&&!a.fert);
 }
 function nextBloom(day,age=0,indoors=true,progress=0){
   let units=age*100+progress;
   for(let i=0;i<120;i++,day++){
     if(!indoors&&!growing(day))continue;
     if(units>=600&&day%7===0)return day;
     units+=(globalThis.CicloLunar||require('./ciclo-lunar.js')).advance(day+1,indoors);
   }
   return null;
 }
 function check(s,closing=false){
   if(s.day%7||!closing&&s.hour<18)return;
   for(const p of plots(s.village))if(!p.bloom&&p.age>=6&&(p.zone==='greenhouse'||growing(s.day)))p.bloom=s.day;
 }
 function lensCells(l){
   if(!l)return [];
   if(l.area==='greenhouse')return Array.from({length:8},(_,i)=>({slot:8*l.room+i}));
   return Array.from({length:25},(_,i)=>({x:l.x+(i%5-2)*32,y:l.y+(Math.floor(i/5)-2)*24}));
 }
 function occupied(v,x,y){
   const l=v.lunar?.lens;return !!l&&l.area===v.farmArea&&l.x===x&&l.y===y;
 }
 function reason(s,p){
   const v=s.village,l=v.lunar.lens;
   if(!l)return 'Instale a lente lunar.';
   if(p.zone==='greenhouse')return l.area==='greenhouse'&&lensCells(l).some(c=>c.slot===p.slot)?'':'Vaso fora da luz lunar.';
   const pos=p.zone==='free'?p:visual().location(v.plots.indexOf(p),s);
   const x=p.zone==='free'?p.x:pos?.x*1500,y=p.zone==='free'?p.y:pos?.y*1000;
   return l.area===(p.area||'farm')&&Math.abs(x-l.x)<=64&&Math.abs(y-l.y)<=48?'':'Fora da cobertura 5 × 5.';
 }
 function use(s,id,n=1){P.take(s,'bag',id,n);if(!(s.bag[id]-=n))delete s.bag[id];}
 function bonusFor(v,key,day){return v.lunar?.active===key&&v.tools[key]>=4&&v.lunar.used!==day;}
 function bonusAxe(s){
   const v=s.village;if(!bonusFor(v,'axe',s.day))return;
   v.lunar.used=s.day;s.bag.item_material_fiber=(s.bag.item_material_fiber||0)+1;
 }
 function dawn(s){
   const v=s.village,l=v.lunar;
   if(l.order&&l.order.ready<=s.day){l.order=null;l.lens={area:'greenhouse',room:0};}
   if(bonusFor(v,'water',s.day)&&v.water<GestaoFazenda.capacity(v)){
     v.water=Math.min(v.water+5,GestaoFazenda.capacity(v));l.used=s.day;
   }
 }
 function quoteLens(s,craft){
   const v=s.village,l=v.lunar,gold=craft?80:240;
   const reason=!v.homesBuilt.includes('greenhouse')?'Construa a estufa.':l.lens?'Lente instalada.':l.order||v.tools.order?'Ferraria ocupada.':s.gold<gold?'Ouro insuficiente.':craft&&(!s.bag[silver]||!s.bag[crystal])?'Falta prata ou cristal arcano.':'';
   return {gold,reason};
 }
 function actions(s){
   const v=s.village,l=v.lunar,out=[],week=Math.ceil(s.day/7),stock=4-(week===l.week?l.seeds:0);
   const opt=(key,label,detail,disabled,run)=>out.push({id:'v:lunar:'+key,label,detail,disabled,run});
   if(l.tea){
     const max=s.adv&&globalThis.Aventura?Aventura.limits(s).energy:100;
     opt('drink','Beber infusão ×'+l.tea,'Recupera até 15 de vigor',l.drank===s.day?'Já bebeu hoje.':s.energy>=max?'Vigor cheio.':s.adv?.dead?'Retorne primeiro.':'',()=>{
       l.tea--;l.drank=s.day;s.energy=Math.min(max,s.energy+15);return 'Infusão consumida.';
     });
   }
   if(s.scene!=='farm')return out;
   for(const k of Object.keys(s.bag)){
     if(!/^item_crop_.*_senya[123]$/.test(k))continue;
     const n=1+Number(k.at(-1));
     opt('infuse:'+k,'Infusão de Senya ×'+n,Aldeia.label(k)+' ×1 e água ×1',!s.bag[water]?'Falta água.':'',()=>{
       use(s,k);use(s,water);l.tea+=n;return 'Infusões guardadas.';
     });
   }
   if(!l.lens){
     for(const craft of [false,true]){
       const q=quoteLens(s,craft);
       opt(craft?'craft':'buy',craft?'Dagna · fabricar lente':'Dagna · encomendar lente',q.gold+' ouro'+(craft?' + 1 prata + 1 cristal':'')+' · 1 noite · 8 vasos da entrada',q.reason,()=>{
         s.gold-=q.gold;if(craft){use(s,silver);use(s,crystal);}l.order={ready:s.day+1};return 'Lente em montagem.';
       });
     }
     return out;
   }
   opt('seed','Maelor · semente de orquídea','36 ouro · '+stock+' restantes · 6 regas · pico previsto D'+nextBloom(s.day,0,l.lens.area==='greenhouse'),!stock?'Volte na próxima semana.':s.gold<36?'Falta ouro.':'',()=>{
     s.gold-=36;l.week=week;l.seeds=5-stock;P.give(s,'bag',seed,P.purchased(1,36));s.bag[seed]=(s.bag[seed]||0)+1;return 'Semente guardada.';
   });
   const block=plots(v).length?'Colha as orquídeas antes de mover a lente.':'';
   for(let room=0;room<(v.buildingLevels.greenhouse||1);room++)
     opt('room:'+room,'Instalar na estufa · sala '+(room+1),room===2?'8 primeiros vasos':'8 vasos',block,()=>{l.lens={area:'greenhouse',room};return 'Lente instalada.';});
   const grid=v.farmArea==='south'?ValeSul.grid:land().grid,target=grid(s.x*1500,s.y*1000);
   opt('place','Suporte aos seus pés','Luz 5 × 5 · Brasa e Véu',block||(v.anexo||visual().room(s)||!land().openSoil(s,target.x,target.y)?'Escolha solo livre no exterior.':''),()=>{
     l.lens={area:v.farmArea,...target};return 'Suporte instalado.';
   });
   for(const k of tools){
     const known=l.unlocked.includes(k),own=s.bag[essence]&&!P.restricted(P.quote(s,'bag',essence,1,1).lots[0]);
     opt('enchant:'+k,names[k]+' · '+({hoe:'Enxada',water:'Regador',axe:'Machado'})[k],(known?'Troca gratuita':'600 ouro + essência lunar própria')+' · '+({hoe:'−2 vigor em 9+ alvos',water:'+5 cargas ao amanhecer',axe:'+1 fibra no primeiro corte'})[k],
       v.tools[k]!==4?'Requer cristal.':l.active===k?'Ativa.':l.lastSwap===s.day||l.work===s.day||s.hour>9?'Troque no início do dia.':!known&&(!own||s.gold<600)?'Falta ouro ou essência própria.':'',()=>{
         if(!known){use(s,essence);s.gold-=600;l.unlocked.push(k);}l.active=k;l.lastSwap=s.day;return 'Inscrição ativada.';
       });
   }
   if(!l.moth)opt('adopt','Eiran · mariposa-lanterna','320 ouro · guia noturna',l.harvestCount<4?'Colha quatro flores.':s.gold<320?'Falta ouro.':'',()=>{
     l.moth={bond:0,pet:0};s.gold-=320;return 'A mariposa encontrou um lar.';
   });
   else opt('pet','Afagar a mariposa','Vínculo '+l.moth.bond+'/100',l.moth.pet===s.day?'Já recebeu carinho.':'',()=>{l.moth.pet=s.day;l.moth.bond=Math.min(100,l.moth.bond+1);return 'Ela agita as asas.';});
   opt('brew','Infusão lunar','1 flor (225 ouro) + 1 medida do cantil',!v.homesBuilt.includes('kitchen')||visual().room(s)!=='farmhouse'?'Use a cozinha de casa.':!s.bag[flower]||!s.bag[water]?'Falta flor ou água.':'',()=>{
     use(s,flower);use(s,water);l.tea++;return 'Infusão guardada.';
   });
   return out;
 }
 function info(s){
   const l=s.village.lunar;
   return ['Orquídea lunar · '+l.harvestCount+' colhidas · '+(l.lens?l.lens.area==='greenhouse'?'estufa '+(l.lens.room+1):'suporte exterior':l.order?'entrega D'+l.order.ready:'lente em Dagna'),
   'Picos às 18h nos dias 7, 14, 21 e 28. Sem bônus de adubo. Venda por 225 ou destile com mel.',
   'Prata · 26–70 · picareta 3. Cristal arcano · a partir de 56 · picareta 4. Sem garantia de veio.',
   ...plots(s.village).map(p=>p.bloom?'Flor aberta · D'+p.bloom:p.age+'/6 · próximo pico D'+nextBloom(s.day,p.age,p.zone==='greenhouse',p.progress))];
 }
 const draw=(g,s,t)=>globalThis.ArteLunar?.draw(g,s,t);
 const api={seed,prepare,valid,check,dawn,actions,info,reason,occupied,lensCells,nextBloom,bonusFor,bonusAxe,quoteLens,drawFarm:draw,drawSouth:draw};
 globalThis.AgriculturaLunar=api;if(typeof module!=='undefined')module.exports=api;
})();
