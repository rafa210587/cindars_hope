// Cinco vistas. O renderizador espelha as diagonais opostas.
(()=>{
 'use strict';
 const ids=['boss_archivist_of_silence','boss_cindrathel','boss_ithryndor','boss_vel_karaum'];
 const atlas=new Image(),cache=new Map(),views=['down','downRight','right','upRight','up'];
 atlas.src=new URL('arte/chefes-b.png',document.currentScript.src).href;
 const ready=atlas.decode().then(()=>atlas.naturalWidth===800&&atlas.naturalHeight===3200,()=>false);
 function poseFor(i,row,k){
   if(row===1)return (i===1?[0,1,1,0]:[0,1,0,2])[k>>2];
   if(row===3)return i===0?3:0;
   if(row<4||k===0||k>13)return 0;
   const prep=k<8;
   if(i===1)return row===7||row===8||row===4?(prep?2:3):prep?1:4;
   if(i===2)return (prep?{4:2,5:2,6:3,7:3}:{4:0,5:3,6:4,7:4})[row];
   return prep?3:4;
 }
 function tile(type,[row,k],dir){
   const i=ids.indexOf(type),v=views.indexOf(dir);
   if(i<0||v<0||atlas.naturalWidth!==800)return null;
   const key=[i,v,row,k].join('/');
   if(cache.has(key))return cache.get(key);
   const c=document.createElement('canvas');c.width=c.height=160;
   const g=c.getContext('2d'),col=poseFor(i,row,k),a=v*Math.PI/4,dx=Math.sin(a),dy=Math.cos(a);
   const phase=k*Math.PI/8,step=Math.sin(phase),hit=row>=4&&k>=8,charge=row>=4&&k<8?k/7:0;
   const pulse=hit?((15-k)/7)**2:0,hurt=row===2?Math.sin(Math.PI*k/15):0;
   const leap=i===2&&row===7?Math.sin(Math.PI*Math.min(8,k)/8)*14:0;
   const drift=pulse*6-charge*3-hurt*7;
   const x=Math.round(80+dx*drift+(row===1?step*2:0));
   const y=Math.round(134+dy*drift-leap-(row===1?Math.abs(step)*4:0)+(i===1?step*4-4:0));
   function body(ox,oy,alpha){
     g.save();g.translate(x+ox,y+oy);if(v>0&&v<4)g.scale(-1,1);
     g.globalAlpha=alpha;
     const h=160+Math.round((row===0?step*3:0)-hurt*12-(row===3?Math.sin(k*Math.PI/15)*10:0));
     g.drawImage(atlas,col*160,(i*5+v)*160,160,160,-80,-Math.round(h*134/160),160,h);
     g.restore();
   }
   function arc(X,Y,r,s,e,color,width=2,aspect=1){
     g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.ellipse(X,Y,r,r*aspect,0,s,e);g.stroke();
   }
   function star(X,Y,r,color){
     g.fillStyle=color;g.fillRect(Math.round(X-r),Math.round(Y-1),2*r,2);g.fillRect(Math.round(X-1),Math.round(Y-r),2,2*r);
   }
   if(i===1&&(row===1||pulse))body(-dx*11,-dy*10,.23);
   body(0,0,1);
   if(row===2&&k<6){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,198,156,'+(.65-k*.1)+')';g.fillRect(0,0,160,160);g.globalCompositeOperation='source-over'}
   const power=charge+pulse;
   if(power){
     const gold='#ffcf64',ice='#eac4ff',theta=Math.atan2(dy,dx);
     g.globalAlpha=Math.min(1,power*2);
     if(i===0){
       const radius=hit?58-40*pulse:58-charge*37;
       for(let j=0;j<10;j++){
         const t=j*Math.PI/5+(hit?-phase:phase);
         arc(80,81,radius,t,t+.37,gold,2,.92);
         star(80+Math.cos(t)*radius,81+Math.sin(t)*radius*.92,3,ice);
       }
       if(hit)arc(80,81,radius*.75,0,7,ice,2,.92);
     }else if(i===1){
       const X=80+dx*38,Y=80+dy*34;
       if(row===5){
         for(const side of [-1,1]){
           g.save();g.translate(X-dy*side*10,Y+dx*side*10);g.rotate(theta);
           g.fillStyle=ice;g.fillRect(-17,0,30,2);star(14,1,4,'#fff');g.restore();
         }
       }else if([4,7,8].includes(row)){
         const t=theta+(hit?1.5-pulse*2:-1.6);
         arc(80,80,57,t-1.1,t+.55,ice,3);star(80+57*Math.cos(t+.55),80+57*Math.sin(t+.55),5,'white');
       }else for(let j=0;j<6;j++){
         const t=j*Math.PI/3+phase,r=10+power*12;
         arc(X,Y,r,t,t+.76,ice);star(X+Math.cos(t)*r,Y+Math.sin(t)*r,3,row===9?gold:'#afffff');
       }
     }else if(i===2){
       if(row===6){
         for(let j=0;j<14;j++){
           const f=(j*7+k*4)%30,t=theta+.38*Math.sin(j*3+k),d=hit?35+f:52-f*.7;
           star(80+Math.cos(t)*d,83+Math.sin(t)*d,2+j%4,j%2?'#fff2ae':'#ff7a38');
         }
       }else if(row===5){
         for(let j=0;j<3;j++)arc(80,80,44+j*7,theta-1,theta-.9+power*1.75,'#ffdda4',2);
       }else if(hit){
         for(let j=0;j<2;j++)arc(80,130,60-pulse*40+j*9,0,7,j?gold:ice,2,.28);
       }
     }else{
       const X=hit?80+dx*44:54,Y=hit?85+dy*27:43;
       for(let j=0;j<8;j++){
         const t=j*Math.PI/4+phase,r=26-power*12;
         arc(X,Y,r,t,t+.6,gold);star(X+r*Math.cos(t),Y+r*Math.sin(t),3,'#fff1ad');
       }
       star(X,Y,Math.round(12*power),'#fff8dc');
     }
   }
   if(cache.size>=256)cache.delete(cache.keys().next().value);
   cache.set(key,c);return c;
 }
 globalThis.ChefesAnimados={ids,tile,ready};
})();
