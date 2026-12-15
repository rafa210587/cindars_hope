(()=>{
 'use strict';
 const db=globalThis.AldeiaDados||require('./aldeia-dados.js'),P=globalThis.Procedencia||require('./procedencia.js');
 const machines={mayo:['Emulsor',140],butter:['Batedeira',220],cloth:['Tear',270],jam:['Tacho',180],mead:['Fermentador',320],essence:['Destilador',260],seeds:['Selecionador',160]};
 const recipes={};
 const id=name=>name.startsWith('item_')||name==='fertilizer_simple'?name:'item_artisan_'+name;
 function recipe(kind,key,title,price,inputs,qty=1,days=1,out=key){
   const output=id(out);
   db.items[output]??={name:title,value:price,stack:99};
   recipes[key]={kind,inputs,output,qty,days,title};
 }
 recipe('mayo','mayo','Maionese',21,{item_animal_egg:2},2);
 recipe('mayo','mayo_fine','Maionese fina',26,{item_animal_egg_premium:2},2);
 recipe('mayo','duck_mayo','Maionese de pato',52,{item_animal_duck_egg:1});
 recipe('butter','butter','Manteiga',54,{item_animal_cow_milk:1});
 recipe('butter','butter_fine','Manteiga fina',73,{item_animal_cow_milk_premium:1});
 recipe('cloth','wool_cloth','Tecido de lã',110,{item_animal_wool:1});
 recipe('cloth','wool_cloth_fine','Tecido fino',144,{item_animal_wool_premium:1});
 recipe('cloth','felt','Feltro',115,{item_animal_rabbit_fur:1});
 recipe('jam','apple_jam','Geleia de maçã',70,{item_fruit_apple:2});
 recipe('jam','pickle','Conserva de cenoura',46,{item_crop_carrot:2});
 recipe('mead','mead','Hidromel',105,{item_artisan_honey:2},1,2);
 recipe('essence','lunar_essence','Essência lunar',297,{item_crop_lunar_orchid:1,item_artisan_honey:1},1,2);
 recipe('essence','essence','Essência de íris',70,{item_crop_veil_iris:2});
 recipe('mill','flour','Farinha',36,{item_crop_wheat:2});
 recipe('mill','feed','Ração',1,{item_crop_wheat:1},6,1,'item_animal_feed');
 recipe('compostBin','compost','Composto vegetal',25,{},1,1,'fertilizer_simple');
 recipe('compostBin','turnip','Adubo de nabo',25,{item_material_fiber:1,item_crop_frost_turnip:1},1,1,'fertilizer_simple');
 recipe('kitchen','butter_bread','Pão amanteigado',110,{item_artisan_flour:1,item_artisan_butter:1});
 recipe('cheese','aged_cheese','Queijo maturado',175,{item_consumable_food_goat_cheese:1},1,14);
 recipe('wine','aged_wine','Vinho envelhecido',196,{item_consumable_food_vale_wine:1},1,14);
 for(const k of ['wheat','carrot','sunbell','veil_iris','frost_turnip']){
   const item='item_seed_'+k;
   recipe('seeds','seed_'+k,db.items[item]?.name||k,0,{['item_crop_'+k]:1},2,1,item);
 }
 const aliases={cheese:'Queijaria',wine:'Vinícola',mill:'Moinho',compostBin:'Composteira',kitchen:'Cozinha',cellar:'Adega'};
 function prepare(s){
   const v=s.village;v.machines??=Array(6).fill(null);v.spares??={};v.waste??=0;
 }
 function valid(v){
   if(!v.machines)return true;
   if(!Array.isArray(v.machines)||v.machines.length!==6||!v.machines.every(k=>k===null||Object.hasOwn(machines,k))||
     !Number.isInteger(v.waste)||v.waste<0||v.waste>24||!v.spares||!Object.entries(v.spares).every(([id,n])=>Object.hasOwn(machines,id)&&Number.isSafeInteger(n)&&n>=0))return false;
   return Object.entries(v.stationJobs||{}).every(([key,j])=>{
     if(!j?.recipe)return true;
     const r=recipes[j.recipe];if(!r)return false;
     const [where,i]=key.split(':');
     // O moinho antigo já descontou um trigo por lote de 15. Honrar só as encomendas pendentes.
     return Number.isInteger(j.start)&&j.start>0&&j.start+r.days===j.ready&&j.output===r.output&&(j.qty===r.qty||j.recipe==='feed'&&j.qty===15)&&
       (where==='shed'?v.machines[i]===r.kind:where==='cellar'?['wine','cheese'].includes(r.kind)&&Number(i)<(v.cellarSlots||0):r.kind===where);
   });
 }
 function actions(s){
   const v=s.village,out=[],jobs=v.stationJobs;
   const has=k=>v.homesBuilt.includes(k);
   const opt=(key,label,detail,disabled,run)=>out.push({id:'v:industry:'+key,label,detail,disabled,run});
   const unit=k=>k==='item_animal_feed'?1:db.items[k]?.value||0;
   function station(where,i,kind){
     const key=where+':'+i,j=jobs[key],label=(machines[kind]?.[0]||aliases[where])+' '+(i+1)+' · ';
     if(j){
       if(!j.recipe)return;
       opt('take:'+key,label+'recolher '+recipes[j.recipe].title,'×'+j.qty+' · pronto no dia '+j.ready,s.day<j.ready?'Faltam '+(j.ready-s.day)+' noites.':'',()=>{
         P.give(s,'bag',j.output,j.originLots);s.bag[j.output]=(s.bag[j.output]||0)+j.qty;delete jobs[key];return 'Produção recolhida.';
       });return;
     }
     for(const [code,r] of Object.entries(recipes)){
       if(where==='cellar'?!['cheese','wine'].includes(r.kind):kind!==r.kind)continue;
       const inputs=Object.entries(r.inputs),cost=inputs.reduce((n,[k,c])=>n+unit(k)*c,0);
       const needs=inputs.map(([k,n])=>n+' × '+Aldeia.label(k)).join(' + ')||'3 resíduos';
       const blocked=v.construction?.move===where?'Mudança em andamento.':code==='compost'&&v.waste<3?'Faltam resíduos.':inputs.some(([k,n])=>(s.bag[k]||0)<n)?'Requer '+needs+'.':'';
       const diff=unit(r.output)*r.qty-cost;
       const value=code==='feed'?'evita '+(r.qty*globalThis.ReservaFeno.prices[1])+' de compra avulsa · venda do trigo '+cost:'margem base '+(diff>0?'+':'')+diff;
       opt('start:'+key+':'+code,label+r.title+' ×'+r.qty,needs+' · '+r.days+' noite(s) · '+value,blocked,()=>{
         const originLots=P.derive(s,r.inputs,r.qty,unit);
         for(const [k,n] of inputs)if(!(s.bag[k]-=n))delete s.bag[k];
         if(code==='compost')v.waste-=3;
         jobs[key]={start:s.day,ready:s.day+r.days,output:r.output,qty:r.qty,recipe:code,quality:0,originLots};
         return 'Lote em andamento até o dia '+jobs[key].ready+'.';
       });
     }
   }
   if(has('shed')){
     const slot=v.machines.indexOf(null);
     if(slot>=0)for(const [kind,[name,price]] of Object.entries(machines)){
       const owned=v.spares[kind]>0;
       opt('install:'+kind,'Instalar '+name+' · '+(owned?'do armário':price+' ouro'),'Galpão · base '+(slot+1),!owned&&s.gold<price?'Ouro insuficiente.':'',()=>{
         if(owned)v.spares[kind]--;else s.gold-=price;v.machines[slot]=kind;return 'Equipamento instalado.';
       });
     }
     v.machines.forEach((kind,i)=>{
       if(!kind)return;
       station('shed',i,kind);
       if(!jobs['shed:'+i])opt('store:'+i,'Guardar '+machines[kind][0]+' '+(i+1),'Libera a base sem vender a máquina','',()=>{
         v.spares[kind]=(v.spares[kind]||0)+1;v.machines[i]=null;return 'Máquina guardada.';
       });
     });
   }
   for(const k of ['mill','compostBin','kitchen'])if(has(k))for(let i=0;i<(k==='mill'?4:1);i++)station(k,i,k);
   for(const k of ['cheese','wine'])if(v.buildingLevels[k]===3)station(k,2,k);
   for(let i=0;i<(v.cellarSlots||0);i++)station('cellar',i,'cellar');
   return out;
 }
 const info=s=>['Resíduos · '+s.village.waste+'/24 · Bases ocupadas · '+s.village.machines.filter(Boolean).length+'/6',
    'Lotes comuns e de primeira são separados. O preço de revenda respeita a origem dos ingredientes.'];
 const api={machines,recipes,prepare,actions,info,valid,recipe,drawSouth:(g,s,t)=>globalThis.ArteIndustria?.draw(g,s,t)};
 globalThis.IndustriaRural=api;if(typeof module!=='undefined')module.exports=api;
})();
