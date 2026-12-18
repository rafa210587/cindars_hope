// Bustos espectrais. Coordenadas no plano vertical do personagem, chão 2:1.
// Paletas e atributos dos retratos em Vaalara / Deuses. A lâmina, os braços,
// o cabelo e os halos são animados separadamente em uma grade de 112 x 84.
(()=>{
'use strict';
const gods={
 P1:'Kaand',L1:'Alihana',L3:'Nyx',L4:'Selen',J1:'Thandra',J3:'Thoren',
 J4:'Telisandra',N7:'Nyx',A1:'Kanthor',A3:'Alihana',A5:'Anya',
 C08:'Kaand',C20:'Kaand',C23:'Kanthor',C24:'Kanthor',
 D01:'Thandra',D18:'Nyx',D24:'Alihana',M15:'Anya',M18:'Senya',
 S08:'Thandra',S11:'Nyx',S21:'Anya',S24:'Telisandra',
 O05:'Thandra',O10:'Thoren',O23:'Thoren',O24:'Thoren',
 anya_echo:'Anya',senya_rupture:'Senya'
};
// contorno, tecido, dobra, luz, brilho, cabelo, mecha, pele, sombra da pele
const inks={
 Selen:'0b152d 10294d 21508a 77ccf4 e8feff 101128 263f6e f4e1d5 aa8d98',
 Senya:'310f29 821939 dc3a21 ff882a fff7ac 771329 f95322 ffe0ac b95642',
 Alihana:'223451 4b7891 91bacc e5faff ffffc9 b0cfe8 f7ffff ffe6cf bb8780',
 Nyx:'0e0923 211938 48335f 916fd3 e6caff 14132f 604881 9794c9 524070',
 Anya:'13365d 17678c 29b7c4 92fbee ecffff 42c5dd c2ffff 99fff9 39b9ce',
 Thandra:'142e2a 145441 369755 b0df54 fcff98 76432b da883c ffd38a b07547',
 Telisandra:'100f20 342439 6c4351 b68550 ffee85 211929 784457 da945c 864343',
 Kaand:'170f20 322133 60404d dc5835 ffcd62 211726 785058 919669 4d5448',
 Kanthor:'112037 29405a 597996 b4daea ffe087 442733 996047 f6bd7f a76041',
 Thoren:'2d1823 753d32 c57033 ffb22f fff2a4 b4a395 fff3cf e6a56a 944d32'
};
for(const k in inks)inks[k]=inks[k].split(' ').map(c=>'#'+c);
const {round,cos,sin,PI,abs}=Math,cap=v=>Math.max(0,Math.min(1,v));
let buffer;
function sprite(name,t){
 if(!buffer){buffer=document.createElement('canvas');buffer.width=112;buffer.height=84;}
 const b=buffer.getContext('2d'),colors=inks[name];
 b.clearRect(0,0,112,84);
 const dot=(c,x,y,w=1,h=w)=>{b.fillStyle=colors[c]||c;b.fillRect(56+round(x),round(y),w,h)};
 function line(c,x,y,u,v,w=1){
   const n=Math.ceil(Math.max(abs(x-u),abs(y-v)))||1;
   for(let i=0;i<=n;i++)dot(c,x+(u-x)*i/n,y+(v-y)*i/n,w);
 }
 function oval(c,x,y,w,h=w){
   for(let i=-h;i<=h;i++){
     const r=round(w*Math.sqrt(1-i*i/(h*h)));
     dot(c,x-r,y+i,2*r+1,1);
   }
 }
 function poly(c,...p){
   const ys=p.filter((_,i)=>i%2);
   for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
     const xs=[];
     for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
       if((p[i+1]>y)!==(p[j+1]>y))xs.push(round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
     }
     xs.sort((a,b)=>a-b);
     for(let i=0;i<xs.length;i+=2)dot(c,xs[i],y,xs[i+1]-xs[i]+1,1);
   }
 }
 const steel=['Kanthor','Kaand','Thoren'].includes(name),wild=name==='Telisandra',fire=name==='Senya';
 const flow=sin(t*PI),twist=sin(2*PI*t),strike=cap((t-.22)*5),sides=[-1,1];
 // Discos lunares, eclipse e coroa de folhas.
 const moon=name==='Nyx'||name==='Alihana'||fire||steel;
 if(moon){
   const mx=fire||name==='Nyx'?0:-9;
   oval(3,mx,18,18);oval(name==='Nyx'?0:fire||name==='Kaand'?2:4,mx,18,17);
   if(name==='Alihana'){
     b.globalCompositeOperation='destination-out';oval(0,mx+6,15,14);b.globalCompositeOperation='source-over';
   }
   if(name==='Nyx')for(let j=0;j<9;j++)dot(4,-9+2*j,4+round((j-4)**2/5));
 }
 if(wild||name==='Thandra'){
   for(const s of sides)for(let i=0;i<3;i++){
     const x=s*(14+6*i),y=17+5*i;
     line(1,x,y,x+s*3,y-12,2);line(3,x,y,x+s*3,y-12);
     line(3,x+s*2,y-5,x+s*8,y-10);
   }
 }
 if(!steel)for(const s of sides){
   for(let j=0;j<6;j++){
     let x=s*6,y=16+j*3;
     for(let i=1;i<24;i++){
       const u=s*(6+i*(.7+j*.13))+twist*i*.15,v=16+j*3+.65*i+sin(i*.33+j+t*6)*i*.18;
       line(5,x,y,u,v,Math.max(1,6-(i>>2)));line(j%2?6:2,x,y,u,v);
       x=u;y=v;
     }
   }
 }
 // A capa se desfaz em faixas em vez de formar uma base opaca.
 const shoulder=steel||wild?24:16;
 for(const s of sides){
   poly(0,0,26,s*shoulder,35,s*(shoulder+11),77,0,80);
   poly(1,0,27,s*(shoulder-1),35,s*(shoulder+5),75,0,79);
   poly(2,0,36,s*(shoulder-2),34,s*11,53,s*22,77,s*5,66);
   poly(3,0,39,s*(shoulder-3),33,s*10,40);
   for(let i=0;i<4;i++)line(i===0?3:2,s*(6+4*i),54,s*(14+6*i)+twist*3,68+i*4,2);
 }
 poly(8,-5,23,5,23,6,30,12,33,0,40,-11,33,-5,30);
 poly(7,-3,29,6,27,6,31,9,32,0,38,-6,33);
 // Caras e penteados.
 oval(0,0,steel?21:19,steel?11:10,steel?12:11);oval(5,0,19,10,11);
 for(const s of sides){
   if(name!=='Kanthor')poly(8,s*7,21,s*14,18,s*8,26);
   line(7,s*8,22,s*12,20);
 }
 poly(8,-7,17,7,16,8,24,3,30,-2,30,-7,25);
 poly(7,-5,17,6,17,6,25,2,29,-2,28,-5,24);
 poly(5,-9,28,-9,14,-3,10,6,13,10,25,3,16,0,19,-4,17);
 for(const s of sides){
   line(6,0,12,s*6,15,2);line(6,s*6,15,s*8,20);
   line(0,s*2,steel||wild?22:20,s*6,steel||wild?20:19);dot(0,s<0?-5:2,22,4,steel?2:1);
   dot(4,s<0?-4:3,22,2,1);dot(8,0,24,1,2);
   if(!steel){line(6,s*8,20,s*10,31+round(twist));dot(4,s*9,26,1,3);}
 }
 dot(fire?'#b9233a':0,-1,26,3,1);
 if(steel){
   const end=name==='Thoren'?45:34;
   poly(5,-8,23,-3,28,3,28,8,23,6,32,0,end,-6,32);
   for(const s of sides){
     line(6,0,26,s*5,28,2);line(6,s*5,29,s*2,end-4);
     oval(0,s*20,36,10,7);oval(2,s*20,35,9,6);
     line(3,s*13,33,s*21,29,2);line(4,s*21,29,s*27,33);
     if(name==='Kaand'){oval(7,s*21,35,5,4);dot(0,s*21-3,34,2,2);dot(0,s*21+1,34,2,2);dot(7,s*21-2,38,5,3);}
   }
   if(name==='Thoren'){dot(4,-3,38,7,2);line(6,0,31,0,36,2);}
 }else{
   // As mechas cobrem a gola sem esconder o rosto.
   poly(8,-6,25,0,29,6,25,4,31,-4,31);
   poly(7,-4,26,4,26,1,29,-1,29);
   dot(fire?'#b9233a':8,-1,26,3,1);
   for(const s of sides){
     const length=wild?34:name==='Anya'?52:44;
     for(let j=0;j<4;j++){
       let u=s*(j+1),v=11+j;
       for(let i=1;i<=length-11;i++){
         const x=s*(Math.min(8,i*1.14)+j*1.7+Math.max(0,i-10)*.28+sin(i*.36+j*.72+t*5)*i*.08);
         const y=11+i+j;
         line(5,u,v,x,y,3);line(j%2?5:6,u,v,x,y);u=x;v=y;
       }
     }
     line(4,s*8,25,s*8,28);
     line(3,0,41,s*13,34,2);
     if(name==='Anya')line(4,s*11,43,s*22,55);
   }
   if(name==='Alihana'||name==='Anya')dot(4,0,16,1,4);
   poly(4,0,39,3,43,0,47,-3,43);
   if(name==='Thandra')for(let i=-4;i<=4;i++){oval(i%2?3:2,i*2,15-round(i*i/5),2);dot(4,i*2,15-round(i*i/5));}
 }
 function arm(s,u,v){
   const x=s*(shoulder+2),y=44+round((v-34)*.33);
   line(0,s*(shoulder-2),36,x,y,7);line(2,s*(shoulder-2),35,x,y,6);
   line(0,x,y,u,v,6);line(steel?1:2,x,y,u,v,5);line(3,x,y,u,v,2);
   oval(8,u+2,v+2,3);dot(7,u,v,5,4);dot(4,u,v,3,1);
 }
 if(name==='Kaand'||name==='Thoren'){
   const y=10+strike*(name==='Kaand'?17:32);
   arm(1,26,25+strike*19);arm(-1,-28,49);
   line(0,16,55,38,y,5);line(3,17,55,39,y,2);
   if(name==='Kaand'){
     for(const s of sides){
       poly(0,39,y,39+s*9,y-7,39+s*13,y-9,39+s*14,y+7,39+s*8,y+5);
       poly(2,39,y,39+s*12,y-7,39+s*13,y+6,39+s*8,y+4);
       line(3,39+s*13,y-8,39+s*14,y+6,2);line(4,39+s*14,y+4,39+s*11,y+6);
     }
   }else{
     dot(0,29,y-6,22,14);dot(2,30,y-5,20,11);dot(3,31,y-4,13,9);
     line(4,33,y-3,38,y+1);line(4,38,y+1,41,y-3);line(4,38,y+1,38,y+4);
     poly(2,21,52,54,52,46,57,41,58,44,64,30,64,34,58,28,57);
     dot(4,21,52,33,2);
   }
 }else if(name==='Selen'){
   // Selen Nilvanur, laúde-lança e os três astros do vitral.
   for(const s of [-1,0,1]){
     oval(s?3:'#f2644a',s*24,7,6);
     if(s)oval(0,s*24+s*2,6,5);
   }
   arm(1,22,35);
   line(0,-18,69,36,12,5);line(3,-17,69,37,12,3);
   poly(3,29,16,42,2,38,18);line(4,34,17,42,2);
   poly(2,-16,69,5,31,1,58);line(4,-16,69,5,31);line(3,5,31,24,25,2);
   for(let i=0;i<6;i++)line(i%2?4:3,6+i*3,32-i,4+i*3,52-i*3);
   arm(-1,-4+10*flow,42+twist*4);
 }else if(name==='Kanthor'){
   arm(-1,-28,43);arm(1,21,43);
   poly(3,-27,47,-48,17,-43,20,-25,44);line(4,-48,17,-26,45);line(4,-33,47,-22,39,2);
   const x=34-8*strike;
   for(const s of sides){
     poly(0,x,29,x+s*15,34,x+s*12,55,x,66);
     poly(2,x,31,x+s*13,35,x+s*10,54,x,64);
     line(4,x,31,x+s*13,35,2);line(3,x+s*13,35,x+s*10,54,2);
     line(4,x,49,x+s*7,41,2);
   }
   dot(4,x,36,2,22);
 }else if(name==='Anya'){
   arm(1,29,36);arm(-1,-12,49-flow*5);
   line(0,24,69,36,17,3);line(3,24,69,36,17,2);
   poly(3,36,24,31,14,40,2,41,14);line(4,36,23,40,3,2);
   for(const s of sides)for(let j=0;j<4;j++){
     const x=s*(12+j*10*flow);
     poly(2,0,72,x*.8,53+j*2,x,46+j*3,x*.94,65,s*20,73);
     line(4,x,46+j*3,x*.94,65);line(3,x*.94,65,s*12,73,2);
   }
 }else if(name==='Thandra'||wild){
   arm(-1,-23,42);arm(1,23,37-flow*4);
   if(wild)for(const s of sides){
     const x=s*31;poly(0,x-9,34,x-4,40,x+5,40,x+10,34,x+8,50,x,59,x-8,50);
     for(const k of sides){line(4,x+k*2,47,x+k*5,45);line(2,x+k*5,52,x,56);}
   }else{
     oval(3,25,28,6);oval(4,25,27,4);
     for(let j=0;j<6;j++){const a=j*PI/3+t*3;dot(4,25+10*cos(a),28+10*sin(a),2);}
   }
 }else{
   for(const s of sides){
     const x=s*32,y=40-16*flow;
     arm(s,x,y);
     if(fire&&s===1){
       line(4,x+2,y+2,x+2,y-7,2);poly(3,x-4,y-10,x+8,y-10,x+4,y-5,x,y-5);
       dot(4,x-4,y-10,13,1);
       for(let i=0;i<5;i++)line(i%2?4:3,x+i*2-2,y-11,x+i*2-4+twist*3,y-13-abs(sin(t*10+i))*8,2);
     }else{
       const r=name==='Alihana'?20:13;
       for(let i=-r;i<=r;i++){
         const u=x+s*(3+round(Math.sqrt(r*r-i*i)*.64));
         dot(3,u,y+i,3,2);dot(4,u,y+i);
       }
       if(name==='Alihana')line(4,x+s*3,y-r,x+s*3,y+r);
     }
   }
 }
 const fade=b.createLinearGradient(0,0,0,84);
 fade.addColorStop(0,'#fff');fade.addColorStop(.35,'#fff');fade.addColorStop(.6,'#ffffffa8');fade.addColorStop(1,'#ffffff00');
 b.globalCompositeOperation='destination-in';b.fillStyle=fade;b.fillRect(0,0,112,84);b.globalCompositeOperation='source-over';
 return buffer;
}
// Cadência de pixel art. Cache limitado às poses recentes, inclusive ao arrastar a prévia.
const poses=new Map();
function pose(name,t){
 const frame=Math.floor(t*18),key=name+frame;
 if(!poses.has(key)){
   if(poses.size>=54)poses.delete(poses.keys().next().value);
   const cv=document.createElement('canvas');cv.width=112;cv.height=84;
   cv.getContext('2d').drawImage(sprite(name,frame/18),0,0);poses.set(key,cv);
 }
 return poses.get(key);
}
function draw(ctx,id,x,y,age,height=42,rank=3){
 if(rank<2)return;
 const name=rank===3&&gods[id],life=name?910:590;
 if(age<0||age>=life)return;
 const t=age/life,k='CDMSO'.indexOf(id[0]),ink=gods[id]?inks[gods[id]][3]:['#ffba64','#85efed','#cd99ff','#95ff89','#ff9443'][k];
 if(!ink)return;
 const low=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 ctx.save();ctx.translate(round(x),round(y));ctx.imageSmoothingEnabled=false;
 const scale=height/42;
 ctx.scale(scale,scale);
 ctx.globalAlpha*=Math.min(1,t*6,(1-t)*3)*(low?.54:1);
 const alpha=ctx.globalAlpha;
 if(name){
   const rise=low?0:round(10*(1-cap(t*4))-3*sin(t*PI));
   const halo=ctx.createRadialGradient(0,-78,3,0,-78,64);
   halo.addColorStop(0,ink+'75');halo.addColorStop(1,ink+'00');
   ctx.fillStyle=halo;ctx.fillRect(-65,-142,130,128);
   ctx.globalAlpha=alpha*.68;
   ctx.drawImage(pose(name,t),-70,-113+rise,140,105);
   ctx.globalAlpha=alpha;
 }
 // Os três selos orbitam no plano do chão. A escola determina o desenho da trilha.
 const count=rank===2?6:name?24:16;
 for(let i=0;i<count;i++){
   const a=i*2.4+t*(low?0:1.6),p=(i*.37+t)%1,r=(21+16*(i%4)/3)*(1+.2*sin(t*PI));
   const u=round(r*cos(a)*(name?1.6:1)),v=round(.48*r*sin(a)-p*(name?92:32));
   ctx.globalAlpha=alpha*sin(p*PI);
   ctx.fillStyle=ink;ctx.fillRect(u,v,2,2);
   if(i%4===0){ctx.fillRect(u-2,v,6,1);ctx.fillRect(u,v-3,1,7);ctx.fillStyle='#fffbd8';ctx.fillRect(u,v,2,2);}
 }
 ctx.globalAlpha=alpha;
 for(let i=0;i<rank;i++){
   const a=i*2*PI/rank+(low?0:t*2),r=19+(rank===2?6:14)*sin(PI*t);
   for(let j=0;j<(rank===2?7:14);j++){
     const b=a-j*.065,u=round(r*cos(b)),v=round(r*.48*sin(b));
     ctx.fillStyle=j===0?'#fff9d3':ink;ctx.fillRect(u,v,j<3?3:2,j<2?3:1);
   }
 }
 ctx.restore();
}
globalThis.AparicoesVaalara={gods,draw};
})();
