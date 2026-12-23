// Projeção ortográfica e rasterização com profundidade por pixel. X lateral, Y avanço, Z altura.
const fs=require('fs'),z=require('zlib'),{sin,cos,PI,round,min,max,floor,sqrt,hypot}=Math;
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),sub=(a,b)=>add(a,mul(b,-1)),mix=(a,b,k)=>add(a,mul(sub(b,a),k)),unit=a=>mul(a,1/(hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const ramp=s=>s.split(' ').map(h=>parseInt(h.slice(4)+h.slice(2,4)+h.slice(0,2),16)|0xff000000);
const iron=ramp('160f19 29202a 3b3332 544941 78685c b49d7c f3debb');
const dark=ramp('0e0c17 191520 251e26 392931 503938 785442 a1785b');
const gold=ramp('291522 382323 664024 895328 c38836 f0c767 fff2ac');
const green=ramp('14141a 28251a 3c401b 636b25 879632 b5bf59 d4d978');
const fang=ramp('433044 806059 c1976e e8c086 ffebb2 fff1d0 fffef4');
const azure=ramp('101329 172755 194697 237fdb 28c6ff 97ffff f9ffff');
const silver=ramp('161627 232331 394458 596678 8ea1ab c3d7dc ffffff');
const glass=ramp('151428 2d233f 394157 53647d 819bac c9d5e4 ffffff');
const scale=ramp('130e21 251631 331f43 493053 694576 9762a4 db9ce4');
const hide=ramp('120f21 20162a 32223e 493250 684472 97609d c183bd');
const bone=ramp('261933 482741 724058 9a5e72 c88990 efb4ac ffe5c3');
const fire=ramp('732734 b1321c ff6727 ffad39 ffd461 fff188 fff7bf');
const sides=[-1,1],N=160;
const buf=new Uint32Array(N*N),depth=new Float32Array(N*N),shade=new Uint32Array(N*N);
let dx,dy,K,lo,hi,top,bottom;
function project([x,y,z]){
 const f=dy*y-dx*x;
 return [80+K*(dy*x+dx*y),131+K*(f*.415-z*.91),K*(f*.91+z*.415)];
}
function tri(a,b,c,pal,L=0,flat=false){
 const x=b[0]-a[0],y=b[1]-a[1],q=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],r=c[2]-a[2];
 const det=x*v-y*u;if(Math.abs(det)<.001)return;
 const nx=y*r-q*v,ny=q*u-x*r;
 const l=(-nx*.45-ny*.81+det*.37)*Math.sign(det)/hypot(nx,ny,det);
 const tone=flat?L:round(2.75+2.65*l+L);
 const clr=pal[max(0,min(6,tone))];
 const x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(159,floor(max(a[0],b[0],c[0])));
 const y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(159,floor(max(a[1],b[1],c[1])));
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const f=((i-a[0])*v-(j-a[1])*u)/det,g=((j-a[1])*x-(i-a[0])*y)/det;
   if(f<-.0001||g<-.0001||f+g>1.0001)continue;
   const h=a[2]+f*q+g*r,t=j*N+i;
   if(h<depth[t])continue;
   depth[t]=h;buf[t]=clr;shade[t]=pal[0];
   lo=min(i,lo);hi=max(i,hi);top=min(j,top);bottom=max(j,bottom);
 }
}
function face(a,b,c,p,l=0){tri(project(a),project(b),project(c),p,l)}
function tube(a,b,r,s,p,l=0,n=8,flat=false){
 const axis=unit(sub(b,a)),i=unit(cross(axis,Math.abs(axis[2])>.85?[0,1,0]:[0,0,1])),j=cross(axis,i);
 const A=project(a),B=project(b);
 let prev,post;
 for(let k=0;k<=n;k++){
   const t=k*2*PI/n,u=add(mul(i,cos(t)),mul(j,sin(t)));
   const C=project(add(a,mul(u,r))),D=project(add(b,mul(u,s)));
   if(k){tri(prev,post,C,p,l,flat);tri(C,post,D,p,l,flat);tri(A,prev,C,p,l,flat);tri(B,D,post,p,l,flat)}
   prev=C;post=D;
 }
}
function ball(pos,w,h,d,p,l=0,n=9){
 let last;
 const rings=n<=6?4:6;
 for(let k=0;k<=rings;k++){
   const a=PI*(k/rings-.5),t=cos(a),cur=[];
   for(let i=0;i<=n;i++){
     const b=i*2*PI/n;
     cur.push(project(add(pos,[w*t*sin(b),h*t*cos(b),d*sin(a)])));
     if(last&&i){tri(last[i-1],cur[i-1],cur[i],p,l);tri(cur[i],last[i-1],last[i],p,l)}
   }
   last=cur;
 }
}
function pose(row,k){
 const walk=row===1,t=k*PI/8;
 return {row,k,t,walk,step:walk?sin(t):0,bob:walk?1.25*Math.abs(cos(t)):sin(t)*.56,
 p:row>=4?[0,.12,.34,.56,.8,.95,1,.59][k]||0:0,hit:row>=4?[.36,1,1,.9,.65,.42,.2,.06][k-7]||0:0,pain:row===2?sin(t/2):0,rest:row===3?sin(t/2):0};
}
function dragon(o){
 const {row,k,p,hit:h,step,t,bob,pain,rest,walk}=o;
 const dive=row===6?h:0,bite=row===4?h:0;
 const z=bob*2+5*p-6*h-5*rest-2*pain,hip=[0,-4,26+z],chest=[0,5,36+z];
 ball(hip,12,14,12,hide);ball(chest,13,13,16,scale);
 for(const s of sides)for(let j=0;j<4;j++){
   const base=[s*(10+j%2),7,30+4*j+z];
   tube(base,add(base,[s*3,-4,5]),3.7,0,scale,.5,5);
   tube([s*11,5,17+z-j*2],[s*16,2,19+z-j*2],2.2,.2,hide,.5);
 }
 for(let i=0;i<7;i++)ball([0,10+i*1.39,22+z+i*4],8-i*.5,5,4,bone,-.2);
 let prev=hip;
 for(let i=1;i<=18;i++){
   const f=i/18,u=sin(f*PI),a=[(-22+4*sin(t))*u-f*16,-4-39*sin(f*2.6)+dive*f*f*65,26+z-18*sin(f*PI)+f*7+dive*u*17];
   tube(prev,a,9-8*f,8.8-8*f,scale);
   if(i%2===1)tube(a,add(a,[0,-4,11-6*f]),2,0,hide);
   if(i===18)tube(prev,add(a,mul(unit(sub(a,prev)),8)),4,0,bone,1);
   if(i%2===0)tube(add(prev,[0,0,8-7*f]),add(a,[0,0,9-8*f]),1.35,.8,scale,1);
   prev=a;
 }
 for(const s of sides){
   const lift=walk?max(0,s*cos(t))*5:0;
   const knee=[s*12,5+s*step*5,18+z],ankle=[s*13,-4+s*step*7,7+lift],foot=add(ankle,[0,6,-3]);
   tube(hip,knee,8,7,hide);ball(knee,7,8,7,scale);tube(knee,ankle,5,3.6,hide);
   ball(foot,6,9,4,scale);
   for(let j=-1;j<=1;j++)tube(add(foot,[j*3,4,0]),add(foot,[j*5,12,-3]),2.2,0,fang);
   const flap=(walk?sin(t):.45*sin(t))+p*1.6-h*2;
   const root=[s*9,3,42+z],joint=[s*20,-8,52+z],wrist=[s*(29-flap*3),1,74+flap*5+z];
   face(root,wrist,add(root,[0,-5,-10]),hide,.3);
   face(root,wrist,joint,hide,-.1);
   tube(root,joint,5,4,scale);tube(joint,wrist,4,2.7,scale);
   tube(wrist,add(wrist,[-s*4,4,6]),2,0,fang);
   let last=add(root,[0,-5,-10]);
   for(let j=0;j<5;j++){
     const tip=[s*(18+j*9-flap*2),-27+j*2,19+j*10+flap*(j+2)+z];
     const mid=add(mix(tip,wrist,.48),[s*4,-2,7]);
     const fold=add(mix(last,tip,.5),[0,1,8]);
     face(wrist,last,fold,hide,-.35);face(wrist,fold,mid,hide,0);face(mid,fold,tip,hide,.45);
     tube(wrist,mid,2.65,1.85,hide,-.6);tube(mid,tip,1.85,.4,hide,-.5);
     for(const side of sides){
       const rib=add(mid,[0,side*1.65,.6]);
       tube(add(wrist,[0,side*2.4,0]),rib,.86,.73,scale,.86);
       tube(rib,tip,.76,.23,scale,.6);
     }
     tube(fold,mix(wrist,fold,.48),.45,1.1,hide,-.8);
     last=tip;
   }
 }
 const neck=[0,13,53+z-11*h],skull=[0,23+13*bite-7*p,54+z-14*h];
 tube(chest,neck,10,7,scale);tube(neck,skull,7,8,scale);
 for(let i=0;i<5;i++)tube([0,6+i*3,44+z+i*3-12*h],[0,-3+i*3,55+z+i*3-12*h],3,0,hide);
 ball(skull,9.5,11,8,scale);const muzzle=add(skull,[0,15,-6]);
 tube(skull,muzzle,8,4.2,scale);ball(muzzle,4.4,5,3,hide);
 const jaw=add(muzzle,[0,-1,-5-6*p-(row===5?4*h:0)]);
 tube(add(skull,[0,2,-4]),jaw,5,2.8,bone,-1);
 for(const s of sides){
   for(let j=0;j<3;j++){
     const x=add(skull,[s*(7+j*.48),4-j*4,3-j*.6]);
     tube(x,add(x,[s*(3+j),-6,1.5]),2.25,.15,scale,.65,6);
     const footPlate=add(hip,[s*10,7-j*2,-2+j*2]);
     tube(footPlate,add(footPlate,[s*4,-4,2]),3,1,hide,.45,6);
   }
   tube(add(skull,[s*6,1,4]),add(skull,[s*12,-15,14]),3.5,0,scale,1);
   tube(add(skull,[s*6,2,0]),add(skull,[s*14,-7,4]),3,0,hide);
   ball(add(skull,[s*6,7,1]),3.1,3,2,dark);
   tube(add(skull,[s*5,10,1]),add(skull,[s*8.8,6,2]),1.45,.85,fire,5,6,true);
   tube(add(skull,[s*4,9,3]),add(skull,[s*10,2,6]),1.6,2,scale,1);
   for(let j=0;j<3;j++){const u=add(muzzle,[s*(3+j),-j*3,-1]);tube(u,add(u,[0,0,-4]),1,0,fang)}
 }
}
function sprite(i,row,k,d){
 dx=cos(d*PI/4);dy=sin(d*PI/4);K=[1.58,1.21,1.86][i];
 buf.fill(0);depth.fill(-999);lo=top=160;hi=bottom=0;
 const o=pose(row,k);
 if(i===1)dragon(o);else biped(!i,o);
 const out=buf.slice();
 for(let j=N;j<N*N-N;j++){
   for(const n of [j-1,j+1,j-N,j+N]){
     if(!buf[j]&&buf[n])out[j]=shade[n];
     else if(buf[j]&&depth[n]-depth[j]>K*3.3)out[j]=shade[n];
   }
 }
 // Um filete escuro separa materiais. Os brilhos curtos ficam nos degraus da borda iluminada.
 for(let j=N;j<N*N-N;j++){
   if(!buf[j]||out[j]!==buf[j])continue;
   const material=[iron,dark,scale,hide,glass,silver,gold].find(p=>p[0]===shade[j]);
   if(!material)continue;
   const tone=material.indexOf(buf[j]);
   if(tone<1)continue;
   const seam=buf[j+N]&&shade[j+N]!==shade[j]&&depth[j+N]>=depth[j]-2;
   if(seam)out[j]=material[max(0,tone-2)];
   else if(!buf[j-N]||depth[j]-depth[j-N]>K*2.5)out[j]=material[min(6,tone+1)];
   else if(tone>=4&&buf[j-1]!==buf[j]&&buf[j+N]!==buf[j]&&tone!==6)out[j]=material[tone+1];
 }
 return out;
}
function png(path,w,h,arr){
 const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
 function chunk(type,b){const a=Buffer.concat([Buffer.from(type),b]);return Buffer.concat([u(b.length),a,u(z.crc32(a))])}
 const bytes=Buffer.from(arr.buffer),raw=Buffer.alloc(h*(4*w+1));
 for(let y=0;y<h;y++)bytes.copy(raw,y*(4*w+1)+1,y*4*w,(y+1)*4*w);
 fs.writeFileSync(path,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
const out='prototipo/arte/trio-feras/';
fs.mkdirSync(out,{recursive:true});
const demo=process.argv.includes('--prova');
const panel=new Uint32Array(160*6*160*3).fill(0xff463932);
for(let i=0;i<3;i++){
 let bounds=[160,160,0,0];
 const rows=i===2?6:7;
 for(let r=0;r<rows;r++){
   const a=new Uint32Array(160*16*160*8);
   for(let d=0;d<8;d++)for(let k=0;k<16;k++){
     const ix=[[1,2,2],[1,2,1],[1,2,5],[4,6,1],[4,8,1],[i===2?5:6,8,1]].findIndex(v=>v.join()===[r,k,d].join());
     if(demo&&ix<0)continue;
     const im=sprite(i,r,k,d);
     bounds=[min(lo,bounds[0]),min(top,bounds[1]),max(hi,bounds[2]),max(bottom,bounds[3])];
     for(let y=0;y<160;y++){
       a.set(im.subarray(y*160,y*160+160),(d*160+y)*2560+k*160);
       if(ix>=0)for(let x=0;x<160;x++)if(im[y*160+x])panel[(i*160+y)*960+ix*160+x]=im[y*160+x];
     }
   }
   if(!demo)png(out+i+'-'+r+'.png',2560,1280,a);
 }
 console.log(i,bounds);
}
png('Library/trio-prova.png',960,480,panel);

function biped(orc,{row,t,step,bob,walk,hit:h,p,pain,rest}){
 const special=row>=5,slam=orc?special:!special;
 const z=bob-3*h-3*rest-2*pain+p,lean=2+4*h-2*p-4*pain+3*rest;
 const hip=[0,0,18+z],chest=[0,lean,31+z],head=[0,lean+3,40+z-h-rest];
 if(orc){head[2]+=1.65;head[1]+=1.15}
 const metal=orc?iron:silver,trim=orc?dark:gold,skin=orc?green:glass;
 ball(hip,7,5,5,dark);tube(hip,chest,6,10,metal,-.6);ball(chest,10,6.5,7,skin);
 tube([0,1,19+z],[0,1,22+z],7.6,7.4,dark);
 ball([0,7,20+z],3,1.5,2.6,metal,0,6);
 ball([0,8.6,20+z],1,1,1,trim);
 for(const s of sides){
   const swing=s*step,lift=walk?max(0,cos(t)*s):0;
   const ankle=[s*(6+1.4*h),swing*6-s*h*3,4.6+lift*3];
   const knee=[s*(6.4+1.6*h),3+swing*3.5+lift*3+h*3,11+z*.48+lift*2];
   tube(add(hip,[s*4,0,0]),knee,4.5,3.6,orc?dark:metal);
   tube(knee,ankle,3.5,4,trim);
   tube(mix(knee,ankle,.2),mix(knee,ankle,.8),4.2,4,metal);
   ball(knee,4.3,4,3.7,trim,0,7);
   ball(add(knee,[0,1.5,0]),3.7,3.1,3.4,metal,.25,6);
   const boot=add(ankle,[0,1.9,-1.6]);
   ball(add(boot,[0,0,-1.15]),4.6,6,1.9,dark);
   ball(boot,4.4,6,3,orc?dark:metal,.3,8);
   tube(add(boot,[-3,3,1.5]),add(boot,[3,3,1.5]),1.2,1.2,metal);
   const pec=add(chest,[s*4.4,3.5,0]);
   ball(pec,5,3.45,5,trim,0,6);ball(add(pec,[0,.8,.4]),4.55,3.35,4.5,orc?green:metal,.2,6);
   if(orc){
     for(let j=0;j<5;j++)ball(add(pec,[s*(4-j*.94),2.1+j*.5,3.5-j*1.5]),.87,.94,1,gold,-.6,6);
     tube([s*3,6,19+z],[s*3.5,7.4,11+z],3,1.7,dark,.75,6);
     for(const j of [-1,1])ball(add(knee,[j*1.35,4.5,.45]),1.05,.85,1.25,dark,-1.7,6);
   }
   const drive=s<0||!orc,raise=drive&&slam?p:0,guard=!orc&&special?p:0,sweep=orc&&!special&&s<0;
   const push=drive?h:0;
   const A=[s*(orc?12.5:10.4),lean+s*(step+3*p-4*h),32.6+z+raise*1.6];
   const B=add(A,[s*(3+raise*2+guard+(sweep?3*p:0)),-2-swing*2+(sweep?-5*p:0)+push*8+guard*4,-8+raise*12+guard*1.5+(sweep?6*p:0)+push*2]);
   const C=add(A,[s*(2-guard*7-push*(sweep?12:4)+(sweep?7*p:0)),4-swing*4+(sweep?-9*p:0)+6*guard+push*12,-15+raise*29+guard*13+(sweep?14*p:0)+push*(slam?5:14)]);
   tube(A,B,4.3,3.7,skin);ball(B,3.8,3.7,4,skin);tube(B,C,3.5,3.1,skin);
   tube(mix(B,C,.12),mix(B,C,.86),4.45,4.2,trim);
   tube(mix(B,C,.22),mix(B,C,.75),4.6,4.35,metal);
   for(let j=0;j<3;j++)ball(add(mix(B,C,.23+j*.23),[s*3.8,2,0]),.85,.85,.85,gold,.6,5);
   ball(C,4,3.75,3.75,skin,0,7);
   for(let j=-1;j<=1;j++)ball(add(C,[j*1.65,2.7,-.4]),1.1,1.4,2.3,orc?green:silver,.1,6);
   ball(A,7,6.6,5.75,trim,-.1,8);ball(add(A,[0,0,1]),6.55,6,5.6,metal,orc?-.9:.1,8);
   if(orc)for(let j=-1;j<=1;j++){
     const lug=add(A,[s*4.5,3*j,4-j*j]);
     ball(lug,1.7,1.7,1.3,dark,-1,6);
     ball(add(lug,[s*.3,.1,.6]),1,1,1,iron,.7,6);
   }
   if(orc)for(let j=0;j<3;j++){
     const u=add(A,[s*(j-1)*2.7,5.15,1.5]);
     tube(u,add(u,[s*(j-1),3.6,4.25]),1.55,0,iron,.85,6);
     const base=add(A,[s*(j-1)*3,5.3,-1]);
     ball(base,1.45,1.3,1.45,dark,-.7,6);ball(add(base,[0,.8,.3]),.8,1,.9,iron,1.25,6);
     const v=[s*(.32+j*.25),j*.4-.55,.8-j*.17];
     tube(add(A,mul(v,5)),add(A,mul(v,11)),1.85,.06,iron,.95,6);
     ball(add(A,[s*(j-1)*2.4,5.8,1.4]),.7,.7,.7,fang);
   }
   if(orc){
     for(let j=0;j<3;j++){
       const u=add(mix(B,C,.25+j*.21),[s*3.3,1.35,0]);
       tube(u,add(u,[s*3.6,1.5,.8]),1.2,.1,iron,.6,5);
     }
     for(const q of [.16,.73])tube(mix(B,C,q),mix(B,C,q+.09),4.85,4.85,iron,.75);
   }
   if(!orc){
     for(const [joint,size] of [[A,6],[knee,3.9],[mix(B,C,.5),4.3]]){
       const v=(x,y,z)=>add(joint,mul([x,y,z],size));
       for(const sign of sides){
         const pt=(x,y,z)=>v(x,y*sign,z);
         tube(pt(-.8,.55,.61),pt(-.15,1.02,.21),.62,.36,silver,2);
         tube(pt(-.15,1.02,.21),pt(.35,.89,-.42),.46,.15,silver,3);
         tube(pt(-.55,.62,-.54),pt(.52,.67,-.54),.85,.85,gold);
         tube(pt(.62,.62,-.4),pt(.65,.72,.48),.48,.65,dark);
       }
       const rim=[v(-.77,.62,.17),v(0,1.08,-.43),v(.77,.62,.17),v(0,.86,.76)];
       for(let j=0;j<4;j++){
         face(rim[j],rim[(j+1)%4],v(0,1.23,.12),j%2?glass:silver,j%2?-.6:.8);
         tube(rim[j],rim[(j+1)%4],.5,.5,gold);
       }
       tube(v(-.45,.95,.38),v(.22,1.15,-.15),.34,.15,silver,3);
     }
   }
   if(orc&&s<0){
     const a=slam?-.54+2.25*p-.49*h:-.31+.81*p+.33*h;
     const yaw=slam?-.19:-.42-1.37*p+1.35*h;
     const shaft=[cos(a)*sin(yaw),cos(a)*cos(yaw),sin(a)],edge=[sin(a)*sin(yaw),sin(a)*cos(yaw),-cos(a)];
     const at=(l,u=0)=>add(C,add(mul(shaft,l),mul(edge,u)));
     tube(at(-5),at(17),1,1,dark);tube(at(-6),at(-4),1.6,1.6,gold);
     tube(at(6),at(16),2.35,1.95,iron);
     const v=[at(7),at(16),at(19,5),at(14,7.5),at(6,7)];
     for(let j=0;j<5;j++)face(v[j],v[(j+1)%5],at(12,3.2),iron,j===2?1:-.9);
     for(let j=2;j<4;j++)tube(v[j],v[j+1],.8,.8,silver,.6);
     tube(at(10,3),at(15,4),.7,.7,dark);
     tube(at(15,-2),at(15,1),2,2,gold);
   }
 }
 const core=add(chest,[0,6.5,orc?-3:-1.4]);
 ball(core,orc?5.6:4.85,2.5,5.3,trim,0,6);ball(add(core,[0,.9,0]),4.1,2.55,4.65,orc?dark:glass,.15,6);
 const glow=special?max(p,h*.8):.1;
 for(let j=0;j<5;j++){
   const q=j*2.51;
   tube(add(core,[0,3.6,0]),add(core,[sin(q)*3.6,2.4,cos(q)*3.6]),.44+.4*glow,.3,azure,(orc?-.7:1)+glow*2);
 }
 ball(add(core,[0,3.4,0]),1+glow*1.7,1,1+glow*1.7,azure,orc?glow*3:2);
 ball(add(chest,[0,-5,0]),6,2.6,6,metal,0,7);
 for(let j=0;j<3;j++)ball(add(chest,[0,-7.4,j*2.6-2]),1.7,1.1,1.25,orc?iron:glass);
 for(const s of sides)tube(add(chest,[s*5,-6,4]),add(chest,[0,-7,-5]),.8,1,trim);
 ball(head,6.35,5.7,6.8,orc?green:trim,.05,10);
 if(orc){
   ball(add(head,[0,-1,4.6]),5.8,4.8,3,dark);
   const tie=add(head,[0,-2,7.4]),end=add(tie,[-4+sin(t)*1.6,-4-2*h,.45-bob]);
   tube(add(head,[0,-1,6]),tie,2.4,1.8,gold);tube(tie,end,1.6,2.5,dark);
   for(let j=-2;j<=2;j++){
     const curl=add(end,[j*1.22,-1,.95-Math.abs(j)*.7]);
     tube(tie,curl,1.15,1.6,dark,j===-1?.7:-.85);
     tube(curl,add(curl,[-3,-2,-4.5+p+j*.9]),1.7,.32,dark,j===-1?.4:-1);
   }
   for(const s of sides)tube(add(head,[s*4,0,0]),add(head,[s*9,-1,3]),2.25,0,green);
   ball(add(head,[0,3,-3]),5,4,3.6,green);
   tube(add(head,[-3,6.8,-2]),add(head,[3,6.8,-2]),.65,.55,dark);
   ball(add(head,[0,5.8,-.3]),2,1.8,1.4,green,.2);
 }else{
   for(const s of sides){
     ball(add(head,[s*5.7,0,0]),1.4,2.5,2.5,gold);
     ball(add(head,[s*6.5,0,0]),1,1.5,1.5,dark);
     tube(add(head,[s*2,5.1,-4]),add(head,[s*4.75,3,3]),.8,.9,iron);
   }
   ball(add(head,[0,1,.7]),5.85,5.6,6.65,silver,.15,7);
   tube(add(head,[0,6,-5]),add(head,[0,6,3]),.9,.5,metal,1);
   tube(add(head,[0,-4,5]),add(head,[0,2,7]),1.1,.85,gold);
 }
 for(const s of sides){
   ball(add(head,[s*2.55,5,1]),2.45,1.45,1.65,dark);
   tube(add(head,[s*.95,6.3,.8]),add(head,[s*4,5.4,1.8]),.92,.48,azure,5,6,true);
   tube(add(head,[s*.5,6.3,2]),add(head,[s*5.25,3.5,3.3]),1.1,1.25,orc?green:silver,.4);
   if(orc)tube(add(head,[s*3,6.25,-3.5]),add(head,[s*3.45,7.25,.15]),1,.08,fang,.8);
 }
 if(orc)orcFace(head);
}

// Máscaras desenhadas em pixels na grade nativa. A profundidade permite que o
// punho passe à frente do queixo, sem colar o rosto sobre o equipamento.
function orcFace(head){
 const [cx,cy,cz]=project(head),flip=dx<-.1?-1:1;
 const face=dy>.9?[
 '       #########',
 '     ##hHhHHhhhh##',
 '    #hHHhhHhhHhhhh#',
 '   #hhHhh3h33hh3hhh#',
 '   #hh345434455433h#',
 '   #h34455555544432#',
 '## #234443443344432# ##',
 '#3##222344334432222##3#',
 ' #42##11233K33111##242#',
 ' #342#B*#23432#*B#243#',
 '  #42K###34543###K24#',
 '   #234432K3K233432#',
 '    #24F2K333K2F42#',
 '    #23F##hhh##F32#',
 '    #2TFT21K12TFT2#',
 '    #23TT33233TT32#',
 '    #2334455544332#',
 '     #22344444322#',
 '      ##2222222##',
 '        #######'
 ]:dy>.1?[
 '      #########',
 '    ##hHHHhhhhh##',
 '   #hHhhHHhhhHhhh#',
 '  #hHhhHhh3hh33hhh#',
 '  #hhhHh3444455443#',
 '  #hhhhh34555444543#',
 '###hhh2323344334442#',
 '#34##23442233443322#',
 ' #43222343K1123431##',
 '  #3432K21#B*#343#*#',
 '  #2332233###345542#',
 '   ##22344332K33K23#',
 '     #2333F32K222KF#',
 '     #2233FT#####TF#',
 '      #32TFT21K12T3#',
 '      #233344455443#',
 '       #22334444432#',
 '        ##22222222#',
 '          ########'
 ]:dy>-.1?[
 '     ##########',
 '   ##hHHhhhhhHh#',
 '  #hhHhHhhhHhhhh#',
 ' #hhhHhhHhhh3433#',
 ' #hhHhhhhhh344543#',
 ' #hhhhhhhh23455443#',
 ' #hhhhhh2233433442#',
 '##hh##222223444222#',
 '#34#34332232111####',
 ' #3443232223#B*#33#',
 '  #233222343###3454#',
 '   #h22233443322K23#',
 '    #223334322F222#',
 '     #22332332FT###',
 '     #22233222TT343#',
 '      #222333344443#',
 '       ##223334443#',
 '         #########'
 ]:null;
 if(!face)return;
 const colors={'#':dark[0],K:green[0],h:dark[2],H:dark[4],1:green[1],2:green[2],3:green[3],4:green[4],5:green[5],B:azure[4],'*':azure[6],F:fang[6],T:fang[3]};
 for(const [y,line] of face.entries())for(const [x,c] of [...line].entries()){
   if(!colors[c])continue;
   const i=round(cx)+flip*(x-(dy>.9?11:9))+(round(cy)-10+y)*160;
   if(depth[i]>cz+18)continue;
   buf[i]=colors[c];depth[i]=cz+11;shade[i]=dark[0];
 }
}
