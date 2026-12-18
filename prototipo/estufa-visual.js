// Piso local da estufa. Portas e bancadas usam o mesmo referencial que as ferramentas.
(()=>{
 'use strict';
 const wingFor=i=>i<8?0:i<16?1:2;
 const beds=[0,1,2].map(w=>Array.from({length:w===2?16:8},(_,i)=>[
   [610,674,826,890][i%4],(w===2?[373,431,489,547]:[408,505])[Math.floor(i/4)]
 ]));
 const start=[0,8,16],names=['Jardim de entrada','Ala oeste','Ala leste'];
 function enter(s,wing=0){
   const v=s.village;
   if(!v.homesBuilt.includes('greenhouse')||!Number.isInteger(wing)||wing<0||wing>=(v.buildingLevels?.greenhouse||1)||v.anexo||v.farmArea==='south')return false;
   v.inGreenhouse=true;v.glassRoom=wing;
   s.x=.5;s.y=.648;return true;
 }
 function leave(s){
   const v=s.village;v.inGreenhouse=false;v.glassRoom=0;
   s.x=1159/1500;s.y=.327;
 }
 const fixtures=[[580,591,644,611],[852,589,920,613],[518,339,552,436],[948,339,982,436],[518,528,552,632],[948,528,982,632]];
 function clear(x,y,wing,hit){
   if(x<523||x>977||y<342||y>661)return false;
   return !fixtures.some(f=>hit(x,y,...f))&&!beds[wing].some(([a,b])=>hit(x,y,a-24,b-10,a+24,b+10));
 }
 function spots(v){
   const p=(area,label,x,y)=>({area,label,x:x/1500,y:y/1000,glassRoom:v.glassRoom||0});
   const doors=[p('well','Reservatório · abastecer',612,627),p('buildings','Bancada de mudas · obras',885,627)];
   const n=v.buildingLevels?.greenhouse||1;
   if(n>1)doors.push(p('glass:'+(v.glassRoom===1?0:1),v.glassRoom===1?names[0]:names[1],535,478));
   if(n>2)doors.push(p('glass:'+(v.glassRoom===2?0:2),v.glassRoom===2?names[0]:names[2],965,478));
   doors.push({...p('greenhouse','Sair da estufa',750,656),leaving:true});return doors;
 }
 const dark='#302a2b',bark='#653d2b',oak='#96572e',amber='#d08a48',sun='#f2c579',cream='#fff3bd';
 const iron='#263c38',jade='#36645a',brass='#c98946',mint='#a1cf9a',moss='#446934',leaf='#7ca842';
 const palettes=[
   ['#995c42','#ad704e','#c38655','#2f7164','#dd6d58','#f4a95c'],
   ['#79533d','#886447','#ae7d4c','#536487','#9a83cf','#ebba75'],
   ['#875943','#996c50','#b4815a','#91474b','#e49062','#f2c454']
 ];
 const int=Math.round;
 function px(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(int(x),int(y),w,h);}
 function trim(g,c,x,y,w,h,high=amber){
   px(g,dark,x,y,w,h);px(g,c,x+1,y+1,w-2,h-2);px(g,high,x+1,y+1,w-2);
 }
 function oval(g,c,x,y,w,h){g.fillStyle=c;g.beginPath();g.ellipse(int(x),int(y),w,h,0,0,Math.PI*2);g.fill();}
 function text(g,str,x,y,size=9){
   g.font='bold '+size+'px Georgia, "Times New Roman", serif';g.textAlign='center';
   g.fillStyle=dark;g.fillText(str,x+1,y+1);g.fillStyle=cream;g.fillText(str,x,y);
 }
 function sprig(g,x,y,i,t,color){
   const sway=Math.sin(t*1.7+i)*1.4;
   for(let j=0;j<4;j++){
     const dx=x+Math.sin(i*4+j*3)*6+sway,dy=y-j*3;
     px(g,'#243f28',dx-3,dy-2,8,5);px(g,moss,dx-3,dy-3,7,5);
     px(g,j%2?leaf:'#a9c65a',dx-2,dy-3,6,2);px(g,'#cad676',dx-2,dy-4,2);
   }
   if(i%3){
     const dx=x+sway-3,dy=y-7-i%4;
     px(g,'#763632',dx-1,dy-3,5,7);px(g,color,dx-2,dy-2,7,4);
     px(g,color,dx,dy-4,3,7);px(g,cream,dx,dy-2,3,2);
   }
 }
 function pot(g,x,y,i,t,color){
   oval(g,'#35211952',x,y,12,3);
   trim(g,'#b65c36',x-7,y-12,15,12);px(g,'#e08b4a',x-5,y-7,3,6);
   trim(g,'#b96537',x-9,y-14,19,6,sun);
   sprig(g,x,y-12,i,t,color);
 }
 function rail(g,x,y,h){
   trim(g,jade,x-4,y,9,h,'#77a276');px(g,'#84ad84',x-2,y+2,1,h-3);
   for(const j of [y+4,y+h-9]){
     trim(g,brass,x-5,j,11,7,sun);px(g,bark,x,j+3,2,2);
   }
 }
 function lamp(g,x,y,t){
   px(g,iron,x-1,y-24,2,25);trim(g,brass,x-6,y,13,16,sun);
   px(g,'#fe9e38',x-4,y+3,9,10);px(g,cream,x-2,y+3,5,9);
   trim(g,jade,x-8,y-2,17,5,mint);trim(g,jade,x-7,y+13,15,4,brass);
   for(const r of [22,14,10])oval(g,'#ffcc571d',x,y+7,r+Math.sin(t*3+x),r);
 }
 function water(g,t){
   oval(g,'#3926265c',612,608,38,8);
   trim(g,iron,579,586,66,26,brass);
   for(let i=0;i<8;i++)trim(g,jade,580+8*i,593,9,17,'#6a9a89');
   for(let j=0;j<2;j++)trim(g,brass,578,597+j*9,68,5,sun);
   trim(g,'#609990',578,580,68,19,mint);trim(g,'#3283a4',581,583,62,13,'#205369');
   for(let i=0;i<15;i++){
     const x=585+(13*i)%52,y=585+(5*i)%9;
     px(g,i%3?'#6dd2d2':'#bbf4e9',x+2*Math.sin(t*2+i),y,3+i%3);
   }
   trim(g,brass,582,560,7,27,sun);trim(g,brass,583,560,19,7,sun);
   trim(g,brass,596,564,7,7,sun);px(g,'#acece9',598,571,3,19);
   px(g,'#eefdf7',598,572+(t*12)%9,1,8);
   for(let i=0;i<2;i++){
     const a=(t+i*.5)%1;
     for(const k of [-1,1])px(g,'#c8f4ed',599+k*a*8-1,589+2*a,3);
   }
   trim(g,jade,605,595,16,14,sun);px(g,'#7ddbfc',610,600,6,6);px(g,'#eefaff',612,598,2,6);
 }
 function bench(g,t,color){
   oval(g,'#3826275c',886,609,39,8);
   for(const x of [854,911])trim(g,bark,x,591,7,23);
   trim(g,oak,853,602,65,7);trim(g,oak,850,583,72,17,sun);
   px(g,bark,851,594,70,2);px(g,amber,853,590,68);
   pot(g,861,591,8,t,color);
   trim(g,jade,875,579,18,12,mint);px(g,iron,877,581,14,4);
   for(let i=0;i<3;i++)px(g,leaf,879+i*4,578-i%2*2,3,5);
   for(let i=0;i<2;i++){
     const x=900+i*10;
     trim(g,amber,x,569+3*i,4,20,sun);trim(g,'#839ba4',x-2,580+i*3,8,9,'#b8d4c9');
   }
 }
 function box(g,x,y,i,wing,color,t){
   const n=start[wing]+i+1;
   px(g,'#42241764',x-23,y+6,51,10);
   trim(g,oak,x-25,y-12,51,24,sun);
   trim(g,'#683c25',x-22,y-10,45,19,'#412b22');
   for(let j=0;j<4;j++){
     px(g,'#43251e',x-20,y-7+j*4,41,2);px(g,'#9f5d30',x-19,y-5+j*4,39);
   }
   for(let k=0;k<19;k++)px(g,k%2?'#dda65e':'#753d27',x-19+(k*17)%39,y-8+(k*13)%16,2);
   trim(g,bark,x-26,y+7,53,8,amber);
   for(const j of [-25,20]){
     trim(g,oak,x+j,y-14,6,30,sun);px(g,sun,x+j+2,y+10,2,2);
   }
   trim(g,color[3],x-8,y+7,17,10,sun);text(g,String(n),x,y+15,8);
   if(wing===2&&i>=4)return;
   for(const dx of [-19,17])trim(g,oak,x+dx,y-32,4,24);
   for(let j=0;j<2;j++)trim(g,amber,x-21,y-29+9*j,43,4,sun);
   for(let j=0;j<5;j++)px(g,'#74502f',x-12+j*6,y-28,1,17);
   for(const side of [-1,1]){
     const a=x+side*19;
     px(g,moss,a,y-29,2,15);
     for(let j=0;j<3;j++)px(g,j===1?leaf:mint,a-2+Math.sin(j+t)*2,y-28+j*5,5,3);
   }
 }
 function draw(g,s,t){
   g.save();g.scale(1.024,1.024);
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)t=0;
   const v=s.village,wing=v.glassRoom||0,c=palettes[wing],night=s.hour>=18||s.hour<6;
   const weather=['Chuva','Tempestade'].includes(v.weather);
   px(g,night?'#121e26':'#162328',0,0,1500,1000);
   px(g,'#0c151b',498,270,506,418);
   // Ladrilhos de barro cozido e passadeira mineral. O rejunte acompanha a perspectiva.
   g.save();g.beginPath();g.rect(510,332,480,336);g.clip();
   px(g,'#523b30',510,332,480,336);
   for(let j=0;j<22;j++)for(let i=0;i<22;i++){
     const x=510+i*24-(j%2)*12,y=332+j*16,h=(i*13+j*7)%11;
     px(g,c[h===2?0:h===4?2:1],x,y,23,15);px(g,'#ffd18169',x+1,y,22);px(g,'#4b2d2566',x,y+14,23);
     px(g,'#f3c87850',x+h,y+3+h%7,6);px(g,'#3e26252e',x+10+h,y+7,2);
   }
   for(const x of [710,786]){
     px(g,dark,x,332,5,336);px(g,brass,x+1,332,3,336);px(g,sun,x+2,332,1,336);
   }
   for(let j=0;j<21;j++){
     const y=332+j*16;
     for(let i=0;i<3;i++){
       const x=715+i*24;
       px(g,'#474b43',x,y,24,16);px(g,j%2?'#70786a':'#767e70',x,y,23,15);
       px(g,'#a6a487',x+1,y,21);
       if(i===1&&j%2)for(let n=-4;n<=4;n++)px(g,'#b7ab79',x+8+Math.abs(n),y+7+n,9-2*Math.abs(n));
     }
   }
   for(let i=0;i<7;i++){
     const x=510+i*68;
     g.fillStyle=night?'#707eee11':'#ffecad1c';g.beginPath();g.moveTo(x,332);g.lineTo(x+46,332);g.lineTo(x+161,668);g.lineTo(x+101,668);g.fill();
   }
   g.restore();
   // Friso com janelas altas, horizonte em três planos e vidro refletindo o tempo.
   trim(g,jade,506,269,488,68,mint);
   for(let i=0;i<10;i++){
     const x=512+48*i;
     trim(g,night?'#263754':weather?'#628a92':'#83bbc7',x,275,45,50,mint);
     for(let k=0;k<10;k++){
       const y=293+Math.sin(k*.5+i)*5;
       px(g,night?'#334351':'#639b86',x+2+k*4,y,4,18);
       px(g,night?'#28413b':'#477c55',x+2+k*4,304+Math.sin(k+i*7)*4,4,16);
       px(g,night?'#405a3c':'#97af4d',x+2+k*4,312+Math.sin(k*3+i)*2,4,7);
       if(night&&k%3===0)px(g,cream,x+3+k*4,279+(k*i+9)%11);
       if(weather)px(g,'#bdedef90',x+3+k*4,278+(t*36+i+k*17)%32,1,7);
     }
     for(let j=0;j<17;j++)px(g,'#f0fff52b',x+20-j,277+j,6);
     trim(g,jade,x+19,275,5,50,mint);trim(g,jade,x,295,45,4,mint);
     rail(g,x-2,272,59);
   }
   trim(g,iron,506,267,488,9,brass);trim(g,oak,506,322,488,13,sun);
   for(let i=0;i<40;i++){
     if(i>13&&i<26)continue;
     if(i%4===1)pot(g,521+12*i,328,i,t,c[4]);
     else if(i%3)sprig(g,521+12*i,277+Math.sin(i)*4,i,t,c[5]);
   }
   trim(g,bark,689,304,122,27,sun);trim(g,c[3],692,307,116,21,brass);
   text(g,names[wing],750,322,11);
   for(const x of [577,678,823,923])lamp(g,x,296,t);
   for(const side of [-1,1]){
     const left=side<0,x=left?510:990;
     const available=(v.buildingLevels.greenhouse||1)>=(left?2:3);
     rail(g,x,271,181);rail(g,x,504,168);
     for(const y of [346,537]){
       const a=left?518:949;
       trim(g,bark,a,y,34,91);
       for(let j=0;j<5;j++){
         trim(g,oak,a-1,y+16*j,36,14,sun);
         for(let i=0;i<3;i++)sprig(g,a+6+11*i,y+12+16*j,i+j+wing,t,(i+j)%3?c[4]:c[5]);
       }
     }
     if(available){
       trim(g,dark,x-5,451,11,54,iron);
       for(let i=0;i<5;i++)trim(g,oak,x-side*(i*6-4)-3,454,7,48,amber);
       trim(g,c[3],x-side*25-12,469,25,16,sun);
       for(let a=-4;a<=4;a++)px(g,cream,x-side*(21+Math.abs(a)),477+a,3);
     }else rail(g,x,448,63);
   }
   if(wing!==2){
     for(const x of [576,808]){
       trim(g,jade,x,347,116,10,mint);
       for(let i=0;i<6;i++)sprig(g,x+10+i*19,350,i+wing,t,c[5]);
     }
   }
   if(wing===1){
     for(const a of [567,698,803,934]){
       for(let k=0;k<17;k++){
         px(g,iron,a-8+k/2,273+k*2,1,3);px(g,iron,a+8-k/2,273+k*2,1,3);
       }
       pot(g,a,308,5,t,c[4]);
       for(let i=0;i<6;i++)px(g,i%2?leaf:moss,a+Math.sin(t*1.3+i)*3,307+i*3,4,4);
     }
   }
   if(wing===2){
     for(const x of [563,937]){
       trim(g,iron,x-3,351,7,228,jade);px(g,'#4790a0',x-1,353,3,224);
       for(let i=0;i<15;i++)px(g,'#abf3eb',x-1,355+((i*15+t*12)%217),2,4);
       for(const y of [373,431,489,547]){
         trim(g,brass,x-5,y-5,11,11,sun);px(g,'#74ced9',x-2,y-2,5,5);
       }
     }
   }
   beds[wing].forEach(([x,y],i)=>box(g,x,y,i,wing,c,t));
   water(g,t);bench(g,t,c[4]);
   for(const x of [508,777]){
     trim(g,iron,x,662,216,13,brass);
     for(let i=0;i<9;i++)trim(g,jade,x+i*24,663,23,10,mint);
   }
   for(const x of [719,776]){rail(g,x,642,32);lamp(g,x,636,t);}
   for(let i=0;i<4;i++)trim(g,oak,724,657+i*5,48,6,sun);
   if(night)px(g,'#1b2c532c',510,332,480,329);
   for(let i=0;i<16;i++){
     const x=543+i*27+Math.sin(t*.5+i)*9,y=359+(i*81%253)+Math.sin(t*1.7+i)*7;
     if(Math.sin(t*3+i)>.3)px(g,cream,x,y,2,2);
   }
   g.restore();
 }
 const api={beds,start,wingFor,enter,leave,clear,spots,draw};
 globalThis.EstufaVisual=api;if(typeof module!=='undefined')module.exports=api;
})();
