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
 const time=age/1000,pi=Math.PI,cos=Math.cos,sin=Math.sin;
 const x=ev.x*W,y=ev.y*H-21,u=ev.tx*W,v=ev.ty*H;
 const scale=W/(1536*PisoCaverna.escala),r=(ev.radius||32)*scale;
 const fire=['M01','M05','M24','O03','O06','O18','O20','O21','O24'].includes(id);
 const ice=['M03','M08','M23'].includes(id);
 const color=fire?'#ff8433':ice?'#76efff':id==='M11'?'#b4fc55':id==='link'?'#ffe692':id==='chain'?'#86c6ff':GrimorioDados.trees[d?.k||0].color;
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
   if(ev.kind==='grim')mastery(ctx,d.k,d.i,x,y+21,time-(d.k===1?.42:['M24','D10','O20'].includes(id)?.25:.32),angle,true);
   else if(ev.step===0||['M24','M18','O20'].includes(id))mastery(ctx,d.k,d.i,u,v,time,angle);
 }
 if(ev.kind==='grim'){
   const progress=Math.min(1,time/(d.k===1?.42:.32));
   ctx.globalAlpha=1-progress;
   if(d.k===0){
     const theta=Math.atan2(v-20-y,u-x);ctx.strokeStyle=color;ctx.lineWidth=5;
     ctx.beginPath();ctx.ellipse(x,y,35,25,theta,-1.9+progress,progress+1.2);ctx.stroke();
   }else if(d.k===1||d.k===2&&id!=='M24'){
     for(let j=0;j<8;j++){const q=Math.max(0,progress-j*.026);dot(x+(u-x)*q,y+(v-20-y)*q,j?color:'#fffcec',8-j)}
   }else ring(x,y+17,progress*47,color);
 }else{
   ctx.globalAlpha=1-p*p;
   if(id==='M18'||id==='chain'||id==='O23'||id==='M10'||id==='link'){
     let px=id==='M18'?u:x,py=id==='M18'?v-126:y,ox=px,oy=py;
     for(let j=1;j<=10;j++){
       const nx=ox+(u-ox)*j/10+(j<10?sin(j*42+Math.floor(time*14))*6:0),ny=oy+(v-12-oy)*j/10;
       line(px,py,nx,ny,color,4);line(px,py,nx,ny,'#fffcec',1);px=nx;py=ny
     }
   }
   if(id==='D10'||id==='O20')line(u-19*p,v-54*p,u,v,'#ffde82',3);
   if(id==='O11'||id==='M11')ring(u,v,r,id==='M11'?'#89e72688':'#130e22bb',true);
   if(ice)for(let j=-3;j<=3;j++)line(u+j*6,v,u+j*7+5,v-(j%2?23:34)*(1-p),color,5);
   if(['S08','S20','O08'].includes(id))for(let j=0;j<4;j++)ring(u,v-j*6,15+p*10,color);
   if(['M15','S05','S16','S21'].includes(id)){dot(u,v-40-p*28,'#73ee96',11);line(u-10,v-40-p*28,u+10,v-40-p*28,'#73ee96',5);line(u,v-50-p*28,u,v-30-p*28,'#73ee96',5)}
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
   ctx.strokeStyle=q.id==='M24'?'#ff9954':GrimorioDados.trees[Grimorio.catalog[q.id].k].color;
   ctx.beginPath();ctx.ellipse(x,y,p.radius*scale,p.radius*scale,0,0,Math.PI*2);ctx.stroke();
   if(q.id==='M24')for(let j=q.step;j<p.count;j++){
     const left=.25+j*p.duration/(p.count-1)-age;if(left>.72)break;
     const theta=2.4*j+.26,r=scale*p.radius*Grimorio.scatter(j);
     const u=x+Math.cos(theta)*r,v=y+Math.sin(theta)*r;
     const cx=u-68*left,cy=v-160*left;
     if(q.rank===3){
       ctx.fillStyle='#ff602b';ctx.fillRect(cx-3,cy-4,20,20);
       ctx.fillStyle='#fff799';ctx.fillRect(cx-1,cy-2,16,16);
     }
     for(let k=12;k>=0;k--){ctx.fillStyle=k>6?'#ff521c88':'#ffc646';ctx.fillRect(cx-k*2,cy-k*4,13-k*.6,13-k*.6)}
     ctx.fillStyle='#843938';ctx.fillRect(cx+2,cy+2,9,9);ctx.fillStyle='#fff197';ctx.fillRect(cx+2,cy+6,6,2);
   }
   ctx.restore();
 }
}
globalThis.GrimorioEfeitos={draw,fields,mastery,flourish};
})();
