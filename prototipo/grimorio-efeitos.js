// Posições normalizadas da campanha, com o mesmo instante de impacto usado na simulação.
(function(){
'use strict';
// A patente II acompanha o relógio da ação. O desenho não cria acertos extras.
function mastery(ctx,k,n,x,y,time,angle=0,passive=false){
 if(time<-.56||time>1.06)return;
 const {cos,sin,PI}=Math,tau=PI*2;
 const ice=k===2&&[3,8,14,23].includes(n),fire=k===2&&[1,5,16,24].includes(n);
 const bolt=k===2&&[10,18].includes(n)||k===4&&[13,23].includes(n);
 const hue=ice?'#90eeff':fire?'#ff7429':bolt?'#95aeff':k===2&&n===11?'#beff45':
   ['#ffbe63','#72e6ee','#ca97ff','#86f59a','#ff9a42'][k];
 const white='#fff5bc',gold='#ffc55c';
 const p=Math.max(0,time),rise=Math.min(1,(time+.56)*3),fall=Math.min(1,(1.06-time)*1.65);
 const dot=(u,v,w,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(u-w/2),Math.round(v-w/2),w,w)};
 const ray=(u,v,a,b,w,c)=>{
   const steps=Math.ceil(Math.hypot(a-u,b-v))||1;
   for(let i=0;i<=steps;i++)dot(u+(a-u)*i/steps,v+(b-v)*i/steps,w,c);
 };
 const star=(u,v,r)=>{ray(u-r,v,u+r,v,1,hue);ray(u,v-r,u,v+r,1,hue);dot(u,v,3,white)};
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.globalAlpha*=rise*fall;
 // Duas órbitas interrompidas se fecham antes do contato.
 const rr=(passive?27:34)+Math.max(0,-time)*26+p*15;
 for(let i=0;i<2;i++){
   const a=angle+i*PI+time*3;
   for(let j=0;j<=35;j++){
     const b=a-j*.052;
     dot(rr*cos(b),rr*.48*sin(b),j<15?2:1,j<5?white:hue);
   }
   star(rr*cos(a),rr*.48*sin(a),4);
 }
 if(passive){
   // Duas folhas de louro emolduram o herói sem encobrir o benefício.
   for(const side of [-1,1])for(let j=0;j<6*rise;j++){
     const u=side*(19+10*sin(j*.52)),v=-4-j*7-3*sin(p*4);
     ray(u,v,u+side*5,v-6,3,j%2?hue:gold);dot(u,v,2,white);
   }
 }else if(time>=0){
   const q=1-(1-p)**3;
   if(k===0){
     // Segundo fio da lâmina ou rebordo da guarda.
     for(const side of [-1,1])for(let j=0;j<58;j++){
       const a=angle+side*(q*2.2-j*.034),r=18+29*q;
       dot(r*cos(a),r*.61*sin(a)-17,Math.max(1,5-j/12),j<19?white:hue);
     }
   }else if(k===1){
     // Penas de luz se abrem a partir da ponta da flecha.
     for(const side of [-1,1])for(let j=0;j<4;j++){
       const b=angle+PI+side*(.36+j*.24),l=(47-j*6)*q;
       ray(9*cos(b),-19+6*sin(b),l*cos(b),-19+l*.62*sin(b),3,hue);
       star(l*cos(b),-19+l*.62*sin(b),3);
     }
   }else if(k===2){
     for(let j=0;j<9;j++){
       const a=j*tau/9+.19,r=12+22*q,u=cos(a)*r,v=sin(a)*r*.46;
       const h=(20+(j%3)*11)*Math.sin(PI*Math.min(1,p*1.25));
       if(bolt){
         if(j%3===0&&p<.5){
           let b=u;
           for(let i=1;i<=6;i++){const next=u+sin(j+i*13+p*24)*6;ray(b,v-10*(i-1),next,v-i*10,2,hue);b=next}
         }
       }else if(ice){
         ray(u,v,u+cos(a)*7,v-h,5,hue);ray(u-1,v,u-1+cos(a)*7,v-h,1,white);
       }else{
         for(let i=0;i<5;i++)dot(u+sin(p*9+j)*i,v-h*i/4,7-i,i===4?white:hue);
       }
       star(u,v-h,3);
     }
   }else if(k===3){
     for(let j=0;j<10;j++){
       const a=j*tau/10+p,r=q*35,u=r*cos(a),v=r*.5*sin(a)-p*34;
       ray(u,v,u+cos(a)*8,v-7,4,hue);ray(u,v,u+cos(a)*7,v-6,1,white);
     }
   }else{
     for(let j=0;j<12;j++){
       const a=j*tau/12+p,r=12+18*q;
       ray(r*cos(a),r*.52*sin(a),(r+6)*cos(a),(r+6)*.52*sin(a),4,gold);
       const u=cos(a)*q*47,v=sin(a)*q*22-35*sin(p*PI);
       ray(u,v,u-cos(a)*5,v+5,2,hue);dot(u,v,2,white);
     }
   }
 }
 ctx.restore();
}
// A moldura do impacto cresce com a camada. A terceira patente tem uma silhueta por árvore.
function flourish(ctx,k,tier,rank,x,y,z){
 if(tier<3||z<-.45||z>1.45)return;
 const {PI,sin,cos}=Math,turn=2*PI;
 const p=Math.max(0,z),r=(23+tier*4+rank*4)*(1+.17*sin(4*p));
 const gold='#ffda77',light='#fff7d2',color=['#ffac48','#87ebff','#ff693a','#88f2b0','#ff973b'][k];
 const dot=(x,y,w,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,w)};
 function beam(a,b,c,d,w,col){
   const steps=Math.ceil(Math.hypot(c-a,d-b))||1;
   for(let j=0;j<=steps;j++)dot(a+(c-a)*j/steps,b+(d-b)*j/steps,w,col);
 }
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 ctx.globalAlpha*=Math.min(1,(z+.45)*3,(1.45-z)*1.8);
 for(let j=0;j<(tier-2)*4;j++){
   const a=j*turn/((tier-2)*4)+z*.8,u=r*cos(a),v=r*.46*sin(a);
   beam(u,v,u*1.09,v*1.09,rank,tier>=5?gold:light);
   if(tier>=4)dot(u,v-((z+.5)*49+j*23)%34,2,j%2?light:color);
 }
 if(rank===3){
   for(let j=0;j<48;j++){
     const a=j*turn/48-z*.38;
     dot(r*cos(a),r*.46*sin(a),2,j%3?gold:light);
   }
   if(k===0||k===4){
     for(let j=0;j<8;j++){
       const a=j*turn/8+z*.54,u=r*cos(a),v=r*.46*sin(a),h=24+12*sin(j*4+z*6);
       if(k===0){
         beam(u,v,u,v-h,4,'#cc7c33');beam(u,v,u,v-h,2,light);
         beam(u-6,v-h+6,u+6,v-h+6,2,gold);
       }else for(let i=0;i<9;i++)dot(u+sin(j+z*8+i*.5)*4,v-i*h/8,6-i*.5,i<4?color:light);
     }
   }else if(k===1){
     for(let j=-1;j<=1;j++){
       const u=j*33,v=-70+Math.abs(j)*14+4*sin(z*6);
       for(let i=0;i<42;i++){
         const a=.75+i*.11;
         dot(u+cos(a)*11,v+sin(a)*11,3,light);
         dot(u+3+cos(a)*8,v+sin(a)*10,2,color);
       }
       if(j<1)beam(u+11,v,u+23,v+(j<0?-12:12),1,gold);
     }
   }else if(k===2){
     for(let j=0;j<8;j++){
       const a=j*PI/4,u=cos(a)*r*.48,v=sin(a)*r*.23;
       beam(u,v,u*1.6,v*1.6-4,4,'#9a3922');beam(u,v,u*1.6,v*1.6-4,2,gold);
       beam(u*1.6,v*1.6-4,u*1.9+5,v*1.9,2,color);
     }
   }else for(const side of [-1,1])for(let j=0;j<9;j++){
     const u=side*(15+j*4),v=-16-j*4+sin(z*6)*j*.6;
     beam(side*12,-22,u,v,3,color);
     beam(u,v,u+side*(24-j*1.2),v-17,5,color);beam(u,v,u+side*(24-j*1.2),v-17,2,light);
   }
 }
 ctx.restore();
}
// Mesmo desenho no painel e na campanha. O palco fornece coordenadas e relógio,
// o combate fornece um pulso por acerto nas posições resolvidas pela simulação.
const {cos,sin,PI,round}=Math,tau=2*PI,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*cos(PI*clamp(x));
function brushes(ctx){
function box(c,x,y,w=2,h=w){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function line(c,x,y,u,v,k=1){let d=Math.max(1,Math.hypot(u-x,v-y));for(let i=0;i<=d;i++)box(c,x+(u-x)*i/d-k/2,y+(v-y)*i/d-k/2,k)}
function oval(c,x,y,w,h=w,fill=true){ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,tau);if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}}
function halo(c,x,y,r){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'99');g.addColorStop(1,c+'00');box(g,x-r,y-r,r*2,r*2)}
function arc(c,x,y,r,a,b,k=2,ratio=1){for(let i=0;i<=80;i++){let f=i/80,u=a+(b-a)*f;box(c,x+r*cos(u),y+ratio*r*sin(u),Math.max(1,k*sin(PI*f)))}}
function spark(c,x,y,k=3){box(c,x-k,y,2*k+1,1);box(c,x,y-k,1,2*k+1);box('#fff4cb',x-1,y-1,3)}
function blast(x,y,z,c,r=33,count=15){
 if(z<0||z>=1)return;ctx.save();ctx.globalAlpha*=1-z*z;
 halo(c,x,y,5+r*(1-z));for(let i=0;i<count;i++){const a=i*2.4,d=r*(.45+i%5*.18)*Math.sqrt(z);
 line(i%3?c:'#fff6cf',x+d*cos(a),y+d*sin(a)+14*z*z,x+d*1.16*cos(a),y+d*1.16*sin(a)+14*z*z,1+i%2)}
 ctx.restore()
}
function rune(x,y,z,c,r=30){oval(c+'38',x,y,r,r*.37);oval(c,x,y,r,r*.37,false);oval(c,x,y,r*.8,r*.28,false);
 for(let j=0;j<6;j++)spark(c,x+cos(z+j*PI/3)*r,y+.37*r*sin(z+j*PI/3),2)}
function bolt(x,y,u,v,c,f){for(let i=0;i<2;i++){
 let a=x,b=y;
 for(let j=1;j<=11;j++){const dx=x+(u-x)*j/11+(j===11?0:sin(Math.floor(f*17)+j*42)*Math.min(10,Math.abs(v-y)*.14)),dy=y+(v-y)*j/11+(j===11?0:sin(Math.floor(f*16)*9+j*173)*8);
 line(i?'#fffaff':c,a,b,dx,dy,i?1:4);a=dx;b=dy}
}}
 return {box,line,oval,halo,arc,spark,blast,rune,bolt};
}
function magic(ctx,{n,rank,hx,hy,x,y,hand,a,R,time,targets,loc,dist,move=0,facing,step,fade=1}){
 const t=2,up=rank>=2,c=cos(a),s=sin(a),ty=y-30,z=time-1.15,w=ease((time-.63)/.52);
 const powerScale=[0,1,1.16,1.34][rank]*(1+Grimorio.catalog['M'+String(n).padStart(2,'0')].tier*.025);
 const blue='#82e6ff',green='#75efae',gold='#ffcb6e',fire='#ff7026',violet='#c4a1ff',acid='#baff49';
 const {box,line,oval,halo,arc,spark,blast,rune,bolt}=brushes(ctx);
 const area=(u,v,col,r)=>{ctx.save();ctx.globalAlpha*=fade;rune(u,v,time,col,r*ease((time-.52)*2.2));ctx.restore()};
 const classic=(x,y,c)=>{for(let j=0;j<9;j++){let p=(time*.92+j*.11)%1;spark(c,x+sin(j*26+p)*26,y-p*55,1+j%3)}};
 const cross=(x,y,c)=>{box(c,x-3,y-9,6,18);box(c,x-9,y-3,18,6);halo(c,x,y,18)};
 const shield=(x,y,c)=>{halo(c,x,y,42);arc(c,x-15,y,38,-1.36,1.36,5);arc('#fbffeb',x-15,y,35,-1.15,1.15,2)};

 const projectile=(u,v,p,col,sz=4,curve=0,from=hand)=>{if(p<0||p>1)return;if(up)sz*=1.45;for(let i=7;i>=0;i--){let q=clamp(p-i*.024),xx=from[0]+(u-from[0])*q-s*curve*sin(PI*q),yy=from[1]+(v-from[1])*q+c*curve*.6*sin(PI*q)-8*sin(PI*q);halo(col,xx,yy,sz*2);oval(i?col:'#fff8c4',xx,yy,sz*(1-i*.1))}};
 const boom=(u,v,d,r=42)=>{if(d<=0||d>.7)return;r*=powerScale;let p=d/.7;ctx.save();ctx.globalAlpha*=1-p*p;for(let i=0;i<14;i++){let b=i*2.4,l=r*Math.sqrt(p),xx=u+cos(b)*l,yy=v+sin(b)*l*.61-13*p;halo(fire,xx,yy,22);oval(i%2?fire:gold,xx,yy,10*(1-p)+2)}blast(u,v,p,gold,r*1.4);ctx.restore()};
 const ring=(u,v,d,col,r=68)=>{r*=powerScale;if(d>=0&&d<1)oval(col,u,v,r*d,r*d*.56,false)};
 const barrier=(u,v,col)=>{ctx.save();ctx.translate(u,v);ctx.rotate(Math.atan2(s*.61,c));shield(0,0,col);ctx.restore()};
 if([1,3,5,11].includes(n)&&w<1){const col=n===11?acid:n===3?blue:fire;projectile(x,n===11?y:ty,w,col,n===5?11:5);}if(n===5)boom(x,ty,z,51);if([1,3,11].includes(n))blast(x,n===11?y:ty,z*2,n===11?acid:n===3?blue:fire)
 if(n===11&&z>0){oval('#508521',x,y,R,R*.44);oval('#85ce35',x,y,R-4,R*.38);for(let i=0;i<16;i++)oval('#def783',x+sin(i*17)*R*.8,y+8*cos(i*8)-((time*24+i*4)%22),1+i%4,2,false)}
 if(n===3&&z>0)for(let i=0;i<3;i++){let yy=y-i*7-2;oval(blue,x,yy,22-i*2,6,false);for(let j=-1;j<=1;j++)spark('#dcffff',x+cos(i+j*2+time)*20,yy+sin(i+j*2+time)*5,3)}
 if(n===8)for(let j=0;j<30;j++){let p=(j*.053+time*1.3)%1;let [u,v]=loc(18+p*dist,p*R*sin(j*45),19+cos(j*7)*11);let [uu,vv]=loc(p*dist,p*R*sin(j*45),19+cos(j*7)*11);line(blue,uu,vv,u,v,2);spark('#efffff',u,v,2)}
 if(n===23){for(let j=up?-5:-4;j<=(up?5:4);j++){let [u,v]=loc(n===8?dist*w:dist+(n===23?7*sin(j*2):0),j*(n===3?4:11)),h=(n===23?(up?58:45)+11*cos(j*5):24)*ease((z+.24)*4)*(1-ease((time-2.1)*3));if(h){if(up){let k=j%2?1:-1;line('#447ac4',u,v-5,u+15*k,v-h*.82,7);line('#daffff',u,v-5,u+15*k,v-h*.82,2)}box('#3c92be',u-6,v-h,12,h);box(blue,u-5,v-h,7,h);line('#ffffff',u-5,v-h,u+3,v-h-5,3);line('#58badd',u-5,v-h*.32,u+4,v-h*.72,3);spark('#efffff',u-1,v-h,2)}if(n===23)blast(u,v-26,(time-2.1)*2,blue,23)}}
 if(n===6)barrier(hx,hy-35,blue);
 if(n===10){let from=hand;targets.forEach(([u,v],i)=>{let d=step==null?z+.27-i*.13:z;if(d>0&&d<.65){bolt(...from,u,v-30,violet,time);halo(blue,u,v-30,25)}blast(u,v-30,d*1.6,blue,30);from=[u,v-30]})}
 if(n===13){for(let j of [-1,1])area(...loc(dist,j*32),violet,19);line(violet,...loc(dist,-32),...loc(dist,32),3)}
 if(n===15){classic(hx,hy,green);cross(hx,hy-74+6*sin(time*6),green)}
 if(n===16){for(let j=0;j<18;j++){let [u,v]=loc(move*j/18,sin(j*5)*10,8+sin(time*6+j)*9);spark(gold,u,v,2);halo(fire,u,v,10)}classic(...loc(0),fire);halo(fire,...loc(0),25)}
 if(n===18){for(let j=step??0;j<(step==null?(up?5:3):step+1);j++){
   const [u,v]=targets[j%targets.length],d=step==null?z+.14-j*(up?.33:.48):z;
   if(d>-.32&&d<.33){
     const top=step==null?Math.max(14,v-117):v-117;
     for(let k=-2;k<=2;k++)oval('#273344',u+k*10,top+k*k,15,10);
     if(d>0){
       if(up){for(let side of [-1,1]){bolt(u,top+6,u+side*26,v-9,blue,time+.6*side);spark('#fff7c1',u+side*26,v-9,5)}halo(violet,u,top+4,24)}
       bolt(u,top,u,v-12,blue,time);bolt(u,top+3,u+18*cos(33*j+time*3),v-28,violet,time+.2);halo(blue,u,v-16,30);
     }
   }
   if(up&&d>=0)mastery(ctx,t,n,u,v,d,a);
   blast(u,v-12,d*2,blue,39);
 }}
 if(n===24){
 const count=[0,8,14,20][rank];
 for(let j=step??0;j<(step==null?count:step+1);j++){
 let d=step!=null?z:time-1.12-j*[0,4,6,8][rank]/(count-1),b=2.4*j+.26,rad=step!=null?0:R*(j===0?0:j%4===0?.24:Math.sqrt((j*7%13+.7)/14));
 let u=x+rad*cos(b),v=y+rad*.37*sin(b);
 if(d<-.69||d>1.7)continue;
 if(d<0){oval('#ff9b4a',u,v,11,5,false);const p=1+d/.69;for(let r=8;r>=0;r--){let q=p-.025*r,xx=u-(1-q)*(facing===2?97:54),yy=v-6-(1-q)*(step==null?v+10:130);halo(fire,xx,yy,up?24:17);oval(r>2?fire:gold,xx,yy,(rank===3?17:up?14:10)-r);if(up){oval('#fff694',xx,yy,9-r);spark(gold,xx+12*sin(r*4+j),yy-6,2)}if(!r){oval('#75322d',xx,yy,rank===3?12:up?10:7);line('#ffcd61',xx-5,yy-3,xx+4,yy+3,2)}}}
 else{oval('#291820bb',u,v,16,7);for(let h=0;h<9;h++){let xx=u+14*cos(h*5),yy=v+5*sin(h*5);line(fire,xx,yy,xx+2,yy-5-4*sin(h+time*12),2);spark(gold,xx,yy,1)}if(up)mastery(ctx,t,n,u,v,d,a);boom(u,v-7,d,22);ring(u,v,d*1.7,gold,32)}
 }}
 if(n===20){for(let i=0;i<6;i++)arc(violet,x,y-18,60*(1-ease((time-.7)/1.15)),time*6+i,time*6+i+1.2,6,.58);blast(x,ty,(time-1.78)*1.6,violet,65)}
 if(n===21)for(let i=up?-2:-1;i<=(up?2:1);i++){if(step!=null&&i+(up?2:1)!==step)continue;let d=step==null?z-(i+(up?2:1))*.24:z;projectile(x,ty,1+d/.52,violet,5,i*57);blast(x,ty,d*3,violet,21)}
}

function campaignMagic(ctx,d,ev,seconds,W,H,hand,step=ev.step||0){
 const hx=ev.x*W,hy=ev.y*H,x=ev.tx*W,y=ev.ty*H;
 const dist=Math.hypot(x-hx,y-hy),a=Math.atan2(y-hy,x-hx),c=cos(a),s=sin(a);
 const rank=ev.rank||1,n=d.i,R=(ev.radius||ev.radiusPx||32)*W/(1536*PisoCaverna.escala);
 const loc=(u,v=0,h=0)=>[hx+c*u-s*v,hy+s*u+c*v-h];
 const time=seconds+1.15,targets=[[x,y]];
 if(!hand&&seconds<0&&!ev.ally&&globalThis.GestosEquipados?.origin&&globalThis.MagiasVisuais){
   const gesture=MagiasVisuais.bookGesture(n),dir=globalThis.PersonagemAnimado?.heading(x-hx,y-hy,'down')||'right';
   const joint=GestosEquipados.origin(gesture,dir,MagiasVisuais.spells[gesture][2]);
   if(joint)hand=[hx+joint[0]*42/66,hy+joint[1]*42/66];
 }
 ctx.save();
 ctx.globalAlpha*=clamp((1.14-seconds)*3);
 if(step===0&&seconds>=0)flourish(ctx,2,d.tier,rank,x,y,seconds);
 if(rank>=2&&step===0&&(seconds<0||![18,24].includes(n)))mastery(ctx,2,n,seconds<0?hx:x,seconds<0?hy:y,seconds,a);
 if(([5,11,13,15,18,20,24].includes(n)||n===1&&rank>=2&&seconds>=0)&&!step){
   runeAt(ctx,x,y,time,n===11?'#baff49':[1,5,24].includes(n)?'#ff7026':GrimorioDados.trees[2].color,R);
 }
 magic(ctx,{n,rank,hx,hy,x,y,hand:hand||loc(13,0,27),a,R,time,targets,loc,dist,move:dist,step,facing:round(a*4/PI)});
 ctx.restore();
}
function runeAt(ctx,x,y,time,col,r){
 brushes(ctx).rune(x,y,time,col,r*ease((time-.52)*2.2));
}
function draw(ctx,ev,age,W,H){
 const d=Grimorio.actions[ev.art],id=ev.code||d?.id;
 if(!id)return;
 if(ev.kind==='grimPassive'){
   const x=ev.x*W,y=ev.y*H-65-age*.018-ev.lane*16;
   ctx.save();ctx.textAlign='center';ctx.font='bold 13px Georgia';
   ctx.globalAlpha*=Math.max(0,Math.min(1,(1100-age)/350));
   const text='◆ '+Grimorio.catalog[id].name;
   ctx.strokeStyle='#140d20';ctx.lineWidth=3;ctx.strokeText(text,x,y);
   ctx.fillStyle='#ffe398';ctx.fillText(text,x,y);ctx.restore();return;
 }
 if(d?.k===2&&id!=='link'){
   // Os campos desenham os voos escalonados. Os pulsos desenham os impactos.
   if(ev.kind==='grim'){
     if(['M21','M24'].includes(id)&&ev.scene==='cave')return;
     const wind=.32;
     if(age>=wind*1000&&ev.scene==='cave')return;
     campaignMagic(ctx,d,ev,(age/1000-wind)*.52/wind,W,H);
   }else if(id!=='M10'||!ev.chained){
     campaignMagic(ctx,d,ev,age/1000,W,H);
     if(ev.ally&&age<600){
       ctx.save();ctx.globalAlpha*=1-(age/600)**2;
       ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff2b4';
       ctx.fillText(d.name,ev.tx*W,ev.ty*H-54-age/30);ctx.restore();
     }
   }
   return;
 }
 const time=age/1000,pi=Math.PI,cos=Math.cos,sin=Math.sin;
 const x=ev.x*W,y=ev.y*H-21,u=ev.tx*W,v=ev.ty*H;
 const scale=W/(1536*PisoCaverna.escala),r=(ev.radius||32)*scale;
 const fire=['O03','O06','O18','O20','O21','O24'].includes(id);
 const color=fire?'#ff8433':id==='link'?'#ffe692':id==='chain'?'#86c6ff':GrimorioDados.trees[d?.k||0].color;
 function dot(px,py,c,size){ctx.fillStyle=c;ctx.fillRect(Math.round(px-size/2),Math.round(py-size/2),size,size)}
 function line(a,b,c,e,col,k){ctx.strokeStyle=col;ctx.lineWidth=k;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,e);ctx.stroke()}
 function ring(cx,cy,radius,col,fill=false){
   ctx.beginPath();ctx.ellipse(cx,cy,radius,radius*.58,0,0,pi*2);
   if(fill){ctx.fillStyle=col;ctx.fill()}else{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke()}
 }
 ctx.save();
 const p=Math.min(1,time/.6);
 if(d&&ev.kind==='grimPulse'&&ev.step===0)flourish(ctx,d.k,d.tier,ev.rank||1,u,v,time);
 if(ev.rank>=2&&d){
   const angle=Math.atan2(v-y-21,u-x);
   if(ev.kind==='grim')mastery(ctx,d.k,d.i,x,y+21,time-(d.k===1?.42:['D10','O20'].includes(id)?.25:.32),angle,true);
   else if(ev.step===0||id==='O20')mastery(ctx,d.k,d.i,u,v,time,angle);
 }
 if(ev.kind==='grim'){
   const progress=Math.min(1,time/(d.k===1?.42:.32));
   ctx.globalAlpha=1-progress;
   if(d.k===0){
     const theta=Math.atan2(v-20-y,u-x);ctx.strokeStyle=color;ctx.lineWidth=5;
     ctx.beginPath();ctx.ellipse(x,y,35,25,theta,-1.9+progress,progress+1.2);ctx.stroke();
   }else if(d.k===1){
     for(let j=0;j<8;j++){const q=Math.max(0,progress-j*.026);dot(x+(u-x)*q,y+(v-20-y)*q,j?color:'#fffcec',8-j)}
   }else ring(x,y+17,progress*47,color);
 }else{
   ctx.globalAlpha=1-p*p;
   if(id==='chain'||id==='O23'||id==='link'){
     let px=x,py=y,ox=px,oy=py;
     for(let j=1;j<=10;j++){
       const nx=ox+(u-ox)*j/10+(j<10?sin(j*42+Math.floor(time*14))*6:0),ny=oy+(v-12-oy)*j/10;
       line(px,py,nx,ny,color,4);line(px,py,nx,ny,'#fffcec',1);px=nx;py=ny
     }
   }
   if(id==='D10'||id==='O20')line(u-19*p,v-54*p,u,v,'#ffde82',3);
   if(id==='O11')ring(u,v,r,'#130e22bb',true);
   if(['S08','S20','O08'].includes(id))for(let j=0;j<4;j++)ring(u,v-j*6,15+p*10,color);
   if(['S05','S16','S21'].includes(id)){dot(u,v-40-p*28,'#73ee96',11);line(u-10,v-40-p*28,u+10,v-40-p*28,'#73ee96',5);line(u,v-50-p*28,u,v-30-p*28,'#73ee96',5)}
   ring(u,v,r*Math.sqrt(p),color);
   for(let j=0;j<(fire?22:10);j++){
     const theta=2.4*j,rr=r*(.35+.12*(j%5))*Math.sqrt(p);
     const xx=u+cos(theta)*rr,yy=v+sin(theta)*rr*.6-8-22*sin(pi*p);
     dot(xx,yy,color,fire?8:4);dot(xx,yy,'#fff6c2',fire?4:2)
   }
   if(ev.ally||id==='link'){
     ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff2b4';
     ctx.fillText(id==='link'?'Sinergia':d?.name||'',u,v-54-20*p);
   }
 }
 ctx.restore();
}
function fields(ctx,s,W,H){
 const a=s.adv;
 for(const q of a.grimCasts||[]){
   if(q.floor!==a.floor||q.run!==a.run||s.scene!=='cave')continue;
   const scale=W/(1536*PisoCaverna.escala),p=q.p,age=a.clock-q.start,x=q.x*W,y=q.y*H;
   ctx.save();ctx.lineWidth=1.5;
   if(q.id!=='M21'){
     ctx.strokeStyle=q.id==='M24'?'#ff9954':GrimorioDados.trees[Grimorio.catalog[q.id].k].color;
     ctx.beginPath();ctx.ellipse(x,y,p.radius*scale,p.radius*scale,0,0,Math.PI*2);ctx.stroke();
   }
   if(q.id==='M24'||q.id==='M21')for(let j=q.step;j<p.count;j++){
     const meteor=q.id==='M24',left=(meteor?.25:.32)+j*p.duration/(p.count-1)-age;
     if(left>(meteor?.69:.52))break;
     const theta=2.4*j+.26,r=meteor?scale*p.radius*Grimorio.scatter(j):0;
     const ev={x:q.from.x,y:q.from.y,tx:q.x+Math.cos(theta)*r/W,ty:q.y+Math.sin(theta)*r/H,rank:q.rank,radius:p.radius};
     campaignMagic(ctx,Grimorio.catalog[q.id],ev,-left,W,H,null,j);
   }
   ctx.restore();
 }
}
globalThis.GrimorioEfeitos={draw,fields,mastery,flourish,magic,brushes,campaignMagic};
})();
