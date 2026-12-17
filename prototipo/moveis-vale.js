// Peças do atlas de Vaalara. Todas as coordenadas partem do centro dos pés.
// A cena decide posição e profundidade. Os movimentos são locais à peça e não entram no save.
(()=>{
 'use strict';
 const sheet=typeof Image==='function'?new Image():{};
 sheet.src='arte/sprites-1.png';
 const motion=new WeakMap(),quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function progress(s,id){
   const p=motion.get(s)?.[id];if(!p)return 0;
   const t=quiet?.matches?1:Math.min(1,(performance.now()-p.start)/240);
   return p.from+(p.to-p.from)*t*t*(3-2*t);
 }
 function panel(s,area){
   if(!s||s.scene!=='farm')return;
   const current=motion.get(s)||{};
   for(const key of ['chest','cabWardrobe']){
     const to=Number(area===key);
     if((current[key]?.to||0)!==to)current[key]={from:progress(s,key),to,start:performance.now()};
   }
   motion.set(s,current);
 }
 function sprite(g,key,x,y,height,width){
   const src=globalThis.QuadrosMundo[key]?.[0];
   if(!src||!sheet.naturalWidth)return;
   const [,u,v,w,h]=src,dw=width||Math.round(w*height/h);
   g.drawImage(sheet,u,v,w,h,Math.round(x-dw/2),y-height,dw,height);
 }
 // As quatro vistas têm o mesmo pivô no piso. Coordenadas no atlas de 1254 px.
 const load=src=>{const img=typeof Image==='function'?new Image():{};img.src=src;return img};
 const bedding=load('arte/cama-direcoes.png'),trunk=load('arte/bau-direcoes.png');
 const beds=[[155,58,320,498],[700,89,471,407],[147,701,330,473],[697,705,470,416]];
 // Faixas da dobra junto ao travesseiro, sem os postes ou a madeira.
 const folds=[[190,251,249,53],[959,249,60,145],[188,859,245,40],[850,867,61,152]];
 function bedView(g,f,restored,lift=0){
   if(!bedding.naturalWidth){sprite(g,'bed',0,-3,36);return}
   const side=f%2,w=side?44:28,h=side?37:43;
   g.drawImage(bedding,...beds[f],-w/2,-h-1,w,h);
   if(lift>0){
     const [sx,sy,sw,sh]=beds[f],[x,y,a,b]=folds[f],step=Math.round(4*lift);
     const u=-w/2+(x-sx)*w/sw,v=-h-1+(y-sy)*h/sh;
     g.drawImage(bedding,x,y,a,b,u+[0,-step,0,step][f],v+[step,0,-step,0][f],a*w/sw,b*h/sh);
   }
   if(!restored){
     const patches=side?[[-3,-15],[f===1?-12:10,-19]]:f===2?[[-6,-34],[3,-29]]:[[-6,-19],[4,-14]];
     for(const [x,y] of patches){
       g.fillStyle='#584225';g.fillRect(x-1,y-1,5,4);
       g.fillStyle='#ae8754';g.fillRect(x,y,3,3);
       g.fillStyle='#e2bc86';g.fillRect(x,y,1,1);g.fillRect(x+2,y+2,1,1);
     }
   }
 }
 // O contorno separa a tampa das ferragens da base.
 function chestView(g,f,open){
   if(!trunk.naturalWidth){sprite(g,'chest_closed',0,0,27);return}
   const side=f%2,right=f===3,sy=f>=2?663:57,sx=side?(right?767:775):97;
   const w=side?358:510,scale=27/470,lift=Math.round(152*open);
   g.save();g.scale(scale,scale);g.translate(-w/2,-470);
   const piece=(x,y,width,height,dy=0)=>g.drawImage(trunk,sx+x,sy+y,width,height,x,y+dy,width,height);
   if(lift){
     g.fillStyle='#602d0e';g.fillRect(10,255-lift,w-20,lift+12);
     g.fillStyle='#27130d';g.fillRect(24,260-lift,w-48,lift);
     g.fillStyle='#d99034';g.fillRect(14,255,w-28,10);
     for(const x of [34,w-55]){
       g.fillStyle='#946027';g.fillRect(x,250-lift,18,lift+12);
     }
   }
   piece(11,260,w-22,200);piece(9,412,56,56);piece(w-65,412,56,56);
   if(side)piece(right?w-1:-22,195,23,124);
   g.save();g.translate(0,-lift);g.beginPath();
   g.moveTo(1,262);g.lineTo(1,204);
   if(side){
     g.lineTo(12,155);g.quadraticCurveTo(27,62,155,13);
     g.lineTo(152,1);g.lineTo(207,1);g.lineTo(207,10);
     g.quadraticCurveTo(327,59,w-10,158);g.lineTo(w-6,204);
   }else{
     for(const [x,y] of [[8,197],[8,80],[22,47],[54,2],[95,2],[99,11],[410,11],[416,2],[456,2],[489,46],[502,83],[502,202]])g.lineTo(x,y);
   }
   g.lineTo(w-2,204);g.lineTo(w-2,262);g.closePath();g.clip();piece(0,0,w,264);g.restore();
   g.restore();
 }
 const dining=load('arte/sala-direcoes.png'),decor=load('arte/decoracao-direcoes.png');
 // Ordem de cada faixa: frente, esquerda, costas, direita.
 const views={
   chair:[[120,22,182,313],[463,19,185,317],[826,24,191,311],[1163,23,184,313]],
   wardrobe:[[92,360,239,420],[480,361,136,421],[786,360,245,419],[1197,362,133,420]],
   table:[[19,826,386,235],[450,808,201,263],[721,826,382,235],[1176,808,200,264]],
   lamp:[[122,20,190,342],[464,19,166,344],[800,20,197,343],[1163,20,171,343]],
   art:[[72,402,320,293],[521,406,63,288],[739,402,330,293],[1218,407,64,286]],
   rug:[[40,776,362,245],[439,723,214,347],[706,776,377,245],[1144,723,215,348]]
 };
 function model(g,atlas,kind,f,w,h){
   if(!atlas.naturalWidth)return;
   g.drawImage(atlas,...views[kind][f],-w/2,-h,w,h);
 }
 function cabinet(g,f,open){
   const side=f%2;
   if(!open||f){
     if(open&&side){
       const reach=9*open;
       g.save();g.scale(f===1?-1:1,1);
       g.drawImage(dining,216,616,80,115,6,-17,reach+2,14);g.restore();
     }
     model(g,dining,'wardrobe',f,side?15:26,45);return;
   }
   g.save();g.scale(26/239,45/420);g.translate(-119,-420);
   g.drawImage(dining,92,360,239,255,0,0,239,255);
   g.drawImage(dining,92,733,239,47,0,373,239,47);
   g.fillStyle='#311916';g.fillRect(11,255,217,118);
   for(let i=0;i<3;i++){
     g.fillStyle=['#ca9e57','#546c5e','#ae6140'][i];g.fillRect(55,342-i*23,130,20);
   }
   const w=106-88*open;
   for(const side of [0,1]){
     g.drawImage(dining,92+side*120,615,13,118,side?216:0,255,13,118);
     g.drawImage(dining,105+side*106,615,106,118,side?225-w:13,255,w,118);
   }
   g.restore();
 }
 const glowState=new WeakMap();
 function readingLight(g,o,f,live){
   const center=[0,1.7,0,-1.5][f];
   let intensity=Number(!!o.on);
   if(live&&!quiet?.matches){
     const now=performance.now(),prev=glowState.get(o);
     if(prev&&prev.target!==intensity)glowState.set(o,{start:now,from:prev.value,target:intensity});
     const state=glowState.get(o)??{start:now,from:intensity,target:intensity};
     state.value=state.from+(intensity-state.from)*Math.min(1,(now-state.start)/240);
     glowState.set(o,state);intensity=state.value;
   }
   if(live&&intensity){
     const glow=g.createRadialGradient(center,-22,1,center,-22,32);
     glow.addColorStop(0,'#ffc265aa');glow.addColorStop(1,'#ff962000');
     g.save();g.globalAlpha*=intensity;g.fillStyle=glow;g.fillRect(-32,-54,64,64);g.restore();
   }
   model(g,decor,'lamp',f,16,29);
   g.save();g.globalAlpha*=.68;g.fillStyle=intensity>.5?'#fff2a0':'#453526';
   g.beginPath();g.ellipse(center,-22,2.2,2.4,0,0,2*Math.PI);g.fill();g.restore();
 }
 function paint(ctx,s,o,live,w,h){
   ctx.imageSmoothingEnabled=false;
   const f=o.facing??(o.turn?1:0),side=f%2;
   if(!['art','rug','bed'].includes(o.kind)){
     const radius=({table:side?13:21,wardrobe:side?7:12,chest:side?10:14,lamp:6,chair:8})[o.kind]??w*7;
     ctx.fillStyle='#240f1066';ctx.beginPath();ctx.ellipse(0,-2,radius,3,0,0,Math.PI*2);ctx.fill();
   }
   switch(o.kind){
     case 'bed':bedView(ctx,f,o.restaurada);break;
     case 'lamp':readingLight(ctx,o,f,live);break;
     case 'table':{
       const height=side?38:29;
       model(ctx,dining,'table',f,side?29:46,height);
       if(live&&s)globalThis.CasaAmpliada?.dinner(ctx,0,-height*.73,s);
       break;
     }
     case 'chair':model(ctx,dining,'chair',f,18,31);break;
     case 'chest':chestView(ctx,f,live?progress(s,'chest'):0);break;
     case 'wardrobe':cabinet(ctx,f,live?progress(s,'cabWardrobe'):0);break;
     case 'rug':model(ctx,decor,'rug',f,w*16,h*16);break;
     case 'art':model(ctx,decor,'art',f,side?4:17,16);break;
   }
 }

 // Acessórios de ofício e balcões têm desenho próprio. Aplicar só a móveis domésticos.
 const kitchen=load('arte/cozinha-vale.png');
 const kitchenViews=load('arte/cozinha-direcoes.png');
 // Profundidade projetada, perfil esquerdo, verso e perfil direito.
 const profiles={
   kitchen:[23,[121,18,117,223],[381,20,261,222],[786,18,117,223]],
   domestic:[18,[131,258,98,240],[409,257,205,242],[795,258,98,240]],
   oldStove:[17,[124,512,109,248],[438,512,148,248],[791,512,109,248]],
   pantry:[17,[126,773,104,249],[411,773,201,249],[794,773,104,249]],
   washstand:[27,[112,1040,116,221],[404,1043,216,218],[796,1040,116,221]],
   shelf:[21,[136,1277,87,248],[410,1276,204,249],[801,1277,87,248]]
 };
 const units={
   kitchen:[84,116,505,341,51,35],domestic:[715,22,239,435,26,47],
   oldStove:[1192,7,194,451,17,40],pantry:[111,498,329,484,30,44],
   washstand:[598,563,352,417,47,56],shelf:[1131,497,301,481,43,69]
 };
 const appliances=new WeakMap();
 function useKitchen(s,key){
   if(!units[key]||!s.village.cabana)return;
   const token={key};appliances.set(s.village.cabana,token);
   globalThis.PecasInteriores?.use(token);
 }
 function unitSize(key,facing=0){
   return [facing%2?profiles[key][0]:units[key][4],units[key][5]];
 }
 function unit(g,key,s,t=0,facing=0){
   const atlas=facing?kitchenViews:kitchen;
   if(!atlas.naturalWidth||!units[key])return false;
   const token=appliances.get(s?.village?.cabana);
   const a=token?.key===key?globalThis.PecasInteriores?.activity(token)||0:0;
   const [x,y,w,h]=facing?profiles[key][facing]:units[key];
   const [W,H]=unitSize(key,facing);
   g.save();g.imageSmoothingEnabled=false;g.translate(-Math.round(W/2),-H);
   g.drawImage(atlas,x,y,w,h,0,0,W,H);
   if(key==='kitchen'||key==='oldStove'){
     const left=(key==='kitchen'?[12,12,36,15]:[8,7,5,10])[facing];
     const top=(key==='kitchen'?[5,5,4,4]:[20,13,13,13])[facing];
     if(quiet?.matches)t=0;
     g.fillStyle='#ffefcc77';
     for(let i=0;i<2;i++)g.fillRect(left-2+i*4+Math.round(Math.sin(t*3+i)),top-Math.floor((t*6+i*5)%9),1+a,2+a);
     if(a){
       g.globalAlpha=a;g.fillStyle='#ffae38';
       if(facing)g.fillRect(left-2,top+2,4,1);
       else g.fillRect(left-3,H-9,6,2);
     }
   }else if(a&&key==='shelf'){
     // A estante aberta tem livros, sem folhas de armário.
     if(!facing){
       g.fillStyle='#321a12';g.fillRect(15,29,4,11);
       g.drawImage(kitchen,1232,695,29,79,15,29+Math.round(3*a),4,11);
     }else if(facing%2){
       const reach=Math.round(8*a);
       g.translate(facing===1?3:W-3,29);
       if(facing===3)g.scale(-1,1);
       g.fillStyle='#5c2515';g.fillRect(-reach,0,reach,11);
       g.fillStyle='#e0be81';g.fillRect(-reach,1,reach,2);
       g.drawImage(kitchen,1232,695,29,79,-reach-2,0,3,11);
     }
   }else if(a&&facing!==2){
     const fridge=key==='domestic',sink=key==='washstand';
     const u=fridge?4:3,v=fridge?18:27,b=fridge?18:sink?41:24,d=fridge?23:sink?21:13;
     if(facing%2){
       // O perfil usa a folha original em torno do eixo da dobradiça.
       const [sx,sy,sw,sh,fw,fh]=units[key];
       const span=fridge?b:b/2,start=u+(fridge||facing===3?0:span);
       const reach=Math.round(span*a);
       if(reach)g.drawImage(kitchen,sx+sw*start/fw,sy+sh*v/fh,sw*span/fw,sh*d/fh,
         facing===1?2-reach:W-2,v,reach,d);
       g.restore();return true;
     }
     g.fillStyle='#351d13';g.fillRect(u,v,b,d);
     g.fillStyle='#b77338';g.fillRect(u,v+(d>>1),b,1);
     const n=fridge?1:2;
     for(let i=0;i<n;i++){
       const span=b/n,start=u+i*span,len=Math.max(1,Math.round(span*(1-.8*a)));
       g.drawImage(kitchen,x+w*start/W,y+h*v/H,w*span/W,h*d/H,start+(fridge||i?span-len:0),v,len,d);
     }
   }
   g.restore();return true;
 }
 function interiorType({name='',sprite:key}){
   return name==='washstand'?'washstand':/^(domestic_pantry|pantry)$/.test(name)?'pantry':
     /^(book_shelf_|library_shelf)/.test(name)?'shelf':name==='stove'?'oldStove':
     key==='armchair'?'armchair':key==='bed'?'bed':key==='chest_closed'?'chest':
     key==='chair'?'chair':key==='room_lamp'?'lamp':
     key==='cupboard'&&/^(storage_|guest_storage|cupboard)/.test(name)?'wardrobe':
     key==='table'&&/^(table|meal_table|visiting_table|family_table|dining_table|table_0[1-5])$/.test(name)?'table':null;
 }
 function interiorScale(type,p){
   if(units[type])return type==='pantry'||type==='oldStove'?1.5:1;
   return type==='bed'?1.74:type==='lamp'?1.18:type==='chair'?(p.seat?1.48:1.25):type==='wardrobe'?1.58:
     type==='table'?(p.fixture?.type==='innTable'?1.85:1.32):type==='armchair'?1:1.4;
 }
 // Silhueta da peça fechada, sem sombra ou halo. O toque usa o mesmo
 // modelo e a mesma escala da câmera interna, inclusive nos dois perfis.
 function interiorSize(p){
   const type=interiorType(p);
   if(!type)return null;
   const scale=interiorScale(type,p),f=p.facing??0,side=f%2;
   if(units[type])return unitSize(type,f).map(n=>n*scale);
   switch(type){
     case 'bed':return [(side?44:28)*scale,(side?38:44)*scale];
     case 'chair':return [18*scale,31*scale];
     case 'lamp':return [16*scale,29*scale];
     case 'table':return [(side?29:46)*scale,(side?38:29)*scale];
     case 'wardrobe':return [(side?15:26)*scale,45*scale];
     case 'chest':return [(side?358:510)*27/470*scale,27*scale];
     case 'armchair':{
       const src=globalThis.QuadrosMundo?.armchair?.[0];
       return src?[Math.round(src[3]*48/src[4]),48]:null;
     }
   }
 }
 function interior(g,p,light=true,lift=0){
   const {name='',x,y}=p,type=interiorType(p);
   if(!type)return false;
   const scale=interiorScale(type,p);
   if(units[type]){
     g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
     const painted=unit(g,type,null,0,p.facing??0);g.restore();return painted;
   }
   if(!sheet.naturalWidth)return false;
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));
   g.scale(scale,scale);
   if(type==='armchair'){
     sprite(g,'armchair',0,0,48);
   }else if(type==='bed'){
     bedView(g,p.facing??0,true,lift);
   }else{
     paint(g,null,{kind:type,on:light,facing:p.facing??0},true,type==='table'?3:type==='lamp'||type==='chair'?1:2,1);
     if(type==='table'&&/^table_0/.test(name)){
       const profile=p.facing%2===1;
       for(const side of [-1,1]){
         const u=profile?side*7:side*13,v=profile?-32+side*7:-25;
         g.fillStyle='#331909';g.fillRect(u-3,v,7,8);
         g.fillStyle='#b97b36';g.fillRect(u-2,v+1,5,6);
         g.fillStyle='#fff2cc';g.fillRect(u-2,v,5,2);
         g.fillStyle='#fbdc83';g.fillRect(u-1,v+3,1,4);
       }
       for(const [radius,c] of [[7,'#432413'],[6,'#f7d9a0'],[5,'#b86629']]){
         g.fillStyle=c;g.beginPath();g.ellipse(0,profile?-29:-21,radius,radius*.55,0,0,Math.PI*2);g.fill();
       }
     }
   }
   g.restore();return true;
 }
 globalThis.MoveisVale={tapete:(g,w,h)=>model(g,decor,'rug',0,w,h),sprite,paint,interior,interiorSize,panel,sheet,bedding,trunk,bedView,dining,decor,kitchen,kitchenViews,unitSize,unit,useKitchen};
})();
