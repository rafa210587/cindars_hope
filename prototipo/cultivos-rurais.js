(()=>{
 'use strict';
 const area=p=>p.area||'farm';
 const seasons={sunbell:[0,1],veil_iris:[2],frost_turnip:[3],snow_radish:[3],winter_leek:[3],ember_berry:[3]};
 const season=d=>Math.floor((d-1)/28)%4;
 const seed='item_seed_',pumpkin=seed+'vale_pumpkin';
 const maturity=p=>p.seed&&p.age>=Aldeia.cropDays(p.seed);
 const point=(s,p)=>{if(p.zone==='free')return {x:p.x,y:p.y};const loc=(globalThis.FazendaVisual||require('./fazenda-visual.js')).location(s.village.plots.indexOf(p),s);return loc&&{x:Math.round(loc.x*1500),y:Math.round(loc.y*1000)};};
 function prepare(s){s.village.scarecrows??=[];}
 function valid(v){
   return !v.scarecrows||Array.isArray(v.scarecrows)&&v.scarecrows.every(c=>['farm','south'].includes(c?.area)&&Number.isInteger(c.x)&&Number.isInteger(c.y));
 }
 function shop(s,opt,reason,pay){
   const v=s.village;
   for(const k of Object.keys(seasons)){
     const id=seed+k,n=seasons[k].includes(season(s.day))?12:(s.day-1)%28>=25&&seasons[k].includes(season(s.day+3))?4:0;
     if(!n)continue;
     const left=n-(v.stock[id]||0),cost=AldeiaDados.items[id].value;
     opt('market:buy:'+id,Aldeia.label(id),cost+' ouro · '+left+' disponíveis',reason||(left<=0?'Esgotado.':s.gold<cost?'Ouro insuficiente.':''),()=>{
       s.gold-=cost;v.stock[id]=(v.stock[id]||0)+1;pay(s,id,1,cost);return 'Semente adquirida.';
     },null,{item:id,quantity:1,price:cost});
   }
 }
 function actions(s){
   const v=s.village,p=v.plots[v.index],out=[];
   function opt(key,label,detail,disabled,run){out.push({id:'v:crops:'+key,label,detail,disabled,run});}
   const spend=(id,n)=>{if(!(s.bag[id]-=n))delete s.bag[id];};
   const wood='item_material_wood',fiber='item_material_fiber';
   if(p?.seed&&!p.fert&&!p.mulch&&!p.mulched&&!maturity(p))
     opt('mulch','Cobrir com palha · canteiro '+(v.index+1),'1 fibra · retém uma rega',!s.bag[fiber]?'Sem fibra.':'',()=>{spend(fiber,1);p.mulch=true;return 'Cobertura aplicada.';});
   if(p?.seed===seed+'brigandini_grape'&&!p.trellis)opt('trellis','Instalar treliça','2 madeiras · primeira rebrota antecipada',(s.bag[wood]||0)<2?'Faltam madeiras.':'',()=>{spend(wood,2);p.trellis=true;return 'Treliça instalada.';});
   const land=globalThis.TerrenoLivre||require('./terreno-livre.js');
   const here=v.farmArea||'farm',center=here==='south'?ValeSul.grid(s.x*1500,s.y*1000):land.grid(s.x*1500,s.y*1000);
   const near=(a)=>Math.hypot(a.x-s.x*1500,a.y-s.y*1000)<48;
   const empty=land.openSoil(s,center.x,center.y)&&!v.scarecrows.some(a=>a.area===here&&a.x===center.x&&a.y===center.y);
   opt('guard','Montar espantalho','6 madeiras e 2 fibras · proteção 7 × 7',!empty||v.anexo?'Procure uma clareira.':(s.bag[wood]||0)<6||(s.bag[fiber]||0)<2?'Faltam materiais.':'',()=>{
     spend(wood,6);spend(fiber,2);v.scarecrows.push({...center,area:here});return 'Espantalho instalado.';
   });
   const target=v.plots.find(a=>a.birds>=s.day);
   if(target)opt('shoo','Espantar pássaros · canteiro '+(v.plots.indexOf(target)+1),'Antes das 17h do dia '+target.birds,s.day===target.birds&&s.hour>=17?'Tarde demais.':'',()=>{delete target.birds;return 'Bando afastado.';});
   const nearPlots=v.plots.filter(a=>a.zone==='free'&&area(a)===here&&a.seed===pumpkin&&maturity(a)&&!a.fert&&!a.mutation);
   for(const a of nearPlots.filter(near)){
     const group=nearPlots.filter(b=>Math.abs(b.x-a.x)<=32&&Math.abs(b.y-a.y)<=24);
     if(group.length!==9||group.some(b=>b.giant!=null)&&a.giantCenter!==true)continue;
     if(a.giant==null)opt('giant:'+a.x+':'+a.y,'Cultivar abóbora gigante','9 abóboras · duas noites regadas',season(s.day)!==2||(s.day-1)%28>25?'Reserve duas noites no Véu.':'',()=>{
       for(const b of group){b.giant=0;b.giantId=here+':'+a.x+':'+a.y;}a.giantCenter=true;return 'Grupo reservado.';
     });
     else if(a.giant>=2)opt('split:'+a.x+':'+a.y,'Abrir com machado','21 abóboras · 6 vigor',s.energy<6?'Vigor insuficiente.':'',()=>{
       s.energy-=6;const id='item_crop_vale_pumpkin';s.bag[id]=(s.bag[id]||0)+21;
       for(const b of group){Object.assign(b,{age:0,seed:null,watered:false});clearGroup(b);}return '21 abóboras colhidas.';
     });
   }
   return out;
 }
 function clearGroup(p){delete p.giant;delete p.giantId;delete p.giantCenter;}
 function protectedBy(v,p,s){
   const pos=point(s,p);
   return pos&&v.scarecrows.some(a=>area(a)===area(p)&&Math.abs(a.x-pos.x)<=96&&Math.abs(a.y-pos.y)<=72);
 }
 function closing(s){
   const v=s.village;
   for(const p of v.plots){
     if(p.birds===s.day){if(!protectedBy(v,p,s))p.pecked=true;delete p.birds;}
     if(p.giantCenter&&p.giant<2){
       const group=v.plots.filter(b=>b.giantId===p.giantId);
       if(group.length===9&&group.every(b=>b.watered))for(const b of group)b.giant++;
       if(s.day%28===0&&p.giant<2)group.forEach(clearGroup);
     }
   }
 }
 function dawn(s){
   const v=s.village;
   if(s.day<14||season(s.day)===3||![6,20].includes((s.day-1)%28+1))return;
   const target=v.plots.filter(p=>maturity(p)&&!p.giantId&&p.zone!=='greenhouse'&&!/iris|sunbell|orchid/.test(p.seed)&&!protectedBy(v,p,s))
     .sort((a,b)=>value(a)-value(b)||area(a).localeCompare(area(b))||a.y-b.y||a.x-b.x)[0];
   function value(p){return AldeiaDados.items[p.seed.replace('_seed_','_crop_')].value;}
   if(target)target.birds=s.day+1;
 }
 // Raízes presas à terra, folhas ao vento e frutos balançando com cada galho.
 function winterCrop(rect,key,age,t,phase){
   const radish=key==='snow_radish',leek=key==='winter_leek';
   const progress=Math.min(1,age/Aldeia.cropDays(seed+key));
   const ripe=progress===1;
   for(const side of [-1,1]){
     const x=side*5,y=side*2;
     const wind=Math.round(Math.sin(t*2.1+phase+side*.46));
     rect('#49302d',x-5,y,10,2);
     if(!age){
       rect('#856048',x-3,y-1,6,2);rect('#e6b774',x-1,y-2,2,2);
       continue;
     }
     const height=3+Math.round((leek?18:radish?10:20)*progress);
     const top=y-height;
     rect('#1a3940',x-2,top+2,4,height-1);
     rect('#508571',x-1,top+1,2,height-1);
     for(const d of [-1,1]){
       const length=Math.max(2,Math.round(height*(leek?.58:.38)));
       for(let j=0;j<length;j++){
         const u=x+d*Math.round((leek?.44:.9)*j)+Math.round(wind*j/length);
         const v=top+length-j+(d===side?2:0);
         rect('#193740',u-2,v-1,5,3);
         rect(d===side?'#418073':'#6da462',u-1,v-1,3,2);
         if(j===length-1)rect(ripe?'#d6f8cf':'#b6e28d',u-1,v-1,3);
       }
     }
     if(leek){
       const n=Math.floor(height*.45);
       rect('#36494c',x-3,y-n,6,n+2);rect('#a0c7a0',x-2,y-n-1,4,n+2);
       rect('#f9f3d9',x-2,y-n+2,2,n-1);
       if(ripe){rect('#3e8076',x+wind-1,top-2,2,7);rect('#a4d7c6',x+wind-1,top-2);}
     }else if(radish&&progress>=.5){
       const r=ripe?5:3;
       rect('#50203f',x-r+1,y-r-2,r*2-2,r+4);
       rect('#50203f',x-r,y-r,2*r,r+1);
       rect('#c13756',x-r+1,y-r,2*r-2,r);
       rect('#ff6976',x-r+2,y-r-1,r+1,3);rect('#ffe0b6',x-2,y-r,2);
       rect('#f6ede2',x-2,y,4,2);rect('#dbbfc4',x,y+2,1,2);
     }else if(!radish&&progress>=.625){
       const u=x+wind,v=top+4;
       for(const [dx,dy] of [[-3,1],[2,0],[0,4]]){
         rect('#44233a',u+dx-2,v+dy-2,5,5);
         rect(ripe?'#db442a':'#cc92a1',u+dx-1,v+dy-2,3,4);
         rect(ripe?'#ff993b':'#fff4dd',u+dx-1,v+dy-1,3,2);
         if(ripe)rect('#fff4a6',u+dx-1,v+dy-1,2);
       }
       if(ripe&&Math.sin(t*3+phase+side)>.8){
         rect('#fff4ba',u+2,v-5,3);rect('#fff4ba',u+3,v-6,1,3);
       }
     }
   }
 }
 function drawCrop(g,p,x,y,t){
   if(!p.seed)return;
   if(p.seed==='item_seed_lunar_orchid'&&globalThis.ArteLunar)return ArteLunar.orchid(g,p,x,y,t);
   const age=p.age+(p.progress||0)/100;
   const key=p.seed.slice(10),f=maturity(p),h=f?15:Math.floor(12*age/Aldeia.cropDays(p.seed));
   const rect=(c,u,v,w=1,l=1)=>{g.fillStyle=c;g.fillRect(Math.round(x+u),Math.round(y+v),w,l);};
   if(p.trellis)for(const a of [-9,8]){rect('#592b1b',a,-17,3,21);rect('#e1ac69',a,-17,1,20);rect('#92532b',-9,a-8,19,2);}
   if(p.mulch)for(let i=0;i<8;i++)rect('#e9c47b',-11+3*i,4+i%3,3,1);
   if(p.birds){rect('#342738',-2,-29,5,6);rect('#ffe197',0,-28,1,3);rect('#fff2ba',0,-24);}
   if(p.giantCenter){for(let j=-2;j<=2;j++){const d=16-Math.abs(j)*3;rect('#77341d',j*10-7,-d,15,2*d);rect('#eb7922',j*10-6,1-d,12,2*d-2);rect('#ffbc39',j*10-4,3-d,3,d);}rect('#5e7e28',-3,-21,6,10);return;}
   if(key==='snow_radish'||key==='winter_leek'||key==='ember_berry')return winterCrop(rect,key,age,t,x*.03+y*.05);
   if(!seasons[key]&&key!=='lunar_orchid'||!age)return;
   for(const a of [-7,1,8]){
     const k=a+Math.round(Math.sin(t*2+a)),z=-h+(a===1?-2:1);
     rect('#254b28',a,z,2,h);rect('#75a131',a-3,z+5,4,2);rect('#a9c954',a+1,z+2,4,2);
     if(!f)continue;
     if(key==='frost_turnip'){rect('#9267a0',a-3,-5,7,6);rect('#ffefd3',a-2,-3,5,5);rect('#f0dcbc',a,2);continue;}
     const iris=key==='veil_iris',c=iris?'#8754b6':key==='sunbell'?'#f69220':'#5394eb';
     rect('#472836',k-3,z-2,7,6);rect(c,k-4,z-1,9,4);rect(c,k-2,z-3,5,8);rect(iris?'#d7a4fb':'#ffe58a',k-2,z-3,4,2);rect('#fff4bb',k-1,z,3,2);
   }
 }
 function draw(g,s,t){
   for(const p of s.village.scarecrows||[]){
     if(p.area!==s.village.farmArea)continue;
     g.save();g.translate(p.x,p.y);
     for(const [c,x,y,w,h] of [['#633920',-2,-26,4,29],['#864427',-14,-20,29,3],['#285968',-6,-22,13,16],['#b85b35',-12,-21,25,5],['#ecb861',-5,-31,11,10],['#362536',-3,-26,2,2],['#362536',2,-26,2,2],['#916036',-9,-32,19,3],['#dd9d41',-5,-37,11,5]]){g.fillStyle=c;g.fillRect(x,y,w,h);}
     g.fillStyle='#e88948';g.fillRect(5,-22,9,3+Math.round(Math.sin(t*4)));g.restore();
   }
 }
 const api={prepare,valid,shop,actions,closing,dawn,drawFarm:draw,drawSouth:draw,drawCrop};
 globalThis.CultivosRurais=api;if(typeof module!=='undefined')module.exports=api;
})();
