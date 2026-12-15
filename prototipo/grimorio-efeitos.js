// Posições normalizadas da campanha, com o mesmo instante de impacto usado na simulação.
(function(){
'use strict';
function draw(ctx,ev,age,W,H){
 const d=Grimorio.actions[ev.art],id=ev.code||d?.id;
 if(!id)return;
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
     for(let k=12;k>=0;k--){ctx.fillStyle=k>6?'#ff521c88':'#ffc646';ctx.fillRect(cx-k*2,cy-k*4,13-k*.6,13-k*.6)}
     ctx.fillStyle='#843938';ctx.fillRect(cx+2,cy+2,9,9);ctx.fillStyle='#fff197';ctx.fillRect(cx+2,cy+6,6,2);
   }
   ctx.restore();
 }
}
globalThis.GrimorioEfeitos={draw,fields};
})();
