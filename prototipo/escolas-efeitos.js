// Técnica, criatura e aura são três leituras do mesmo relógio de jogo.
// Símbolos verticais com base na posição de contato do mundo.
(()=>{
'use strict';
if(!globalThis.Assinaturas&&typeof require==='function')require('./assinaturas');
const {sin,cos,round,PI,abs,min,max,hypot}=Math,tau=2*PI,clip=x=>min(1,max(0,x));
const colors={
 ember:['#572439','#e25a26','#ffaf41','#ffefae'],moon:['#24325f','#6684d0','#9cf4ff','#fffde3'],
 wind:['#205366','#37b79b','#8dffd1','#f1ffcd'],night:['#190f32','#563082','#bf81ff','#ffcfed'],
 tide:['#142d68','#1263aa','#21dbe9','#ddffff'],leaf:['#19332a','#408137','#a2df53','#fcffae'],
 bronze:['#302533','#855249','#ef9448','#ffdb83'],bone:['#392147','#82667b','#d5bda1','#fff9df'],
 venom:['#1d2238','#416232','#95e445','#f5ff87'],blood:['#311632','#9e224d','#ff4678','#ffd8ca'],
 sun:['#48304a','#b17041','#fbc758','#fffbb8'],life:['#16375b','#287e92','#69f1d7','#effffe']
};
const styles={P1:'ember',L1:'moon',L2:'wind',L3:'night',L4:'moon',E1:'tide',J1:'leaf',J2:'tide',J3:'bronze',J4:'night',N1:'night',N2:'bone',N3:'venom',N4:'ember',N5:'blood',N6:'night',N7:'night',A1:'sun',A2:'tide',A3:'moon',A4:'sun',A5:'life'};
const buffStyles={...styles,S05:'life',O06:'ember',O01:'bronze',C11:'moon',C18:'wind',C03:'sun',C23:'moon',C24:'sun',M06:'moon',S06:'wind',S10:'leaf',S11:'night',S13:'venom',S15:'sun',S16:'life',S24:'bronze',O15:'bronze',O16:'bronze',O24:'ember',haste:'wind',mirror:'moon',counter:'night'};
const smallMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function pen(g,p){
 const dot=(x,y,c,w=1,h=w)=>{g.fillStyle=p[c]||c;g.fillRect(round(x),round(y),w,h)};
 const line=(x,y,u,v,c,w=1)=>{
   const n=Math.ceil(max(abs(u-x),abs(v-y)))||1;
   for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w);
 };
 const oval=(x,y,r,h,c)=>{
   if(h<=0)return;
   for(let j=-Math.floor(h);j<=h;j++){const a=round(r*Math.sqrt(1-j*j/(h*h)));dot(x-a,y+j,c,2*a+1,typeof c==='number'?2:1)}
 };
 const star=(x,y,r,c=2)=>{dot(x-r,y,c,2*r+1,1);dot(x,y-r,c,1,2*r+1);dot(x-1,y-1,3,3)};
 const arc=(x,y,r,h,a,b,c,w=1)=>{
   const n=Math.ceil(abs(b-a)*max(r,h))||1;
   for(let j=0;j<=n;j++){const z=a+(b-a)*j/n;dot(x+r*cos(z),y+h*sin(z),c,w)}
 };
 const gem=(x,y,r,c=2)=>{
   for(let j=-r;j<=r;j++){const w=Math.floor((r-abs(j))*.65);dot(x-w,y+j,0,w*2+1,1);dot(x-w,y+j,c,w+1,1)}
   dot(x,y-1,3,1,3);
 };
 const halo=(x,y,r)=>{
   const h=g.createRadialGradient(x,y,0,x,y,r);
   h.addColorStop(0,p[2]+'8a');h.addColorStop(1,p[1]+'00');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r);
 };
 const motes=(x,y,r,t,n=10)=>{
   for(let i=0;i<n;i++){
     const q=(t+.618*i)%1,a=2.4*i+t,u=x+r*cos(a)*(.6+.35*sin(i*8)),v=y+r*.5*sin(a)-30*q;
     if(q<.05||q>.9)continue;
     if(i%5===0)star(u,v,round(3*sin(PI*q)));else dot(u,v,i%3+1,q<.6?2:1);
   }
 };
 return {dot,line,oval,star,arc,gem,halo,motes};
}
const summons=new Set(['J1','J2','J3','J4','N4']);
// Corpos evoluídos em coordenadas locais. O apoio dos pés continua em y=0.
function ascended(g,id,t,royal,hit){
 const cat=id==='J4',beast=cat||id==='J1';
 const palette=cat?['#1b1132','#593273','#b470ed','#ffd771']:colors[styles[id]];
 const {dot,line,oval,gem,halo,star}=pen(g,palette);
 const white='#fff4d8',gold='#ffbd57',dark='#24192d';
 const bob=round(sin(t*5)*2),pulse=smallMotion?.matches?0:hit;
 // Uma lâmina triangular preenchida por fileiras de pixels.
 function blade(x,y,u,v,w,c,shine){
   const n=max(abs(u-x),abs(v-y),1);
   for(let j=0;j<=n;j++){
     const f=j/n,r=round(w*(1-f)),a=x+(u-x)*f,b=y+(v-y)*f;
     if(abs(u-x)>abs(v-y)){
       dot(a,b-r,c,2,r*2+1);dot(a,b-r,shine,2,1);
     }else{
       dot(a-r,b,c,2*r+1,2);dot(a-r,b,shine,1,2);
     }
   }
 }
 function plate(x,y,w,h,c=1){
   dot(x-w+2,y-h,0,2*w-3,2*h+1);dot(x-w,y-h+2,0,2*w+1,2*h-3);
   dot(x-w+2,y-h+2,c,2*w-3,2*h-3);dot(x-w+2,y-h+2,2,2*w-3,3);
   dot(x-w+3,y-h+2,3,w,1);dot(x-w+2,y+h-3,0,2*w-3,2);
 }
 if(royal)halo(0,-25+bob,32);
 if(beast){
   const h=(royal?-23:-19)+bob,w=royal?18:14;
   const fur=cat?(royal?'#f69842':'#ac71dd'):(royal?'#bbdf75':'#80b94e');
   const shade=cat?(royal?'#a44c3e':'#694293'):'#457443';
   const rim=cat?(royal?'#ffe896':'#f2bfef'):'#e9ffb7';
   const hx=w+3+round(pulse*5),hy=h-(cat?5:10)+round(pulse*5);
   for(let i=0;i<=24;i++){
     const f=i/24,x=-w-3-17*sin(f*2.1),y=h-3+sin(f*5+t*4)*4-f*(cat?18:11);
     const r=cat?2:round(2+4*sin(f*PI));
     oval(x,y,r,r,cat&&i%6<2?1:shade);
     if(cat)dot(x-1,y-1,i%6<2?0:fur,3);
     dot(x-1,y-r,i>18?rim:fur,2);
   }
   for(const side of [-1,1])for(const front of [-1,1]){
     const a=t*8+(front*side<0?PI:0),dx=round(6*sin(a)),toe=front*w+dx,foot=-round(max(0,cos(a))*5);
     const k=front*w-front*4+dx*.6,c=side<0?1:shade;
     line(front*w-4,h,k-3,-12,c,7);line(k-3,-12,toe-2,foot-5,c,5);
     dot(toe-3,foot-5,0,11,6);dot(toe-2,foot-5,side<0?1:fur,9,4);dot(toe+3,foot-3,rim,4,2);
   }
   oval(0,h,w+6,10,0);oval(0,h,w+5,8,shade);oval(0,h-3,w+4,6,fur);
   oval(-w+2,h+1,9,9,shade);oval(w-3,h+1,10,12,fur);
   if(cat){
     for(let j=-w+3;j<w;j+=6)blade(j,h-8,j+3,h+2+(j%3),2,0,1);
     blade(w-1,h,w-3,h+11,5,white,rim);
   }else{
     for(let i=0;i<(royal?7:4);i++)blade(w-4,h-9+i*3,-12+i*3,h-16+i*5+bob,4,i%2?shade:fur,rim);
     if(royal)for(const x of [hx-8,hx]){
       line(x,hy-7,x-8,hy-22,gold,3);line(x-5,hy-15,x+1,hy-21,white,2);
       line(x-5,hy-13,x-12,hy-16,gold,2);
     }
   }
   oval(hx,hy,12,11,0);oval(hx,hy,11,10,fur);
   for(const j of [-7,4]){
     if(cat){oval(hx+j,hy-9,4,4,0);oval(hx+j,hy-9,2,2,shade)}
     else blade(hx+j,hy-6,hx+j-3,hy-17,4,shade,rim);
     blade(hx+j,hy-9,hx+j+2,hy-3,2,0,shade);
   }
   for(let i=0;i<3;i++)blade(hx-4,hy+i*4,hx-14,hy-2+i*6,3,i===1&&cat?0:rim,fur);
   oval(hx+9,hy+3,cat?7:10,5,white);dot(hx+(cat?12:15),hy,0,5,4);
   dot(hx,hy-5,0,10,6);dot(hx+3,hy-3,cat?'#96ffff':gold,5,2);dot(hx+6,hy-4,white,2);
   dot(hx+8,hy+5,0,7,2+round(pulse*3));blade(hx+10,hy+6,hx+9,hy+(royal?13:9),2,white,rim);
   gem(w-5,h+4,royal?6:4,cat?2:gold);
   if(royal)for(let i=0;i<4;i++)star(-w-i*5,h-3-8*sin(t*4+i)-i*3,2,cat?2:3);
 }else if(id==='J3'){
   const h=(royal?-33:-27)+bob+round(pulse*4);
   for(const s of [-1,1]){
     plate(s*10,-10,7,10);plate(s*11,-4,9,5);
     plate(s*17,h+5,7,13);plate(s*16,h-3,royal?11:8,9);
   }
   plate(0,h,14,14);plate(0,h-16,10,10);
   if(royal)for(const s of [-1,1]){
     blade(s*7,h-21,s*14,h-35,4,gold,white);
     blade(s*14,h-6,s*21,h-17,4,1,3);
   }
   dot(-8,h-19,0,17,7);dot(-6,h-17,3,13,2);dot(-1,h-21,2,3,9);
   gem(0,h,9);halo(0,h,12);
   const x=royal?31:27,y=h-22+round(pulse*40);
   line(17,h+10,x,y,0,6);line(18,h+10,x+1,y,2,3);
   if(royal){
     plate(x,y,11,8);for(const s of [-1,1])plate(x+9*s,y,4,10);
     gem(x,y,6);if(pulse>.5)halo(x,y,17);
   }else{
     for(let i=0;i<8;i++)blade(x,y,x+11*cos(i*PI/4),y+11*sin(i*PI/4),3,1,3);
     oval(x,y,7,7,1);gem(x,y,6);
   }
   plate(20,h+10,6,5);
   const u=-18,v=h+8;
   if(royal){
     for(let i=0;i<38;i++){
       const r=round(min(13,7+i,(38-i)*.79));
       dot(u-r,v-17+i,0,r*2+1,1);
       if(r>2)dot(u-r+1,v-17+i,gold,2*r-1,1);
       if(r>4&&i>2)dot(u-r+3,v-17+i,'#483345',r*2-5,1);
     }
     for(const s of [-1,1])blade(u,v+1,u+s*9,v-9,3,2,3);
   }else for(const [r,c] of [[12,0],[10,2],[8,1]])oval(u,v,r,r,c);
   gem(u,v,royal?9:5);
 }else if(id==='J2'){
   const head=royal?-48:-38;
   for(let i=0;i<=58;i++){
     const f=i/58,x=round(sin(f*8+t*3)*(21-f*10)),y=round(f*head)+bob,r=round(2+f*(royal?7:4));
     if(i%7===0)blade(x-3,y,x-13,y-9,4,1,2);
     oval(x,y,r,r,1);dot(x-r+1,y-1,2,r,2);
     if(i%4===0){dot(x-2,y+2,3,2);dot(x+2,y+2,2,3,2)}
     if(i!==58)continue;
     for(let j=0;j<(royal?5:3);j++)blade(x-4,y-6+j*3,x-24+abs(j-2)*3,y-15+j*7+bob,4,1,2);
     oval(x,y,11,9,1);oval(x+10,y+3,9,5,2);dot(x+12,y+3,1,8,2);
     if(royal)for(const s of [-1,1]){
       blade(x+4*s,y-6,x-7+6*s,y-21,3,3,2);
       line(x+10,y+4,x+23,y+4+s*7,3,1);gem(x+24,y+4+s*7,3);
     }
     dot(x+2,y-4,0,9,4);dot(x+5,y-3,3,5,2);gem(x-5,y,5);
   }
   for(let i=0;i<(royal?8:4);i++){
     const a=t*3+i*2.4;
     gem(24*cos(a),-15+sin(a)*10,royal?5:3);
   }
 }else{
   const h=(royal?-39:-31)+bob;
   for(let i=-8;i<=8;i++){
     const length=round(4*sin(i*7+t*6));
     blade(i,h+8,i*2.4,-6+length,4,i%2?dark:0,i%3?1:2);
   }
   for(const s of [-1,1]){
     if(royal)for(let j=0;j<6;j++){
       const tip=h-23+j*8+round(sin(t*5+j)*4);
       blade(s*12,h+6,s*(35-j*2),tip,5,1,2);
       blade(s*18,h+6,s*(32-j*2),tip,3,2,3);
     }
     const u=s*(19+pulse*6);
     plate(s*12,h+5,7,6);line(s*12,h+8,u,h+18,1,6);gem(u,h+17,6);
     for(let j=-2;j<=2;j++)blade(u+j,h+16,u+3*j,h+6+4*sin(t*10+j),2,2,3);
     blade(s*7,h-7,s*11,h-20,3,2,3);
   }
   oval(0,h,11,12,0);oval(0,h,8,9,'#efcaa0');dot(-7,h-3,0,15,7);
   for(const s of [-1,1])dot(s*5-2,h-1,2,4,3);
   if(royal)for(let i=-2;i<=2;i++)blade(i*3,h-8,i*4,h-26+abs(i)*5+bob,3,2,3);
   gem(0,h+13,7);halo(0,h+13,12);
 }
}

function familiar(g,id,x,y,time,rank,dir=1,hit=0){
 const p=colors[styles[id]],{dot,line,oval,star,gem,halo,arc}=pen(g,p);
 const t=Math.floor(time*14)/14,bob=round(2*sin(t*6)),swing=sin(t*10);
 g.save();g.translate(round(x),round(y));g.scale(dir,1);oval(0,1,18,5,'#10112e66');
 if(rank>=2){ascended(g,id,t,rank===3,hit);g.restore();return;}
 if(id==='J1'||id==='J4'){
   const cat=id==='J4',h=-14+bob,eye=cat?'#ffcf3a':3;
   // Patas em contrafase. Cauda curva da pantera e tufo do lobo.
   for(let i=0;i<17;i++){
     const u=i/16,v=h+sin(u*4+t*4)*u*6-(cat?17:9)*u;
     dot(-12-i,v,0,cat?4:8-i/3);dot(-12-i,v,cat?1:2,cat?2:5-i/4);
   }
   for(const side of [-1,1])for(const end of [-1,1]){
     const a=side*end*swing,knee=end*10+3*a,foot=knee+3*a,d=round(min(0,a*4));
     line(end*10,h,knee,-7,0,5);line(knee,-7,foot,d-3,side<0?0:1,4);dot(foot,d-2,0,7,3);dot(foot+2,d-2,2,4,1);
   }
   oval(0,h,16,8,0);oval(0,h-1,15,6,1);arc(0,h,14,7,3.55,5.55,2,2);
   oval(10,h-3,9,9,1);oval(16,h-8,7,7,0);oval(16,h-9,6,5,1);
   for(const side of [0,6]){line(10+side,h-11,8+side,h-(cat?15:19),0,4);line(11+side,h-11,9+side,h-(cat?14:18),2)}
   if(!cat)for(let j=0;j<4;j++){line(8,h-8+j*3,3-j,h-10+j*5,2,2);dot(4-j,h-10+j*5,3)}
   dot(19,h-8,0,cat?6:9,5);dot(20,h-6,2,cat?4:6,2);dot(16,h-10,eye,4,2);dot(19,h-11,eye);
   gem(11,h+2,4,eye);
   if(cat)for(const s of [-1,1])dot(12+s*5,h-10,eye,3,1);
 }else if(id==='J2'){
   for(let i=0;i<43;i++){
     const f=i/42,u=cos(f*8+t*3)*(18-f*10),v=-f*38+sin(f*6+t*4)*4;
     oval(u,v,round(2+4*f),round(1+4*f),1);dot(u-1,v-3*f,2,3,2);
     if(i===42){
       oval(u+4,v,9,5,1);dot(u+5,v-2,3,4,2);
       for(let j=0;j<3;j++)line(u-3,v,u-13+j*3,v-6-j*3,2,2);
       star(u+2,v-6,3);
     }
   }
   arc(0,0,22,8,t,t+4,2);
 }else if(id==='J3'){
   for(const s of [-1,1]){
     dot(s*8-6,-13,0,12,14);dot(s*8-5,-11,1,10,8);dot(s*8-4,-4,2,8,1);
     const arm=-31+s*bob;dot(s*17-6,arm,0,13,20);dot(s*17-5,arm+2,1,11,15);dot(s*17-5,arm+2,2,11,3);dot(s*17-5,arm+12,2,11,1);
   }
   dot(-12,-35+bob,0,25,24);dot(-10,-33+bob,1,21,16);dot(-7,-44+bob,0,15,13);dot(-6,-43+bob,1,13,8);dot(-5,-40+bob,3,11,2);
   gem(0,-25+bob,7);halo(0,-25+bob,12);
   for(const s of [-1,1]){line(s*10,-32+bob,s*6,-26+bob,2,2);dot(s*7,-20+bob,3,2)}
 }else{
   for(let i=0;i<15;i++)line(0,-30+bob,(i-7)*2,-2+4*sin(i+t*7),i%3?0:1,2);
   oval(0,-30+bob,10,12,0);oval(0,-30+bob,7,7,'#a5a2ae');dot(-6,-33+bob,0,13,6);dot(-4,-31+bob,3,3,2);dot(2,-31+bob,3,3,2);
   for(const s of [-1,1]){line(s*6,-22+bob,s*14,-12+s*bob,0,5);gem(s*16,-12+s*bob,4)}
   star(0,-17+bob,4);
 }
 g.restore();
}

const facets={
 bud:['...3...','.2.32.2','3223221','2333221','.23321.','..121..','1..2..2','.22221.','...1...'],
 boot:['..332.','..322.','..221.','..1222','.22223','122211'],
 hammer:['....22.','...2332','..23112','.23.21.','23.....','1......'],
 tower:['2.2.2','33332','12321','.221.','.121.','12221','23222'],
 prism:['..32..','.3322.','332221','322112','.2212.','..11..'],
 glint:['...3...','...3...','.2.3.2.','..232..','3333333','..232..','.2.3.2.','...3...','...3...'],
 mint:['22...22','322.232','232.322','..222..','...2.22','...2321','...211.','...1...'],
 shield:['.022220.','02333220','03222110','03221110','03221110','.022110.','..0210..','...00...'],
 scale:['.22222.','2333311','3232211','.22211.','..211..','...1...'],
 wing:['.......3','.....332','...3322.','.332222.','332221..','22211.2.','211.22..','1.221...','.11.....'],
 flame:['....2..','...22..','...21..','.2.21..','.1221.2','1122211','1223221','1233321','.23321.','..212..'],
 frost:['...3...','..332..','..322..','.33221.','.32221.','3322211','3222111','.22111.','..211..','...1...'],
 drop:['..2..','..2..','.321.','.321.','33221','32211','22111','.111.'],
 leaf:['.....23','...2332','..23322','.233221','233221.','32211..','221....'],
 feather:['......3','.....32','....332','..2332.','..3321.','.332.1.','.3211..','221....','1......'],
 heart:['.22.22.','2332221','2322221','2222211','.22211.','..211..','...1...'],
 bloom:['..23..','2.32.3','323323','.2332.','231123','.2112.','..12..'],
 skull:['.22222.','2333321','3222221','3002001','.22221.','.21211.','.1.1.1.'],
 bolt:['...333','..332.','.332..','332222','12221.','..21..','.21...','1.....'],
 anvil:['..33333','3322222','.11121.','...21..','..3221.','.22111.'],
 crown:['...3...','2..2..2','32.2.32','3223221','.22221.','.33331.'],
 curl:['.2233.','221.32','211..2','.221..','..322.','..321.','.321..','21....'],
 blade:['.....33','....332','...332.','..332..','2322...','.22....','1..2...'],
 shard:['...3','..32','.322','3221','221.','21..','1...'],
 plume:['...2..','..232.','232322','122221','.1222.','..12..','..1...'],
 cross:['..22..','..32..','223322','232221','..21..','..11..'],
 rivet:['.222.','23321','32121','22111','.111.'],
 rune:['22..33','23..32','.2322.','..33..','.3221.','32..21','2....1'],
 moth:['3.....3','32...32','232.322','1223211','.23322.','.21121.','1.....1']
};
// Motivo, âncora vertical e movimento. Os pés ficam em y=0, fora do rosto e da arma.
const garments={
 C01:['bolt',-7,'dash'],C03:['shield',-21,'guard'],C11:['boot',-10,'dash'],C18:['feather',-7,'rise'],
 C23:['tower',-24,'wall'],C24:['wing',-26,'lift'],L1:['blade',-23,'guard'],
 A1:['crown',-27,'guard'],A2:['drop',-20,'rain'],A3:['frost',-21,'split'],A5:['bloom',-20,'rise'],
 N4:['skull',-21,'smoke'],N5:['drop',-21,'pulse'],M06:['prism',-20,'guard'],M15:['bud',-20,'rise'],M16:['plume',-7,'smoke'],
 S01:['moth',-25,'lift'],S05:['cross',-21,'pulse'],S06:['wing',-6,'dash'],S10:['mint',-18,'wall'],
 S11:['moth',-8,'smoke'],S13:['leaf',-19,'rise'],S15:['flame',-8,'rise'],S16:['heart',-22,'pulse'],S24:['feather',-27,'lift'],
 O01:['rivet',-21,'split'],O06:['hammer',-21,'forge'],O10:['anvil',-20,'guard'],O15:['rune',-23,'split'],
 O16:['scale',-20,'split'],O24:['flame',-21,'forge'],haste:['bolt',-7,'rise'],mirror:['shard',-23,'split'],counter:['curl',-20,'guard'],
 temper:['anvil',-17,'rise'],holy:['glint',-25,'pulse'],riposte:['blade',-20,'split'],moonstep:['shard',-7,'rise'],blade:['blade',-21,'forge'],
 rift:['curl',-20,'split'],dance:['feather',-8,'dash'],flank:['moth',-6,'dash']
};
Object.assign(buffStyles,{C01:'moon',N4:'bone',M15:'life',M16:'ember',S01:'sun',O10:'bronze',temper:'ember',holy:'sun',riposte:'wind',moonstep:'moon',blade:'night',rift:'night',dance:'blood',flank:'night'});
// Comprime cada sequência de pixels de uma cor uma única vez.
const relief={};
for(const [name,rows] of Object.entries(facets)){
 const runs=[];
 for(const [j,row] of rows.entries())for(const hit of row.matchAll(/([123])\1*/g)){
   runs.push([hit.index-row.length/2,j-rows.length/2,Number(hit[1]),hit[0].length]);
 }
 relief[name]=runs;
}
const mantlePieces={
 A1:['plate','brass'],A2:['splash','water'],A3:['shard','rose'],A5:['lotus','mint'],
 N5:['fang','blood'],M06:['shield','moon'],M15:['leaf','mint'],M16:['flame','ash']
};
function aura(g,id,x,y,time,rank=2,side=0,small=false){
 const model=garments[id];if(!model)return;
 const [shape,base,motion]=model,p=colors[buffStyles[id]],reduced=smallMotion?.matches;
 const t=Math.floor(time*(reduced?3:14))/(reduced?12:14),intensity=min(3,max(1,rank));
 const wave=sin(t*5),rise=motion==='rise'||motion==='smoke',rush=motion==='dash';
 const stamp=(name,u,v,dir,size,lit)=>{
   for(const [dx,dy,ink,width] of relief[name]){
     g.fillStyle=p[lit&&ink===2?3:ink];
     g.fillRect(round(u+dir*dx*size),round(v+dy*size),dir*width*size,size);
   }
 };
 g.save();g.translate(round(x),round(y));
 for(const sign of [-1,1]){
   if(side&&side!==sign)continue;
   const pulse=motion==='pulse'&&sin(t*8)>0;
   let u=sign*((small?(id==='C23'?32:15):18)+(rush?4*wave:motion==='split'?3*abs(wave):0));
   let v=base+(small?4:0)+round((motion==='lift'?3:1.6)*sin(t*5+sign*.55));
   // Deslocamentos curtos nas peças que seguem o equipamento. Os rastros de
   // movimento ficam baixos e os efeitos de proteção abrem quando o herói respira.
   if(!small&&!reduced){
     const beat=(t*1.15+(sign>0 ? .45 : 0))%1;
     if(motion==='lift'){v-=4+4*wave;u+=sign*(2+3*wave)}
     if(motion==='rise'){v-=round(12*beat);u+=sign*3*sin(beat*PI)}
     if(motion==='smoke'){u+=sign*4*sin(PI*beat);v-=8*beat}
     if(motion==='rain')v+=round(16*beat)-7;
     if(motion==='forge')v-=4*abs(sin(8*t));
     if(motion==='split')v+=4*sign*sin(5*t);
     if(id==='C23'||id==='M06')u+=sign*(3+3*wave);
     if(id==='O24')for(let j=0;j<4;j++){
       const f=(beat+j*.27)%1;
       stamp('flame',sign*(13+5*j),-3-f*25,sign,1,f<.4);
     }
     if(id==='S10')for(let j=0;j<3;j++)stamp('leaf',sign*(14+3*j),-3-j*4+wave,sign,1,false);
     if(id==='A1'||id==='holy')v-=8;
   }
   const scale=small||intensity===1?1:2;
   if(!small&&intensity===3&&mantlePieces[id]){
     const [key,pal]=mantlePieces[id];
     globalThis.Assinaturas?.stamp(g,key,pal,sign*22,base-10+3*wave,1.15,sign<0);
   }
   if(motion==='wall'||motion==='split'){
     for(const j of [-1,1])stamp(shape,u+sign*(motion==='wall'?1:5),v+j*(7+2*scale+wave),sign,1,j*wave>.85);
   }
   if(motion==='forge'){
     for(const j of [-1,1])stamp('flame',u+sign*j*5,v+3+round(sin(t*13+j*3)*3),sign,1,false);
   }
   if(motion==='lift'&&intensity>=2)stamp('feather',u+sign*7,v+6+round(wave*2),sign,1,false);
   if(rush&&intensity>=2)stamp(shape,u+sign*9,v+2,-sign,1,false);
   stamp(shape,u,v,sign,scale,pulse||motion==='guard'&&wave>.9);
   const particles=intensity+(small?0:1);
   for(let i=0;i<particles;i++){
     const phase=(t*(rush?1.5:.86)+i*.31+sign*.13+1)%1;
     const dx=sign*(rush?phase*16:3+sin(t*4+i*2)*4);
     const dy=motion==='rain'?phase*23-13:rush?(i%2?-2:3):6-phase*(rise?26:19);
     const size=phase<.5?2:1;
     g.fillStyle=p[phase<.28?3:phase<.8?2:1];
     g.fillRect(round(u+dx),round(v+dy),size,size);
     if(intensity===3&&i===0&&!rush&&!small)stamp(shape,u+dx,v+dy-5,sign,1,false);
   }
 }
 g.restore();
}
// O campo se lê pelas mudanças no chão. Silhuetas verticais nos limites,
// material mais baixo no centro para deixar livres os pés dos combatentes.
const habitats={
 frost:['shard','frost'],pitchTrail:['drop','veil'],toxicTrail:['drop','acid'],
 O21:['mine','brass'],S10:['bud','mint'],D11:['plume','brass'],M23:['shard','water'],
 M05:['flame','fire'],O05:['drop','water'],S20:['thorn','leaf'],M11:['drop','acid'],
 C13:['stone','bronze'],M13:['ore','arcane'],S11:['moth','veil'],D23:['moon','frost'],
 S23:['wind','water'],N6:['skull','veil'],N7:['feather','veil'],A4:['sprig','sun'],A5:['flower','mint']
};
function field(g,id,x,y,r,time,rank){
 const habitat=habitats[id];
 if(!habitat||!Number.isFinite(r)||r<=0)return;
 const [item,pal]=habitat,stamp=globalThis.Assinaturas?.stamp;
 const dark=id==='N6'||id==='N7',frozen=id==='M23'||id==='frost',growth=['A4','A5','S20','S10'].includes(id);
 const n=4+(rank||1)*3;
 g.save();g.translate(round(x),round(y));
 const t=Math.floor(time*14)/14;
 for(let j=0;j<n;j++){
   const a=j*2.4,f=(j*.39+t*.77)%1,d=r*(.28+.72*Math.sqrt((j+.5)/n));
   let u=cos(a)*d,v=sin(a)*d*.56;
   if(frozen&&id==='M23'){u=r*(2*j/(n-1)-1);v=0}
   const float=dark||id==='D23'||id==='S23'||id==='S11';
   if(float){u+=sin(j+t*2)*5;v-=f*18}
   if(dark||id==='M11'||id==='pitchTrail'||id==='toxicTrail'){
     const tint=dark?'#311e48':id==='pitchTrail'?'#211831':'#61851c';
     for(let i=0;i<4;i++){
       const w=round((.12+.12*sin(i*.8))*r*(1-f*.32));
       g.fillStyle=tint+(i===1?'95':'67');g.fillRect(round(u-w),round(v-i*2),w*2,3);
     }
   }
   const size=frozen ? .95+.45*sin(j*3)**2:growth ? .84+.3*sin(j+t*2):float ? .68+.45*sin(PI*f):.58+.5*sin(PI*f);
   const lift=growth||frozen?3:float?5:id==='O21'?0:f*9;
   if(j%3||!dark)stamp?.(g,item,pal,u,v-lift,size,j%2);
   g.fillStyle=dark?'#cea7ff':growth?'#f7f48b':'#c7faff';
   g.fillRect(round(u+3),round(v-lift-5-f*5),2,2);
 }
 g.restore();
}
// Desenhar os familiares dos companheiros antes dos atores, no ponto real da invocação.
function drawFamiliars(g,s,W,H,allied=true){
 const a=s.adv,r=a?.rites;
 if(!r?.summons||s.scene!=='cave'||a.dead||r.run!==a.run||r.floor!==a.floor)return;
 const t=a.clock,x=s.x*W,y=s.y*H;
 g.save();
   for(const q of Object.values(r?.summons||{}))if(q&&!!q.ally===allied&&q.until>t&&summons.has(q.id)){
     const target=q.target&&a.visited?.[a.run+'-'+a.floor]?.enemies?.find(e=>e.id===q.target&&e.hp>0);
     const u=q.x*W,v=q.y*H,dir=target?(target.x<q.x?-1:1):q.facingRight==null?((q.goal?.x??s.x)<q.x?-1:1):q.facingRight?1:-1;
     // Um familiar aguardando ordem não encobre a silhueta do invocador.
     const side=!allied&&hypot(u-x,v-y)<24?-dir*27:0;
     const hit=q.lastStrike==null?0:clip(1-(t-q.lastStrike)/.35);
     // Preserve a leitura da presa quando um familiar grande cobre a posição dela.
     const overlap=q.rank>=2&&target&&abs(target.x*W-u-side)<36&&abs(target.y*H-v)<38;
     if(overlap){g.save();g.globalAlpha*=.56}
     const lunge=target&&!smallMotion?.matches&&q.id!=='J2'?hit*hit*(q.id==='J3'?6:9):0;
     const gap=target?max(1,hypot(target.x*W-u,target.y*H-v)):1;
     familiar(g,q.id,u+side+(target?lunge*(target.x*W-u)/gap:0),v+(target?lunge*(target.y*H-v)/gap:0),t,q.rank,dir,hit*hit);
     if(overlap)g.restore();
     const hp=globalThis.EscolasCatalogo?.familiars[q.id]?.hp[q.rank-1];
     if(q.hp<hp){
       const bx=Math.round(u+side)-15,by=Math.round(v)+5;
       g.fillStyle='#1b1326';g.fillRect(bx-1,by-1,32,5);
       g.fillStyle=t-q.hurtAt<.15?'#fff1c3':'#54dbcb';g.fillRect(bx,by,max(1,Math.round(30*q.hp/hp)),3);
     }
   }
 g.restore();
}
function fields(g,s,W,H,alliedField){
 const a=s.adv;if(!a||a.dead)return;
 const t=a.clock,x=s.x*W,y=s.y*H,r=a.rites;
 g.save();
 if(s.scene==='cave'&&(!r||r.run===a.run&&r.floor===a.floor)){
   for(const z of r?.zones||[])if(z.until>t){
     if(z.ally&&z.id==='N6'&&alliedField)alliedField(z,()=>field(g,z.id,z.x*W,z.y*H,z.radius,t,z.rank));
     else field(g,z.id,z.x*W,z.y*H,z.radius,t,z.rank);
   }
   drawFamiliars(g,s,W,H,false);
   if(a.threatUntil>t){
     const foes=a.visited?.[a.run+'-'+a.floor]?.enemies||[];
     const d=e=>hypot(e.x*W-x,e.y*H-y);
     const target=foes.filter(e=>e.hidden&&e.hp>0&&!e.sealed).sort((a,b)=>d(a)-d(b))[0];
     if(target){
       const angle=Math.atan2(target.y*H-y,target.x*W-x);
       const {gem}=pen(g,colors.sun);
       for(let i=0;i<3;i++)gem(x+cos(angle)*(33+i*7),y+sin(angle)*(33+i*7),2+i);
     }
   }
   const echoes=r?.echoes?.hero||0;
   if(echoes>0){
     const {gem}=pen(g,colors.night);
     for(let j=0;j<min(3,echoes);j++)gem(x+8*(j-1),y-49+2*sin(t*4+j),4);
   }
 }
 if(s.scene==='farm'&&a.efficiencyUntil>t&&a.grimWork?.rank===3&&globalThis.FazendaVisual){
   const v=s.village,i=v.plots.findIndex(p=>p.tilled&&!p.watered&&(p.area||'farm')===(v.farmArea||'farm'));
   const site=i>=0&&FazendaVisual.location(i,s);
   if(site)pen(g,colors.sun).gem(site.x*W,(site.soilY??site.y)*H-15+sin(t*4)*3,6);
 }
 const cave=s.scene==='cave',here=cave&&r&&r.run===a.run&&r.floor===a.floor;
 const buffs=here?r.buffs:null,party=cave&&s.village?.party?.[0];
 const effects=[],legs=[],ally=[];
 const keep=(id,rank,source)=>{
   if(!garments[id])return;
   const list=garments[id][1]>=-10?legs:effects;
   if(!list.some(o=>o.id===id))list.push({id,rank:rank||2});
   if(source&&source===party&&!ally.some(o=>o.id===id))ally.push({id,rank:rank||2});
 };
 // Os efeitos com cargas e origem no companheiro terminam junto com o contrato do rito.
 if(buffs)for(const [id,b] of Object.entries(buffs)){
   if(!b||!(b.until>t)||b.remaining===0||b.ally&&b.ally!==party||id==='A5'&&a.barrier<=0)continue;
   keep(id,b.rank,b.ally);
 }
 if(here){
   for(const id of ['holy','riposte','moonstep','rift','temper'])if(r[id]>t)keep(id,2);
   if(r.blade?.until>t)keep('blade',2);
   if(r.dance?.until>t&&r.dance.steps>0)keep('dance',r.dance.steps);
   if(r.flank>t&&a.ranks&&globalThis.Grimorio?.rank?.(a,'LP1'))keep('flank',1);
 }
 if(cave){
   if(a.rescueUntil>t)keep('S24',a.grimRescueUse?.rank);
   if(a.vowUntil>t)keep(a.grimVow?.id||'C24',a.grimVow?.rank);
   if(a.linkUntil>t)keep('S16');
   if(a.antidoteUntil>t)keep('S13');
   if(a.revealUntil>t&&!(a.beaconUntil>t))keep('S01');
   if(a.retreatUntil>t)keep(a.beaconUntil>t?'S15':a.retreatArt||'S11');
   if(a.wardUntil>t&&a.wardHits>0)keep('M06');
   // O escudo compartilhado registra a origem no vínculo do par durante a abertura.
   const link=a.grimPair;
   const support=party&&link?.key===party&&link.run===a.run&&link.floor===a.floor&&link.until>t&&!link.used?link:null;
   const shield=support&&globalThis.Grimorio?.shield?.has(support.id)?support:null;
   if(a.barrier>0){
     const ward=a.grimWard||shield;
     keep(ward?.id||'M06',ward?.rank,ward?.ally||ward?.key);
   }
   if(support&&!shield&&[...legs,...effects].some(o=>o.id===support.id))keep(support.id,support.rank,party);
   for(const id of ['haste','counter','mirror'])if(globalThis.MagiaReacao?.active(a,id))keep(id);
 }
 if(a.efficiencyUntil>t)keep('O15',a.grimWork?.rank,a.grimWork?.ally);
 // Cada lado comporta uma camada no tronco e outra nos pés. Revezar só o excedente.
 const paint=(list,u,v,small=false)=>{
   if(!list.length)return;
   const start=list.length>2?Math.floor(t/1.2)%list.length:0;
   for(let j=0;j<min(2,list.length);j++){
     const {id,rank}=list[(start+j)%list.length];
     const side=list.length===1?0:j?1:-1;
     if(id==='S06'&&alliedField){
       alliedField({id,ally:party,x:u/W,y:v/H},()=>aura(g,id,u,v,t,rank,side,small));
     }else aura(g,id,u,v,t,rank,side,small);
   }
 };
 paint(effects,x,y);paint(legs,x,y);
 if(ally.length){
   const m=globalThis.GrupoCampanha?.members?.(s)?.find(o=>o.key===party);
   if(m&&hypot(m.x*W-x,m.y*H-y)>29)paint(ally,m.x*W,m.y*H,true);
 }
 g.restore();
}
function preview(g,id,x,y,t,rank){
 if(t<0||t>2.5)return;
 aura(g,id,x,y,t,rank);
}
function draw(g,ev,age,W,H){
 if(ev.kind!=='grim'&&ev.kind!=='grimPulse')return false;
 const d=globalThis.Grimorio?.actions[ev.art],id=d?.id||ev.code;
 if(!Object.hasOwn(styles,id)||ev.code&&ev.code!==id)return false;
 const launch=ev.kind==='grim',duration=launch?globalThis.Grimorio.windMs(d):id==='N7'||id==='A5'?1040:800;
 if(age<0||age>=duration||ev.cancelled)return true;
 const rank=ev.rank||1,t=age/duration,up=clip(t*4),rise=sin(PI*t),k=1-(1-t)**3;
 const x=ev.x*W,y=ev.y*H,u=ev.tx*W,v=ev.ty*H,dx=u-x,dy=v-y,len=hypot(dx,dy);
 const a=Math.atan2(dy,dx),r=(ev.radius||36)*W/(1536*(globalThis.PisoCaverna?.escala||2));
 const p=colors[styles[id]],{dot,line,oval,arc,star,gem,halo,motes}=pen(g,p);
 const stamp=(key,pal,x,y,k,flip)=>globalThis.Assinaturas?.stamp(g,key,pal,x,y,k,flip);
 g.save();g.globalAlpha*=min(1,(1-t)*(launch?6:3.5));
 if(launch){
   const travel=['N1','N2','N3','N5','L3','L4'].includes(id);
   // O halo nasce fora da silhueta, mas a chegada continua no alvo real.
   const open=ev.ally&&['A1','J1','A4','N1','L2','P1','E1'].includes(id);
   const sx=x+cos(a)*(open?29:14)+(open&&abs(cos(a))<.2?22:0);
   const sy=y-21+sin(a)*(open?17:9);
   halo(sx,sy,9+rise*11);gem(sx,sy,round(3+4*rise));
   if(id==='P1'||id==='E1'){
     for(let i=0;i<10;i++){
       const q=(t+i*.28)%1,side=i%2?1:-1;
       const u=sx+side*(1-q)*(8+i),v=sy+(1-q)*(17+i);
       dot(u,v,id==='P1'?'#b37147':2,3,4);
       dot(u,v,3,2,1);
     }
   }else if(travel)for(let i=0;i<12;i++){
     const f=max(0,t-i*.023),xx=sx+(u-sx)*f,yy=sy+(v-sy-17)*f-10*sin(PI*f);
     dot(xx,yy,round(3-i*.23),i<4?3:2);if(i===0)star(xx,yy,4);
   }
   else{
     const [key,,pal]=globalThis.Assinaturas.schools[id];
     for(let j=0;j<rank+1;j++){
       const side=j%2?1:-1;
       stamp(key,pal,sx+side*(1-t)*(16+j*4),sy+(1-t)*(8-j*8),.58+rise*.44,side<0);
     }
   }
   g.restore();return true;
 }
 if(ev.familiarStrike&&summons.has(id)){
   // O impacto pertence ao golpe da criatura, não a uma nova conjuração.
   if(age<340){
     const f=age/340,arc=sin(PI*f);
     g.globalAlpha*=1-f*f;
     const water=id==='J2',stone=id==='J3',ash=id==='N4';
     if(water){
       for(let i=0;i<9;i++){
         const q=clip(1-i*.09+f);
         if(q<1)stamp('drop','water',x+dx*q,y+dy*q-18-17*sin(PI*q),.62+.55*q,i%2);
       }
     }
     const key=water?'splash':stone?'stone':ash?'flame':'talon';
     const pal=water?'water':stone?'bronze':ash?'fire':id==='J4'?'veil':'leaf';
     for(let i=-1;i<=1;i++){
       stamp(key,pal,u+i*(5+f*14),v-(stone?5:16)-arc*(15-6*abs(i)),1.25-.4*f,i<0);
     }
   }
 }else if(summons.has(id)){
   const h=({J1:8,J2:11,J3:14,J4:17,N4:9})[id]+rank*3;
   const [key,,pal]=globalThis.Assinaturas.schools[id];
   halo(u,v-13,22*rise+7);
   for(let i=0;i<7;i++){
     const dir=i%2?1:-1,f=clip(t*1.62-i*.043),dist=(h+i*2)*f;
     const px=u+dir*dist,py=v+sin(i*4)*7-4*f*(1-f)*(12+i*3);
     if(f>0&&f<1)stamp(key,pal,px,py,.8+.32*sin(f*PI),dir<0);
   }
   // Prévia sem estado. Na campanha, o corpo persistente é desenhado em fields.
   if(ev.study)familiar(g,id,u,v-10*(1-up),age/1000,rank,dx<0?-1:1,clip(1-age/350));
 }else if(id==='P1'){
   // As fissuras nascem nos pés e abrem duas bifurcações na ponta.
   function fissure(xx,yy,angle,length,f){
     let lx=xx,ly=yy;
     for(let i=1;i<=Math.ceil(f*9);i++){
       const h=length*i/9,u=xx+cos(angle)*h-sin(angle)*sin(i*2)*4,v=yy+sin(angle)*h+cos(angle)*sin(i*2)*4;
       line(lx,ly,u,v,0,6);line(lx+1,ly+2,u+1,v+2,1,3);line(lx+1,ly+2,u+1,v+2,3);
       const phase=clip((t-i*.047)*2.1),rise=sin(PI*phase)**.6;
       const height=round((7+i+rank*4+7*sin(i*2))*rise);
       for(let j=0;j<height;j++){
         const w=round((3+rank)*min(1,(height-j)*.35)),px=u-w+round(j*cos(angle)*.3+sin(j*.9));
         dot(px,v-j,'#382a36',2*w,1);
         dot(px+1,v-j,j>height-4?'#ffd58a':'#965c43',w,1);
         dot(px+w,v-j,j>height-4?'#e79c5e':'#533334',max(1,w-1),1);
       }
       if(phase>0&&phase<1)for(const sign of [-1,1]){
         const px=u+sign*phase*(10+i),py=v-(16+(i%3)*8)*4*phase*(1-phase);
         dot(px,py,'#442f38',5,5);dot(px,py,'#b76d42',3,4);dot(px,py,'#ffd090',3,1);
       }
       lx=u;ly=v;
     }
   }
   fissure(x,y,a,len,clip(t*2));
   if(rank===3&&t>.44)for(const s of [-1,1])fissure(u,v,a+s*.8,30,clip((t-.44)*2.6));
   motes(u,v,21,t,12);
 }else if(id==='E1'||id==='L2'){
   const tide=id==='E1',width=tide?(rank===1?.61:.87):(rank===1?.65:.96);
   const f=tide?1-(1-clip(t*1.9))**3:k,dist=max(42,len)*f;
   for(let j=-25;j<=25;j++){
     const b=a+width*j/25,xx=x+dist*cos(b),yy=y+dist*(sin(a)*cos(b-a)+cos(a)*sin(b-a)*.55);
     const height=(tide?21:8)*(.2+.8*cos(j*PI/50))*rise;
     if(tide){
       const collapse=clip((t-.36)*2.6),curl=cos(b)*(6+12*collapse);
       const h=round(height*(.94+rank*.47)*(1+.16*sin(j*.54+t*19)+.08*sin(j*2))*(1-collapse));
       for(let i=0;i<h;i+=2){
         const q=i/h,px=xx+curl*(q**5-.7*sin(PI*q))-2;
         dot(px,yy-i,q>.9?3:q>.69?2:q>.17?1:0,6,3);
         if(j%4===0)dot(px,yy-i,q>.6?3:2,2,2);
       }
       const px=xx+curl-3,py=yy-h+5*collapse;
       dot(px,py-2,3,6,3);dot(px+2,py-3,3,3,2);
       if(j%3===0){
         const q=(t*2.7+j*.43+12)%1;
         const sx=px+cos(b)*q*19,sy=py+sin(b)*q*8-(12+j%4*2)*4*q*(1-q);
         dot(sx,sy,2,3,4);dot(sx,sy,3,2,2);
       }
       dot(xx-17*cos(b),yy-7*sin(b)+3*sin(t*16+j),2,4,2);
       if(j%3===0)dot(xx-23*cos(b),yy-13*sin(b)-sin(t*8+j)*4,3,4,2);
     }else{
       const w=round(2+height*.4);
       dot(xx,yy-15,1,w);dot(xx+cos(b)*2,yy-17,3,2);
       if(j%4===0)dot(xx-11*cos(b),yy-15,2,3);
     }
   }
 }else if(id==='L1'||id==='A1'){
   const cx=x+cos(a)*18,cy=y-20;
   if(id==='L1'){
     for(let j=0;j<3;j++)arc(cx,cy,16+j,20+j,a-1.83+t*2,a+.3+t*2,j+1,2);
     star(cx+15*cos(a+t*2),cy+18*sin(a+t*2),5);
   }else{
     // A guarda compartilhada desfaz-se pelos pés. O arco superior
     // já nasce aberto para não varrer o rosto durante a ativação.
     const top=ev.ally?27:20*up,side=ev.ally?18:12*up;
     for(const s of [-1,1]){
       line(cx,cy-top,cx+s*16,cy-side,2,2);
       line(cx+s*16,cy-side,cx+s*12,cy+7*up,3,2);
       line(cx+s*12,cy+7*up,cx,cy+18*up,2,2);
       line(cx,cy-2,cx+s*8,cy-7,2,2);
     }
     gem(cx,cy,7);
   }
 }else if(id==='L3'||id==='L4'){
   if(id==='L3'){
     halo(u,v-18,18);
     stamp('mask','veil',u,v-24-10*rise,1.2+rise);
     for(const s of [-1,1])line(u+5*s,v-22,u+12*s,v-26,3,2);
     motes(u,v,24,t,8);
   }
   for(let j=0;j<(id==='L4'?rank+1:1);j++){
     const f=clip((t-j*.11)*2),z=j*2.4+.7,xx=cos(z)*26,yy=sin(z)*26;
     if(f===0)continue;
     line(u-xx,v-17-yy,u-xx+2*xx*f,v-17-yy+2*yy*f,0,5);
     line(u-xx+2,v-17-yy+2,u-xx+2*xx*f+2,v-17-yy+2*yy*f+2,2,2);
     star(u-xx+2*xx*f,v-17-yy+2*yy*f,4);
     if(id==='L4'){
       const mx=u+xx*k,my=v-22+yy*k;
       oval(mx,my,7,9,2);oval(mx,my+1,6,7,3);
       for(const s of [-1,1])line(mx+s,my,mx+s*5,my-3,0,2);
       dot(mx-1,my+4,1,3,1);
     }
   }
 }else if(id==='N1'||id==='N5'){
   const debt=id==='N5';
   for(let j=0;j<5+rank;j++){
     const f=clip((t-.045*j)*1.48);
     if(f<=0||f>=1)continue;
     const b=sin(f*PI),xx=u-dx*f+sin(j*3)*b*10,yy=v-dy*f-17-b*(12+j%3*7);
     stamp(debt?'drop':j===0?'skull':'moth',debt?'blood':'veil',xx,yy,(j===0?1.6:.75)+b*.3,j%2);
   }
   halo(u,v-17,21);
 }else if(id==='N2'){
   for(const s of [-1,1])for(let j=0;j<4;j++){
     const h=up*(13+j*5),cx=u+s*j*5,cy=v+5-2*j;
     line(cx,cy,cx+7*s,cy-h*.6,0,5);line(cx+7*s,cy-h*.6,cx-s*3,cy-h,0,5);
     line(cx+1,cy,cx+7*s+1,cy-h*.6,2,3);line(cx+7*s+1,cy-h*.6,cx-s*3,cy-h,3,2);
     oval(cx,cy,3,2,2);
   }
 }else if(id==='N3'){
   for(let j=0;j<8;j++){
     const b=j*PI/4+2*t,h=(10+rank*4)*rise;
     const xx=u+h*cos(b),yy=v-16+h*sin(b);gem(xx,yy,5,j%2?1:2);
   }
   halo(u,v-16,22);oval(u,v-16,8,8,0);dot(u-5,v-18,3,3);dot(u+2,v-18,3,3);dot(u-3,v-12,2,6,1);
   motes(u,v,25,t);
 }else if(id==='N6'||id==='N7'||id==='A4'||id==='A5'){
   field(g,id,u,v,r*clip(t*5),age/1000,rank);
   if(id==='N7'){
     const cy=v-38-9*rise;
     halo(u,cy,34);
     stamp('mask','veil',u,cy,1.3+rank*.28+rise);
     for(const side of [-1,1])for(let j=0;j<4;j++){
       const spread=(9+6*j)*rise;
       stamp('wing','veil',u+side*spread,cy-4-j*3+8*sin(t*7+j*.42),1.7-j*.2,side>0);
     }
   }
   if(id==='A5')for(let j=0;j<10;j++){
     const b=tau*j/10,h=rise*(24+rank*4),xx=u+h*cos(b),yy=v+h*.45*sin(b);
     for(let i=0;i<12;i++){const f=i/12;oval(xx,yy-16*f,round(5*sin(f*PI)),1,i>8?3:2)}
     star(xx,yy-16,3);
   }
   motes(u,v,r,t,16);
 }else if(id==='A3'){
   for(let i=0;i<3;i++){const b=i*tau/3+t*3,xx=u+24*cos(b),yy=v-26+15*sin(b);
     stamp('shard',['moon','mint','rose'][i],xx,yy,1.45+rise,i%2);star(xx+4,yy-9,2);
   }
 }else if(id==='A2'){
   for(let i=0;i<90;i++){const b=t*8+i*.16;dot(u+19*cos(b),v-6+8*sin(b)-i*.43*up,i%4?2:3,3,2)}
   motes(u,v,24,t);
 }
 g.restore();return true;
}
const api={draw,fields,drawFamiliars,preview,styles,buffStyles,auraIds:Object.freeze(Object.keys(garments))};
globalThis.EscolasEfeitos=api;
if(typeof module!=='undefined')module.exports=api;
})();
