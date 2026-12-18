'use strict';
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d');
const cfg={dir:'downright',action:'walk',carry:'hand',id:'weapon_bow_wood',suit:'leather',shield:false};
if(location.hash==='#escudo')Object.assign(cfg,{id:'weapon_sword_mithril',shield:true});
Object.assign(cfg,{armor:'item_armor_light_leather',cape:'',neck:'',dye:'default',shieldType:'round'});
if(location.hash==='#forja')Object.assign(cfg,{id:'weapon_sword_mithril',suit:'steel',armor:'item_armor_heavy_steel',shield:true,shieldType:'tower',cape:'cape_0',neck:'item_acc_amulet_anya',action:'guard'});
if(location.hash==='#flechas')Object.assign(cfg,{action:'shot',dir:'right'});
if(['#forja','#flechas'].includes(location.hash))Mostruario.set(cfg.id,0,'fire');
if(location.hash==='#punho')Object.assign(cfg,{id:'weapon_sword_mithril',dir:'right',action:'light'});
if(location.hash==='#arsenal'){
  Object.assign(cfg,{id:'weapon_sword_mithril',dir:'right',action:'light'});
  Mostruario.set(cfg.id,2,'fire',['swift','echo']);
}
if(['#duas-maos','#adagas','#mangual','#brilho'].includes(location.hash)){
  const id=({'#adagas':'weapon_dagger_steel','#mangual':'weapon_flail_iron','#brilho':'weapon_sword_mithril'})[location.hash]||'weapon_sword_blackstone';
  Object.assign(cfg,{id,dir:'right',action:location.hash==='#adagas'?'light':'heavy'});
  if(location.hash==='#brilho')Mostruario.set(id,10,'none');
}
const forge=montarForja();
const pics={}, stage=document.createElement('canvas'),buffer=document.createElement('canvas');
const flightCanvas=document.createElement('canvas');flightCanvas.width=368;flightCanvas.height=300;
buffer.width=160;buffer.height=144;
let frame=0,elapsed=0,playing=true,compare=true,small=false,tour=false,ready=false;
const bow=()=>['bow','crossbow'].includes(Mostruario.slots.weapons[cfg.id].family);
const twoHands=()=>Mostruario.slots.weapons[cfg.id].two;
const moves=()=>Object.keys(Piloto.actions).filter(k=>!(bow()?['guard','heavy','light']:['shot','aim']).includes(k));
// Os trechos de saque e retorno não alteram o relógio do disparo.
const fullShot=()=>bow()&&cfg.carry==='back'&&cfg.action==='shot';
const count=()=>Piloto.frames(cfg.action,cfg.id)+(fullShot()?32:0);
const span=()=>Piloto.duration(cfg.action,cfg.id)+(fullShot()?.8:0);
function clipAt(index){
  const end=16+Piloto.frames('shot',cfg.id);
  const action=fullShot()?(index<16?'draw':index<end?'shot':'store'):cfg.action;
  const first=fullShot()?(index<16?0:index<end?16:end):0;
  const start=first===0?0:first===16?.4:.4+Piloto.duration('shot',cfg.id);
  const time=Piloto.duration(action,cfg.id);
  return {action,local:index-first,start,time,n:Piloto.frames(action,cfg.id)};
}
function frameAt(time){
  const shotEnd=.4+Piloto.duration('shot',cfg.id);
  const first=fullShot()?(time<.4?0:time<shotEnd?16:16+Piloto.frames("shot",cfg.id)):0;
  const part=clipAt(first);
  return first+Math.min(part.n-1,Math.floor((time-part.start)*part.n/part.time));
}
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
function controls(sel,items,key){
  const parent=$(sel);
  parent.replaceChildren();
  for(const [v,label] of Object.entries(items)){
    const b=document.createElement('button');b.textContent=label;
    pressed(b,cfg[key]===v);
    b.onclick=()=>{
      cfg[key]=v;
      if(key==='suit')cfg.armor=({base:'',leather:'item_armor_light_leather',robe:'item_armor_robe_arcane',steel:'item_armor_heavy_steel'})[v];
      if(key==='id')$('#slot').value='weapons';
      if(key==='id'){if(!moves().includes(cfg.action))cfg.action=bow()?'shot':'light';start()}
      if(key==='action'||key==='carry'){tour=false;start()}
      sync();render();
    };
    parent.append(b);
  }
}
function sync(){
  if(twoHands())cfg.shield=false;
  controls('#suits',{base:'Inicial',leather:'Couro',robe:'Túnica',steel:'Aço'},'suit');
  controls('#weapons',{weapon_sword_iron:'Ferro',weapon_sword_mithril:'Mithril',weapon_sword_blackstone:'Espada grande',weapon_axe_steel:'Machado grande',weapon_dagger_steel:'Adagas',weapon_flail_iron:'Mangual',weapon_bow_wood:'Arco'},'id');
  controls('#actions',Object.fromEntries(moves().map(k=>[k,Tecnica.label(cfg.id,k,Piloto.actions[k][0])])),'action');
  controls('#dirs',{upleft:'↖',up:'↑',upright:'↗',left:'←',right:'→',downleft:'↙',down:'↓',downright:'↘'},'dir');
  const label=document.createElement('span');label.textContent='8 rumos';$('#dirs').children[3].after(label);
  controls('#carry',bow()?{hand:'Arco na mão',back:'Arco nas costas'}:{},'carry');
  for(const [sel,type] of [['#shield','round'],['#tower','tower']]){
    const b=$(sel);b.hidden=b.disabled=twoHands();pressed(b,!twoHands()&&cfg.shield&&cfg.shieldType===type);
  }
  $('#hint').textContent=bow()?(cfg.carry==='back'?'Disparar inclui sacar, atirar e guardar.':'Arma na mão, pronta para mirar.'):twoHands()?'Ocupa as duas mãos · sem escudo.':'Escudo opcional no braço esquerdo.';
  forge();
  pressed($('#compare'),compare);pressed($('#scale'),small);pressed($('#tour'),tour);
  $('#play').textContent=playing?'Pausar':'Reproduzir';
  $('#seek').max=count()-1;
}
function background(){
  const w=canvas.width,h=canvas.height;stage.width=w;stage.height=h;
  const c=stage.getContext('2d');
  let seed=6522;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let k=0;k<(compare?2:1);k++){
    const width=compare?w/2:w,x=k*width;
    c.save();c.beginPath();c.rect(x,0,width,h);c.clip();c.translate(x+width/2,350);
    const g=c.createRadialGradient(0,-80,40,0,-80,380);
    g.addColorStop(0,'#45605a');g.addColorStop(1,'#162f31');c.fillStyle=g;c.fillRect(-w,-350,2*w,h+100);
    c.strokeStyle='#97b29a24';c.lineWidth=1.5;
    for(let i=-10;i<=10;i++)for(const d of [-1,1]){
      c.beginPath();c.moveTo(-500,i*66-250*d);c.lineTo(500,i*66+250*d);c.stroke();
    }
    for(let i=0;i<650;i++){
      const a=(rand()-.5)*width,b=rand()*h-310;
      c.fillStyle=rand()<.5?'#09262033':'#cdcf9e22';c.fillRect(a,b,2+rand()*6,2);
    }
    for(let i=0;i<2;i++){
      c.beginPath();c.ellipse(0,0,151+i*8,73+i*4,0,0,Math.PI*2);c.strokeStyle='#c4b87c55';c.stroke();
    }
    c.textAlign='center';c.fillStyle=k||!compare?'#ffda91':'#d9e6db';c.font='bold 19px Georgia, "Times New Roman", serif';
    c.fillText(k||!compare?'✦   Piloto 6   ✦':$('#baseline').value==='previous'?'Piloto 5':'Jogo atual',0,-314);
    c.restore();
  }
  if(compare){c.fillStyle='#142827';c.fillRect(w/2-1,0,2,h)}
}
function original(c,t,mode=cfg.action){
  const timed=['heavy','light','guard','shot'].includes(mode);
  const oldId=cfg.id;
  if(timed)t=Math.min(.999,t*Piloto.duration(mode,cfg.id)/Anterior.Piloto.duration(mode,oldId));
  if($('#baseline').value==='previous'){
    const oldCount=Anterior.Piloto.frames(mode,oldId);
    Anterior.Oficina.paint(c,pics.base,{...cfg,id:oldId,action:mode},Math.min(oldCount-1,Math.floor(t*oldCount)));
    return;
  }
  if(Piloto.evasions[mode])mode='dodge';
  const action=({light:'sword',shot:'bow',aim:'bow',heavy:'heavy',guard:'guard',dodge:'dodge'})[mode]||'';
  const age=mode==='guard'?t*2:t*Anterior.Piloto.duration(mode,oldId);
  const p=PersonagemAnimado.pose({action,dir:cfg.dir,walking:cfg.action==='walk',distance:t*70,idleTime:t*2.4,age,weapon:oldId,
    equipment:{right:oldId,worn:{shield:cfg.shield&&!bow()?'item_shield_round_iron':null,armor:({leather:'item_armor_light_leather',robe:'item_armor_robe_arcane'})[cfg.suit]}},
    charge:cfg.action==='aim'?{bow:true,age:.5}:null});
  PersonagemAnimado.draw(c,pics.base,80,104,66,p, pics[QuadrosPersonagem[p.key].sheet||'gestos']);
}
const sparkTrails=new Map();
function render(){
  if(!ready)return;
  const part=clipAt(frame);
  const evasive=Piloto.evasions[cfg.action];
  const shot=cfg.action==='shot'||(['staff','wand'].includes(Tecnica.family(cfg.id))&&['light','heavy'].includes(cfg.action));
  const angle=Piloto.dirs.indexOf(cfg.dir)*Math.PI/4;
  const w=canvas.width,k=small?42/66:shot&&compare?2.25:evasive?2.5:3,baseY=cfg.action==='heavy'?356:330;
  const offset=evasive?Piloto.pose(cfg,frame).shift:[0,0];
  ctx.imageSmoothingEnabled=false;ctx.drawImage(stage,0,0);
  const c=buffer.getContext('2d');c.imageSmoothingEnabled=false;
  for(let j=compare?0:1;j<2;j++){
    ctx.save();ctx.beginPath();ctx.rect(compare?j*w/2:0,0,compare?w/2:w,canvas.height);ctx.clip();
    const x=(compare?w*(.25+j*.5):w/2)+(j?Math.round(offset[0]*k):0)-(shot?Math.round(Math.cos(angle)*k*32):0);
    const y=baseY+(j?Math.round(offset[1]*k):0);
    c.clearRect(0,0,160,144);
    if(!j)original(c,part.local/part.n,part.action);
    else Oficina.paint(c,pics.base,{...cfg,sparkTime:elapsed,trails:playing?sparkTrails:null,shield:cfg.shield&&!twoHands(),action:part.action},part.local);
    ctx.fillStyle='#081c1c66';ctx.beginPath();ctx.ellipse(x,y+2,k*17,k*5,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(buffer,x-80*k,y-104*k,160*k,144*k);
    if(j&&shot){
      const fc=flightCanvas.getContext('2d');fc.clearRect(0,0,368,300);
      Encanto.flight(fc,{...cfg,action:part.action},part.local);
      ctx.save();ctx.beginPath();ctx.rect(compare?w/2:0,50,compare?w/2:w,380);ctx.clip();
      ctx.drawImage(flightCanvas,x-184*k,y-160*k,368*k,300*k);ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle='#f2e7cd';ctx.textAlign='center';ctx.font='17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(!j&&$('#baseline').value==='game'?'Traje atual':(!j?'Referência':Mostruario.slots.armor[cfg.armor]?.name||'Roupa inicial'),compare?w*(.25+j*.5):w/2,461);
  }
  $('#seek').value=frame;$('#name').textContent=Tecnica.label(cfg.id,part.action,Piloto.actions[part.action][0])+' · '+span().toLocaleString('pt-BR',{maximumFractionDigits:3})+' s';
  if(cfg.action==='heavy'&&Tecnica.family(cfg.id)==='sword'&&frame>=11&&frame<=20)$('#name').textContent+=' · Sustentação';
  if(Tecnica.family(cfg.id)==='crossbow'&&part.action==='shot'&&part.local>21)$('#name').textContent+=' · Recarga';
  $('#count').textContent='Quadro '+(frame+1)+' / '+count();
}
function start(){frame=elapsed=0;playing=true}
function seek(f){playing=false;frame=(f+count())%count();const part=clipAt(frame);elapsed=part.start+part.time*part.local/part.n;sync();render()}
$('#seek').oninput=e=>seek(+e.target.value);
$('#prev').onclick=()=>seek(frame-1);$('#next').onclick=()=>seek(frame+1);
$('#play').onclick=()=>{playing=!playing;sync()};
$('#tour').onclick=()=>{tour=!tour;if(tour){cfg.action='idle';start()}sync();render()};
for(const [sel,type] of [['#shield','round'],['#tower','tower']])$(sel).onclick=()=>{
  cfg.shield=!cfg.shield||cfg.shieldType!==type;cfg.shieldType=type;sync();render();
};
$('#baseline').onchange=()=>{compare=true;sync();background();render()};
$('#scale').onclick=()=>{small=!small;sync();render()};
$('#compare').onclick=()=>{compare=!compare;sync();background();render()};
document.onkeydown=e=>{
  if(e.target.matches('select,input,button'))return;
  if(e.code==='Space'){e.preventDefault();$('#play').click()}
  if(e.key==='ArrowRight')seek(frame+1);
  if(e.key==='ArrowLeft')seek(frame-1);
};
let last=0;
function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(playing){
    elapsed+=dt*Number($('#speed').value);
    const gap=['idle','aim','walk'].includes(cfg.action)?0:.32;
    if(elapsed>=span()+gap){
      elapsed-=span()+gap;
      if(tour){const list=bow()?['idle','walk','shot']:moves();cfg.action=list[(list.indexOf(cfg.action)+1)%list.length];sync();frame=-1}
    }
    const f=frameAt(elapsed);
    if(f!==frame||Mostruario.cost(Mostruario.read(cfg.id))){frame=f;render()}
  }
  requestAnimationFrame(tick);
}
Promise.all(Object.entries({base:'personagem',gestos:'personagem-gestos',espada:'espada-corpo',esquiva:'personagem-esquiva',arco:'arqueiro-corpo'}).map(async ([id,path])=>{
  const img=new Image();pics[id]=img;img.src='arte/'+path+'.png';await img.decode()
})).then(()=>{sync();background();ready=true;render();requestAnimationFrame(tick)}).catch(e=>{$('#name').textContent=e.message;console.error(e)});
