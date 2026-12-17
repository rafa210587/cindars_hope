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
 function bedView(g,f,restored){
   if(!bedding.naturalWidth){sprite(g,'bed',0,-3,36);return}
   const side=f%2,w=side?44:28,h=side?37:43;
   g.drawImage(bedding,...beds[f],-w/2,-h-1,w,h);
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
     if(open){
       const reach=9*open;
       for(const sign of f===2?[-1,1]:[f===1?-1:1]){
         g.save();g.scale(sign,1);
         g.drawImage(dining,216,616,80,115,side?6:10,-17,reach+2,14);g.restore();
       }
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
   if(!['art','rug','bed'].includes(o.kind)){
     ctx.fillStyle='#240f1066';ctx.beginPath();ctx.ellipse(0,-2,w*7,3,0,0,Math.PI*2);ctx.fill();
   }
   const f=o.facing??(o.turn?1:0),side=f%2;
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
 function interior(g,p,light=true){
   const {name='',sprite:key,x,y}=p;
   const type=key==='armchair'?'armchair':key==='bed'?'bed':key==='chest_closed'?'chest':
     key==='chair'?'chair':key==='room_lamp'?'lamp':
     key==='cupboard'&&/^(storage_|guest_storage|domestic_pantry|pantry|cupboard)/.test(name)?'wardrobe':
     key==='table'&&/^(table|meal_table|visiting_table|family_table|dining_table|table_0[123])$/.test(name)?'table':null;
   if(!type||!sheet.naturalWidth)return false;
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x),Math.round(y));
   if(type==='armchair'){
     sprite(g,'armchair',0,0,48);
   }else if(type==='bed'){
     g.scale(1.74,1.74);bedView(g,0,true);
   }else{
     const scale=type==='lamp'?1.18:type==='chair'?(p.seat?1.48:1.25):type==='wardrobe'?1.58:
       type==='table'?(p.fixture?.type==='innTable'?1.85:1.32):1.4;
     g.scale(scale,scale);
     paint(g,null,{kind:type,on:light,facing:p.facing??0},true,type==='table'?3:type==='lamp'||type==='chair'?1:2,1);
     if(type==='table'&&/^table_0/.test(name)){
       for(const side of [-1,1]){
         g.fillStyle='#331909';g.fillRect(side*13-3,-25,7,8);
         g.fillStyle='#b97b36';g.fillRect(side*13-2,-24,5,6);
         g.fillStyle='#fff2cc';g.fillRect(side*13-2,-25,5,2);
         g.fillStyle='#fbdc83';g.fillRect(side*13-1,-22,1,4);
       }
       for(const [radius,c] of [[7,'#432413'],[6,'#f7d9a0'],[5,'#b86629']]){
         g.fillStyle=c;g.beginPath();g.ellipse(0,-16,radius,radius*.55,0,0,Math.PI*2);g.fill();
       }
     }
   }
   g.restore();return true;
 }
 globalThis.MoveisVale={sprite,paint,interior,panel,sheet,bedding,trunk,bedView,dining,decor};
})();
