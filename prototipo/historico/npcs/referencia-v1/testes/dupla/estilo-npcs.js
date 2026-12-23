// Peças em coordenadas do atlas transparente. A vista de perfil do tronco
// olha para a direita. A de rosto olha para a esquerda.
// Cada personagem fornece as próprias amostras opacas de tecido, pele e metal.
// A tabela é construída uma vez por folha, fora do laço de animação.
const npcTints=new WeakMap();
function npcPalette(atlas,sheet,smith){
 if(npcTints.has(sheet))return npcTints.get(sheet);
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
 cv.width=sheet.width;cv.height=sheet.height;ctx.drawImage(sheet,0,0);
 let samples;
 try{samples=ctx.getImageData(0,0,cv.width,cv.height).data}
 catch(err){
   if(err.name!=='SecurityError'||location.protocol!=='file:')throw err;
   // O navegador pode bloquear a leitura de pixels locais. Conservar o atlas original.
   npcTints.set(sheet,atlas);return atlas;
 }
 const key=(r,g,b)=>(r>>4)*256+(g>>4)*16+(b>>4),colors=new Map();
 for(let i=0;i<samples.length;i+=4)if(samples[i+3]===255){
   const r=samples[i],g=samples[i+1],b=samples[i+2],id=key(r,g,b);
   if(!colors.has(id))colors.set(id,[r,g,b]);
 }
 if(!colors.size)throw Error('Folha sem paleta');
 cv.width=atlas.width;cv.height=atlas.height;
 ctx.drawImage(atlas,0,0);
 const lut=new Map();
 for(const [y,h] of smith?[[660,220],[1060,190]]:[[420,238],[890,168]]){
   const patch=ctx.getImageData(0,y,cv.width,h),a=patch.data;
   for(let i=0;i<a.length;i+=4)if(a[i+3]){
     const r=a[i],g=a[i+1],b=a[i+2],id=(r>>3)*1024+(g>>3)*32+(b>>3);
     if(!lut.has(id)){
       let best=Infinity;
       for(const col of colors.values()){
         const diff=(r-col[0])**2+(g-col[1])**2+(b-col[2])**2;
         if(diff<best){lut.set(id,col);best=diff}
       }
     }
     a.set(lut.get(id),i);
   }
   ctx.putImageData(patch,0,y);
 }
 npcTints.set(sheet,cv);return cv;
}
globalThis.estiloNpcs=(atlas,opt,b,armor)=>{
 const smith=b.key==='npc_brumdar',d=Piloto.dirs.indexOf(opt.dir);
 const view=[2,1,0,1,2,3,4,3][d],side=view===2,back=view>=3;
 const coats=smith?[[64,667,176,205],[317,667,165,205],[564,667,141,201],[787,667,152,205],[1025,667,171,206]]:
  [[70,422,165,230],[325,421,156,230],[566,421,132,231],[792,424,154,229],[1028,424,162,234]];
 const parts=smith?[[62,1071,137,169],[316,1082,151,156],[567,1106,125,114],[798,1086,130,152],[1033,1092,160,144]]:
  [[87,899,109,152],[341,900,96,110],[576,928,103,103],[804,900,111,153],[1046,899,144,151]];
 const flip=d>=3&&d<=5;
 const skin=smith?['#371e18','#66321d','#904a28','#c87b3d','#ffc37a']:['#0d1830','#183266','#25519d','#407dcc','#88bbf4'];
 function stamp(ctx,rect,x,y,w,h,mirror=false,angle=0){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(mirror?-1:1,1);
   ctx.drawImage(atlas,...rect,-w/2,-h/2,w,h);ctx.restore();
 }
 function segment(ctx,rect,a,z,width,top,bottom,mirror,tilt=0){
   const x=z[0]-a[0],y=z[1]-a[1],length=Math.hypot(x,y),angle=-Math.atan2(x,y);
   const shift=(bottom-top)/2;
   stamp(ctx,rect,(a[0]+z[0])/2-shift*Math.sin(angle),(a[1]+z[1])/2+shift*Math.cos(angle),
     width,Math.max(width*1.03,length+top+bottom),mirror,angle+tilt);
 }
 // A identidade vem da folha aprovada, sem reamostrar o cabelo ou a barba.
 opt.portrait=b.views[d].opt.portrait;
 opt.headCenter=p=>p.head.slice(0,2);
 const smithSwing=smith&&['hammer','axe'].includes(Mostruario.slots.weapons[opt.id]?.family);
 if(smithSwing&&d===2)opt.stance.seam=s=>[-s*14,-1];
 if(smithSwing&&d===6)opt.stance.seam=s=>[s*13,-2];
 if(smithSwing&&['light','heavy'].includes(opt.action)&&!opt.form){
   if(d===1||d===3)opt.foregroundGrip=true;
   Object.assign(opt.stance,{span:8,shoulderDrop:5,gripEnd:5,highLift:d===6});
 }
 const northStrike=smith&&d===6&&opt.stance.rearGrip;
 if(['light','heavy'].includes(opt.action)&&!opt.form&&!northStrike){
   // O cabo contorna a barba antes de os dois cotovelos serem resolvidos.
   opt.trajectory=undefined;
   opt.gripCurve=undefined;
   opt.stance.adjustGrip=smithSwing?golpeDeOmbro:undefined;
   opt.stance.turn=b.views[d].opt.stance.turn;
 }
 const aiming=!smith&&['aim','shot'].includes(opt.action)&&Mostruario.slots.weapons[opt.id]?.family==='bow';
 if(aiming){
   opt.stance.bowLane=[0,0,-4,-10,0,-5,-12,12][d];
   opt.stance.rearGrip=false;
   opt.stance.bowArm=true;
   opt.stance.drawOutside=d===5;
 }
 if(!smith&&back&&opt.action==='idle'&&!opt.gesture)opt.stance.rearGrip=true;
 if(smith&&opt.gesture?.kind==='hammer'&&opt.gesture.p.oficio){
   const g=opt.gesture;
   // O punho acompanha a lateral da barba, preservando os dois instantes de contato.
   const sign=[1,1,-1,-1,-1,-1,1,1][d];
   const stage=Math.min(1,Math.max(0,(g.pitch+.54)/2));
   const x=sign*(16+stage*5),depth=back?-5:side?5:10;
   const dx=Math.cos(d*Math.PI/4),dy=Math.sin(d*Math.PI/4);
   g.hand=[g.push+x*dx+depth*dy,-x*dy+depth*dx,20+stage*13-g.sink];
   g.p={...g.p,side:sign,hammerArc:angle=>.48+(angle+1.25)*.58};
 }
 const c=opt.costume;
 c.skin=b.views[d].native.skin||skin;
 if(armor)return;
 atlas=npcPalette(atlas,b.sheet,smith);
 opt.suit='base';
 // Com a barba longa, fixar o pingente equipado na alça lateral do avental.
 const pendant=smith&&opt.pendant;
 if(pendant)opt.pendant=null;
 const leather=['#24171a','#432b25','#67402b','#896041','#b78c61'];
 c.panel=(ctx,p,{part,dot})=>{
   const collar=dot(p.chest,0,smith?-7:-6),hem=dot(p.hip,-p.dx*(p.walk?2:1),smith?11:14);
   part(collar,dot(p.chest,0,4),6,7,smith?leather:skin);
   segment(ctx,coats[view],collar,hem,(smith?[31,30,25,28,31]:[27,26,22,25,27])[view],2,1,view===1?!flip:flip);
 };
 function sleeve(ctx,l,p,art){
   const outer=l.shoulder[0]>p.chest[0];
   const cap=art.between(l.shoulder,p.chest,.04);
   const elbow=p.walk?art.between(l.elbow,art.between(l.shoulder,l.hand,.5),side?.17:.35):l.elbow.slice();
   if(smith&&opt.foregroundGrip&&p.joined&&l.s===(d===1?1:-1)){
     // A manga próxima cruza a couraça sem trocar de plano ao armar o golpe.
     const side=d===1?-1:1;
     cap[0]=p.chest[0]+side*11;
     cap[1]=p.chest[1]-2;
     elbow[0]=p.chest[0]+side*4;
     elbow[1]=p.chest[1]+9+Math.min(4,(l.hand[1]-p.chest[1])*.22);
   }
   if(smith&&d===2&&p.joined){
     const sign=l.s<0?1:-1;
     elbow[0]=.35*elbow[0]+.65*(p.chest[0]+sign*15);
     elbow[1]=.5*elbow[1]+.5*(p.chest[1]+11);
     if(l.s>0&&p.cut){
       const lift=Math.min(1,Math.max(0,(p.chest[1]+8-l.hand[1])/20));
       elbow[0]+=lift*(p.chest[0]-6-elbow[0]);
       elbow[1]+=lift*(p.chest[1]+9-elbow[1]);
     }
   }
   const joint=art.between(elbow,l.hand,.10);
   const reverse=smith?!outer:outer;
   segment(ctx,parts[0],cap,joint,smith?15:12,smith?7:5,4,reverse,(reverse?-1:1)*(smith?.32:-.31));
   return {elbow,outer};
 }
 c.armArt=(ctx,l,p,art)=>{
   const {elbow,outer}=sleeve(ctx,l,p,art);
   const reverse=outer;
   const mid=art.between(elbow,l.hand,.32);
   art.part(elbow,mid,smith?4:3.5,smith?4:3,leather);
   segment(ctx,parts[1],elbow,l.hand,smith?11:9,4,2,reverse,(reverse?-1:1)*(smith && !(opt.foregroundGrip && p.joined) ? .68 : .16));
   stamp(ctx,parts[2],l.hand[0],l.hand[1],smith?9:7,smith?8:7,outer);
 };
 c.leg=(ctx,{thigh,knee,foot,roll},p,{dot,part,between})=>{
   const ankle=dot(foot,0,-2);
   part(thigh,knee,smith?5:4,4,leather);
   segment(ctx,parts[3],thigh,knee,smith?13:11,5,4,flip,.23*(flip?-1:1));
   const toe=dot(ankle,p.dx*2,roll);
   const bootFlip=Math.abs(p.dx)>.1?flip:foot[0]<p.hip[0];
   if(view===4){
     const heel=dot(foot,0,roll);
     part(knee,heel,smith?6:5,smith?5:4,leather);
     const crop=smith?[1040,1095,89,114]:[1052,901,79,129];
     segment(ctx,crop,knee,toe,smith?12:10,4,3,bootFlip);
   }else segment(ctx,parts[4],knee,toe,side?15:smith?13:12,4,5,bootFlip);
 };
 c.draw=(slot,p,art)=>{
   if(smith&&slot==='costas')b.views[d].native.draw(slot,p,art);
   if(pendant&&slot==='roupa'&&!p.back){
     art.gem(art.dot(p.hip,p.dx>0?-9:9,1),pendant.color);
   }
   if(!smith&&slot==='costas')SaelCamadas.tail(art.ctx,p,b.sheet);
   if(!smith&&slot==='maos'&&opt.net)SaelCamadas.net(art.ctx,b.sheet,p.limbs[1].hand,p.back,p);
   if(smith&&d===6&&slot==='maos'){
     for(const l of p.limbs){
       const {ctx}=art;
       ctx.save();ctx.beginPath();ctx.arc(l.shoulder[0],l.shoulder[1],8,0,Math.PI*2);ctx.clip();
       sleeve(ctx,l,p,art);ctx.restore();
     }
     return;
   }
   if((opt.stance.rearGrip||aiming&&back)&&slot==='maos'){
     for(const l of p.limbs){
       if(aiming&&l.s<0)continue;
       if(!aiming&&Math.abs(p.dx)>.5&&l.s*p.dx<0)continue;
       // Mostrar apenas a costura da manga próxima. Punho e corda ficam no plano da arma.
       const {ctx}=art,cap=art.between(l.shoulder,l.elbow,.18);
       ctx.save();ctx.beginPath();
       ctx.ellipse(cap[0],cap[1],smith?7:5,smith?7:5,0,0,Math.PI*2);
       ctx.clip();
       if(!smith)sleeve(ctx,l,p,art);
       else c.armArt(ctx,l,p,art);
       ctx.restore();
     }
   }
 };
};
