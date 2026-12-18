// Técnica, criatura e aura são três leituras do mesmo relógio de jogo.
// Coordenadas de mundo 3072×2048. Símbolos verticais, elipses no plano 2:1.
(()=>{
'use strict';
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
function familiar(g,id,x,y,time,rank,dir=1){
 const p=colors[styles[id]],{dot,line,oval,star,gem,halo,arc}=pen(g,p);
 const t=Math.floor(time*14)/14,bob=round(2*sin(t*6)),swing=sin(t*10);
 g.save();g.translate(round(x),round(y));g.scale(dir,1);oval(0,1,18,5,'#10112e66');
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
   if(rank===3)for(let i=0;i<3;i++)line(-10+i*4,h-4,-8+i*4,h+1,2);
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

const auraIds=new Set(['S05','O06','O01','C11','C18','A1','A2','A3','A5','N5','L1','C03','C23','C24','M06','S06','S10','S11','S13','S15','S16','S24','O15','O16','O24','haste','mirror','counter']);
function aura(g,id,x,y,time,rank=2){
 if(!auraIds.has(id))return;
 const t=Math.floor(time*(smallMotion?.matches?3:15))/15;
 const {dot,line,oval,star,gem,halo,arc,motes}=pen(g,colors[buffStyles[id]]);
 g.save();g.translate(round(x),round(y));
 const wave=sin(6*t);
 if(id==='O24'||id==='O06'){
   for(const s of [-1,1]){
     halo(14*s,-17,12);
     for(let j=0;j<5;j++){
       const u=s*(11+j*2),v=-18+sin(j+t*9)*4;
       line(u,-14,u+2,v-6,1,3);line(u,-14,u+1,v-3,2,2);dot(u,-15,3,2);
       dot(u+sin(t*6+j)*3,v-7-(t*22+j*4)%13,2,1,2);
     }
   }
 }else if(id==='S24'){
   for(const s of [-1,1]){halo(s*10,-51,10);line(s*7,-50,s*14,-54,0,4);line(s*8,-49,s*14,-52,3,2);dot(s*10,-51,1,1,3)}
 }else if(id==='C24'||id==='A1'||id==='C23'||id==='C03'){
   for(const s of [-1,1]){
     const u=14*s,v=-25+wave;
     arc(u,v,7,5,PI,2*PI,2,2);
     for(let i=0;i<3;i++)line(u-s*4,v+i*3,u+s*(7-i),v+i*4,i===0?3:2,2);
     if(rank>=2)gem(u,v,3);
   }
 }else if(id==='A3'||id==='M06'||id==='mirror'||id==='counter'||id==='O16'){
   for(let i=0;i<rank+1;i++){
     const a=t*2.5+tau*i/(rank+1),u=cos(a)*21,v=-15+sin(a)*9;
     arc(0,-15,21,9,a-.5,a,2);gem(u,v,5);
   }
 }else if(id==='S13'||id==='S16'||id==='N5'||id==='A5'){
   halo(0,-19,11);star(0,-19,round(4+wave));
   if(id==='S13')motes(0,-8,16,t,9);
   else for(let j=0;j<30;j++){const q=j/29;dot(-17+34*q,-17+sin(t*6+q*7)*4,q<.5?2:3,2,1)}
 }else if(id==='A2'){
   for(let j=0;j<46;j++){const a=t*4+j*.23;dot(cos(a)*18,-j*.7+sin(a)*4,j%4?2:3,2)}
 }else if(id==='O15'){
   const h=-24+wave*2;gem(17,h,6);line(12,h-6,21,h+4,3);line(12,h+4,21,h-6,3);
 }else{
   const n=id==='S11'?3:2;
   for(let i=0;i<n;i++){
     const a=t*(id==='haste'?7:3)+tau*i/n;
     arc(0,-2,18+3*i,6+i,a,a+1.7,1,3);arc(0,-2,18+3*i,6+i,a+.4,a+1.7,2,1);
     dot(cos(a+1.7)*(18+3*i),-3+sin(a+1.7)*(6+i),3,2);
   }
   if(id==='S11')motes(0,0,18,t,7);
 }
 g.restore();
}
function field(g,id,x,y,r,time,rank){
 const p=colors[styles[id]||({frost:'moon',pitchTrail:'night',toxicTrail:'venom',O21:'ember',S10:'leaf',D11:'bronze',M23:'moon',M05:'ember',O05:'tide',S20:'leaf',M11:'venom',C13:'bronze',M13:'night',S11:'night',D23:'moon',S23:'wind'})[id]];
 if(!p||!Number.isFinite(r)||r<=0)return;
 const {dot,line,gem,oval,arc,star}=pen(g,p);
 g.save();g.translate(round(x),round(y));
 oval(0,0,r,r*.5,p[1]+'33');
 for(let i=0;i<8;i++){
   const a=tau*i/8+time*.15,dx=cos(a)*r,dy=sin(a)*r*.5;
   arc(0,0,r,r*.5,a,a+.55,2);dot(dx,dy,3,2);
   if(id==='N6'||id==='N7'){
     const u=cos(a*3+time)*r*.67,v=dy*.5-8+sin(time*4+i)*4;
     oval(u,v,r*.28,7,p[i%2]+'45');dot(u,v-7,2,2);
   }else if(id==='A4'||id==='A5'){
     line(dx,dy,dx*.77,dy*.77,1,2);gem(dx,dy,4);
     if(i%2===0)star(dx,dy-5,3);
   }else if(id==='M23')gem((i/7-.5)*r*2,0,12+i%3*3);
   else dot(dx*.7,dy*.7-7*sin(time*7+i),2,2);
 }
 g.restore();
}
function fields(g,s,W,H){
 const a=s.adv;if(!a||a.dead)return;
 const t=a.clock,x=s.x*W,y=s.y*H,r=a.rites;
 g.save();
 if(s.scene==='cave'&&(!r||r.run===a.run&&r.floor===a.floor)){
   for(const z of r?.zones||[])if(z.until>t)field(g,z.id,z.x*W,z.y*H,z.radius,t,z.rank);
   for(const q of Object.values(r?.summons||{}))if(q&&q.until>t&&summons.has(q.id)){
     const u=q.x*W,v=q.y*H,dir=(q.goal?.x??s.x)<q.x?-1:1;
     // Um familiar aguardando ordem não encobre a silhueta do invocador.
     const side=hypot(u-x,v-y)<24?-dir*27:0;
     familiar(g,q.id,u+side,v,t,q.rank,dir);
   }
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
 const buffs=s.scene==='cave'&&r?.run===a.run&&r?.floor===a.floor?r?.buffs:null,active=id=>buffs?.[id]?.until>t&&buffs[id].remaining!==0;
 const reaction=id=>globalThis.MagiaReacao?.active(a,id);
 const body=['A3','A1','L1','A2','N5','A5','S05','O06','O01','C11','C18'].find(active)||(a.rescueUntil>t?'S24':
   a.vowUntil>t?(a.grimVow?.id||'C24'):a.linkUntil>t?'S16':a.antidoteUntil>t?'S13':
   reaction('mirror')?'mirror':reaction('counter')?'counter':a.efficiencyUntil>t?'O15':
   a.barrier>0?(a.grimWard?.id||'M06'):null);
 const foot=reaction('haste')?'haste':a.retreatUntil>t?(a.beaconUntil>t?'S15':a.retreatArt||'S11'):null;
 if(body)aura(g,body,x,y,t,buffs?.[body]?.rank||(a.ranks&&globalThis.Grimorio?.rank?.(a,body))||2);
 if(foot)aura(g,foot,x,y,t);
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
 g.save();g.globalAlpha*=min(1,(1-t)*(launch?6:3.5));
 if(launch){
   const travel=['N1','N2','N3','N5','L3','L4'].includes(id);
   const sx=x+cos(a)*14,sy=y-21+sin(a)*9;
   halo(sx,sy,9+rise*11);gem(sx,sy,round(3+4*rise));
   if(travel)for(let i=0;i<12;i++){
     const f=max(0,t-i*.023),xx=sx+(u-sx)*f,yy=sy+(v-sy-17)*f-10*sin(PI*f);
     dot(xx,yy,round(3-i*.23),i<4?3:2);if(i===0)star(xx,yy,4);
   }
   else for(let j=0;j<rank+1;j++){
     const b=j*tau/(rank+1)+t*3;
     arc(sx,sy,17-10*t,13-7*t,b,b+.92,2,2);
   }
   g.restore();return true;
 }
 if(summons.has(id)){
   const h=({J1:8,J2:11,J3:14,J4:17,N4:9})[id]+rank*3;
   arc(u,v,h+12,h*.68,t*6,t*6+5,2,2);halo(u,v-13,22*rise+7);
   for(let i=0;i<8;i++){const z=i*PI/4+t*2,xx=u+(h+9)*cos(z),yy=v+9*sin(z);
     line(xx,yy,xx,yy-25*rise*(.6+.34*cos(i*7)),i%2?2:1);
     if(i%2===0)star(xx,yy-20*rise,2);
   }
   // Prévia sem estado. Na campanha, o corpo persistente é desenhado em fields.
   if(ev.study)familiar(g,id,u,v-10*(1-up),age/1000,rank,dx<0?-1:1);
   if(id==='J4')for(const s of [-1,1])for(let i=0;i<3;i++)line(u+s*(24-14*k+i*5),v-33,u+s*(9-8*k+i*5),v-12,2,2);
 }else if(id==='P1'){
   // As fissuras nascem nos pés e abrem duas bifurcações na ponta.
   function fissure(xx,yy,angle,length,f){
     let lx=xx,ly=yy;
     for(let i=1;i<=Math.ceil(f*9);i++){
       const h=length*i/9,u=xx+cos(angle)*h-sin(angle)*sin(i*2)*4,v=yy+sin(angle)*h+cos(angle)*sin(i*2)*4;
       line(lx,ly,u,v,0,6);line(lx+1,ly+2,u+1,v+2,1,3);line(lx+1,ly+2,u+1,v+2,3);
       const height=round((4+i)*sin(PI*clip((f-i/10)*2.3)));
       if(height>0){dot(u,v-height,1,5,height);dot(u,v-height,2,4,2);dot(u+1,v-height*2,3,2)}
       lx=u;ly=v;
     }
   }
   fissure(x,y,a,len,clip(t*2));
   if(rank===3&&t>.44)for(const s of [-1,1])fissure(u,v,a+s*.8,30,clip((t-.44)*2.6));
   motes(u,v,21,t,12);
 }else if(id==='E1'||id==='L2'){
   const tide=id==='E1',width=tide?(rank===1?.61:.87):(rank===1?.65:.96);
   const f=tide&&rank===3?sin(min(PI*.82,t*PI*.82)):k,dist=max(42,len)*f;
   for(let j=-25;j<=25;j++){
     const b=a+width*j/25,xx=x+dist*cos(b),yy=y+dist*(sin(a)*cos(b-a)+cos(a)*sin(b-a)*.55);
     const height=(tide?21:8)*(.2+.8*cos(j*PI/50))*rise;
     if(tide){
       const h=height*(1+.19*sin(j*1.1+t*21));
       line(xx,yy,xx-cos(b)*8,yy-h,1,4);dot(xx-cos(b)*8,yy-h,2,4);
       if(j%2)dot(xx-cos(b)*8,yy-h-2,3,3,2);
       if(j%4===0)dot(xx-cos(b)*12,yy-h-9*abs(sin(j+t*8)),3,2);
       dot(xx-17*cos(b),yy-7*sin(b),2,2);
       if(j%3===0)dot(xx-23*cos(b),yy-13*sin(b)-sin(t*8+j)*4,3,2);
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
     for(const s of [-1,1]){
       line(cx,cy-20*up,cx+s*16,cy-12*up,2,2);
       line(cx+s*16,cy-12*up,cx+s*12,cy+7*up,3,2);
       line(cx+s*12,cy+7*up,cx,cy+18*up,2,2);
       line(cx,cy-2,cx+s*8,cy-7,2,2);
     }
     gem(cx,cy,7);
   }
 }else if(id==='L3'||id==='L4'){
   if(id==='L3'){
     halo(u,v-18,18);
     arc(u,v-18,17,17,PI*t,PI*t+5.5,1,2);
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
   for(let i=0;i<46;i++){
     const f=i/45,w=sin(f*PI),xx=u-dx*f,yy=v-dy*f-17;
     for(const s of [-1,1])dot(xx,yy+(s*9+sin(f*9-t*10)*7)*w,2,2,1);
   }
   const f=id==='N1'?k:t;
   gem(u-dx*f,v-dy*f-17+sin(f*PI)*(9+7*sin(f*9-t*10)),6);
   halo(u,v-17,21);arc(u,v-17,14,14,t*5,t*5+4,3);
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
     const h=round((13+rank*2)*up),cy=v-47-7*rise;
     halo(u,cy,36);oval(u,cy,h+2,h+2,2);oval(u,cy,h,h,0);star(u-h,cy,5);
     for(let i=0;i<4;i++)arc(u,cy,25,25,i*PI/2+t,i*PI/2+t+1,2);
   }
   if(id==='A5')for(let j=0;j<10;j++){
     const b=tau*j/10,h=rise*(24+rank*4),xx=u+h*cos(b),yy=v+h*.45*sin(b);
     for(let i=0;i<12;i++){const f=i/12;oval(xx,yy-16*f,round(5*sin(f*PI)),1,i>8?3:2)}
     star(xx,yy-16,3);
   }
   motes(u,v,r,t,16);
 }else if(id==='A3'){
   for(let i=0;i<3;i++){const b=i*tau/3+t*3,xx=u+24*cos(b),yy=v-26+15*sin(b);
     gem(xx,yy,11);line(xx,yy,u+24*cos(b+tau/3),v-26+15*sin(b+tau/3),3);
   }
 }else if(id==='A2'){
   for(let i=0;i<90;i++){const b=t*8+i*.16;dot(u+19*cos(b),v-6+8*sin(b)-i*.43*up,i%4?2:3,3,2)}
   motes(u,v,24,t);
 }
 g.restore();return true;
}
const api={draw,fields,preview,styles,buffStyles};
globalThis.EscolasEfeitos=api;
if(typeof module!=='undefined')module.exports=api;
})();
