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
 // Corpo, forro, tampa e fecho, em pixels nativos do baú de 62 × 56.
 function chest(g,open){
   if(!open){sprite(g,'chest_closed',0,0,27);return;}
   const [,x,y]=QuadrosMundo.chest_closed[0];
   g.save();g.scale(27/56,27/56);
   g.drawImage(sheet,x,y+26,62,30,-31,-30,62,30);
   const lift=Math.round(open*16);
   g.fillStyle='#613415';g.fillRect(-30,-30-lift,60,lift+1);
   g.fillStyle='#271312';g.fillRect(-26,-30-lift,52,lift);
   g.fillStyle='#b0752f';g.fillRect(-25,-32,50,2);
   g.drawImage(sheet,x,y,62,26,-31,-56-lift,62,26);
   // A lingueta se solta da fechadura, que continua no corpo.
   g.drawImage(sheet,x+26,y+24,10,5,-5,-32-lift,10,5);
   if(lift>6){
     g.fillStyle='#80461d';g.fillRect(-24,-30-lift,48,2);
     g.fillStyle='#cc8839';g.fillRect(-23,-29-lift,46,1);
     for(const hinge of [-22,17]){
       g.fillStyle='#693410';g.fillRect(hinge,-30-lift,5,lift);
       g.fillStyle='#c78533';g.fillRect(hinge+1,-30-lift,2,lift);
     }
   }
   g.restore();
 }
 function cabinet(g,open){
   if(!open){sprite(g,'cupboard',0,0,41);return;}
   const [,x,y]=QuadrosMundo.cupboard[0];
   g.save();g.scale(41/62,41/62);
   g.drawImage(sheet,x,y,47,42,-24,-62,47,42);
   g.fillStyle='#311916';g.fillRect(-23,-20,45,19);
   for(let i=0;i<3;i++){
     g.fillStyle=['#ca9e57','#546c5e','#ae6140'][i];g.fillRect(-12,-6-i*4,23,3);
   }
   const w=Math.round(23-17*open);
   g.drawImage(sheet,x,y+42,23,20,-24,-20,w,20);
   g.drawImage(sheet,x+23,y+42,24,20,23-w,-20,w,20);
   g.restore();
 }
 function paint(ctx,s,o,live,w,h){

   const pic=(key,height,width)=>sprite(ctx,key,0,0,height,width);
   const rect=(color,x,y,width,height)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height);};
   ctx.imageSmoothingEnabled=false;
   if(!['art','rug','bed'].includes(o.kind)){
     ctx.fillStyle='#240f1066';ctx.beginPath();ctx.ellipse(0,-2,w*7,3,0,0,Math.PI*2);ctx.fill();
   }
   switch(o.kind){
     case 'lamp':{
       // Lanterninha de latão com pé torneado e luz contida no vidro.
       const lit=o.on,ink='#29191a',bronze='#865025',gold='#daa34c';
       if(lit&&live){
         const glow=ctx.createRadialGradient(0,-19,2,0,-19,32);
         glow.addColorStop(0,'#ffe099ad');glow.addColorStop(1,'#ffac3000');rect(glow,-32,-51,64,64);
       }
       ctx.scale(.5,.5);
       const band=(y,r,d,c)=>{
         rect(ink,-r,y,2*r,d);rect(c,-r+2,y+1,2*r-4,d-2);
         rect('#ffd882',-r+3,y+1,r-2,1);rect('#60341e',r-4,y+1,2,d-2);
       };
       band(-27,4,23,bronze);band(-8,9,6,bronze);band(-5,12,5,bronze);
       band(-15,6,5,gold);band(-28,8,6,bronze);
       rect(ink,-11,-47,22,21);rect(lit?'#d67923':'#67412f',-9,-46,18,18);
       rect(lit?'#ffc450':'#987352',-7,-44,13,14);
       rect(lit?'#fff6af':'#ceb690',-4,-43,6,12);
       for(const x of [-7,5]){rect('#60341c',x,-46,2,19);rect(gold,x,-45,1,16);}
       band(-30,12,5,bronze);band(-56,4,6,gold);band(-53,8,6,bronze);
       band(-50,11,5,bronze);band(-48,14,4,gold);
       break;
     }
     case 'table':{
       const width=o.turn?30:46,top=o.turn?-44:-29;
       pic('table',Math.abs(top),width);
       const x=o.turn?-4:-7;
       rect('#48261e80',x-1,top+1,2-2*x,-top-2);
       rect('#5c3023',x,top,-2*x,-top-3);
       rect('#8f3930',x+1,top,-2*x-2,-top-4);
       for(const side of [x+1,-x-2])rect('#d39e54',side,top,1,-top-5);
       for(let j=0;j<3;j++)rect(j===1?'#e7bf7c':'#6b2727',x+1,-9+j,-2*x-2,1);
       for(let j=x+1;j<-x;j+=2)rect('#f1cd89',j,-5,1,2);
       if(live&&s)globalThis.CasaAmpliada?.dinner(ctx,0,top*.65,s);
       break;
     }
     case 'chair':
       if(o.turn)ctx.scale(-1,1);pic('chair',25);break;
     case 'chest':chest(ctx,live?progress(s,'chest'):0);break;
     case 'wardrobe':cabinet(ctx,live?progress(s,'cabWardrobe'):0);break;
     case 'rug':pic('rug',h*16,w*16);break;
     case 'art':{
       // Paisagem do vale em moldura de nogueira, com cantoneiras de latão.
       ctx.scale(.5,.5);
       const frame=(i,c)=>rect(c,-16+i,-34+i,32-i*2,28-i*2);
       ['#28171a','#78421f','#e1ae56','#99602c','#452621','#efc782','#402320','#759fb1'].forEach((c,i)=>frame(i,c));
       rect('#ffe49a',3,-26,4,4);rect('#fff2be',-8,-24,5,1);
       for(let x=-9;x<9;x++){
         const y=-22+Math.floor(Math.abs(x+3)*.65);
         rect('#435970',x,y,1,-13-y);
         if(y<-20)rect('#e7e1c6',x,y,1,1);
         const a=-20+Math.floor(Math.abs(x-5)*.4);
         rect('#254737',x,a,1,-13-a);
       }
       rect('#659ca5',-8,-16,12,2);rect('#f5d28b',-3,-16,4,1);
       for(const x of [-14,11])for(const y of [-32,-11]){
         rect('#65311d',x,y,3,3);rect('#ffe194',x,y,2,2);
       }
       break;
     }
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
     sprite(g,'bed',0,-2,72);
   }else{
     const scale=type==='lamp'?1.18:type==='chair'?(p.seat?1.75:1.3):type==='wardrobe'?1.58:
       type==='table'?(p.fixture?.type==='innTable'?1.85:1.32):1.4;
     g.scale(scale,scale);
     paint(g,null,{kind:type,on:light},true,type==='table'?3:type==='lamp'||type==='chair'?1:2,1);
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
 globalThis.MoveisVale={sprite,paint,interior,panel,sheet};
})();
