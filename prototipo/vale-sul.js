/* Exterior adicional. Os endereços usam o mesmo referencial da sede. */
(()=>{
 'use strict';
 const bases=[
  ['mill','Moinho',2,2,4,4,'industry'],['shed','Galpão',8,2,6,5,'industry'],
  ['stable','Estábulo',18,2,5,4,'south'],['pond','Viveiro',24,2,6,4,'pond'],
  ['southWell','Poço do vale',10,13,1,1,'well'],['compostBin','Composteira',12,11,2,1,'industry'],
  ...[1,2,3,4].map(n=>['apiary#'+n,'Colmeia '+n,n+1,11,1,1,'orchard'])
 ];
 const annexes=[['cheese','Queijaria',0,0,4,5,'anexo:cheese'],['wine','Vinícola',0,0,4,5,'anexo:wine']];
 const point=(c,r)=>({x:c*32+16,y:r*24+12});
 const grid=(x,y)=>point(Math.floor(x/32),Math.floor(y/24));
 const world=({x,y})=>({x:x/1500,y:y/1000});
 const active=s=>s?.scene==='farm'&&!s.village?.anexo&&s.village?.farmArea==='south';
 const forage=(c,r)=>c>=19&&c<=26&&r>=11&&r<=14;
 const grassNights=day=>(globalThis.Pastagem||require('./pastagem.js')).nights(day);
 const road=(c,r)=>c===15||c===16||r===8||r===9||r===16||r===17;
 const terrace=(c,r)=>c>=18&&c<=29&&r>=18&&r<=22;
 const built=(v,id)=>id==='southWell'||v.buildingLevels?.[id]>0||v.homesBuilt?.includes(id);
 const contains=(l,c,r)=>c>=l.c&&c<l.c+l.w&&r>=l.r&&r<l.r+l.h;
 const splitLogs=new WeakMap();
 const logs=[[7,12],[28,13],[13,20]];
 const mounted=new WeakSet();
 function lots(v){
   return bases.concat(annexes.filter(([id])=>v.layout?.[id])).map(([id,name,c,r,w,h,area])=>{
     const moved=v.layout?.[id];
     if(Number.isInteger(moved?.c)&&Number.isInteger(moved.r)){c=moved.c;r=moved.r;}
     return {id,name,c,r,w,h,area,built:!!built(v,id),door:point(c+Math.floor((w-(area.startsWith('anexo:')?0:1))/2),r+h)};
   });
 }
 function prepare(s){
   const v=s.village;
   v.farmArea??='farm';v.forage??=[];v.logCuts??=[0,0,0];v.rideDay??=0;
 }
 function valid(v){
   const seen=new Set();
   return (!v.farmArea||['farm','south'].includes(v.farmArea))&&(!v.forage||Array.isArray(v.forage)&&v.forage.every(p=>{
     if(!p||!Number.isSafeInteger(p.ready)||p.ready<1||p.x%32!==16||p.y%24!==12||!forage(p.x>>5,Math.floor(p.y/24))||seen.has(p.x+1024*p.y))return false;
     seen.add(p.x+1024*p.y);return true;
   }))&&(!v.logCuts||Array.isArray(v.logCuts)&&v.logCuts.length===3&&v.logCuts.every(n=>[0,1,2].includes(n)));
 }
 function gridBlocked(v,c,r,all){
   return (terrace(c,r)&&!built(v,'southTerrace'))||all.some(l=>contains(l,c,r))||
     logs.some(([x,y],i)=>x===c&&y===r&&v.logCuts?.[i]!==2);
 }
 function open(s,x,y){
   const c=Math.floor(x/32),r=Math.floor(y/24),all=lots(s.village);
   return c>=1&&c<=30&&r>=1&&r<=22&&!globalThis.PaisagismoRural?.occupied(s.village,x,y,'south')&&!gridBlocked(s.village,c,r,all)&&!globalThis.MudancasRurais?.reserved(s.village,x,y)&&!globalThis.PomarRural?.occupied(s.village,x,y,'south')&&!road(c,r)&&!forage(c,r)&&
     !all.some(l=>r===l.r+l.h&&c>=l.c&&c<l.c+l.w);
 }
 function snapshot(v,ignore){
   const blocked=new Set();
   for(const l of lots(v))if(l.id!==ignore)for(let y=l.r;y<l.r+l.h;y++)for(let x=l.c;x<l.c+l.w;x++)blocked.add(x+y*32);
   if(!built(v,'southTerrace'))for(let y=18;y<=22;y++)for(let x=18;x<=29;x++)blocked.add(x+32*y);
   logs.forEach(([x,y],i)=>{if(v.logCuts?.[i]!==2)blocked.add(x+32*y);});
   if(globalThis.PomarRural)for(let c=0;c<32;c++)for(let r=0;r<24;r++){
     const p=point(c,r);if(PomarRural.occupied(v,p.x,p.y,'south'))blocked.add(c+r*32);
   }
   for(const d of v.landscape||[])if(d.area==='south'&&!['path','board','stone'].includes(d.kind)&&!(d.kind==='gate'&&d.open)){
     const cells=d.kind==='tree'?[d]:globalThis.PaisagismoRural?.cells(d)||[d];
     for(const p of cells)blocked.add(Math.floor(p.x/32)+32*Math.floor(p.y/24));
   }
   return blocked;
 }
 function free(blocked,x,y){
   x*=1500;y*=1000;
   if(x<16||x>1008||y<10||y>568)return false;
   for(const i of [-4,4])for(const j of [-3,3])if(blocked.has(Math.floor((x+i)/32)+32*Math.floor((y+j)/24)))return false;
   return true;
 }
 function revision(v){return [JSON.stringify(v.landscape),JSON.stringify(v.layout),JSON.stringify(v.fruitTrees),v.logCuts?.join(),built(v,'southTerrace')].join(':');}
 const atWell=s=>active(s)&&Math.hypot(s.x*1500-336,s.y*1000-348)<38&&s.y*1000>=336;
 const gate=s=>active(s)?{area:'farmGate',label:'Voltar à sede',...world(point(15,0))}:
   {area:'southGate',label:'Estrada · Vale Sul',x:688/1500,y:.752};
 function cross(s){
   const p=gate(s);if(s.scene!=='farm'||s.village.anexo||Math.hypot((s.x-p.x)*1500,(s.y-p.y)*1000)>35)return false;
   const returning=active(s);
   s.village.farmArea=returning?'farm':'south';
   Object.assign(s,returning?{x:688/1500,y:.745}:world(point(15,1)));
   return true;
 }
 function spots(s){
   return [gate(s),...lots(s.village).map(p=>({...world(p.door),area:p.built&&
     (p.area==='well'||p.area.startsWith('anexo:')||globalThis.GestaoFazenda?.modules[p.area])?p.area:'projects',label:p.name+(p.built?'':' · projeto'),lot:p.id})),
     {...world(point(22,12)),area:'south',label:'Campo de forragem'}];
 }
 function target(s,x,y){
   const l=lots(s.village).find(l=>contains(l,Math.floor(x/32),Math.floor(y/24)));
   if(l)return spots(s).find(p=>p.lot===l.id);
 }
 function riding(s){return s.scene==='farm'&&!s.village?.anexo&&mounted.has(s.village);}
 function dismount(s){mounted.delete(s.village);}
 function dawn(s){dismount(s);}
 function nearStable(s){
   const door=lots(s.village).find(l=>l.id==='stable').door;
   return active(s)&&Math.hypot(s.x*1500-door.x,s.y*1000-door.y)<=42;
 }
 function actions(s){
   const v=s.village,out=[],feed='item_animal_feed',fed=v.rideDay===s.day;
   if(riding(s))out.push({id:'v:south:off',label:'Desmontar',detail:'Retornar a pé',disabled:'',run(){dismount(s);return 'Cavalo devolvido ao estábulo.';}});
   else out.push({id:'v:south:ride',label:'Selar o cavalo',detail:'+30% de velocidade · '+(fed?'alimentado':'1 ração hoje'),
     disabled:!built(v,'stable')?'Construa o estábulo.':!nearStable(s)?'Aproxime-se da sela no Vale Sul.':!fed&&!s.bag[feed]?'Falta ração.':'',
     run(){if(!fed){if(!--s.bag[feed])delete s.bag[feed];v.rideDay=s.day;}mounted.add(v);return 'A cavalo · +30% de velocidade.';}});
   if(active(s)){
     const p=grid(s.x*1500,s.y*1000),q=field(s,p.x,p.y);
     out.push({id:'v:south:sow',label:'Semear forragem',detail:'2 vigor · 2 noites',disabled:q.reason,run:()=>{s.energy-=2;return apply(s,q);}});
     const cut=globalThis.ReservaFeno?.actions(s).find(a=>a.id==='v:hay:cut');
     if(cut)out.push({...cut,id:'v:south:cut'});
   }
   return out;
 }
 function info(s){return ['Vale Sul · estrada gratuita ao sul do celeiro','Campo de feno a leste · '+s.village.forage.length+'/32 semeados. Use capim e foice.'];}
 function field(s,x,y){
   const v=s.village;
   return {x,y,field:true,energy:2,detail:grassNights(s.day)===1?'Alihana · semeie forragem para amanhã.':'Semear forragem',reason:!forage(x>>5,Math.floor(y/24))?'Use o campo de forragem a leste.':
    v.forage.some(p=>p.x===x&&p.y===y)?'Já semeado.':(s.day-1)%112>=84?'Capim dormente no Gelo.':s.energy<2?'Sem vigor.':''};
 }
 function chop(s,x,y){
   const v=s.village,i=logs.findIndex(([c,r])=>point(c,r).x===x&&point(c,r).y===y),tier=v.tools.axe;
   const hits=tier>=3?2:1,finish=v.logCuts[i]+hits>=2;
   const full=finish&&(globalThis.Mochila||require('./mochila.js')).roomFor(s,'item_material_wood')<6;
   const toChest=full&&tier===4&&(v.chest.item_material_wood||Object.keys(v.chest).length<(globalThis.BauPilhas||require('./bau-pilhas.js')).capacity(s));
   return {x,y,log:i,hits,finish,toChest,energy:tier>=3?3:4,detail:finish?'Cortar tronco · 6 madeiras':'Desbastar tronco · 1º golpe',
     reason:i<0||v.logCuts[i]===2?'Mire no tronco.':tier<2?'Requer machado de ferro.':full&&!toChest?'Libere espaço para 6 madeiras.':''};
 }
 function apply(s,q,addWood){
   const v=s.village;
   if(q.field){v.forage.push({x:q.x,y:q.y,ready:s.day+grassNights(s.day)});return 'Capim semeado.';}
   v.logCuts[q.log]=q.finish?2:1;
   if(q.finish){
     splitLogs.set(v,{i:q.log,start:performance.now()/1000,dir:s.x*1500>q.x?-1:1,count:6});
     if(q.toChest){v.chest.item_material_wood=(v.chest.item_material_wood||0)+6;(globalThis.Procedencia||require('./procedencia.js')).changed(v.chest,'item_material_wood');}
     else addWood(6);
   }
   return q.finish?'Tronco removido · 6 madeiras.':'Mais um golpe para cortar o tronco.';
 }
 const box=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
 const edge='#412d26',oak='#85502d',sun='#f6c86a',cream='#fff1bd';
 function ellipse(g,c,x,y,w,h){
   for(let j=-h;j<=h;j++){const half=Math.round(w*Math.sqrt(1-(j/h)**2));box(g,c,x-half,y+j,half*2+1,1);}
 }
 let floorCache,painting,pending=false;
 function* paintFloor(){
   const cv=document.createElement('canvas');cv.width=1024;cv.height=576;
   const g=cv.getContext('2d',{willReadFrequently:true});let seed=78153;
   const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647);};
   box(g,'#98af49',0,0,1024,576);
   for(let i=0;i<4400;i++){if(!(i%128))yield;ellipse(g,['#a8b958','#8da741','#8da943','#96ae49'][rand(4)],rand(1024),rand(576),3+rand(24),2+rand(8));}
   for(let i=0;i<20600;i++){
     if(!(i%256))yield;
     const x=rand(1024),y=rand(576),h=rand(4)+1;
     box(g,'#779238',x,y,2+rand(4),1);box(g,'#a4bd4e',x,y-h,1,h);box(g,'#bace56',x+2,y-h+1,1,h);
     if(!rand(34)){box(g,rand(2)?cream:'#e6b3c6',x-1,y-h,3,2);box(g,'#eba936',x,y-h,1,1);}
   }
   for(const [x,y,w,h] of [[480,0,64,576],[0,192,1024,48],[0,384,1024,48]]){
     box(g,'#ae824a',x,y,w,h);box(g,'#cca55d',x+2,y+2,w-4,h-4);
     for(let i=0;i<2000;i++){
       if(!(i%256))yield;
       const a=x+rand(w),b=y+rand(h);box(g,rand(2)?'#e8c478':'#be8e4d',a,b,rand(6)+1,1+rand(2));
       if(rand(7)===0){box(g,'#a78351',a,b,4,2);box(g,'#edd79c',a,b,3,1);}
     }
     for(let i=0;i<(x?576:1024);i++)for(const sign of [-1,1]){
       const a=x?x+(sign>0?w:0):i,b=x?i:y+(sign>0?h:0),size=rand(7)+1;
       const grass=rand(2)?'#809c3d':'#99ae42';
       if(x)box(g,grass,a+sign*(rand(4)-4),b,size,2);
       else box(g,grass,a,b+sign*(rand(4)-4),2,size);
       if(!rand(3))box(g,'#d5d55a',a,b,1,3);
     }
   }
   for(let y=0;y<576;y+=8)for(let x=0;x<1024;x+=8){
     if(!x)yield;
     if(road(x>>5,Math.floor(y/24)))continue;
     if(x>8&&x<1010&&y>12&&y<558)continue;
     const r=7+rand(8);ellipse(g,'#385128',x,y,r,8);ellipse(g,'#527932',x,y-5,r-1,7);
     ellipse(g,'#779b3b',x-1,y-8,r-2,5);box(g,'#adc949',x-4,y-11,5,2);
   }
   floorCache=cv;
 }
 // O desenho usa a mesma semente e ordem nos dois caminhos. Se o jogador
 // cruzar antes do fim, conclui apenas os lotes que ainda faltam.
 function floor(){
   painting??=paintFloor();
   while(!floorCache)painting.next();
   return floorCache;
 }
 function warmFloor(s){
   if(pending||floorCache||!globalThis.requestIdleCallback)return;
   pending=true;
   painting??=paintFloor();
   const step=deadline=>{
     const end=performance.now()+2;
     while(!floorCache&&deadline.timeRemaining()>2&&performance.now()<end)painting.next();
     if(!floorCache)requestIdleCallback(step);
     else requestIdleCallback(()=>globalThis.AtmosferaRural?.terrain(s,floorCache));
   };
   requestIdleCallback(step);
 }
 function horse(g,x,y,t,walk=false,facing='right'){
   g.save();g.translate(Math.round(x),Math.round(y));if(facing.includes('left'))g.scale(-1,1);
   const step=walk?Math.sin(t*14):0;
   ellipse(g,'#342c235e',0,0,16,3);
   for(let i=0;i<4;i++){
     const dx=(i%2?7:-8)+(i<2?-2:2),dy=(i===0||i===3?1:-1)*step;
     box(g,edge,dx+dy*2,-9,4,9-Math.round(Math.max(0,dy)*3));box(g,'#b76739',dx+dy*2+1,-8,2,4);
   }
   g.translate(0,Math.round(Math.abs(step)*1.5));ellipse(g,edge,-1,-11,13,7);ellipse(g,'#b96c39',-1,-11,12,6);
   box(g,edge,-14,-15,4,8);box(g,edge,-16,-11+Math.sin(t*3),3,7);
   box(g,'#4e352f',-5,-18,11,10);box(g,'#bb4434',-4,-17,9,8);box(g,sun,-4,-10,9,2);
   g.translate(0,Math.round(Math.sin(t*3)));
   ellipse(g,edge,9,-15,5,7);ellipse(g,'#b56636',10,-15,4,6);
   for(let i=0;i<5;i++)box(g,'#4b2e26',8-i,-22+2*i,3,3);
   for(let i=0;i<2;i++){box(g,edge,8+6*i,-26-i,3,6);box(g,'#ed9a65',9+6*i,-25-i,1,4);}
   ellipse(g,edge,13,-19,6,6);ellipse(g,'#b96634',13,-19,5,5);ellipse(g,'#d88c4e',14,-19,4,4);
   ellipse(g,edge,18,-15,5,4);ellipse(g,'#efbf8c',18,-15,4,3);
   box(g,'#e78864',18,-14,3,1);box(g,edge,20,-16,1,2);
   box(g,cream,16,-22,2,6);box(g,'#2c221e',12,-21,3,4);box(g,cream,12,-21,1,2);
   box(g,'#6a3f28',8,-24,6,2);box(g,'#5b321c',7,-23,5,3);box(g,'#98633c',10,-23,3,1);
   box(g,'#86301e',16,-17,1,6);box(g,'#813531',10,-15,7,1);box(g,sun,15,-16,2,2);
   g.restore();
 }
 function structure(g,l,t,v,day,img){
   const x=l.c*32,y=l.r*24,w=l.w*32,h=l.h*24,c=x+w/2,b=y+h;
   const site=v.construction?.id===l.id;
   if(!l.built){
     box(g,site?'#a9773e':'#6b762c50',x+2,y+2,w-4,h-4);
     for(const a of [x+3,x+w-7])for(const d of [y+4,b-5]){box(g,edge,a,d-5,5,10);box(g,sun,a,d-5,5,2);}
     if(site)for(let j=0;j<h-10;j+=8){box(g,edge,x+4,y+j+6,w-8,6);box(g,'#bc793d',x+5,y+j+7,w-10,4);}
     box(g,edge,c-2,b-19,4,15);box(g,edge,c-11,b-24,22,13);box(g,'#bd8540',c-10,b-23,20,11);
     box(g,cream,c-5,b-19,10,2);box(g,cream,c-1,b-22,2,8);
     return;
   }
   if(l.area==='orchard'&&globalThis.PomarRural)return;
   if(l.area.startsWith('anexo:')){
     const tex=img?.('arte/fazenda/fachada-'+l.id+'.png');
     if(tex){
       const dx=l.id==='wine'?22:30;
       g.save();globalThis.MudancasRurais?.filter(g,v,l.id);
       g.drawImage(tex,x-4,b-h-16,w+8,h+16);g.restore();
       globalThis.ObrasRurais?.upgrade(g,l.id,v.buildingLevels?.[l.id]||1,x-4,b-h-16,w+8,h+16,t);
       globalThis.ObrasRurais?.badge(g,l.id,c-dx,b-3);return;
     }
   }
   if(l.id==='pond'){
     ellipse(g,'#6e693b',c,y+h/2,w/2-2,h/2-2);
     ellipse(g,'#d8ba78',c,y+h/2,w/2-4,h/2-4);
     ellipse(g,'#4c807a',c,y+h/2,w/2-7,h/2-7);
     ellipse(g,'#4795a4',c,y+h/2+1,w/2-9,h/2-10);
     for(let i=0;i<32;i++)box(g,i%3?'#77c3c0':'#b9e8d5',c+(i*43%122)-61+4*Math.sin(t*2+i),y+23+i*13%49,4+i%8,1);
     for(let i=0;i<4;i++)box(g,'#a47140',c-18,b-18+i*5,36,4);
     return;
   }
   if(l.id==='southWell'){
     ellipse(g,edge,c,b-8,16,8);ellipse(g,'#716353',c,b-9,15,8);
     for(let i=-2;i<=2;i++){
       box(g,'#ad9775',c+i*6-2,b-7-i*i,5,4);box(g,'#e4c785',c+i*6-2,b-8-i*i,5,1);
     }
     ellipse(g,edge,c,b-13,15,7);ellipse(g,'#c0a477',c,b-14,14,6);ellipse(g,'#29667a',c,b-14,12,5);
     box(g,'#99e6ea',c-8+Math.sin(t*2)*4,b-14,8,1);
     for(const a of [c-15,c+12]){box(g,edge,a-1,b-35,5,25);box(g,oak,a,b-35,3,24);box(g,'#c68642',a,b-33,1,21);}
     box(g,edge,c-15,b-28,33,3);box(g,'#d08637',c-3,b-29,7,4);
     box(g,sun,c,b-31,1,18);
     for(let i=0;i<13;i++){
       box(g,edge,c-11-i,b-44+i,22+i*2,4);
       box(g,i%3?'#b7532b':'#e58c3d',c-10-i,b-43+i,20+i*2,2);
       for(let j=-2;j<3;j++)box(g,'#723524',c+j*5,b-43+i,1,2);
     }
     return;
   }
   if(l.w<=2){
     box(g,edge,x+3,b-22,w-6,22);for(let i=0;i<4;i++)box(g,i%2?'#ac692e':'#df9e46',x+4,b-21+i*5,w-8,4);
     box(g,'#6c4932',x+2,b-24,w-4,4);return;
   }
   const mill=l.id==='mill',stable=l.id==='stable',roof=globalThis.MudancasRurais?.roof(v,l.id)|| (mill?['#32575d','#447671','#76a18b']:stable?['#6d3927','#99462a','#dc8043']:['#7c3531','#aa4b35','#d47241']);
   const width=w-20;
   ellipse(g,'#42352666',c,b-4,w/2-2,9);
   box(g,edge,x+9,y+8,width+2,h-8);box(g,'#b76b38',x+11,y+10,width-2,h-14);
   for(let i=12;i<width+6;i+=6){
     box(g,oak,x+i,y+22,1,h-29);box(g,'#dc904c',x+i+1,y+22,1,h-29);
     for(let j=0;j<5;j++)box(g,'#6f432951',x+i+2+(j%3),y+28+(j*17+i*5)%(h-45),1,5+j);
     box(g,'#5b311d',x+i+3,b-12,1,2);
   }
   for(let i=10;i<width+9;i+=11){box(g,'#746453',x+i,b-9,11,8);box(g,'#ad9272',x+i,b-9,10,5);}
   for(const a of [x+11,x+w-17,c-19,c+13]){box(g,edge,a,y+23,6,h-25);box(g,oak,a+1,y+25,4,h-27);box(g,'#cf8a45',a+1,y+25,1,h-27);}
   box(g,'#312421',c-13,b-37,26,37);
   if(stable){if(!mounted.has(v))horse(g,c,b-3,t);}
   else for(let a=-11;a<12;a+=6){box(g,oak,c+a,b-34,5,32);box(g,sun,c+a,b-15,5,2);}
   for(const a of [x+22,x+w-40]){
     box(g,edge,a-2,b-34,22,22);box(g,'#78a2a2',a,b-32,18,16);
     for(let i=0;i<12;i++)box(g,'#c9e3c8',a+2+i,b-21-i,4,1);
     box(g,cream,a+8,b-32,2,16);box(g,cream,a,b-25,18,2);box(g,sun,a-3,b-15,24,3);
     box(g,edge,a-3,b-14,24,6);box(g,'#b4693b',a-2,b-13,22,4);box(g,'#e4a15d',a-1,b-12,20,1);
     for(let i=0;i<9;i++){box(g,'#3e6127',a-3+3*i,b-15-(i%2),4,3);box(g,'#92b936',a-2+3*i,b-16-(i%2),2,2);
       if(i%3===1){box(g,mill?cream:'#ff8a63',a-1+3*i,b-18+(i%2),3,3);box(g,sun,a+3*i,b-17+(i%2),1,1);}
     }
   }
   box(g,'#51251b65',x+10,y+37,width,13);
   box(g,edge,c-18,b-40,36,4);box(g,'#dda158',c-17,b-40,34,1);
   for(const a of [c-25,c+22]){
     if(mill)continue;
     box(g,edge,a,b-33,5,9);box(g,sun,a+1,b-32,3,5);box(g,cream,a+2,b-31,1,3);
     box(g,edge,a+2,b-37,1,5);box(g,edge,a-1,b-34,7,2);
   }
   for(let j=0;j<4;j++){box(g,'#704727',c-14,b+j*3,28,3);box(g,'#bc8749',c-13,b+j*3,26,2);}
   if(!stable&&!mill){
     box(g,edge,c-14,b-64,28,21);box(g,oak,c-13,b-63,26,19);box(g,'#b27b3f',c-12,b-62,24,17);
     for(let i=0;i<14;i++){box(g,cream,c-7+i,b-48-i,2,2);box(g,cream,c+6-i,b-48-i,2,2);}
     box(g,cream,c-9,b-61,6,3);box(g,cream,c+4,b-61,6,3);
   }
   for(let i=0;i<9;i++){
     const l=x+16-i*2,yy=y-12+i*6;
     box(g,edge,l-1,yy,w-2*(l-x)+2,9);
     box(g,roof[0],l,yy,w-2*(l-x),7);
     for(let a=l+1;a<x+w-(l-x)-7;a+=8){box(g,roof[1],a,yy,7,5);box(g,roof[2],a,yy,7,2);}
   }
   for(let i=1;i<9;i++){
     box(g,'#261c1c77',x+16-i*2,y-6+i*6,w-32+i*4,1);
     box(g,'#ffda8744',x+16-i*2,y-12+i*6,w-32+i*4,1);
   }
   box(g,edge,x-3,y+43,w+6,4);box(g,'#bb8241',x-2,y+43,w+4,1);
   box(g,edge,x+11,y-16,w-22,5);box(g,roof[2],x+12,y-15,w-24,2);
   if(mill){
     g.save();g.translate(c,y+13);g.rotate((globalThis.ArteIndustria?.turning(v,day)??true)?t*.6:.65);
     for(let i=0;i<4;i++){g.rotate(Math.PI/2);box(g,edge,-2,-44,4,45);box(g,cream,2,-42,10,29);for(let j=0;j<5;j++)box(g,oak,2,-42+j*6,11,1);}
     ellipse(g,edge,0,0,6,6);ellipse(g,sun,0,0,4,4);g.restore();
   }
 }
 function draw(g,s,t,cam,img){
   const v=s.village;
   g.save();g.scale(1.024,1.024);box(g,'#304527',-700,-700,2600,2000);
   g.drawImage(globalThis.AtmosferaRural?.terrain(s,floor())||floor(),0,0);
   const crops=img?.('arte/fazenda-culturas.png');
   for(const p of v.plots)if(p.area==='south'){
     globalThis.SoloVivo?.cell(g,s,p,p.x,p.y,t);
     if(!p.seed)continue;
     const row=FazendaVisual.species.indexOf(p.seed.replace('item_seed_','')),stage=FazendaVisual.stage(p,Aldeia.cropDays(p.seed));
     if(crops&&row>=0&&stage!==null)g.drawImage(crops,stage*32,row*36,32,36,p.x-16,p.y-32,32,36);
     else globalThis.CultivosRurais?.drawCrop(g,p,p.x,p.y,t);
     if(p.mutation)globalThis.AtmosferaRural?.fruit(g,p,p.x,p.y,t);
   }
   for(let c=19;c<=26;c++)for(let r=11;r<=14;r++){
     const {x,y}=point(c,r),p=v.forage.find(a=>a.x===x&&a.y===y),mature=p&&p.ready<=s.day;
     box(g,'#7f913e',x-15,y-11,30,22);
     for(let i=0;i<31;i++){
       const a=x-14+(i*13+c*7+r*17)%28,b=y+10-((i*7+c*3+r*5)%19),h=p?(mature?5+(i*3+r+c)%7:4):2;
       box(g,'#54712c',a,b-h,2,h);box(g,p?'#bdd35a':'#95ab46',a+Math.sin(t*2+i),b-h,1,h);
       if(mature&&i%3===0)box(g,'#f4d878',a,b-h-1,2,3);
     }
   }
   if(!built(v,'southTerrace')){
     box(g,'#494a3555',576,432,384,120);
     for(let x=576;x<=960;x+=32){box(g,edge,x,430,4,10);box(g,sun,x,430,4,2);if(x<960)box(g,oak,x+4,433,28,3);}
   }
   for(const l of lots(v))structure(g,l,t,v,s.day,img);
   logs.forEach(([c,r],i)=>{
     const {x,y}=point(c,r);
     if(v.logCuts[i]===2){
       const cut=splitLogs.get(v);
       if(cut?.i!==i)return;
       const age=t-cut.start-.41;
       if(age>=0){
         if(age>.9)splitLogs.delete(v);
         else{
           g.save();g.translate(x,y);
           globalThis.ArvoresRurais?.timber(g,cut,age,s.x*1500-x,s.y*1000-y-10);
           g.restore();
         }
         return;
       }
     }
     box(g,edge,x-12,y-8,25,16);box(g,oak,x-12,y-7,24,12);box(g,'#ae6d33',x-12,y-6,24,3);
     ellipse(g,sun,x+10,y,6,7);ellipse(g,oak,x+10,y,4,5);ellipse(g,'#db9c57',x+10,y,3,4);
     if(v.logCuts[i])box(g,edge,x,y-8,3,6);
   });
   globalThis.GestaoFazenda?.each('drawSouth',g,s,t);
   g.restore();
 }
 const api={catalog:()=>bases.concat(annexes).map(([id,name,c,r,w,h])=>({id,name,c,r,w,h})),forage,terrace,point,grid,world,active,prepare,valid,lots,open,road,snapshot,free,revision,atWell,gate,cross,spots,target,riding,dismount,dawn,actions,info,field,chop,apply,draw,horse,warmFloor};
 globalThis.ValeSul=api;
 if(typeof module!=='undefined')module.exports=api;
})();
