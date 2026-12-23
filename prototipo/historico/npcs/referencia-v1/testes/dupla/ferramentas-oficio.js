// Ferramentas de trabalho no espaço do manequim. A mão é a origem da peça.
globalThis.FerramentasOficio=(()=>{
 const ink='#231c26',oak='#93502f',light='#efb76d',gold='#e8a748',white='#fff0c7';
 function hammer(d,h,ux,uy,smith){
   const {line,dot,rect}=d;
   const at=(t,n=0)=>dot(h,t*ux-n*uy,t*uy+n*ux);
   const head=at(16);
   line(ink,at(-5),at(19),5);line(oak,at(-4),at(18),3);
   line(light,at(2,-1),at(15,-1));
   for(const k of [-4,6,11])line(gold,at(k,-1),at(k,1));
   // Faces de impacto, aro de bronze e cunha.
   line(ink,at(16,-6),at(16,6),9);
   line('#50607a',at(16,-6),at(16,6),7);
   line('#9caabe',at(17,-5),at(17,6),4);
   for(const j of [-6,6]){
     line(ink,at(12,j),at(20,j),4);
     line('#b9c7ce',at(13,j),at(19,j),2);
     line(white,at(16,j),at(19,j));
   }
   line('#eaf4ed',at(19,-4),at(19,4));
   rect(ink,head[0]-2,head[1]-2,5,5);
   rect(smith?gold:'#8ab7bf',head[0]-1,head[1]-1,3,3);
   rect(white,head[0],head[1]-1);
 }
 function special(g,h,dx,dy,d){
   const {line,dot,gem,between,oval,rect}=d;
   // Na vista axial o braço direito fica à esquerda da tela ao olhar para sul.
   const axial=Math.abs(dx)<.1,side=axial?-Math.sign(dy):Math.sign(dx);
   if(g.kind==='hammer'){
     const pitch=dy>0&&!axial?Math.min(.78,g.pitch*.88):g.pitch*.88;
     const x=side*(.58+.53*Math.cos(pitch));
     const y=dy*.23-Math.sin(pitch);
     const length=Math.hypot(x,y);
     hammer(d,h,x/length,y/length,true);
     return true;
   }
   if(g.kind!=='fish')return false;
   const reach=axial?side*.74:dx;
   const tip=dot(h,reach*(16+18*Math.cos(g.pitch)),dy*12*Math.cos(g.pitch)-29*Math.sin(g.pitch));
   const float=dot(h,reach*(27+25*g.pulse),dy*(13+12*g.pulse)+17);
   const rod=t=>dot(between(h,tip,t),0,-3*Math.sin(t*Math.PI));
   for(let j=0;j<5;j++){
     const a=rod(j/5),b=rod((j+1)/5);
     line(ink,a,b,j<2?4:3);line(j<2?oak:light,a,b,j<2?2:1);
     if(j===1||j===3)rect(gold,b[0]-1,b[1],3,1);
   }
   const reel=dot(h,dx*3,4);
   oval(ink,reel[0],reel[1],3,3);gem(reel,gold);
   const mid=dot(between(tip,float,.5),0,4);
   line('#c2e3da',tip,mid,2);line('#c2e3da',mid,float,2);
   line('#83c8ca',dot(float,-4,2),dot(float,4,2));
   gem(float,'#f55238');rect(white,float[0]-1,float[1]-1,3);
   return true;
 }
 function draw(slot,p,d,id,a,w,skin){
   const {line,rect,oval,dot,between,part,gem}=d;
   const row=w.row;
   if(![1,2,3,4,5,6,11,15,16,17,18,19,21,22].includes(row))return false;
   if(slot!==(p.back?'costas':'maos'))return true;
   const [l,r]=p.limbs,arm=p.dx<-.1?l:r;
   const pair=[3,5,16,17,21].includes(row),s=Math.abs(p.dx)<.1?(p.dy>0?-1:1):Math.sign(p.dx);
   const pivot=pair?between(l.hand,r.hand,.5):arm.hand;
   const u=w.contact,side=Math.abs(p.dx)>.95;
   const P=(x,y)=>dot(pivot,s*x,y);
   const box=(c,x,y,b,h)=>rect(c,pivot[0]+(s>0?x:1-x-b),pivot[1]+y,b,h);
   const disc=(c,x,y,b,h)=>oval(c,Math.round(pivot[0]+s*x),Math.round(pivot[1]+y),b,h);
   const stroke=(c,x,y,b,h,t=1)=>line(c,P(x,y),P(b,h),t);
   const hand=m=>{
     if(p.back||side&&!m.near&&pair)return;
     const [x,y]=m.hand;
     part([x,y],[x,y+1],3,2,skin);
     rect(skin[3],x-1,y-1,3,1);
   };
   if(row===1){
     // Lupa, espelho de bronze e lente de viagem.
     const rim=id==='zrix'?'#d38b46':id==='savra'?'#a1c486':gold;
     stroke(ink,-2,3,6,-6,5);stroke(oak,-2,3,6,-6,3);
     disc(ink,7,-7,6,6);disc(rim,7,-7,5,5);disc('#324355',7,-7,4,4);
     disc('#75b9bc',7,-7,3,3);stroke('#d7f6e6',5,-7,7,-9,2);box(white,9,-6,1,1);
   }else if(row===2||row===15||row===18){
     for(const j of [-1,0,1]){
       const x=4+j*5+2*u,y=-12+Math.abs(j)*4;
       stroke(ink,-1,3,x,y,3);stroke('#88a144',-1,3,x,y);
       disc('#234d34',x,y,4,3);disc('#87ae49',x,y-1,3,2);
       if(row===18){disc('#a04660',x,y-2,3,3);disc('#f69684',x,y-3,2,2);box(white,x,y-3,1,1)}
       else stroke(row===15?'#f2cd79':'#d3de7a',x-2,y,x+2,y-2);
     }
     stroke(light,-2,0,3,2,2);
   }else if(row===3){
     const b=side?9:13;
     disc(ink,0,1,b,6);disc('#a75730',0,1,b-1,5);
     disc(ink,0,-2,b,4);disc('#e49459',0,-2,b-1,3);disc('#9a4126',0,-2,b-2,2);
     for(const x of [-4,2,5])box(x===2?'#9cba55':gold,x,-3,2,2);
     const far=(l.near?r:l).hand;
     line(ink,far,P(4*u,-3),4);line(light,far,P(4*u,-3),2);
     for(let j=0;j<2;j++)box('#ffe5b4',j*6-4+u*2,-7-j*3-u*3,1,3);
   }else if(row===4||row===22){
     const angle=-1.02+1.37*u;
     hammer(d,pivot,s*Math.cos(angle),Math.sin(angle),false);
   }else if(row===5){
     const b=side?7:11;
     const binding=id==='thalindra'?'#415ba5':id==='orlan'?'#854528':'#804354';
     for(const j of [-1,1]){
       stroke(ink,0,-1,j*b,-4,12);stroke(binding,0,-1,j*b,-4,10);
       stroke('#caa477',0,-2,j*(b-1),-5,7);stroke('#fff0be',0,-3,j*(b-1),-6,6);
       for(const y of [-4,-2])stroke('#9b6e4a',j*2,y,j*(b-2),y-2);
     }
     stroke(ink,0,-6,0,4);stroke('#c83e42',1,1,1,6,2);
   }else if(row===6){
     disc(ink,3,-3,6,6);disc('#ac5826',3,-3,5,5);disc(gold,3,-4,4,4);
     stroke(white,1,-6,4,-7);box('#a76029',3,-6,1,5);box(white,5,-5,1,2);
   }else if(row===11||row===21){
     const b=side?7:10;
     box(ink,-b,-8,2*b+1,14);box('#b9804d',1-b,-7,2*b-1,12);
     box('#f8dba2',1-b,-7,2*b-1,9);
     stroke('#976745',1-b,-7,0,-1);stroke('#976745',0,-1,b-1,-7);gem(P(0,-1),'#ce453a');
   }else if(row===16){
     disc(ink,0,-3,8,6);disc('#576077',0,-4,7,5);
     stroke('#9ba8ad',-5,-4,-1,-8,3);stroke('#ff9d3c',-2,-2,4,-7,2);box(white,3,-7,2,1);
   }else if(row===17){
     // Hess trabalha o couro entre as palmas.
     const b=side?7:10;
     stroke(ink,-b,0,b,-4,9);stroke('#9b4827',-b,0,b,-4,7);
     stroke('#eb9551',-b,-3,b,-7,2);stroke('#592d24',-b,2,b,-2);
     for(let i=-b+2;i<b;i+=3)box('#ffd891',i,-2-2*i/b,1,2);
     gem(P(0,-2),'#e8b34a');
   }else if(row===19){
     box(ink,0,-13,7,9);box('#bce7dc',1,-11,5,6);box(oak,1,-14,5,3);
     disc(ink,3,-2,7,6);disc('#8ccace',3,-3,6,5);disc('#245477',3,-1,5,3);
     stroke('#55eee2',-1,-2,7,-2+2*u,2);box(white,0,-6,2,3);
   }
   if(pair){hand(l);hand(r)}else hand(arm);
   return true;
 }
 return {special,draw};
})();
