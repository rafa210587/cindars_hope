// Bustos espectrais. Coordenadas no plano vertical do personagem, chão 2:1.
// Paletas e atributos dos retratos em Vaalara / Deuses. A lâmina, os braços,
// o cabelo e os mantos são animados separadamente em uma grade de 112 x 84.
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
 Merithus:'2e1724 702331 bd463b f49053 fff1b5 42202e 953f2d ffcc97 b96a45',
 Finan:'252036 245046 498463 f7bc47 fff5ad 693e2d c57c3b e69b65 955037',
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
 const flow=sin(t*PI),twist=sin(2*PI*t),strike=cap((t-.17)*5.4)**2*(1-.38*cap((t-.48)*3)),sides=[-1,1];
 // Símbolos dos retratos. A luz acompanha o movimento dos ombros.
 function crescent(x,y,r,side){
   for(let i=-r;i<=r;i++){
     const k=i/r,w=round(r*Math.sqrt(1-k*k));
     const edge=round((1-k*k)*r*.48)+1;
     const left=x+side*w-(side>0?edge:0);
     dot(3,left,y+i,edge,1);dot(4,left+(side>0?edge-1:0),y+i);
   }
 }
 if(name==='Alihana')crescent(-21,14,12,-1);
 if(name==='Nyx'){
   // Asas de corvo dobram sobre o manto.
   for(const s of sides)for(let i=0;i<6;i++){
     const x=s*(44-i*4),y=39-i*4-(8+i*2)*flow;
     poly(0,9*s,41,x,y,x+s*4,y-8,x+s*6,y+5,s*21,47+i);
     poly(i%2?1:2,15*s,39,x,y,x+3*s,y-4,x+4*s,y+2);
     dot(3,x,y,2,1);
   }
 }
 if(steel)for(const s of sides){
   const x=s*18;
   poly(0,x,32,x+s*4,21,x+s*12,29,x+s*17,46,x+s*9,42);
   poly(2,x,31,x+s*4,23,x+s*8,31,x+s*13,41,x+s*6,39);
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
   const y=10+strike*(name==='Kaand'?21:34);
   arm(1,26,25+strike*19);arm(-1,-28,49);
   line(0,16,55,38,y,5);line(3,17,55,39,y,2);
   if(name==='Kaand'){
     for(const s of sides){
       poly(0,39,y,39+s*9,y-7,39+s*13,y-9,39+s*14,y+7,39+s*8,y+5);
       poly(2,39,y,39+s*12,y-7,39+s*13,y+6,39+s*8,y+4);
       poly(3,39+s*6,y,39+s*12,y-6,39+s*12,y+5);
       dot(4,39+s*11,y-2,1,4);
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
     if(s)crescent(s*24,9+round(twist*s*3),6,s);
     else poly('#f2644a',0,1,4,5,0,9,-4,5);
   }
   arm(1,22,35);
   line(0,-18,69,36,12,5);line(3,-17,69,37,12,3);
   poly(3,29,16,42,2,38,18);line(4,34,17,42,2);
   poly(2,-16,69,5,31,1,58);line(4,-16,69,5,31);line(3,5,31,24,25,2);
   for(let i=0;i<6;i++)line(i%2?4:3,6+i*3,32-i,4+i*3+twist*2,52-i*3);
   arm(-1,-4+10*flow,42+twist*4);
 }else if(name==='Kanthor'){
   arm(-1,-28,43);arm(1,21,43);
   poly(3,-27,47,-48,17,-43,20,-25,44);line(4,-48,17,-26,45);line(4,-33,47,-22,39,2);
   const x=34-13*strike;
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
     const x=s*(28+7*strike);poly(0,x-9,34,x-4,40,x+5,40,x+10,34,x+8,50,x,59,x-8,50);
     for(const k of sides){line(4,x+k*2,47,x+k*5,45);line(2,x+k*5,52,x,56);}
   }else{
     for(let k=0;k<5;k++){
       const a=k*2*PI/5+twist*.5,px=25+cos(a)*(3+5*flow),py=27+sin(a)*(3+5*flow);
       poly(3,25,28,px-2,py,px,py-3,px+2,py,px,py+3);
     }
     oval(4,25,27,3);
     for(let j=0;j<6;j++){const a=j*PI/3+t*3;dot(4,25+10*cos(a),28+10*sin(a),2);}
   }
 }else{
   for(const s of sides){
     const x=s*(23+10*flow),y=40-16*flow+s*twist*5;
     arm(s,x,y);
     if(fire){
       line(4,x+2,y+2,x+2,y-7,2);poly(3,x-4,y-10,x+8,y-10,x+4,y-5,x,y-5);
       dot(4,x-4,y-10,13,1);
       if(s===1)for(let i=0;i<5;i++)line(i%2?4:3,x+i*2-2,y-11,x+i*2-4+twist*3,y-13-abs(sin(t*10+i))*8,2);
     }else{
       if(name==='Finan'){
         const u=x+s*4,v=y-8;
         poly(3,u-6,v,u,v-7,u+6,v,u,v+7);
         dot(1,u-2,v-2,4,4);line(4,u-5,v,u,v-6);
       }else if(name==='Merithus'){
         for(let j=0;j<4;j++){
           const v=y+j*4;
           poly(2,x,v,x+s*15,v-13,x+s*10,v-2,x,v+4);
           line(4,x,v,x+s*15,v-13);
         }
       }else if(name==='Alihana'){
         crescent(x+3*s,y-1,12+round(flow*3),s);
         poly(3,x-2,y+1,x+1,y+7,x+2,y+1);
       }else{
         for(let j=0;j<4;j++){
           const v=y+8+j*5,u=x+s*(j*3+twist*2);
           poly(j%2?1:2,u,v,u+s*8,v-5,u+s*3,v+8,u,v+11);
           dot(3,u+s*2,v+3,1,2);
         }
       }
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
// Duração, instante do gesto e motivo lançado. O gesto coincide com o golpe da técnica.
const cues={
 P1:[885,320,'shale'],C08:[760,290,'fang'],C20:[970,335,'shale'],
 A1:[840,325,'guard'],C23:[1010,310,'guard'],C24:[1090,340,'blade'],
 J3:[995,315,'forge'],O10:[755,310,'hammer'],O23:[885,320,'forge'],O24:[1060,330,'hammer'],
 L1:[710,305,'silver'],D24:[1070,420,'silver'],A3:[895,330,'prism'],
 L3:[705,295,'quill'],N7:[1060,335,'raven'],D18:[940,420,'raven'],S11:[735,290,'quill'],
 L4:[1030,330,'lyre'],M18:[1010,325,'cinder'],senya_rupture:[895,260,'cinder'],
 M15:[965,315,'lily'],S21:[1030,340,'foam'],A5:[1100,350,'lily'],anya_echo:[925,255,'foam'],
 J1:[920,310,'leaf'],D01:[755,420,'seed'],S08:[950,320,'leaf'],O05:[1050,340,'seed'],
 J4:[940,310,'hunt'],S24:[1080,330,'paw']
};
function fragments(ctx,palette,motif,t,alpha,mirrored){
 const dot=(i,x,y,w=1,h=w)=>{ctx.fillStyle=palette[i];ctx.fillRect(round(x),round(y),w,h)};
 const count=motif==='raven'||motif==='quill'?10:16;
 for(let i=0;i<count;i++){
   const side=(i%2?1:-1)*(mirrored?-1:1);
   const f=(t-.2-(i%5)*.066)*1.97;
   if(f<=0||f>=1)continue;
   ctx.globalAlpha=alpha*.92*sin(f*PI);
   const x=side*(21+(12+i%4*6)*f),y=-60+i%4*6-25*f;
   const px=x+side*4*sin(i+f*6),py=y-24*4*f*(1-f);
   switch(motif){
     case 'shale':case 'fang':case 'forge':case 'hammer':{
       const u=motif==='hammer'||motif==='forge'?38+side*f*(10+i):x;
       const v=-46-4*f*(1-f)*(18+i)+f*f*26;
       dot(2,u,v,4,5);dot(3,u,v,3,3);dot(4,u,v,2,1);
       if(motif==='fang'||motif==='forge')dot(4,u-side*2,v-3,1,3);
       break;
     }
     case 'guard':case 'blade':case 'silver':case 'prism':{
       const u=motif==='guard'?x*.68:px,v=motif==='blade'?py:y;
       dot(3,u-1,v-2,3,6);dot(4,u,v-4,1,9);dot(4,u-2,v,5,1);
       if(motif==='prism')dot(6,u+3,v+3,2);
       break;
     }
     case 'paw':case 'hunt':{
       if(i>7)break;
       const u=side*(38+i),v=-88+f*39+i;
       dot(4,u,v,3,1);dot(3,u+side*3,v-1,2);
       if(motif==='paw'){dot(2,u-1,v+3,5,4);dot(4,u-2,v-2,1,2);}
       break;
     }
     case 'raven':case 'quill':case 'leaf':case 'seed':case 'lily':case 'foam':{
       const v=motif==='raven'||motif==='quill'?y-30+f*39:py;
       const s=sin(i+f*9)>0?side:-side;
       dot(2,px,v,3,4);dot(3,px+s,v-2,3,4);dot(4,px+2*s,v-3,2,2);
       if(motif==='raven'||motif==='leaf'||motif==='lily')dot(3,px-s,v+3,2,2);
       if(motif==='seed'||motif==='foam')dot(4,px+side*3,v+5,2);
       if(motif==='quill')dot(1,px-s,v+3,2,4);
       break;
     }
     case 'lyre':{
       const v=y+10*sin(i+f*7);
       dot(3,x,v,4,3);dot(4,x+3,v-6,1,7);dot(3,x+4,v-6,2,2);break;
     }
     case 'cinder':
       dot(2,px,py,4,6);dot(3,px+1,py-3,3,6);dot(4,px+1,py+2,2,3);break;
   }
 }
}
function draw(ctx,id,x,y,age,height=42,rank=3){
 if(rank<2)return;
 const name=rank===3&&gods[id],cue=name&&cues[id],life=cue?cue[0]:590;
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
   const [,hit,motif]=cue;
   const phase=low ? .38 : age<hit ? .37*age/hit : .37+.63*(age-hit)/(life-hit);
   const lift=low?0:round(12*(1-cap(t*5))-3*sin(t*PI));
   const offset=low?0:round(({Nyx:-8,Alihana:5,Senya:4,Selen:-4,Telisandra:-3}[name]||0)*sin(phase*PI*2));
   const glow=ctx.createRadialGradient(0,-78,3,0,-78,64);
   glow.addColorStop(0,ink+'70');glow.addColorStop(1,ink+'00');
   ctx.fillStyle=glow;ctx.fillRect(-65,-142,130,128);
   ctx.globalAlpha=alpha*(.68+.1*sin(phase*PI));
   ctx.drawImage(pose(name,phase),-70+offset,-112+lift,140,105);
   if(!low)fragments(ctx,inks[name],motif,phase,alpha,id.startsWith('D'));
 }else if(!low){
   for(let i=0;i<(rank===2?6:12);i++){
     const p=(i*.37+t)%1;
     ctx.globalAlpha=alpha*sin(p*PI);ctx.fillStyle=ink;
     ctx.fillRect(round((i%2?1:-1)*(11+i+3*sin(p*5+i))),round(-p*36),2,3);
   }
 }
 ctx.restore();
}
globalThis.AparicoesVaalara={gods,draw,portrait:(name,phase)=>inks[name]&&pose(name,phase)};
})();
