'use strict';
const Companhia=(()=>{
const $=id=>document.getElementById(id), stage=document.querySelector('canvas'), C=stage.getContext('2d');
const {slots}=Mostruario,art={},dirs=Piloto.dirs;
const pilots={
 npc_alaric:['Alaric','Vigia da entrada','sword_steel','heavy_steel','ocean','cape_5','item_shield_round_iron','kanthor','',.84],
 npc_brumdar:['Brumdar','Ferreiro','hammer_bromecian','medium_bromecian','wine','','','kanthor','fire',1.02],
 npc_sylveth:['Sylveth','Cultivadora','bow_steel','light_study2','pine','cape_3','','senya','venom',.77],
 npc_liora:['Liora','Musicista','wand_simple','robe_study1','ivory','cape_2','','nyx','storm',.95]
};
const sheetKey=key=>key==='npc_nymiriano'?'npc_vaalara_wanderer_01':key;
const roster=[...Object.keys(pilots),...Object.keys(RotinasCidade.profiles).filter(key=>!pilots[key])].map(key=>{
 const fullName=AldeiaDados.people[key]?.name||'Nymiriano';
 const suit=ElencoArticulado.cast[key.slice(4)][4];
 const [name,job,id,armor,dye,cape,shield,neck,element,pace]=pilots[key]||
   [fullName,'',suit==='robe'?'staff_oak':'sword_iron',suit==='robe'?'robe_study1':suit==='plate'?'heavy_steel':'light_leather',null,'','','','',.87];
 const defaults={id:'weapon_'+id,armor:'item_armor_'+armor,cape,shield,neck:neck?'item_acc_amulet_'+neck:'',element};
 return {name,fullName,job,key,pace,dye,defaults,gear:{...defaults},trails:new Map()};
});
const gestures={};
for(const [action,name] of Object.entries({hurt:'Receber dano',fall:'Cair',punch:'Soco',cast:'Conjurar',axe:'Cortar lenha',pick:'Minerar',hoe:'Arar',shovel:'Cavar',sow:'Semear',harvest:'Colher',gather:'Coletar',water:'Regar',fish:'Pescar',reel:'Recolher linha'})){
 gestures[action]={name,ms:action==='hurt'?420:action==='fall'?780:900};
}
const workNames={bomb:'Bomba improvisada',patch:'Remendo',hammer:'Reparo rápido',water:'Irrigador',stamp:'Marca de eficiência',
 camp:'Montar acampamento',scout:'Observar',lure:'Preparar isca',dress:'Usar kit',breath:'Recuperar fôlego',signal:'Sinalizar'};
for(const [id,a] of Object.entries(OficioVisual.actions))gestures['oficio/'+id]={name:workNames[a.kind],ms:a.end,oficio:id};
for(const [id,a] of Object.entries(SobrevivenciaVisual.moves))gestures['survive/'+id]={name:workNames[a.style],ms:a.end,survival:id};
const spells={echo:'Eco de Anya',missile:'Projétil arcano',rupture:'Ruptura de Senya',barrier:'Barreira arcana',fireball:'Bola de fogo',cone:'Cone de fogo',heal:'Cura',nova:'Nova de gelo',spike:'Espinho de gelo',mend:'Cura menor',flare:'Chama breve',ward:'Proteção elemental',spark:'Faísca',bind:'Prisão de gelo',chain:'Corrente elétrica',volley:'Rajada gélida',sigils:'Selos de lentidão',cloud:'Nuvem tóxica'};
for(const [id,[kind,,,,ms]] of Object.entries(MagiasVisuais.spells))gestures['arcana/'+id]={name:spells[kind]||id,ms};
function gesture(action,phase,dir){
 const {ms,oficio,survival}=gestures[action];
 const age=phase*ms;
 const p=oficio?OficioVisual.pose(oficio,dir,age):survival?SobrevivenciaVisual.body(survival,dir,age):
   {action:action==='shovel'?'hoe':action.split('/')[0],dir,t:phase,age};
 const g=GestosEquipados.gesture(p,action);
 if(action==='shovel')g.kind='shovel';
 return g;
}
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const canvas=surface(400,320),c=canvas.getContext('2d');
let current=roster[0],playing=true,clock=0,last=0,ready=false;
// Detalhes locais acompanham o quadril e ficam atrás do braço mais próximo.
function wardrobe(a,p){
 const back=p.back,side=Math.abs(p.dx)>.95;
 const mark=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const [x,y]=p.hip;
 if(a.key==='npc_liora'&&!back){
  for(let j=0;j<15;j++){
    const cx=x+p.dx*4+j*p.step*.2;
    mark(cx-4,y+j,9,1,'#745129');mark(cx-3,y+j,7,1,'#355494');mark(cx-2,y+j,3,1,'#6592cc');
  }
 }
}
function equipped(a,dir,action,phase=0){
 const g=a.gear,armor=slots.armor[g.armor],model=slots.weapons[g.id];
 const own=g.armor===a.defaults.armor;
 const body=a.views[dirs.indexOf(dir)];
 const motion=gestures[action]?gesture(action,phase,dir):null;
 // O traje inicial dos moradores conserva as mangas e painéis próprios.
 const costume=own&&(!pilots[a.key]||a.key==='npc_brumdar')?body.native:body.opt.costume;
 return {...body.opt,costume,id:g.id,dir,action:motion?'idle':action,gesture:motion,metalPalette:own&&a.key==='npc_alaric'?['#121e29','#1b2d40','#34495d','#566e83','#a3baca']:null,
  livery:own&&!a.dye?body.opt.livery:own&&a.key==='npc_sylveth'?['#1f2815','#354817','#4c6920','#769a30','#baca53']:null,
  insignia:own&&a.key==='npc_liora'?(_,p)=>wardrobe(a,p):null,shield:!!g.shield&&!model.two,shieldType:g.shield.includes('tower')?'tower':'round',
  suit:armor.style,armorVariant:armor.variant,dye:g.armor===a.defaults.armor?a.dye:null,
  cloakLength:a.key==='npc_liora'?37:26,cloak:slots.cape[g.cape],pendant:slots.neck[g.neck],element:g.element,level:g.element?4:0,
  carry:motion?'back':'hand',inHand:!motion,trails:a.trails};
}
function shadow(ctx,x,y,h){
 ctx.fillStyle='#0f1c2280';ctx.beginPath();ctx.ellipse(x,y,h*.32,h*.08,0,0,7);ctx.fill();
}
function show(ctx,a,x,y,dir,action,phase,time,scale=1){
 const hero=!a,body=hero?null:a.views[dirs.indexOf(dir)],height=(hero?42:body.height)*scale;
 const opt=hero?{id:'weapon_sword_iron',suit:'leather',dir,action,level:0,carry:'back'}:equipped(a,dir,action,phase);
 const f=Math.min(Piloto.frames(opt.action,opt.id)-1,Math.floor(Piloto.frames(opt.action,opt.id)*phase));
 const z=height/66,k=z*(hero?1:body.width);
 const [dx,dy]=Piloto.rootStep(opt,f);
 x+=Math.round(dx*k);y+=Math.round(dy*z);
 Object.assign(opt,{sparkTime:time,worldX:x/k,worldY:y/z});
 c.setTransform(2,0,0,2,40,16);
 c.clearRect(-20,-8,200,160);
 Oficina.paint(c,art.base,opt,f);
 shadow(ctx,x,y,height);
 ctx.drawImage(canvas,Math.round(x-100*k),Math.round(y-112*z),Math.round(200*k),Math.round(160*z));
 if(!hero&&action==='shot'){
   const wind=Piloto.profile(opt.id).wind;
   const elapsed=phase-wind;
   if(elapsed>=0&&elapsed<.3){
     const i=dirs.indexOf(dir),dx=Math.cos(i*Math.PI/4),dy=Math.sin(i*Math.PI/4)*.55;
     const start=Piloto.pose(opt,Math.floor(wind*(Piloto.frames(opt.action,opt.id)-1))).limbs[1].hand;
     const tone=Encanto.palette[opt.element]||['#633a21','#e0bc65','#fff5cd'];
     ctx.save();ctx.beginPath();if(scale>2)ctx.rect(282,46,278,220);else ctx.rect(0,46,560,264);ctx.clip();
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
 shadow(ctx,x,y,40*scale);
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
const allies=['ally1','ally2','ally3'];
function formation(){
 return [...new Set([current,...allies.map(id=>roster.find(a=>a.key===$(id).value)).filter(Boolean)])];
}
function party(t,battle){
 const spot=u=>{
  const distance=((u+8)%8)/8*loopPath.at(-1);
  const angle=loopPath.findIndex(d=>d>=distance)*Math.PI/360,x=280+207*Math.sin(angle),y=175+73*Math.cos(angle);
  return {x,y,dir:dirs[(Math.round(Math.atan2(-73*Math.sin(angle),207*Math.cos(angle))*4/Math.PI)+8)%8]};
 };
 const members=[null,...formation()];
 if(battle){
   for(const [i,a] of members.entries()){
     const phase=(t*.6+1-i*.16)%1;
     const action=a&&Piloto.profile(a.gear.id).family==='bow'?'shot':i%2?'heavy':'light';
     const elapsed=Math.min(phase*1.5,.999);
     show(C,a,52+i*109,193+(i%2)*34,'right',phase<.67?action:'idle',elapsed,t,1.65);
   }
   title(280,27,'Treino em grupo  ·  ataques alternados',18);
   return;
 }
 const actors=members.map((a,i)=>({...spot(t-i*1.12),a}));
 for(const {a,x,y,dir} of actors.sort((a,b)=>a.y-b.y))show(C,a,x,y,dir,'walk',(t/(a?.pace||.8))%1,t,1.35);
 title(280,27,'Em formação  ·  '+current.name+' segue o herói',18);
}
function render(t){
 C.imageSmoothingEnabled=false;C.drawImage(floor,0,0,560,310);
 const a=current,mode=$('mode').value;
 if(mode==='party'||mode==='battle'){party(t,mode==='battle');return}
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
   if(!bow&&['aim','shot'].includes(action))action='idle';
   if(bow&&['light','heavy'].includes(action))action='shot';
   phase=t/(action==='walk'?a.pace:gestures[action]?gestures[action].ms/1000:Piloto.duration(action,a.gear.id))%1;
 }
 C.fillStyle='#122425';C.fillRect(0,0,560,46);C.fillRect(0,266,560,44);C.fillRect(279,46,2,220);
 title(140,30,'Traje civil',20,'#f4c684');title(420,30,'Equipado',20,'#a6e8ca');
 const scale=['walk','idle'].includes(action)||mode==='demo'?3.6:2.65;
 legacy(C,a,140,231,dir,action==='walk',t,scale);
 show(C,a,420,231,dir,action,phase,t,scale);
 title(140,294,a.job?a.name+' · '+a.job:a.name,16);
 title(420,294,slots.weapons[a.gear.id].name.split(' · ')[0]+(a.gear.shield?' e escudo':''),17);
}
const fields=['id','armor','cape','shield','neck','element'];
function select(a){
 current=a;clock=0;$('time').value=0;
 for(const member of roster)member.trails.clear();
 if(slots.weapons[a.gear.id].two)a.gear.shield='';
 for(const key of fields)$(key).value=a.gear[key];
 $('shield').disabled=slots.weapons[a.gear.id].two;
 const bow=Piloto.profile(a.gear.id).family==='bow';
 for(const option of $('mode').options){
   option.disabled=bow?['light','heavy'].includes(option.value):['aim','shot'].includes(option.value);
   if(option.selected&&option.disabled)$('mode').value='attack';
 }
 $('note').textContent=a.fullName+'. '+($('shield').disabled?'Este conjunto ocupa as duas mãos. ':'')+(bow?'':'Equipe um arco ou uma besta para mirar e disparar.');
 $('resident').value=a.key;
 const group=['party','battle'].includes($('mode').value);
 $('allies').hidden=!group;
 $('dir').disabled=group||$('mode').value==='demo';
 render(0);
}
function loop(now){
 if(playing){clock=(clock+Math.min(.08,(now-last)/1000)*Number($('speed').value))%8;$('time').value=Math.floor(clock*20);render(clock)}
 last=now;requestAnimationFrame(loop);
}
function pause(){playing=false;$('play').textContent='Reproduzir'}
function init(){
 for(const a of roster){
   a.views=dirs.map(dir=>ElencoArticulado.companion(a.key,dir,art[sheetKey(a.key)]));
   for(const id of ['resident',...allies])$(id).add(new Option(a.fullName,a.key));
 }
 $('resident').onchange=()=>select(roster.find(a=>a.key===$('resident').value));
 allies.forEach((id,i)=>{
   $(id).value=roster[i+1].key;
   $(id).onchange=()=>select(current);
 });
 for(const [id,[name]] of Object.entries(Piloto.actions))$('mode').add(new Option(name,id));
 for(const [id,{name}] of Object.entries(gestures))$('mode').add(new Option(name,id));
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
 const chosen=new URLSearchParams(location.search).get('npc');
 if(window.parent!==window){
   document.body.classList.add('embedded');
   document.querySelector('nav').append($('reset'));
   new ResizeObserver(()=>parent.postMessage({trainingHeight:document.body.offsetHeight},'*')).observe(document.body);
 }
 select(roster.find(a=>a.key===chosen)||current);ready=true;requestAnimationFrame(loop);
}
Promise.all(['base','pausa','oficios',...new Set(roster.map(a=>sheetKey(a.key)))].map(async key=>{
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
return {get ready(){return ready},record,pause,render,roster,select,equipped,gestures,formation};
})();
