'use strict';
const ids=['enemy_orc_grunt','enemy_goblin_shredder','enemy_drow_shadowblade','enemy_thorn_archer','enemy_abyssal_hound','enemy_cave_stalker_cat','enemy_blackstone_wyvern','enemy_ember_scorpion','boss_vel_karaum','boss_ithryndor'];
const $=id=>document.getElementById(id),stage=$('stage'),g=stage.getContext('2d',{willReadFrequently:true});
const hero=new Image(),kit=new Image();
hero.src='../../arte/personagem.png';kit.src='../../arte/sprites-1.png';
const loaded=Promise.all([ready,hero.decode(),kit.decode()]);
const heights=ids.map(id=>EscalaCriaturas.altura(id)),zoom=i=>Math.min(2.15,(i===6?136:174)/heights[i]);
const ground=document.createElement('canvas');ground.width=544;ground.height=372;
function cave(){
 const c=ground.getContext('2d');c.imageSmoothingEnabled=false;
 function tile(key,x,y,w,h){
   const [,u,v,a,b]=QuadrosMundo[key][0];
   c.drawImage(kit,u,v,a,b,Math.round(x-w/2),Math.round(y-h),w,h);
 }
 c.fillStyle='#776956';c.fillRect(0,0,544,372);c.globalAlpha=.52;
 for(let j=0;j<7;j++)for(let i=0;i<9;i++){
   c.save();c.translate((i+i%2)*68,(j+j%2)*68);c.scale(i%2?-1:1,j%2?-1:1);
   tile('floor_a',34,68,68,68);c.restore();
 }
 c.globalAlpha=1;
 for(let j=0;j<544;j++){
   const y=Math.round(61+Math.max(0,155-j,j-374)*.46+Math.sin(j*.08)*2+Math.cos(j*.17));
   for(const [key,top,H] of [['wall_face',y-48,48],['wall_top',y-100,59]]){
     const [,u,v,w,h]=QuadrosMundo[key][0];c.drawImage(kit,u+j%w,v,1,h,j,top,1,H);
   }
   c.fillStyle='#241a2144';c.fillRect(j,y,1,3);
   if(j%38===0)tile('litter_gravel',j-9,y+8,35,15);
 }
 for(let j=0;j<36;j++){
   const x=(73*j+5)%540,y=100+(j*117)%259;
   c.globalAlpha=.45;
   tile(['litter_gravel','litter_pebbles','litter_crack_b','litter_crack_a'][j%4],x,y,17+j%5*4,12+j%8);
 }
 c.globalAlpha=1;
 for(const args of [['chunk_rubble',36,155,102,88],['chunk_mushrooms_giant',72,142,59,76],['prop_mine_cart',473,130,78,70],['litter_rocks',412,114,46,34],['chunk_ore_mound',521,188,83,78],['litter_moss',36,306,91,53],['chunk_rubble',17,358,107,95],['litter_mushrooms_small',68,352,58,52],['chunk_ore_mound',483,361,109,86],['litter_rocks',418,328,51,42],['prop_water_puddle',70,236,75,39]])tile(...args);
 const dusk=c.createRadialGradient(274,211,75,274,211,336);
 dusk.addColorStop(0,'#16172c08');dusk.addColorStop(.70,'#11182c48');dusk.addColorStop(1,'#101121ce');c.fillStyle=dusk;c.fillRect(0,0,544,372);
}
function shadow(x,y,w,h){
 g.fillStyle='#17111a69';g.beginPath();g.ellipse(x,y-2,w,h,0,0,Math.PI*2);g.fill();
}
function player(i,t,x,y){
 const walking=t<13,clip=QuadrosPersonagem[walking?'walk/upright':'idle/up'];
 const [u,v,w,h,px,py]=clip.frames[Math.floor(t*(walking?.76:.32))%clip.frames.length],z=42*zoom(i)/clip.height;
 g.drawImage(hero,u,v,w,h,Math.round(x-px*z),Math.round(y-py*z),Math.round(w*z),Math.round(h*z));
}
// Marcas em coordenadas de chão. O salto separa o corpo da sombra e nunca
// muda a ordem de profundidade que é definida pelo contato projetado.
const paths=[
 [[0,393,204],[4,315,155],[9,241,210],[14,246,209],[18,216,237],[24,234,223]],
 [[0,405,205],[4,333,150],[9,256,204],[13,223,240],[16,241,224],[19,214,244],[24,242,227]],
 [[0,397,198],[4,331,146],[10,254,203],[13,218,233],[15,244,212],[18,220,237],[20,241,221],[22,209,247],[24,239,222]],
 [[0,345,195],[4,301,155],[6,340,130],[10,357,119],[24,357,119]],
 [[0,407,207],[4,341,153],[10,279,189],[12,278,190],[14,231,229],[17,208,249],[24,241,222]],
 [[0,403,216],[4,353,175],[8,325,166],[10,313,173],[12,278,196],[14,227,232],[16,211,242],[24,242,214]],
 [[0,405,266],[4,346,221],[8,274,254],[11,334,219],[14,323,212],[18,277,250],[24,312,237]],
 [[0,402,199],[4,313,152],[8,214,247],[13,298,175],[15,291,181],[20,222,233],[22,209,246],[24,226,232]],
 [[0,403,243],[4,363,222],[14,335,199],[24,336,198],[35,339,194],[39,353,187],[49,343,193]],
 [[0,385,282],[4,348,253],[9,279,280],[11,313,261],[14,280,281],[17,323,251],[23,305,267],[29,334,255],[42,313,272],[49,327,264]]
];
function pos(i,t){
 const list=clips[i],a=list[Math.min(t,list.length-1)].index;
 const dest=paths[i];
 function point(k){return [1,2].map(axis=>at(dest.map(p=>[p[0],p[axis]]),k))}
 // O passo percorre a trajetória de acordo com o tempo, inclusive nas
 // repetições das passadas rápidas, sem voltar ao início de cada ciclo.
 let k=a;
 if(i===2&&t>=10&&t<19)k=5+(t-10)*5/9;
 if(i===3&&t<18||i===5&&t<18)k=t/18*5;
 if(i===4&&t>=10&&t<20)k=5+(t-10)*.5;
 return point(k);
}
function drawIso(i,t){
 t=Math.floor(t)%duration(i);
 const {index:k,label}=frame(i,t),n=k<25?i:i+2,j=k%25;
 const [sw,sh,w,h,area]=poses[n][j],base=poses[i][5],z=zoom(i);
 const s=heights[i]*z/base[3]*Math.pow(base[4]/area,.37);
 const dw=Math.round(w*s),dh=Math.round(h*s);
 const [x,y]=pos(i,t),rise=(lift[i][k]||0)*(i===5?1.7:1);
 const X=Math.round(x-dw/2),Y=Math.round(y-rise-dh);
 const advance=Math.min(1,t/13);
 const hx=Math.round(117+advance*(i===9?94:i===6?85:50)),hy=Math.round(316-advance*(i===9?10:32));
 g.imageSmoothingEnabled=false;g.drawImage(ground,0,0);
 shadow(hx,hy,z*11,z*4);shadow(x,y,Math.max(12,dw*.33-rise*.19),Math.max(5,dh*.07));
 function monster(){
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   if(i===4&&(k===12||k===13))g.globalAlpha=k===12?.42:.12;
   g.drawImage(atlas[n],j%5*192,Math.floor(j/5)*192,sw,sh,X,Y,dw,dh);g.restore();
 }
 if(hy<y){player(i,t,hx,hy);monster()}else{monster();player(i,t,hx,hy)}
 effects(i,k,t,X,Y,dw,dh,x,y,hx,hy-22*z);
 g.fillStyle='#111a22e8';g.fillRect(0,0,544,36);
 g.font='bold 18px Georgia';g.textAlign='left';g.fillStyle='#ffe2a8';g.fillText(names[i],14,24);
 g.font='bold 15px Arial';g.textAlign='right';g.fillStyle='#f4efdd';g.fillText(label,530,24);
 const fade=Math.max(0,1-t/3,(t-duration(i)+5)/4);
 if(fade>0){g.fillStyle='rgba(11,18,26,'+fade+')';g.fillRect(0,36,544,336)}
 return {k,X,Y,right:X+dw,bottom:Y+dh};
}
function effects(i,k,t,X,Y,w,h,x,y,hx,hy){
 const age=pose=>t-clips[i].findIndex(f=>f.index===pose);
 function aimed(u,v,paint){
   const dx=hx-u,dy=hy-v;
   g.save();g.translate(u,v);g.rotate(Math.atan2(dy,dx));paint(Math.hypot(dx,dy));g.restore();
 }
 if(i===3)for(const shot of [13,19,22]){
   const a=age(shot);if(a<0||a>4)continue;
   aimed(X+w*.16,Y+h*.55,d=>{
     const f=(d-6)*a/4;
     g.fillStyle='#482d20';g.fillRect(f-12,-2,27,4);g.fillStyle='#ffc780';g.fillRect(f-12,-1,26,2);
     g.fillStyle='#daa2ff';g.beginPath();g.moveTo(f+17,0);g.lineTo(f+8,-4);g.lineTo(f+8,4);g.fill();
   });
 }
 if(i===8&&k>=35&&k<=39){
   aimed(X+w*.21,Y+h*.55,d=>{
     for(const [c,r] of [['#f7892580',11],['#ffc559',6],['#fff4c0',3]]){
       g.fillStyle=c;g.fillRect(-2,-r,d+6,2*r);
     }
   });
 }
 if(i===9&&k>=20&&k<=22){
   aimed(X+w*.165,Y+h*.51,d=>{
     for(let band=0;band<3;band++){
       g.fillStyle=['#df431ffe','#ff9228','#ffeb8a'][band];
       for(let j=0;j<46;j++){
         const f=j/46,r=(3+f*17)*(1-.29*band)*(.84+.15*Math.sin(j*.41+t*2));
         const mid=f*Math.sin(f*8+t)*5;
         g.fillRect(f*d,mid-r,5,2*r);
       }
     }
     for(let j=0;j<22;j++){
       const f=((j*17+t*13)%100)/100;
       g.fillStyle=j%2?'#fff591':'#ff9c42';
       g.fillRect(f*d,(j%2?1:-1)*f*(16+j%13),4,3);
     }
   });
 }
 if(i===9&&k>=42&&k<=45){
   const a=age(42);
   g.save();g.globalAlpha=1-a/8;g.strokeStyle='#f3cf87';g.lineWidth=3;
   g.beginPath();g.ellipse(x-20,y-4,56+a*20,20+a*8,0,0,Math.PI*2);g.stroke();
   for(let j=0;j<15;j++){
     g.fillStyle=j%2?'#8a6753':'#e6bc76';
     g.fillRect(x-20+(j-7)*(12+a*2),y-4-(2+j%4)*Math.sin(a*Math.PI/8)*7,6,5);
   }
   g.restore();
 }
}
const who=$('who'),seek=$('seek'),pause=$('pause');
let playing=true,position=0,lastTime=0;
names.forEach((name,i)=>who.add(new Option(name,i)));
function select(i){
 who.value=String(i);seek.max=duration(i)-1;position=0;
 $('compare').href='./#'+Math.floor(i/2);
 history.replaceState(null,'','#'+ids[i]);
}
function paint(){
 const i=+who.value;
 const {k}=drawIso(i,position);
 seek.value=Math.floor(position);
 $('status').textContent='Pose '+(k+1)+' de '+(i<8?25:50);
}
function play(active){playing=active;pause.textContent=playing?'Pausar':'Reproduzir'}
function tick(t){
 if(playing){if(lastTime)position=(position+Math.min(120,t-lastTime)*.012*Number($('rate').value))%duration(+who.value);paint()}
 lastTime=t;requestAnimationFrame(tick);
}
who.onchange=()=>{select(+who.value);play(true)};
pause.onclick=()=>play(!playing);
seek.oninput=()=>{play(false);position=+seek.value;paint()};
for(const [id,step] of [['next',1],['prev',-1]])$(id).onclick=()=>{select((+who.value+10+step)%10);play(true)};
loaded.then(()=>{cave();select(Math.max(0,ids.indexOf(location.hash.slice(1))));paint();requestAnimationFrame(tick)});

