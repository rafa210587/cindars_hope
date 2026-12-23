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
 if(time<0)for(const side of [-1,1]){
   const d=12-9*rise;
   star(12*cos(angle)+side*d,-23+d*side,3);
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
function rune(x,y,z,c,r=30){
 for(let j=-1;j<=1;j++)line(c,x+j*4,y-4,x+j*4+3,y-9-3*cos(j+z),2);
}
function bolt(x,y,u,v,c,f){discharge(ctx,x,y,u,v,(f*1000)%385);}
 return {box,line,oval,halo,arc,spark,blast,rune,bolt};
}
// O canal fica estável entre descargas. O segundo clarão refaz apenas os ramos.
function discharge(ctx,x,y,u,v,ms,seed=0,strong=false){
 if(ms<0||ms>=385)return;
 const {line,box,halo,spark}=brushes(ctx);
 const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1;
 const nx=-dy/len,ny=dx/len;
 const noise=k=>{const f=sin((k+seed*41)*78.233+3.7)*43758.545;return f-Math.floor(f)};
 const channel=ms<94||ms>=122&&ms<187;
 const hot=ms<48||ms>=122&&ms<149;
 const blue='#5184ff',cyan='#7af5ff',white='#f4ffff';
 ctx.save();
 if(channel){
   const count=Math.max(5,Math.ceil(len/13)),pts=[[x,y]];
   for(let j=1;j<count;j++){
     const t=(j+(noise(j)-.5)*.72)/count;
     const bend=(noise(j+53)-.5)*Math.min(18,len*.24)*sin(PI*t)+sin(t*6.28)*len*.065;
     pts.push([round(x+dx*t+nx*bend),round(y+dy*t+ny*bend)]);
   }
   pts.push([u,v]);
   const branch=ms<94?0:31;
   for(let i=1;i<count;i+=3){
     const [a,b]=pts[i],sign=noise(i+8+branch)<.5?-1:1;
     const r=sign*Math.min(len*.34,20+noise(i+45)*19);
     const ex=a+nx*r+dx*.1,ey=b+ny*r+dy*.1;
     let px=a,py=b;
     for(let k=1;k<=4;k++){
       const q=k/4,jitter=(noise(i*21+k+branch)-.5)*8;
       const xx=a+(ex-a)*q+dx/len*jitter,yy=b+(ey-b)*q+dy/len*jitter;
       line(k<3?'#8e8dff':'#6672d9',px,py,xx,yy,k===1?3:2);
       line(k<3?white:cyan,px,py,xx,yy,1);
       if(k===2&&hot)line(cyan,xx,yy,xx+dx*.07+nx*r*.32,yy+dy*.07+ny*r*.32,1);
       px=xx;py=yy;
     }
   }
   // Os pixels sobrepostos acumulam alfa. Usar halo leve e fio descontínuo na cauda.
   for(const [ink,size] of [['#7157f50c',7],['#7963d4',4],[cyan,3],[white,2]]){
     for(let j=1;j<pts.length;j++){
       const taper=(!hot&&size>1?1:0)+(j%3===1&&size>2?1:0);
       line(ink,...pts[j-1],...pts[j],Math.max(1,size-taper+(strong&&size>2&&j===2?1:0)));
     }
   }
   halo(cyan,u,v,hot?27:15);
   spark(white,u,v,hot?10:5);
   if(hot)for(let i=-3;i<=3;i++)box(white,u-i*i*.18-1,v+i*3,3,3);
 }
 const p=ms/385;
 ctx.globalAlpha*=1-p*p;
 for(let j=0;j<(strong?14:9);j++){
   const t=j*2.4,rr=(8+noise(j+83)*22)*(1-(1-p)**3);
   const a=u+cos(t)*rr,b=v+sin(t)*rr-17*p+29*p*p;
   if(p<.48)line(j%2?blue:cyan,a,b,a-cos(t)*5,b-sin(t)*5,1);
   box(j%3?cyan:white,a,b,p<.58?2:1);
 }
 ctx.restore();
}
// Silhuetas de chama em pixels. Cada linha começa junto à ponta da língua de fogo.
const flames=[
 ['.....1','....11','....12..1','...122.1','..122211','1.123221','112333221','123344321','123444321','..23332','...222'],
 ['...1','...11','....21','1...221','.1.12211','.1123221','..1233211','.12344321','.12344421','..123332','....222'],
 ['.....1','.....11','....121','...122','..1221..1','..1232111','.1233221','.12343221','123444321','.1234321','...222']
].map(rows=>rows.map(row=>Array.from(row.matchAll(/1+|2+|3+|4+/g),m=>[m.index-4,m[0].length,+m[0][0]])));
function flame(ctx,x,y,size,frame,flip){
 const colors=['','#ac3726','#fc6520','#ffb624','#fff6a2'];
 const rows=flames[Math.abs(frame)%3];
 for(let i=0;i<rows.length;i++)for(const [offset,len,k] of rows[i]){
   ctx.fillStyle=colors[k];
   ctx.fillRect(round(x+(flip?-offset-len:offset)*size),round(y+(i-11)*size),len*size,size);
 }
}
function ignition(ctx,x,y,t,r){
 if(t<0||t>.64)return;
 const p=t/.64,{box,halo,line}=brushes(ctx);
 ctx.save();ctx.globalAlpha*=1-p*p;
 if(p<.38)halo('#ff8921',x,y,32*(1-p));
 for(let i=0;i<7;i++){
   const q=p-(i%3)*.052;if(q<0)continue;
   const reach=Math.min(36,r*.74)*(1-(1-q)**4);
   const a=x+cos(i*2.4)*reach,b=y+sin(i*2.4)*reach*.44-24*q;
   if(q<.58)flame(ctx,a,b+6,q<.3&&i%3===0?3:q<.42?2:1,Math.floor(t*18)+i,i%2);
   else {box('#70463999',a,b-5,5,4);box('#ba80614d',a+3,b-8,3,5);}
 }
 for(let i=0;i<15;i++){
   const a=i*2.4,l=(.36+i%5*.17)*r*Math.sqrt(p);
   const u=x+cos(a)*l,v=y+sin(a)*l*.64-48*p+34*p*p;
   line(i%2?'#ffb130':'#fff9b4',u,v,u-cos(a)*5*(1-p),v+3-5*p,2);
 }
 ctx.restore();
}
// M05. O núcleo rompe primeiro, depois os jatos se abrem e as gotas caem no piso.
function fireballSplash(ctx,x,y,age,radius,variant='fireball',step=0){
 const duration={meteor:.57,mine:.52,shell:.58,bomb:.69,fireball:.84,solar:.87}[variant];
 if(age<0||age>=duration)return;
 if(!globalThis.BrasasVaalara&&typeof require==='function')require('./efeitos-brasa.js');
 globalThis.BrasasVaalara.sprite(ctx,x,y,age/duration,radius,variant==='solar',step%2===1);
}
// Fragmentos balísticos. O ponto de queda é amostrado dentro da área resolvida.
function debris(ctx,x,y,age,radius,material,step=0){
 if(age<0||age>=.6)return;
 const {box,line}=brushes(ctx);
 const [base,face,tip]=material;
 for(let j=0;j<11;j++){
   const t=(age-.012*(j%3))/(.32+.05*(j%5));
   if(t<0||t>=1)continue;
   const b=j*2.4+step*1.73,r=radius*(.58+.38*((j*5)%11)/10);
   const dx=cos(b)*r,dy=sin(b)*r*.76,h=12+(j*13)%26;
   const u=x+dx*t,v=y+dy*t-4*h*t*(1-t);
   const size=round((j%3+3)*(1-t*t));
   if(size<1)continue;
   line(base,u,v,u-dx*.08,v-(dy-4*h*(1-2*t))*.08,size);
   box(face,u-size/2,v-size/2,size,Math.max(1,size-1));
   box(tip,u-size/2,v-size/2,Math.ceil(size*.55),1);
 }
}
const rock=['#472939','#995537','#ffc363'],steel=['#332c42','#7f879a','#f7f6d4'];
function crystal(ctx,x,y,h,tilt){
 if(h<1)return;
 const {box}=brushes(ctx),w=Math.max(2,h*.18);
 for(let i=0;i<h;i++){
   const q=i/h,a=x+tilt*q,b=y-i;
   const width=Math.ceil(w*Math.min(1,3.5*q+.46,(1-q)*1.6));
   box('#34589d',a-width-1,b,width*2+2,1);
   box('#4ca9df',a-width,b,width*2,1);
   box('#a2f6ff',a-width,b,width,1);
   if(q>.23)box('#edffff',a-width,b,1,1);
 }
}
// Lascas facetadas. A altura segue a parábola do voo e há um quique curto ao cair.
function splinters(box,x,y,age,radius,count,seed=0,stone=false){
 if(age<0||age>.82)return;
 for(let j=0;j<count;j++){
   const b=j*2.399+seed,d=radius*(.36+.63*Math.abs(sin(9*j+3)));
   const f=(age-j%4*.014)/(.31+.08*(j%4));
   if(f<0||f>1.42)continue;
   const bounce=f>1,q=bounce?(f-1)/.42:f;
   const u=x+cos(b)*d*f,v=y+sin(b)*d*f*.55-(bounce?5:17+j%5*6)*4*q*(1-q);
   const h=Math.max(1,round((3+j%4)*(bounce?.45:1)));
   const tilt=sin(b+f*6)*h*.8;
   for(let i=-h;i<=h;i++){
     const w=Math.max(1,round((stone?.86:.44)*h*(1-Math.abs(i/h)**(stone?4:1))));
     const px=u-w+tilt*i/h;
     box(stone?'#51343b':'#23548b',px,v+i,w*2,1);
     box(stone?i<-h*.5?'#f1bf7a':'#af7251':i<0?'#f7ffff':'#80e4fa',px,v+i,w+1,1);
   }
 }
}
// Faixa afilada com camadas que seguem a normal da curva.
function ribbon(box,point,width,colors,steps=32){
 const pts=Array.from({length:steps+1},(_,i)=>point(i/steps));
 for(let k=0;k<colors.length;k++)for(let i=1;i<steps;i++){
   const t=i/steps,r=width*sin(PI*t)**.78*(.5+t*.85);
   const [u,v]=pts[i],dx=pts[i+1][0]-u,dy=pts[i+1][1]-v;
   const offset=(k*.17-.22)*r/(Math.hypot(dx,dy)||1);
   const size=Math.ceil(r*(1-k*.24));
   if(size>0)box(colors[k],u-dy*offset-size/2,v+dx*offset-size/2,size);
 }
}
// Fragmentos de água ionizada. O mesmo desenho acompanha o gelo que prepara a descarga.
function spray(ctx,x,y,t){
 if(t<0||t>=.36)return;
 const p=t/.36;
 for(let j=0;j<7;j++){
   const u=x+(j-3)*9*p,v=y-4*p*(1-p)*(9+7*(j%3));
   ctx.fillStyle='#168bc5';ctx.fillRect(round(u)-1,round(v),4,5);
   ctx.fillStyle='#a3faff';ctx.fillRect(round(u),round(v),2,3);
 }
}
function magic(ctx,{n,rank,allied=false,evolution,hx,hy,x,y,hand,a,R,time,targets,loc,dist,move=0,facing,step,areaBonus=0,fade=1}){
 const t=2,up=rank>=2,c=cos(a),s=sin(a),ty=y-30,z=time-1.15,w=ease((time-.63)/.52);
 const blue='#82e6ff',green='#75efae',gold='#ffcb6e',fire='#ff7026',violet='#c4a1ff',acid='#baff49';
 const {box,line,oval,halo,arc,spark,blast,rune,bolt}=brushes(ctx);
 // Feitiços focados no contato. A saturação cai antes do próximo pulso.
 const tail=clamp(z/.84),rise=sin(PI*tail);
 const gleam=(u,v,col)=>{
   for(let j=-1;j<=1;j++)box(j===0?'#fffde4':col,u+j*2,v+Math.abs(j)*2,2,7-4*Math.abs(j));
 };

 const projectile=(u,v,p,col,sz=4,curve=0,from=hand)=>{
   if(p<0||p>1)return;
   for(let i=6;i>=0;i--){
     const q=clamp(p-i*.034),xx=from[0]+(u-from[0])*q-s*curve*sin(PI*q),yy=from[1]+(v-from[1])*q+c*curve*.6*sin(PI*q)-8*sin(PI*q);
     const size=Math.max(1,round((sz+(up?2:0))*(1-i*.15)));
     if(!i)halo(col,xx,yy,sz*2);
     if(col===fire&&!(i%2))flame(ctx,xx,yy+size,Math.max(1,round(size*.19)),Math.floor(time*19)+i,i>2);
     else box(col,xx-size*.5,yy-size*.5+sin(i*4)*2,size,size);
     if(!i)spark('#fff8ce',xx,yy-2,4);
   }
 };
 if([1,3,5,11].includes(n)&&w<1){
   const col=n===11?acid:n===3?blue:fire;
   // Ao sul o cajado fica à esquerda do avental. Contornar os pés
   // e convergir no ponto original, mantendo o tempo de voo.
   const staff=allied&&n===1&&s>.98&&dist>20;
   projectile(x,n===11?y:ty,w,col,n===5?11:5,staff?10:0,staff?[hx-29,hy-22]:hand);
 }
 if(n===5){
   fireballSplash(ctx,x,y,z,R||42,evolution==='a'?'solar':'fireball');
   if(rank===3&&z>=0&&z<.36){
     ctx.save();ctx.globalAlpha*=.72;
     for(let j=0;j<3;j++){
       const b=2.1*j-.7,r=Math.max(32,R)*.86;
       discharge(ctx,x+cos(b)*12,y-12,x+r*cos(b),y-12+r*sin(b)*.68,z*1000-j*29,j+5);
     }
     ctx.restore();
   }
   if(evolution==='b'&&z>.18&&z<1.12){
     const spread=(R||42)*.78*ease((z-.18)/.32);
     for(let j=0;j<13;j++){
       const u=x+cos(j*2.4)*spread*(.5+j%3*.25),v=y+sin(j*2.4)*spread*.53;
       flame(ctx,u,v,1.1+.42*sin(j+z*13),Math.floor(z*15)+j,j%2);
     }
   }
 }
 if(n===1&&z>=0&&z<.52){
   for(let j=-1;j<=1;j++){
     const f=clamp(z*2.2),u=x+j*13*f,v=y-12-13*sin(f*PI)*(1-.4*Math.abs(j));
     flame(ctx,u,v,j===0&&f<.38?2:1,Math.floor(z*18)+j+1,j<0);
   }
 }
 if([1,11].includes(n))blast(x,n===11?y:ty,z*2,n===11?acid:fire);
 if(n===11&&z>=0){
   if(!step)debris(ctx,x,y,z,R,['#284730','#86bf29','#eeff83']);
   const spread=R*(step>0?1:.38+.62*ease(z*5));
   for(let i=0;i<20;i++){
     const b=i*2.4,r=spread*Math.sqrt((i+.5)/20);
     const xx=x+cos(b)*r,yy=y+sin(b)*r*.78,h=(z*34+i*4+(step??0)*5)%22;
     box('#20311b88',xx-6,yy-1,13,4);box('#678832ba',xx-4,yy,9,2);
     box('#98d636',xx,yy-h,3);box('#e6ff89',xx,yy-h,1);
     if(h>18)line(acid,xx-2,yy-h,xx-4,yy-h-3,1);
   }
 }
 if(n===3){
   for(let j=0;j<6;j++){
     const f=clamp((z+.16-.012*j)*9);
     if(f>0&&f<1)spark('#c0ffff',x+(j%2?1:-1)*(1-f)*32,y-5-j*2,3);
   }
   for(let i=-2;i<=2;i++){
     const lag=Math.abs(i)*.025,p=ease((z-lag)*9)*(1-ease((z-.43-lag)*7));
     const h=(28+rank*8+11*cos(i*3)-Math.abs(i)*6)*p;
     crystal(ctx,x+i*7,y-2+cos(i*3)*3,h,i*(4+rank));
     if(h>10&&z<.4)spark('#f5ffff',x+i*(11+rank),y-h,2);
   }
   splinters(box,x,y,z,24+rank*6,6+rank*3);
   splinters(box,x,y-8,z-.45,25,7,2);
 }
 if(n===8){
   if(up)spray(ctx,x,y,z);
   for(let j=0;j<17;j++){
     const p=(z+.42)*1.55-j%5*.052;
     if(p<0||p>1)continue;
     const along=dist-Math.max(0,dist-14)*(1-p)**2,side=p*Grimorio.halfWidth('M08',along,{areaBonus})*sin(j*45),height=17+cos(j*7)*10;
     const [u,v]=loc(along,side,height),[bx,by]=loc(Math.max(Math.min(12,dist),along-15),side*.87,height+2);
     line('#396899',bx,by,u,v,4);line(blue,bx,by-1,u,v-1,2);
     line('#efffff',u-4*c,v-4*s,u+5*c,v+5*s,1);
   }
   for(let j=-rank;j<=rank;j++){
     const t=z-Math.abs(j)*.024;
     const [u,v]=loc(dist-6-Math.abs(j)*5,j*10);
     const h=(19+rank*5+10*sin(j*8))*ease(t*10)*(1-ease((t-.21)*6));
     crystal(ctx,u,v,h,c*18+j*4);
   }
   splinters(box,x,y,z+.01,32+rank*8,8+rank*3,3);
 }
 if(n===23){
   debris(ctx,x,y,z,R,['#375695','#6dc7ff','#e6ffff']);
   const count=up?5:4;
   for(let j=-count;j<=count;j++){
     const [u,v]=loc(dist+8*sin(j*2),j*R/count);
     const t=z+.13-Math.abs(j)*.036;
     const h=(24+rank*11+11*cos(j*5))*ease(t*8)*(1-ease((t-.67)*5));
     if(h>1){
       crystal(ctx,u,v,h,8*sin(j*9+1));
       crystal(ctx,u+4,v+1,h*.49,-9*cos(j));
     }
     if(t>.68)splinters(box,u,v-8,t-.68,19,3,j);
   }
 }
 if(n===6){
   const q=ease((z+.42)*3);
   for(const side of [-1,1]){
     const px=hx+side*(32-15*q),py=hy-20;
     for(let i=-2;i<=2;i++){
       const xx=px-side*i*i,yy=py+8*i;
       line('#434481',xx-side*2,yy-4,xx,yy+3,5);
       line(i%2?blue:violet,xx-side*2,yy-4,xx,yy+3,3);
       box('#efffff',xx-1,yy-3,2);
     }
     spark('#b4f4ff',px,py-18+36*tail,3);
   }
 }
 if(n===10){
   let from=hand;
   targets.forEach(([u,v],i)=>{
     const ms=(step==null?z+.27-i*.13:z)*1000;
     if(ms<0&&ms>-430)spark(blue,from[0],from[1],round(3+3*cos(ms*.04)));
     discharge(ctx,...from,u,v-18,ms,i,up);from=[u,v-18];
   });
 }
 if(n===13){
   for(let j=0;j<4;j++){
     const b=j*PI/2+.6,r=R*(.95-.27*ease((z+.3)*3));
     const u=x+cos(b)*r,v=y+sin(b)*r*.8;
     const h=16+8*rise;
     line('#744d9a',u,v,u,v-h,4);line(violet,u,v,u,v-h,2);
     for(const k of [-1,1]){
       line(violet,u,v-h*.4,u+k*6,v-h*.67,2);
       line('#fff6da',u+k*6,v-h*.67,u,v-h,1);
     }
     gleam(u,v-h-4,violet);
   }
 }
 if(n===15){
   for(let j=0;j<10;j++){
     const q=(j*.1+time*.87)%1,angle=q*4+j*2.4;
     const u=hx+cos(angle)*(9+12*q),v=hy-54*q;
     line('#338c71',u-3,v+3,u+2,v-2,3);box(green,u,v-2,3,2);
     if(j%3===0)spark('#fff4bb',u,v,2);
   }
   if(rise>0){box('#cdffd4',hx-1,hy-44-10*tail,3,11);box(green,hx-5,hy-40-10*tail,11,3);}
 }
 if(n===16){
   const q=clamp((z+.45)/.95);
   for(let j=0;j<19;j++){
     const k=(j%7)/7,b=j*2.4;
     if(!move&&j>5)break;
     const [u,v]=loc(move*k,10*sin(b),3+q*(9+13*cos(b)**2));
     if(j<7&&q<.88)flame(ctx,u,v+6,1,Math.floor(q*11)+j,j%2);
     line('#5c3948',u,v,u-6*c,v-6*s+4,3);
     box(j%3?fire:gold,u,v,2);
   }
   if(z>=0)blast(x,ty,z*2,gold,21,7);
 }
 if(n===18){for(let j=step??0;j<(step==null?(up?5:3):step+1);j++){
   const [u,v]=targets[j%targets.length],d=step==null?z+.14-j*(up?.33:.48):z;
   if(up&&d>=0&&d<.51){
     const p=d/.51;
     ctx.save();ctx.globalAlpha*=clamp((1-p)*3);
     for(let k=1-rank;k<rank;k++){
       const f=p-.05*Math.abs(k);
       if(f>0)flame(ctx,u+k*(5+10*f),v+3*cos(k*4),Math.max(1,round((rank===3?2.5:1.6)*sin(f*PI))),Math.floor(f*9)+j+k,k<0);
     }
     ctx.restore();
   }
   if(d>-.32&&d<.33){
     const top=v-133;
     if(d>=0){
       for(let i=-2;i<=2;i++){
         const b=i*1.3+j*2,r=R*clamp(6*d);
         const px=u+cos(b)*r,py=v+sin(b)*r*.7;
         const height=sin(PI*d/.33)*(6+3*Math.abs(i));
         box('#534685',px-2,py-1,6,3);
         box('#7487f0',px,py-height,4,5);
         box('#d5fcff',px+1,py-height,2,3);
         if(up)box('#ffbb4b',px-4,py-height*.6,2,3);
       }
     }
     if(d<0)for(let i=0;i<5;i++){
       const q=clamp(1+d/.32);
       box(i%2?'#695798':'#9ba4fc',u+(i-2)*(12-9*q),top+18*(1-q)+sin(i)*6,3,4);
     }
     discharge(ctx,u+sin(j*12)*12,top,u,v-15,d*1000,j,true);
   }
 }}
 if(n===24){
 const count=[0,8,14,20][rank];
 for(let j=step??0;j<(step==null?count:step+1);j++){
 let d=step!=null?z:time-1.12-j*[0,4,6,8][rank]/(count-1),b=2.4*j+.26,rad=step!=null?0:R*(j===0?0:j%4===0?.24:Math.sqrt((j*7%13+.7)/14));
 let u=x+rad*cos(b),v=y+rad*.37*sin(b);
 if(d<-.69||d>1.7)continue;
 if(d<0){
   const q=-d/.69,xx=u-54*q,yy=v-6-130*q;
   if(rank>=2)for(const side of [-1,1]){
     ribbon(box,t=>[xx-23*t+side*(5+8*sin(t*PI)),yy-50*t],rank===3?7:4,
       rank===3?['#6c318a','#dc4587','#ffa84d','#fff8bb']:['#9a3125','#ef5822','#ffc93f']);
   }
   for(let k=3;k>=0;k--)flame(ctx,xx-k*4,yy-k*8,3-Math.floor(k/2),Math.floor(time*16)+j+k,k%2);
   for(let k=-5;k<=5;k++){
     const width=round(7-Math.abs(k)*.7);
     box('#592239',xx-width,yy+k-2,width*2,1);
     box(k%4?'#a83a22':'#ff7c1a',xx-width+2,yy+k-2,width,1);
   }
   line('#ffd248',xx-3,yy-5,xx+2,yy-1,2);
   if(rank===3){
     line('#fff59d',xx-4,yy-4,xx+3,yy-1,2);line('#ff9a36',xx+3,yy-1,xx-1,yy+3,2);
     for(let i=0;i<5;i++)box('#fff7ac',xx-7*i+9*sin(j+i),yy-11*i,2,3);
   }
 }else{
   const impactRadius=step==null?Grimorio.pulsePoint('M24',{radius:R},j,{x:0,y:0},1,1).radius:R;
   fireballSplash(ctx,u,v,d,impactRadius,'meteor',j);
   debris(ctx,u,v,d,impactRadius,rock,j);
   if(rank>=2&&d<.29)for(let k=0;k<rank+1;k++){
     const b=j+k*tau/(rank+1),r=impactRadius*clamp(d*5);
     ribbon(box,t=>[u+cos(b)*r*t,v+sin(b)*r*.72*t-18*sin(t*PI)*(1-d*3)],5*(1-d*3),rank===3?['#963278','#ff6952',gold,'#fff7ca']:['#ac3726',fire,gold],18);
   }
 }
 }}
 if(n===20){
   const q=ease((z+.29)*1.23),mass=1-q*q;
   if(mass>0&&z>=-.29){
     ctx.save();if(allied)ctx.globalAlpha*=.42;
     const u=y-13,reach=Math.max(38,R);
     for(let i=0;i<9;i++){
       const f=(q+i*.37)%1,b=i*2.4+f*1.9,r=reach*(1-f);
       const px=x+cos(b)*r,py=y+sin(b)*r*.83-13*f;
       line('#693593',px,py,px+cos(b-.45)*7,py+sin(b-.45)*6,3);
       box('#d4afff',px,py,2);
     }
     for(let j=0;j<3;j++)ribbon(box,t=>{
       const b=j*tau/3+q*5+t*2.64,inner=allied?17:5,r=(inner+(reach-inner)*(1-t)**1.38)*mass;
       return [x+cos(b)*r,u+sin(b)*r*.82-(1-t)*5];
     },(allied?5:10)*mass,['#31174e','#702bb0','#ae63eb','#f6d8ff'],allied?22:32);
     if(!allied)for(let i=-6;i<=6;i++){
       const r=Math.sqrt(43-i*i)*mass;
       box('#20102f',x-r,u+i*mass,2*r,2);
     }
     gleam(x+4*mass,u-4*mass,violet);
     ctx.restore();
   }
   blast(x,ty,(z-.39)*2.4,violet,34,10);
 }
 if(n===21)for(let i=up?-2:-1;i<=(up?2:1);i++){if(step!=null&&i+(up?2:1)!==step)continue;let d=step==null?z-(i+(up?2:1))*.24:z;projectile(x,ty,1+d/.52,violet,5,i*39);blast(x,ty,d*3,violet,21);if(d>=0&&d<.2)gleam(x,ty-d*35,violet)}
}

function campaignMagic(ctx,d,ev,seconds,W,H,hand,step=ev.step||0){
 const ash=d.id==='M16';
 const hx=(ev.departure?.x??ev.x)*W,hy=(ev.departure?.y??ev.y)*H;
 const x=(ash?ev.x:ev.tx)*W,y=(ash?ev.y:ev.ty)*H;
 const dist=Math.hypot(x-hx,y-hy),a=Math.atan2(y-hy,x-hx),c=cos(a),s=sin(a);
 const rank=ev.rank||1,n=d.i,R=(ev.radius||ev.radiusPx||32)*W/(1536*(globalThis.PisoCaverna?.escala||2));
 const loc=(u,v=0,h=0)=>[hx+c*u-s*v,hy+s*u+c*v-h];
 const time=seconds+1.15,targets=[[x,y]];
 if(!hand&&seconds<0&&!ev.ally&&globalThis.GestosEquipados?.origin&&globalThis.MagiasVisuais){
   const gesture=MagiasVisuais.bookGesture(n),dir=globalThis.PersonagemAnimado?.heading(x-hx,y-hy,'down')||'right';
   const joint=GestosEquipados.origin(gesture,dir,MagiasVisuais.spells[gesture][2]);
   if(joint)hand=[hx+joint[0]*42/66,hy+joint[1]*42/66];
 }
 ctx.save();
 ctx.globalAlpha*=clamp((1.14-seconds)*3);
 magic(ctx,{n,rank,allied:!!ev.ally,evolution:ev.evolution,hx,hy,x,y,hand:hand||loc(13,0,27),a,R,time,targets,loc,dist,move:dist,step,areaBonus:ev.areaBonus,facing:round(a*4/PI)});
 ctx.restore();
}
// Kanthor surge atrás do herói. Os fragmentos de guarda ficam à frente dos pés.
function guardianBehind(ctx,x,y,age,rank){
 if(age<0||age>=1150)return;
 const p=age/1150;
 globalThis.FonteKanthor?.drawOath(ctx,x,y,p,rank);
}
function oath(ctx,x,y,p,rank){
 const {box,line}=brushes(ctx);
 const rise=ease(p*4),sway=sin(p*PI);
 for(const side of [-1,1]){
   const u=x+side*(16+8*rise),v=y-2-4*sway;
   // Os dois lados da guarda se fecham como placas de um único escudo.
   const plate=t=>[u+side*(5*sin(PI*t)-8*t),v-(10+rank*3)*t*rise+3*sin(PI*t)];
   ribbon(box,plate,4+rank,['#19364f','#39799a','#ffd16b','#fff3be'],22);
   for(let j=0;j<rank*2;j++){
     const f=(p*1.12+j*.31)%1;
     const a=x+side*(16+rank*5+7*sin(j*5+p*4)),b=y-3-f*(25+rank*14);
     line(j%2?'#9edee2':'#ffca67',a,b,a+side,b+2+3*f,1);
     box('#fff4b4',a,b,2);
   }
 }
}
function lunarFlight(ctx,q,j,left,W,H,focus,flight){
 const {box,line}=brushes(ctx),rank=q.rank||1;
 const p=clamp(1-left/flight),x=q.from.x*W,y=q.from.y*H-23;
 const dx=focus.x*W-x,dy=focus.y*H-18-y;
 const len=Math.hypot(dx,dy)||1,curve=(j-1)*(22+6*rank);
 const at=t=>[x+t*dx-sin(t*PI)*dy/len*curve,y+t*dy+sin(t*PI)*(dx/len*curve-9)];
 const tail=f=>at(Math.max(0,p-(1-f)*(.25+.09*rank)));
 const col=['#80dcff','#ffe597','#c9a4ff'][j];
 ribbon(box,tail,4+rank,['#472665','#9075dc',col,'#fffcef'],32);
 const [u,v]=at(p),[a,b]=at(p-.045),theta=Math.atan2(v-b,u-a);
 for(const side of [-1,1])line('#fffde0',u,v,u-9*cos(theta+side*.5),v-9*sin(theta+side*.5),2);
 if(rank>=2)for(const side of [-1,1]){
   const [m,n]=tail(.32);
   line(col,m,n,m-9*cos(theta+side*.7),n-9*sin(theta+side*.7),2);
 }
 if(rank===3)for(let i=0;i<4;i++){
   const [m,n]=tail(i/4);
   box('#fff3aa',m+5*sin(i*3+p*6),n+7*cos(i*3+p*6),2);
 }
}
function impactArt(ctx,d,ev,age,W,H){
 const id=d.id,n=d.i,step=ev.step||0;
 const ms=age,span=n===24?(id==='D24'?570:1150):d.k<2?480:720;
 if(ms<0||ms>=span)return;
 const p=ms/span,q=1-(1-p)**3,lift=sin(PI*p);
 const x=ev.tx*W,y=ev.ty*H,h=y-18;
 const a=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W);
 const range=Math.min(46,ev.radius||34),rank=ev.rank||1;
 const reach=(ev.radius||46)*W/(1536*(globalThis.PisoCaverna?.escala||2));
 const {box,line,spark,blast}=brushes(ctx);
 const gold='#ffbd4b',light='#fff4be',ice='#97eaff',wood='#663b32',green='#97e875',metal='#b8d6df',violet='#bc9dff';
 function path(points,ink,size=2){
   for(let i=1;i<points.length;i++)line(ink,...points[i-1],...points[i],size);
 }
 function edge(points,ink,shine=light){
   path(points,'#34283f',5);path(points,ink,3);path(points,shine,1);
 }
 function shard(u,v,angle,r,ink){
   const dx=cos(angle)*r,dy=sin(angle)*r;
   line(ink,u,v,u+dx,v+dy,3);
   line(light,u+dx*.45,v+dy*.45,u+dx*1.24,v+dy*1.24,1);
 }
 function spray(u,v,ink,length,count=7,angle=-PI/2,width=2.5){
   for(let j=0;j<count;j++){
     const b=angle+width*((j+.5)/count-.5),r=length*(.63+.35*sin(13*j+step))*q;
     shard(u+r*cos(b),v+r*sin(b)+18*p*p,b,(3+j%6)*(1-p),j%3?ink:light);
   }
 }
 function wing(u,v,side,size,col){
   for(let j=0;j<5;j++){
     const xx=u+side*(size-j*2),yy=v-9-j*2-9*lift;
     path([[u,v-j],[xx,yy],[xx+side*4,yy-6]],j%2?col:light,3);
   }
 }
 function shield(u,v,size,ink){
   const w=size*(.75+.25*q);
   for(let i=0;i<w*2;i++){
     const f=i/(2*w),half=w*(1-f*f);
     box(i<w?'#20435699':'#1b2a4799',u-half,v-w+i,half*2,1);
   }
   edge([[u-w,v-w],[u,v-w-4],[u+w,v-w],[u+w*.7,v+3],[u,v+w],[u-w*.7,v+3],[u-w,v-w]],ink);
   line(ink,u,v-w,u,v+w-4,3);box(light,u-4,v-4,9,2);
 }
 function leaf(u,v,side,ink=green){
   line('#235443',u,v,u+side*6,v-5,4);
   line(ink,u,v-1,u+side*5,v-6,2);
   box('#e7f7a6',u+side*3,v-5,2);
 }
 function gust(side,b,ink){
   ribbon(box,t=>{
     const r=reach*(n===21?1-.54*p:.45+.55*q)*(1-.26*t),w=b+side*(1-t)*1.62;
     return [x+cos(w)*r,y-10+sin(w)*Math.min(11,r*.55)-(1-t)*2];
   },8*(1-p*p),[ink===gold?'#983728':'#265478',ink,ink===gold?light:'#d6ffff','#ffffff']);
 }
 function fissures(count,r,col){
   for(let j=0;j<count;j++){
     const b=j*2.4+step*.5,pts=[[x,y]];
     for(let k=1;k<=4;k++){
       const l=k*.25*q*r*(.7+.3*sin(j*5)),w=b+.19*sin(j+k*3);
       pts.push([x+cos(w)*l,y+sin(w)*l*.57]);
     }
     path(pts,'#372034',4);path(pts,col,1);
     const [u,v]=pts[4];box('#614442',u,v-lift*(7+j%4*4),4,3);
     box('#d39d62',u,v-lift*(7+j%4*4),3,1);
   }
 }
 ctx.save();ctx.globalAlpha*=clamp((1-p)*2.4);
 if(rank>1&&p<.35)spark(light,x+6,h-7,rank+1);
 switch(id){
 case 'C01':case 'C11':case 'C16':{
   const ink=n===1?metal:n===11?ice:'#ff7141';
   for(let j=-1;j<=1;j++){
     const v=h+j*7,b=a+j*.18,r=(j?18:32)*q;
     const at=l=>[x+cos(b)*l,v+sin(b)*l];
     ribbon(box,t=>at(-16*(1-p)+(r+16*(1-p))*t),j?4:9,['#3b3447',ink,light,'#fffce3']);
     if(n===16&&j)shard(...at(r),b+j*.7,9*lift,gold);
   }
   if(n===11)shield(x-15*cos(a),h-14*sin(a),8,ice);
   if(n===16)spray(x,h,gold,38,10,a,2.8);
   break;
 }
 case 'C03':shield(x+14,h,12,ice);break;
 case 'C05':case 'C21':
   for(let j=0;j<(n===5?2:3);j++)gust(n===5?-1:1,j*tau/(n===5?2:3)+(n===5?1:-1)*tau*(p*1.4-.4*p*p)+step,n===5?gold:ice);
   break;
 case 'C06':case 'C18':
   for(const side of n===6?[-1,1]:[step%2?-1:1]){
     const phase=(p-(side===1&&n===6?.13:0))*1.25;
     if(phase<0||phase>=1)continue;
     const start=clamp((phase-.31)*1.55),end=clamp(.24+phase*4.8);
     ribbon(box,t=>{
       const l=2*(start+(end-start)*t)-1;
       return [x+side*(l*24+11*l*l-4),h+23*l-8*l*l+phase*10];
     },10*(1-phase*phase),step?['#284072','#418fca',ice,'#f4ffff']:['#962338','#ee5130','#ffaf46','#fffadb'],44);
   }
   spray(x,h,step?ice:gold,25,6,a,2.7);
   if(p<.48)spark(light,x,h,9-12*p);break;
 case 'C08':
   for(const side of [-1,1])for(let j=0;j<2;j++){
     const r=reach*clamp(q-j*.26);
     ribbon(box,t=>[x+side*r*(.74+.26*sin(PI*t)),h+(t-.5)*r],5*(1-p),['#914032',gold,light]);
   }break;
 case 'C10':case 'C13':case 'C20':
   debris(ctx,x,y,ms/1000,reach,rock,step);
   fissures(n===10?5:n===13?8:7,n===20?reach:n===13?reach:range,n===10?gold:n===13?light:'#ff5736');
   if(n===20){
     for(let i=-3;i<=3;i++){
       const f=ms/1000-Math.abs(i)*.025,rise=ease(f*9)*(1-ease((f-.22)*5));
       const u=x+i*reach*.21,v=y+sin(i*4)*9;
       const h=round((Math.abs(i)<=1?7+rank*2:16+rank*6+10*cos(i*4))*rise);
       for(let j=0;j<h;j++){
         const w=round((7+rank)*Math.min(1,(h-j)/6));
         const left=u-w+i*j*.16+round(sin(j*.65));
         box('#402c36',left,v-j,w*2,1);
         box(j>=h-5?'#ffcd80':'#be764b',left+1,v-j,w,1);
         if(j>=h-4)box('#ea9754',left+w,v-j,w,1);
       }
     }
     splinters(box,x,y,ms/1000,reach,10+rank*3,step,true);
   }
   if(n===13)for(let j=0;j<7;j++){
     const b=j*2.4+step,r=reach*q*(.57+.36*cos(j*9));
     const u=x+cos(b)*r,v=y+sin(b)*r*.7;
     ribbon(box,t=>[u+cos(b)*t*8,v-t*lift*(10+8*(j%3))],9,['#342537','#805044',n===13?'#e9bc87':'#ef542a',gold],16);
   }
   if(n===10)edge([[x-5,y-35*(1-p)],[x,y-3]],gold);
   if(n===13)spray(x,y,'#dc9c61',32,11);
   break;
 case 'C15':
   for(let j=0;j<5;j++){
     const b=j*2.51;
     ribbon(box,t=>[x+cos(b)*t*reach*.55,h+sin(b)*t*reach*.48],10*(1-p),['#a24829',gold,light]);
   }
   spark(light,x,h,9);spray(x,h,gold,25,9,a,3);break;
 case 'C23':
   if(ev.ally){
     shield(x,y+6-3*lift,6,metal);
     for(const side of [-1,1])shield(x+side*(27+5*q),h+6-6*lift,8,metal);
   }else for(let j=-1;j<=1;j++)shield(x+j*(15+12*q),h+10-9*lift+Math.abs(j)*5,11,metal);
   break;
 case 'C24':oath(ctx,x,y,p,rank);break;
 case 'D01':case 'D18':{
   const u=x,v=y-53-4*lift;
   if(n===18)ribbon(box,t=>[u-10*sin(t*PI),v+22*(t-.5)],8,['#44246a',violet,ice,'#fffadf']);
   else {
     for(const side of [-1,1])ribbon(box,t=>[u+24*(t-.5),v+side*6*sin(t*PI)],4,['#873a28',gold,light]);
     box(light,u-1,v-4,3,9);
   }
   break;
 }
 case 'D21':{
   const dx=cos(a),dy=sin(a),r=44*q-5;
   const at=(l,w)=>[x+dx*l-dy*w,h+dy*l+dx*w];
   ribbon(box,t=>at(r-65*(1-t),0),11*(1-p),['#b22f23','#f6751c',gold,light],48);
   for(const side of [-1,1]){
     ribbon(box,t=>at(r-21*(1-t),side*(1-t)*11),7*(1-p*p),['#a93b24',gold,light]);
     for(let j=0;j<3;j++){
       ribbon(box,t=>at(r-14-j*6-t*17,side*t*(13-j*3+lift*7)),5*(1-p),['#dd5423',gold,light],16);
     }
   }
   spark(light,...at(r,0),6);spray(x,h,gold,25,7,a,2.5);break;
 }
 case 'D03':case 'D08':{
   const len=n===3?32:Math.max(46,238*W/(1536*(globalThis.PisoCaverna?.escala||2))-Math.hypot((ev.tx-ev.x)*W,(ev.ty-ev.y)*H));
   const at=(l,w)=>[x+cos(a)*l-sin(a)*w,h+sin(a)*l+cos(a)*w];
   ribbon(box,t=>at(len*q*t-12*(1-t),0),n===3?11:6,['#293263','#3783bf',ice,'#ffffff'],56);
   for(const side of [-1,1])ribbon(box,t=>at(len*q-16*t,side*(n===3?13:7)*t*t),5,['#346cac',ice,light],18);
   if(n===3)spray(x,h,ice,22,6,a,1.5);
   break;
 }
 case 'D05':case 'D20':{
   const count=n===5?3:5;
   for(let j=0;j<count;j++){
     const b=a+(j-(count-1)/2)*.75/count,r=Math.hypot((ev.tx-ev.x)*W,(ev.ty-ev.y)*H);
     const u=x+(cos(b)-cos(a))*r,v=h+(sin(b)-sin(a))*r;
     if(n===20){
       spark(violet,u,v,5);
       ribbon(box,t=>[u+cos(b)*t*19,v+sin(b)*t*19-8*sin(t*PI)],5,['#552889',violet,light],18);
     }
     shard(u,v,b,6+8*lift,n===5?ice:violet);
   }break;
 }
 case 'D06':
   for(let j=-1;j<=1;j++)ribbon(box,t=>[x+t*22*q-5,h+j*7*t-12*sin(t*PI)+p*p*24],6,['#631d3c','#cc2940','#ff8866'],22);
   spray(x,h,'#e03944',26,6,a+.6,1.65);break;
 case 'D10':spray(x,y,ice,13,3);break;
 case 'D11':
   for(const side of [-1,1])ribbon(box,t=>[x-cos(a)*t*36*q+side*sin(a)*t*12,h-sin(a)*t*36*q-side*cos(a)*t*12],6,['#316584',ice,light]);
   spray(x,h,metal,19,5,a+PI,1.3);break;
 case 'D13':
   for(const side of [-1,1]){
     const u=x+side*(20-10*q);
     edge([[u+side*5,y-23],[u,y],[x,y-4]],metal);
     box(wood,u-4,y-17,9,5);box(gold,u-3,y-16,7,2);
   }
   break;
 case 'D15':
   for(const side of [-1,1])for(let j=0;j<2;j++){
     const u=x+side*(10+q*reach*.68+j*8);
     ribbon(box,t=>[u+side*sin(t*PI)*6,h+(t-.5)*(22+17*q)],4,['#8a4224',gold,light]);
   }
   spark(gold,x,h,5);break;
 case 'D16':spark(ice,x,h,6);shard(x,h,a-.7,12*lift,violet);break;
 case 'D23':
   for(let j=0;j<4;j++){
     const tip=j*PI/2+4+tau*(1.36*p-.36*p*p);
     const at=b=>[x+cos(b)*reach,y-10+sin(b)*Math.min(11,reach*.6)];
     ribbon(box,t=>at(tip-(1-t)*1.04),6*(1-p*p),['#3d3a80','#8494e2',ice,'#f4ffff'],44);
     const [u,v]=at(tip);
     for(const side of [-1,1])line(light,u,v,u+sin(tip)*9+side*cos(tip)*5,v-cos(tip)*7+side*sin(tip)*4,2);
   }
   break;
 case 'D24':{
   const colors=['#88ddff','#ffdf83','#c89fff'],col=colors[step]||ice;
   const b=a+step*tau/3+q*1.1,r=14+rank*3+8*lift;
   ribbon(box,t=>[x+cos(b+3*t)*r,h+sin(b+3*t)*r*.9],(7+2*rank)*(1-p*p),['#392457','#7554bb',col,'#fff9d2'],48);
   if(rank>=2)ribbon(box,t=>[x+cos(b+3*t+.24)*(r-7),h+sin(b+3*t+.24)*(r-7)*.9],4*(1-p),['#67479f',col,light]);
   if(rank===3){
     for(let j=0;j<=step;j++){
       const u=x+(j-1)*15,v=y-47-6*lift-(j===1?6:0);
       for(let k=-5;k<=5;k++){
         const w=Math.sqrt(28-k*k);
         box(colors[j],u-w,v+k,2*w,1);
         if(j!==1)box('#362859',u-w+(j===0?3:-1),v+k,Math.max(1,2*w-2),1);
       }
     }
     spray(x,h,col,25,5,b,2);
   }
   spark(ice,x,h,6);break;
 }
 case 'S01':
   for(const side of [-1,1])for(let j=0;j<2;j++){
     const r=reach*(q*.8+.2)-j*9;
     ribbon(box,t=>[x+side*(12+t*r),y-8-11*sin(t*PI)-5*j],4,['#245f56',green,light]);
   }break;
 case 'S03':
   for(let i=0;i<7;i++){
     const b=i*tau/7,r=16*q;
     ribbon(box,t=>[x+cos(b)*r*t,y-4+sin(b)*t*r*.72-9*lift*t],8,['#703629','#d17829',gold,light],16);
   }
   for(let i=0;i<19;i++)box(light,x+cos(i*2.4)*reach*q,y-30*p+sin(i)*17,2);
   break;
 case 'S05':case 'S13':case 'S18':case 'S21':{
   const col=n===13?'#baf44d':n===18?gold:n===21?'#81fcd8':green;
   if(n===5)for(let i=0;i<3;i++){
     const u=x-12-3*lift,v=y-6-i*5;
     line('#794432',u,v,u+12,v-5,6);line('#ffe5b0',u,v,u+12,v-5,3);
   }
   if(n===13)for(const side of [-1,1]){
     for(let j=0;j<3;j++)leaf(x+side*(9+j*3),y-6-j*8-9*lift,side,col);
     for(let j=0;j<4;j++)box('#a968ce',x+side*(12+j*3+9*q),h-j*4+15*p*p,3);
   }
   if(n===18)for(const side of [-1,1])wing(x+side*7,h,side,13,col);
   if(n===21)for(let j=0;j<2;j++)ribbon(box,t=>{
     const b=t*5+step+p*4+j*1.5;
     return [x+(t-.5)*74,y-46-8*sin(b)-9*j];
   },7*lift,['#2a887baa','#46d1c199','#aeffbedd','#fff6bc'],56);
   const v=y-39-q*17;
   box(col,x-2,v-6,4,12);box(col,x-6,v-2,12,4);box(light,x-1,v-2,2,4);
   break;
 }
 case 'S06':case 'S11':
   for(let i=0;i<3;i++){
     const side=n===6?-1:1;
     ribbon(box,t=>[x+side*(14+t*31*q),h+9*i-8-12*t*t],6,n===6?['#1d513d',green,light]:['#322249','#7748ae',violet]);
     if(n===6)leaf(x-18-i*9*q,y-6-i*8,-1);
   }break;
 case 'S08':case 'S20':{
   const count=n===8?3:10;
   fissures(4,n===8?18:reach,'#a38048');
   for(let j=0;j<count;j++){
     const b=j*2.4,r=n===8?13:reach*Math.sqrt((j+.5)/count);
     const u=x+cos(b)*r,v=y+sin(b)*r*(n===8?.38:.86);
     const growth=clamp((p-.027*(j%4))*4.6)*clamp((1-p)*4),side=cos(b)>0?1:-1;
     if(!growth)continue;
     const stem=t=>{
       const f=t*growth;
       return [u+side*(7*sin(f*5.1)-f*3),v-f*(32+8*sin(j*5))];
     };
     ctx.beginPath();ctx.moveTo(u,v);
     for(let k=1;k<=9;k++)ctx.lineTo(...stem(k/9));
     ctx.strokeStyle='#362136';ctx.lineWidth=5;ctx.stroke();
     ribbon(box,stem,8,[wood,'#97603b','#588335',n===8?green:'#d9bc50'],24);
     for(let k=1;k<=3;k++){
       const [cx,cy]=stem(k*.24),dir=k%2?side:-side;
       if(n===8)leaf(cx,cy,dir);
       else ribbon(box,t=>[cx+dir*t*8,cy-t*t*8],4,['#77312c','#c45537','#ffe789'],12);
     }
     shard(...stem(1),-PI/2-side*.66,9*growth,n===8?green:'#ffb758');
   }break;
 }
 case 'S10':
   for(const side of [-1,1]){
     const u=x+side*21;
     line(wood,u,y-3,u-side*7,y-18*q,4);leaf(u,y,side);
     flame(ctx,u,y-3,1,Math.floor(ms/65),side<0);
   }break;
 case 'S15':flame(ctx,x,y-32-q*26,2,Math.floor(ms/58),true);spray(x,y-43,gold,22,6);break;
 case 'S16':
   for(const side of [-1,1])ribbon(box,t=>[x+side*18*sin(t*6+p*3),y-20*t-3],5,['#235047',side===1?green:gold,light],44);
   break;
 case 'S23':
   for(let i=0;i<3;i++){gust(-1,q*4+i*2.1,green);leaf(x+cos(i*2.1+q*4)*30,y-8+sin(i*2.1+q*4)*14,1);}
   break;
 case 'S24':{
   const bloom=ease(p*3.8);
   for(const side of [-1,1]){
     for(let i=0;i<3+rank;i++){
       const u=x+side*12,v=h+6-i*2;
       const size=(18+rank*5-i*1.6)*bloom;
       ribbon(box,t=>[u+side*size*(t+.18*sin(t*PI)),v-t*(9+i*7+9*lift)*bloom+5*sin(t*PI)],9-i*.5,
         ['#17464d','#349c81',i%2?green:'#8fffe0','#fffecb']);
     }
     for(let j=0;j<rank*2;j++)leaf(x+side*(16+j*4+8*sin(j+p*5)),y-56*p-j*4,side);
     if(rank===3)ribbon(box,t=>[x+side*(7+37*t),y-51-10*sin(t*PI)+8*t+5*cos(p*6+t*5)],6*lift,['#307887','#6ef9d0',light]);
   }
   spark(light,x,y-47-9*lift,4+rank);break;
 }
 case 'O01':case 'O06':case 'O10':case 'O24':{
   const u=x+27,v=y-6;
   if(n!==1){
     box('#343043',u-6,v-9,13,10);box(metal,u-10,v-12,21,5);
     box('#697082',u-7,v-8,15,3);box(light,u-10,v-12,20,1);
   }
   // O personagem já empunha o martelo. O brilho marca a batida na bigorna.
   if(n!==1&&p<.38)box(light,u-4,v-14,9,2);
   if(n===6||n===24)flame(ctx,u,v-11,n===24?2:1,Math.floor(ms/64),false);
   if(n===10)shield(x-12,h,9,ice);
   if(n===24){
     const rise=ease((p-.12)*3.6);
     for(let j=1-rank;j<rank;j++){
       const theta=-PI/2+j*.49;
       const at=(l,w=0)=>[x+cos(theta)*l-sin(theta)*w,y-37+sin(theta)*l+cos(theta)*w];
       const tip=35+rise*(11+rank*3);
       ctx.save();ctx.globalAlpha*=rise;
       line(wood,...at(tip-31),...at(tip-20),4);
       line(gold,...at(tip-22,-7),...at(tip-22,7),3);
       ribbon(box,t=>at(tip-21+t*23),8,['#73312e','#ff7026',gold,'#fffbc5'],22);
       ctx.restore();
     }
     if(rank>=2)for(const side of [-1,1])flame(ctx,x+side*(18+15*rise),y-3,rank-1,Math.floor(ms/60),side<0);
   }
   if(n===6)for(let j=0;j<6;j++){
     const b=j*2.4;
     ribbon(box,t=>[x+cos(b)*reach*t*q,y+sin(b)*reach*.74*t*q-6*sin(t*PI)],6,['#933431','#fb7727',gold]);
   }
   if(n===1)shield(x-15,h,10,gold);
   spray(u,v-12,gold,n===1?15:27,7);
   break;
 }
 case 'O03':
   fireballSplash(ctx,x,y,ms/1000,reach,'bomb');
   debris(ctx,x,y,ms/1000,reach,steel);break;
 case 'O05':
   for(let j=0;j<14;j++){
     const t=(p+j*.17)%1,u=x+sin(j*7)*range*.73,v=y+cos(j*7)*14;
     line(ice,u+4,v-53*(1-t),u,v-53*(1-t)+7,2);
     if(t>.7)box('#b9fcff',u-3,v,7,2);
   }break;
 case 'O08':{
   const snap=clamp((p-.08)*8),open=1-snap+.12*sin(snap*PI*3)+.27*clamp((p-.63)*4);
   edge([[x-19,y],[x+19,y]],metal);
   for(const side of [-1,1]){
     const u=x+side*(6+16*open),v=y-22+13*open;
     const hinge=x+side*15;
     edge([[hinge,y],[u+side*4,v+9],[u,v-4]],metal);
     for(let j=0;j<3;j++){
       const cx=u+side*j,cy=v+j*5;
       for(let i=0;i<7;i++){
         box('#364158',cx-side*i-1,cy-2+i*.23,3,6-i*.54);
         box(i<3?metal:'#faffea',cx-side*i-1,cy-2+i*.26,2,3-i*.24);
       }
     }
     box('#3c2940',hinge-4,y-4,9,8);box('#bb6738',hinge-3,y-3,7,6);box(light,hinge-1,y-2,3,2);
   }
   if(snap===1)spray(x,y-16,gold,20,7);break;
 }
 case 'O11':
   for(let j=0;j<15;j++){
     const b=j*2.4,r=reach*Math.sqrt((j+1)/15)*q,u=x+cos(b)*r,v=y+sin(b)*r*.77;
     const size=(6+j%5)*q;
     for(let i=-4;i<=4;i++){
       const width=size*Math.sqrt(1-i*i/20);
       box(i<0?'#302339':'#201a2b',u-width,v+i,2*width,1);
     }
     if(p<.46)box('#655074',u-3,v-lift*(7+j%9),3,4);
     box('#251e35',u-6,v-2,13,5);box('#6a5178',u-4,v-2,6,1);
     box('#38273f',u,v-18*lift,3);
   }break;
 case 'O13':case 'O23':{
   const u=n===13?x:x-10,v=y-26*q;
   line(wood,u,y,u,v,5);
   for(let i=0;i<(n===13?2:5);i++)line('#fb9052',u-5,v+4*i,u+5,v+4*i-2,3);
   if(n===13)for(const side of [-1,1]){
     edge([[u,v],[u+side*9,v-4],[u+side*10,v-13]],gold);
     path([[u+side*10,v-13],[u+side*17,v-8],[u+side*15,v-4],[u+side*reach*q,v+10]],ice);
   }
   spark(ice,u,v,5);
   break;
 }
 case 'O15':
   for(let i=0;i<8;i++){
     const b=i*PI/4+q*2;
     const r=9+5*(1-q);
     const u=x+cos(b)*r,v=y-49+sin(b)*r;
     box(wood,u-3,v-3,7);box(gold,u-2,v-2,5);box(light,u-2,v-2,3,1);
   }spark(light,x,y-49,5);break;
 case 'O16':
   for(let i=-2;i<=2;i++){
     const u=x+(14-4*q)*i,v=h+Math.abs(i)*5-14*(1-q);
     box('#863c29aa',u-3,v-11,6,20);
     path([[u-4,v-12],[u+3,v-14],[u+3,v+9],[u,v+12],[u-4,v+9],[u-4,v-12]],'#e99151',2);
     box(light,u-2,v-10,2);
   }break;
 case 'O18':case 'O20':case 'O21':
   if(n===18){
     // O virote se crava pelo mesmo ângulo do voo.
     const side=step%2?-1:1;
     const u=x-side*24*(1-p),v=y-12-13*(1-p);
     edge([[u,v],[x,y-9]],metal,gold);
     line(wood,u,v,x,y-9,2);
     spray(x,y-10,gold,26,5,-PI/2,2.6);
     fissures(4,24,gold);
   }else if(n===20){
     fissures(5,reach,gold);
     spray(x,y-6,metal,reach*.82,9,-1.4,2.3);
   }
   else {box(wood,x-7,y-5,15,6);box(metal,x-5,y-7,11,3);spark(gold,x,y-9,4);}
   {
     const radius=reach;
     debris(ctx,x,y,ms/1000,radius,n===18?rock:steel,step);
     if(n!==18)fireballSplash(ctx,x,y,ms/1000,radius,n===21?'mine':'shell',step);
   }
   break;
 }
 ctx.restore();
}
function draw(ctx,ev,age,W,H){
 if(ev.cancelled||age<0||age>1150)return;
 const d=Grimorio.actions[ev.art],id=ev.code||d?.id;
 if(!id)return;
 if(ev.kind==='grimPassive'){
   const x=ev.x*W,y=ev.y*H-65-age*.018-ev.lane*16;
   ctx.save();ctx.textAlign='center';ctx.font='bold 13px Georgia, "Times New Roman", serif';
   ctx.globalAlpha*=Math.max(0,Math.min(1,(1100-age)/350));
   const text='◆ '+Grimorio.catalog[id].name;
   ctx.strokeStyle='#140d20';ctx.lineWidth=3;ctx.strokeText(text,x,y);
   ctx.fillStyle='#ffe398';ctx.fillText(text,x,y);ctx.restore();return;
 }
 if(id==='ricochet'){
   const p=(age-65*(ev.step-1))/145;
   if(p<0||p>=1)return;
   const {line,spark}=brushes(ctx);
   const dx=(ev.tx-ev.x)*W,dy=(ev.ty-ev.y)*H;
   const u=ev.x*W+dx*p,v=ev.y*H+dy*p-18;
   line('#9470e2',u-dx*.26,v-dy*.26,u,v,4);
   line('#cbffff',u-dx*.21,v-dy*.21,u,v,2);spark('#cdfbff',u,v,3);
   return;
 }
 if(id==='chain'){
   const ms=age-(ev.step||0)*29;
   const angle=Math.atan2((ev.ty-ev.y)*H,(ev.tx-ev.x)*W);
   const sx=ev.x*W+(ev.step?0:cos(angle)*12),sy=ev.y*H+(ev.step?-18:sin(angle)*8-25);
   if(ev.wet)spray(ctx,ev.tx*W,ev.ty*H,ms/1000);
   discharge(ctx,sx,sy,ev.tx*W,ev.ty*H-18,ms,ev.step||0,ev.rank>=2);
   return;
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
       ctx.font='bold 12px Georgia, "Times New Roman", serif';ctx.textAlign='center';ctx.fillStyle='#fff2b4';
       ctx.fillText(d.name,ev.tx*W,ev.ty*H-(ev.labelLift??54)-age/30);ctx.restore();
     }
   }
   return;
 }
 if(id==='link')discharge(ctx,ev.x*W,ev.y*H-21,ev.tx*W,ev.ty*H-12,age);
 else if(d&&ev.kind==='grimPulse')impactArt(ctx,d,ev,age,W,H);
}
// O ponto de chegada é o mesmo usado pela resolução do pulso. A câmera
// só determina quão longe o projétil começa, inclusive no palco do grimório.
function siegeFlight(ctx,id,j,left,x,y,duration){
 if(left<=0||left>duration)return;
 const bolt=id==='O18',side=j%2?-1:1;
 const matrix=ctx.getTransform?.();
 const width=ctx.canvas?.width||320,height=ctx.canvas?.height||220;
 const sx=matrix?.a||1,sy=matrix?.d||1;
 const edgeX=side>0?-(matrix?.e||0)/sx:(width-(matrix?.e||0))/sx;
 const top=-(matrix?.f||0)/sy;
 const startX=bolt?edgeX-side*50:x+side*105;
 const startY=bolt?y-80:top-64;
 const f=left/duration;
 const pos=t=>{
   const k=bolt?t:t*(1.55-.55*t);
   return [x+(startX-x)*k,y-9+(startY-y+9)*k-(bolt?36:48)*sin(PI*t)];
 };
 const [u,v]=pos(f),[bx,by]=pos(f+.025);
 const len=Math.hypot(bx-u,by-v)||1,c=(bx-u)/len,s=(by-v)/len;
 const at=(l,w=0)=>[u+c*l-s*w,v+s*l+c*w];
 const {line,box}=brushes(ctx);
 if(bolt){
   line('#392634',u,v,...at(49),6);line('#ab6437',...at(7),...at(49),3);
   line('#ffe49b',...at(6,-1),...at(45,-1),1);
   for(const k of [-1,1]){
     line('#422f42',u,v,...at(13,k*5),5);
     line('#d2eced',u,v,...at(13,k*5),3);
     line('#bf4a2e',...at(36),...at(50,k*5),4);
     line('#ffbb50',...at(36),...at(50,k*5),1);
   }
 }else{
   for(let k=6;k>=1;k--){
     const [a,b]=at(7*k,2*sin(k+j));
     if(k>3)box('#60536688',a-4,b-5,9,8);
     else flame(ctx,a,b+5,k===1?2:1,Math.floor(left*26)+k,k%2);
   }
   for(let i=-9;i<=9;i++){
     const w=Math.sqrt(85-i*i);
     box('#231e32',u-w,v+i,2*w,1);
     box(i<0?'#586073':'#383048',u-w+2,v+i,Math.max(1,2*w-4),1);
   }
   line('#d87c38',...at(-3,-8),...at(-3,8),3);
   box('#fff0ba',u-5,v-5,4,2);
 }
}
function fields(ctx,s,W,H,alliedField){
 const a=s.adv;
 const trail=a.grimDuos?.M16;
 if(s.scene==='cave'&&trail?.until>a.clock&&trail.floor===a.floor&&trail.run===a.run&&Grimorio.ready(a,'M05')){
   ctx.save();
   for(let i=0;i<=18;i++){
     const t=i/18,x=(trail.from.x*(1-t)+trail.to.x*t)*W,y=(trail.from.y*(1-t)+trail.to.y*t)*H;
     ctx.fillStyle='#d9502a99';ctx.fillRect(x-3,y-2,7,3);
     ctx.fillStyle='#ffce74';ctx.fillRect(x,y-3-3*sin(a.clock*8+i*3),2,2);
   }
   ctx.restore();
 }
 if(s.scene==='cave'&&a.beaconUntil>a.clock&&globalThis.PisoCaverna?.patamar){
   const exit=a.beaconRank===3&&a.rites?.waypoint||PisoCaverna.patamar('ascent'),dx=(exit.x-s.x)*W,dy=(exit.y-s.y)*H;
   if(Math.hypot(dx,dy)>(exit===a.rites?.waypoint?5:64)){
     ctx.save();ctx.translate(s.x*W,s.y*H);ctx.rotate(Math.atan2(dy,dx));
     const u=39+Math.sin(a.clock*5)*3;
     ctx.beginPath();ctx.moveTo(u,-7);ctx.lineTo(u+12,0);ctx.lineTo(u,7);ctx.lineTo(u+3,0);ctx.closePath();
     ctx.strokeStyle='#102621';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#baffa7';ctx.fill();ctx.restore();
   }
 }
 for(const q of a.grimCasts||[]){
   if(q.floor!==a.floor||q.run!==a.run||s.scene!=='cave')continue;
   const scale=W/(1536*(globalThis.PisoCaverna?.escala||2)),p=q.p,age=a.clock-q.start,x=q.x*W,y=q.y*H;
   ctx.save();ctx.lineWidth=1.5;
   if(q.id==='O18'||q.id==='O20'){
     const wind=Grimorio.windMs(Grimorio.catalog[q.id])/1000;
     for(let j=q.step;j<p.count;j++){
       const left=wind+Grimorio.pulseDelay(p,j)-age,duration=j===0?wind:.37;
       if(left>duration)break;
       const point=Grimorio.pulsePoint(q.id,p,j,q,W,H);
       if(q.ally&&alliedField)alliedField(q,()=>siegeFlight(ctx,q.id,j,left,point.x*W,point.y*H,duration));
       else siegeFlight(ctx,q.id,j,left,point.x*W,point.y*H,duration);
     }
   }
   if(q.id==='D24'){
     const enemies=a.visited?.[a.run+'-'+a.floor]?.enemies;
     const focus=enemies?.find(e=>e.id===q.target&&e.hp>0)||q;
     for(let j=q.step;j<3;j++){
       const left=Grimorio.windMs(Grimorio.catalog.D24)/1000+Grimorio.pulseDelay(p,j)-age;
       const flight=j===0?Grimorio.windMs(Grimorio.catalog.D24)/1000*(1-Grimorio.bowRelease):.32;
       if(left>flight)break;
       if(left>0)lunarFlight(ctx,q,j,left,W,H,focus,flight);
     }
   }
   if(q.id==='D10'){
     const {line}=brushes(ctx);
     for(let j=q.step;j<p.count;j++){
       const left=.25+j*p.duration/(p.count-1)-age;
       const flight=j===0?.25*(1-Grimorio.bowRelease):.24;
       if(left>flight)break;
       const angle=2.4*j+.26,r=scale*p.radius*Grimorio.scatter(j);
       const u=x+cos(angle)*r-36*left/flight,v=y+sin(angle)*r-110*left/flight;
       line('#29304e',u-8,v-26,u,v,4);
       line('#6edbde',u-8,v-26,u,v,2);
       line('#ffffcd',u-3,v-10,u,v,1);
       for(const side of [-1,1])line('#a6ffff',u-6,v-19,u-8+side*3,v-26,2);
     }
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
globalThis.GrimorioEfeitos={guardianBehind,discharge,ignition,crystal,draw,fields,mastery,flourish,magic,brushes,campaignMagic};
})();
