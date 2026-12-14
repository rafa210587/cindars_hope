'use strict';
const Companhia=(()=>{
const $=id=>document.getElementById(id), stage=document.querySelector('canvas'), C=stage.getContext('2d');
const {slots}=Mostruario,art={},dirs=Piloto.dirs;
const roster=[
 // Centro, topo, princípio e fim da mandíbula, meias larguras por vista da folha original.
 ['Alaric','Vigia da entrada','sword_steel','heavy_steel','ocean','cape_5','item_shield_round_iron','kanthor','',42,1.04,.84,
 [[48,12,44,51,14,7],[45,14,44,52,14,7],[49,17,44,51,13,6],[48,13,42,48,14,8],[47,16,44,50,13,8]]],
 ['Brumdar','Ferreiro','hammer_bromecian','medium_bromecian','wine','','','kanthor','fire',38,1.28,1.02,
 [[49,10,36,57,14,8],[45,12,37,56,14,7],[47,15,39,57,14,9],[48,12,34,58,15,9],[48,13,36,58,15,9]]],
 ['Sylveth','Cultivadora','bow_steel','light_study2','pine','cape_3','','senya','venom',41,.96,.77,
 [[46,8,40,49,16,8],[46,9,40,49,16,7],[46,12,39,50,13,7],[48,8,38,53,16,7],[47,9,38,52,15,7]]],
 ['Liora','Musicista','wand_simple','robe_study1','ivory','cape_2','','nyx','storm',42,.99,.95,
 [[48,8,42,48,17,8],[47,10,42,49,16,8],[48,13,43,49,15,9],[49,9,42,53,17,7],[48,12,42,52,16,9]]]
].map(([name,job,id,armor,dye,cape,shield,neck,element,height,width,pace,mask])=>{
 const defaults={id:'weapon_'+id,armor:'item_armor_'+armor,cape,shield,neck:'item_acc_amulet_'+neck,element};
 return {name,job,key:'npc_'+name.toLowerCase(),height,width,pace,mask,dye,defaults,gear:{...defaults},trails:new Map()};
});
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const canvas=surface(160,144),c=canvas.getContext('2d');
let current=roster[0],playing=true,clock=0,last=0,ready=false;
function portrait(a,i){
 const {frame,flip}=HabitantesAnimados.gait(a.key,i,0),row=frame/5;
 const [mid,top,taper,end,radius,chin]=a.mask[row],img=surface(48,end-top),ctx=img.getContext('2d');
 ctx.translate(24,0);if(flip)ctx.scale(-1,1);
 for(let y=top;y<end;y++){
   const t=Math.max(0,(y-taper)/(end-taper)),side=row===2?1:row===1?-1:0;
   const turn=a.name==='Brumdar'&&row===2?-1:1;
   const dwarf=a.key==='npc_brumdar';
   let x=Math.round(t*side*turn*(row===2?6:2)),r=y<taper?22:Math.round(radius+(chin-radius)*t);
   if(dwarf&&y>=35&&row<=2){
     x=[0,-4,-7][row];r=Math.max(4,Math.round(12-6*t*t));
   }
   if(dwarf&&row===2&&y>=35&&y<48){
     const lock=48-Math.round((y-35)*.36);
     ctx.drawImage(art[a.key],mid+10,row*96+y,Math.max(1,lock-40),1,10,y-top,Math.max(1,lock-40),1);
   }
   if(dwarf&&row===1&&y>=35&&y<47){
     const len= Math.max(1,10-Math.floor((y-35)*.83));
     ctx.drawImage(art[a.key],mid+8,row*96+y,len,1,8,y-top,len,1);
   }
   if(dwarf&&row===4&&y>=36){x=-6;r=8;}
   if(dwarf&&row===3&&y>=36)r=11;
   ctx.drawImage(art[a.key],mid+x-r,row*96+y,r*2,1,x-r,y-top,r*2,1);
 }
 return (dst,p)=>{
   const h=Math.round(img.height*(a.name==='Brumdar'?.88:.8));
   const left=p.head[0]-19,topY=p.head[1]-14;
   dst.drawImage(img,left,topY,38,h);
   if(a.key==='npc_brumdar'&&(row===1||row===2)){
     // Trança sobre o ombro. A mecha se estreita e balança com a passada.
     const origin=p.head[0]-Math.sign(p.dx)*(row===1?10:12);
     for(let j=0;j<12;j++){
       const at=origin+Math.round((p.step*2-Math.sign(p.dx))*j/12),w=j<8?3:2;
       dst.fillStyle='#36191a';dst.fillRect(at-w,topY+17+j,w*2+1,1);
       dst.fillStyle=j===8?'#ffcc58':j%3?'#ba470e':'#75220e';
       dst.fillRect(at-w+1,topY+17+j,w*2-1,1);
       if(j%3===1){dst.fillStyle='#ee7e20';dst.fillRect(at-1,topY+17+j,2,1)}
     }
   }
 };
}
// Detalhes locais acompanham o quadril e ficam atrás do braço mais próximo.
function wardrobe(a,p){
 const back=p.back,side=Math.abs(p.dx)>.95;
 const mark=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const [x,y]=p.hip;
 if(a.key==='npc_brumdar'&&!back){
   for(let j=-9;j<=10;j++){
     const width=(side?6:10)-Math.max(0,j-7),cx=x+p.dx*4+p.step*j*.28;
     mark(cx-width-1,y+j,2*width+2,1,'#261817');
     mark(cx-width,y+j,2*width,1,j===9?'#9f6735':j<0?'#52301e':'#663b22');
     mark(cx-width+1,y+j,2,1,'#96522a');
     if(j%4===0)mark(cx+width-2,y+j,1,1,'#d9944c');
   }
   mark(x-4+p.dx*4,y-2,8,4,'#251923');mark(x-2+p.dx*4,y-2,4,3,'#e19745');
 }
 if(a.key==='npc_liora'&&!back){
  for(let j=0;j<15;j++){
    const cx=x+p.dx*4+j*p.step*.2;
    mark(cx-4,y+j,9,1,'#745129');mark(cx-3,y+j,7,1,'#355494');mark(cx-2,y+j,3,1,'#6592cc');
  }
 }
}
function equipped(a,dir,action){
 const g=a.gear,armor=slots.armor[g.armor],model=slots.weapons[g.id];
 const own=g.armor===a.defaults.armor;
 return {id:g.id,dir,action,metalPalette:own&&a.key==='npc_alaric'?['#121e29','#1b2d40','#34495d','#566e83','#a3baca']:null,
  livery:own&&a.key==='npc_sylveth'?['#1f2815','#354817','#4c6920','#769a30','#baca53']:null,
  insignia:own?(_,p)=>wardrobe(a,p):null,pauldrons:own&&a.key==='npc_brumdar',shield:!!g.shield&&!model.two,shieldType:g.shield.includes('tower')?'tower':'round',
  suit:armor.style,armorVariant:armor.variant,dye:g.armor===a.defaults.armor?a.dye:null,
  cloakLength:a.key==='npc_liora'?37:26,cloak:slots.cape[g.cape],pendant:slots.neck[g.neck],element:g.element,level:g.element?4:0,
  carry:'hand',inHand:true,portrait:a.faces[dirs.indexOf(dir)],trails:a.trails};
}
function shadow(ctx,x,y,h){
 ctx.fillStyle='#0f1c2280';ctx.beginPath();ctx.ellipse(x,y,h*.32,h*.08,0,0,7);ctx.fill();
}
function show(ctx,a,x,y,dir,action,phase,time,scale=1){
 const hero=!a, height=(hero?42:a.height)*scale;
 const opt=hero?{id:'weapon_sword_iron',suit:'leather',dir,action,level:0,carry:'back'}:equipped(a,dir,action);
 const f=Math.min(Piloto.frames(action,opt.id)-1,Math.floor(Piloto.frames(action,opt.id)*phase));
 const z=height/66,k=z*(hero?1:a.width);
 const [dx,dy]=Piloto.rootStep(opt,f);
 x+=Math.round(dx*k);y+=Math.round(dy*z);
 Object.assign(opt,{sparkTime:time,worldX:x/k,worldY:y/z});
 c.clearRect(0,0,160,144);
 Oficina.paint(c,art.base,opt,f);
 shadow(ctx,x,y,height);
 ctx.drawImage(canvas,Math.round(x-80*k),Math.round(y-104*z),Math.round(160*k),Math.round(144*z));
 if(!hero&&action==='shot'){
   const wind=Piloto.profile(opt.id).wind;
   const elapsed=phase-wind;
   if(elapsed>=0&&elapsed<.3){
     const i=dirs.indexOf(dir),dx=Math.cos(i*Math.PI/4),dy=Math.sin(i*Math.PI/4)*.55;
     const start=Piloto.pose(opt,Math.floor(wind*(Piloto.frames(action,opt.id)-1))).limbs[1].hand;
     const tone=Encanto.palette[opt.element]||['#633a21','#e0bc65','#fff5cd'];
     ctx.save();ctx.beginPath();ctx.rect(282,46,278,220);ctx.clip();
     for(let j=0;j<=35;j++){
       const d=elapsed*320+j;
       ctx.fillStyle=tone[j>31?2:j<8?0:1];
       ctx.fillRect(Math.round(x+(start[0]+d*dx)*k),Math.round(y+(start[1]+d*dy)*z),Math.ceil(k),Math.ceil(z));
     }
     ctx.restore();
   }
 }
 if(!hero&&a.name==='Liora'&&opt.id===a.defaults.id&&action==='heavy'&&phase>.62){
   const t=(phase-.62)/.38;
   ctx.save();ctx.globalAlpha=Math.sin(t*Math.PI);
   for(let i=0;i<3;i++){
     const xx=x+Math.cos(i*2.094+t*2)*height*.43,yy=y-height*(.3+.7*t)+Math.sin(i*2.094+t*2)*height*.15;
     const u=Math.max(1,Math.round(scale*.55));
     ctx.fillStyle='#fff1a6';ctx.fillRect(xx,yy,3*u,2*u);ctx.fillRect(xx+2*u,yy-5*u,u,5*u);ctx.fillRect(xx+3*u,yy-5*u,2*u,u);
   }ctx.restore();
 }
}
function legacy(ctx,a,x,y,dir,walking,time,scale){
 const i=dirs.indexOf(dir),theta=i*Math.PI/4;
 const pose={x,y,dx:Math.cos(theta),dy:Math.sin(theta),moving:walking,distance:time*20/a.pace,sinceStop:0,untilMove:10};
 const actor=HabitantesAnimados.body(a.key,'npc',{...pose,y:y+Math.round(1.6*scale)},49*scale,time);
 shadow(ctx,x,y,a.height*scale);
 HabitantesAnimados.draw(ctx,actor,url=>art[url.split('/').pop().split('.')[0]]);
}
function courtyard(){
 const img=surface(280,155),b=img.getContext('2d');
 let seed=713;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 b.fillStyle='#263538';b.fillRect(0,0,280,155);
 for(let y=-24;y<190;y+=12)for(let x=-32+(y%24?16:0);x<320;x+=32){
  b.fillStyle=['#465656','#465757','#405250','#495856'][Math.floor(rnd()*4)];
  b.fillRect(x,y,31,11);b.fillStyle='#576362';b.fillRect(x+1,y,28,1);
  b.fillStyle='#334744';b.fillRect(x,y+10,31,1);
  for(let k=0;k<6;k++){b.fillStyle=k%2?'#526060':'#3b4b49';b.fillRect(x+Math.floor(rnd()*29),y+Math.floor(rnd()*9),2,1)}
 }
 for(let i=0;i<400;i++){
  const x=Math.floor(rnd()*280),y=Math.floor(rnd()*155);
  if(x>10&&x<270&&y>27&&y<127)continue;
  b.fillStyle=['#253d36','#476445','#668446','#a1aa5d'][i%4];b.fillRect(x,y,3,2);
 }
 return img;
}
const floor=courtyard();
function title(x,y,t,size,color='#fff1ce'){
 C.fillStyle=color;C.font='bold '+size+'px Georgia';C.textAlign='center';C.fillText(t,x,y);
}
// Caminho parametrizado por distância para conservar a passada durante as curvas.
const loopPath=[0];
for(let j=1;j<=720;j++){
 const angle=(j-.5)*Math.PI/360;
 loopPath.push(loopPath[j-1]+Math.hypot(207*Math.cos(angle),73*Math.sin(angle))*Math.PI/360);
}
function party(t){
 const spot=u=>{
  const distance=((u+8)%8)/8*loopPath.at(-1);
  const angle=loopPath.findIndex(d=>d>=distance)*Math.PI/360,x=280+207*Math.sin(angle),y=175+73*Math.cos(angle);
  return {x,y,dir:dirs[(Math.round(Math.atan2(-73*Math.sin(angle),207*Math.cos(angle))*4/Math.PI)+8)%8]};
 };
 const members=[null,current,...roster.filter(a=>a!==current)];
 const actors=members.map((a,i)=>({...spot(t-i*1.12),a}));
 for(const {a,x,y,dir} of actors.sort((a,b)=>a.y-b.y))show(C,a,x,y,dir,'walk',(t*(a?.key==='npc_brumdar'?16:14)/8)%1,t,1.35);
 title(280,27,'Em formação  ·  '+current.name+' na segunda posição',18);
}
function render(t){
 C.imageSmoothingEnabled=false;C.drawImage(floor,0,0,560,310);
 const a=current,mode=$('mode').value;
 if(mode==='party'){party(t);return}
 const bow=Piloto.profile(a.gear.id).family==='bow';
 const attack=bow?'shot':a.name==='Alaric'?'light':'heavy';
 let dir=$('dir').value,action=mode==='attack'?attack:mode,phase;
 if(mode==='demo'){
   dir=t<1.6?'downright':t<2.4?'right':t<3.2?'upright':t<4?'right':a.key==='npc_alaric'?'downleft':'downright';
   action=t<4?'walk':t<4.7?'idle':t<5.8?(bow?'aim':a.gear.shield?'guard':'idle'):t<7.25?attack:'idle';
   phase=action==='walk'?(t/a.pace)%1:action===attack?Math.min(.999,(t-5.8)/(bow?1.05:a.name==='Alaric'?.7:1.36)):action==='guard'||action==='aim'?(t-4.7)/1.1:(t%2.4)/2.4;
   if(bow&&t>=4.7&&t<7.25){
     const wind=Piloto.profile(a.gear.id).wind;
     action='shot';
     phase=t<5.8?(t-4.7)/1.1*(wind-.02):t<6.15?wind-.02:Math.min(.999,wind+(t-6.15)*(1-wind)/.78);
   }
 }else{
   if(action==='guard'&&bow)action='aim';
   phase=t/(action==='walk'?a.pace:Piloto.duration(action,a.gear.id))%1;
 }
 C.fillStyle='#122425';C.fillRect(0,0,560,46);C.fillRect(0,266,560,44);C.fillRect(279,46,2,220);
 title(140,30,'Antes',20,'#f4c684');title(420,30,'Depois',20,'#a6e8ca');
 legacy(C,a,140,231,dir,action==='walk',t,3.6);
 show(C,a,420,231,dir,action,phase,t,3.6);
 title(140,294,a.name+' · '+a.job,16);
 title(420,294,slots.weapons[a.gear.id].name.split(' · ')[0]+(a.gear.shield?' e escudo':''),17);
}
const fields=['id','armor','cape','shield','neck','element'];
function select(a){
 current=a;clock=0;$('time').value=0;
 for(const member of roster)member.trails.clear();
 if(slots.weapons[a.gear.id].two)a.gear.shield='';
 for(const key of fields)$(key).value=a.gear[key];
 $('shield').disabled=slots.weapons[a.gear.id].two;
 $('note').textContent=a.name+' · '+a.job+'. '+($('shield').disabled?'Este conjunto ocupa as duas mãos. ':'')+'A direção manual vale fora da comparação e do percurso.';
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.textContent===a.name));
 render(0);
}
function loop(now){
 if(playing){clock=(clock+Math.min(.08,(now-last)/1000)*Number($('speed').value))%8;$('time').value=Math.floor(clock*20);render(clock)}
 last=now;requestAnimationFrame(loop);
}
function pause(){playing=false;$('play').textContent='Reproduzir'}
function init(){
 for(const a of roster){
   a.faces=dirs.map((_,i)=>portrait(a,i));
   const button=document.createElement('button');button.textContent=a.name;button.onclick=()=>select(a);document.querySelector('nav').append(button);
 }
 dirs.forEach((d,i)=>$('dir').add(new Option(['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'][i],d)));
 $('dir').value='downright';
 for(const key of fields){
   const source=key==='id'?slots.weapons:key==='element'?{fire:{name:'Fogo'},frost:{name:'Gelo'},storm:{name:'Raio'},venom:{name:'Veneno'}}:slots[key];
   if(!['id','armor'].includes(key))$(key).add(new Option('Nenhum',''));
   for(const [id,item] of Object.entries(source))$(key).add(new Option(item.name,id));
   $(key).onchange=()=>{current.gear[key]=$(key).value;select(current)};
 }
 $('play').onclick=()=>{if(playing)return pause();playing=true;$('play').textContent='Pausar'};
 $('time').oninput=()=>{pause();clock=+$('time').value/20;current.trails.clear();render(clock)};
 $('reset').onclick=()=>{current.gear={...current.defaults};select(current)};
 $('mode').onchange=$('dir').onchange=()=>select(current);
 select(current);ready=true;requestAnimationFrame(loop);
}
Promise.all(['base','pausa',...roster.map(a=>a.key)].map(async key=>{
 const img=art[key]=new Image();img.src='arte/'+(key==='base'?'personagem':'habitantes/'+key)+'.png';await img.decode();
})).then(init).catch(e=>{$('note').textContent=e.message;console.error(e)});
function record(i,sample=false){
 pause();$('mode').value=i===4?'party':'demo';select(roster[i%4]);
 const strip=surface(560*8,310*(sample?1:20)),b=strip.getContext('2d');
 for(let j=0;j<(sample?8:160);j++){
   render(sample?[.4,1.8,2.6,4.3,5.4,6.1,6.5,6.82][j]:j/20);
   b.drawImage(stage,j%8*560,Math.floor(j/8)*310);
 }return strip.toDataURL();
}
return {get ready(){return ready},record,pause,render,roster,select,equipped};
})();
