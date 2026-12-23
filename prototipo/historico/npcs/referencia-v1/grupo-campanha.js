'use strict';
(()=>{
const pilots={
 npc_alaric:['Alaric','Vigia da entrada','sword_steel','heavy_steel','ocean','cape_5','item_shield_round_iron','kanthor','',.84],
 npc_brumdar:['Brumdar','Ferreiro','hammer_bromecian','medium_bromecian','wine','','','kanthor','fire',1.02],
 npc_sylveth:['Sylveth','Cultivadora','bow_steel','light_study2','pine','cape_3','','senya','venom',.77],
 npc_liora:['Liora','Musicista','wand_simple','robe_study1','ivory','cape_2','','nyx','storm',.95]
};
const sheetKey=key=>key;
const kitFor=key=>globalThis.GrimorioDados&&!globalThis.Grimorio?GrimorioDados.kits.find(k=>'npc_'+k.key===key):(globalThis.Grimorio||(typeof require==='function'?require('./grimorio.js'):null))?.kits?.get(key);
function create(key){
 const fullName=AldeiaDados.people[key]?.name||'Nymiriano';
 const suit=ElencoArticulado.cast[key.slice(4)][4];
 const [name,job,id,armor,dye,cape,shield,neck,element,pace]=pilots[key]||
   [fullName,'',suit==='robe'?'staff_oak':'sword_iron',suit==='robe'?'robe_study1':suit==='plate'?'heavy_steel':'light_leather',null,'','','','',.87];
 const defaults={id:'weapon_'+id,armor:'item_armor_'+armor,cape,shield,neck:neck?'item_acc_amulet_'+neck:'',element};
 const kit=kitFor(key);
 if(kit){defaults.id=kit.weapon;defaults.shield=kit.shield||'';}
 return {name,fullName,job,key,pace,dye,defaults,gear:{...defaults},trails:new Map()};
}
// Detalhes locais acompanham o quadril e ficam atrás do braço mais próximo.
function wardrobe(c,p,hem,motion){
 if(p.back)return;
 const mark=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const [x,y]=p.hip;
 // A faixa de Liora abre a partir da fivela e termina no debrum da túnica.
 const length=hem-Math.round(8*p.ev+2*p.hit+11*(motion?.knees||0));
 const sway=Math.round(p.step*3-p.ev*(p.shift[0]*.23+p.dx*3)+Math.sin(p.phase)*1.5);
 for(let j=5;j<length;j++){
   const cx=x+p.dx*5+Math.round(sway*j/17),cy=y+j-2;
   const r=Math.min(4,2+Math.floor((j-5)/6));
   mark(cx-r-1,cy,2*r+3,1,'#745129');mark(cx-r,cy,2*r+1,1,'#355494');
   mark(cx-r+1,cy,r-1,1,'#6592cc');
   for(const s of [-1,1])mark(cx+s*r,cy,1,1,j%4===0?'#fff2bd':'#e6b367');
   if(j===length-3)mark(cx-1,cy,3,1,'#e6b367');
   if(Math.abs(j-length+3)===1)mark(cx,cy,1,1,'#fff2bd');
 }
}
function equipped(c,a,dir,action,motion){
 const {slots}=Mostruario,dirs=Piloto.dirs;
 const g=a.gear,armor=slots.armor[g.armor],model=slots.weapons[g.id];
 const own=g.armor===a.defaults.armor;
 const body=a.views[dirs.indexOf(dir)];

 // O traje inicial dos moradores conserva as mangas e painéis próprios.
 const costume=own&&(body.native.atlasIndividual||!pilots[a.key]||a.key==='npc_brumdar')?body.native:body.opt.costume;
 return {...body.opt,costume,id:g.id,dir,action:motion?'idle':action,gesture:motion,metalPalette:own&&a.key==='npc_alaric'?['#121e29','#1b2d40','#34495d','#566e83','#a3baca']:null,
  livery:own&&!a.dye?body.opt.livery:own&&a.key==='npc_sylveth'?['#1f2815','#354817','#4c6920','#769a30','#baca53']:null,
  insignia:own?(a.key==='npc_liora'?(ctx,p)=>wardrobe(ctx,p,costume.hem,motion):body.insignia):null,shield:!!g.shield&&!model.two,shieldType:g.shield.includes('tower')?'tower':'round',
  suit:armor.style,armorVariant:armor.variant,dye:g.armor===a.defaults.armor?a.dye:null,
  cloakLength:a.key==='npc_liora'?37:26,cloak:slots.cape[g.cape],pendant:slots.neck[g.neck],element:g.element,level:g.element?4:0,
  carry:motion?'back':'hand',inHand:!motion,trails:a.trails};
}

const fields=['id','armor','cape','shield','neck','element'];
function valid(g){
 const slots=(typeof Mostruario==='undefined'?require('./piloto-catalogo.js'):Mostruario).slots;
 return !!g&&Object.keys(g).length===fields.length&&fields.every(k=>typeof g[k]==='string'&&
   (k==='element'?['','fire','storm','frost','venom'].includes(g[k]):
    !g[k]?k!=='id'&&k!=='armor':Object.hasOwn(k==='id'?slots.weapons:slots[k],g[k])))&&
   !(slots.weapons[g.id].two&&g.shield);
}
function equip(v,key,g){
 if(!Object.hasOwn(v.companions,key)||!valid(g))return false;
 (v.outfits??={})[key]={...g};
 return true;
}
// A partida guarda só a formação e as escolhas. Posições e poses pertencem à cena.
const sessions=new WeakMap();
function members(s){
 const v=s.village;
 if(s.scene!=='cave'||!v?.party?.length||s.adv?.dead||s.adv?.festivalMatch){sessions.delete(s);return [];}
 const scene=[s.scene,s.house,v.anexo,s.adv?.run,s.adv?.floor].join('/');
 let state=sessions.get(s);
 if(state?.scene!==scene){state={scene,list:[]};sessions.set(s,state);}
 const key=v.party[0];
 if(state.list[0]?.key!==key){
   state.list=[{key,x:s.x,y:s.y,dir:2,stride:0,next:0,arriving:true}];
 }
 for(const m of state.list){
   const choice=v.outfits?.[m.key];
   if(!m.gear||m.choice!==choice){
     m.choice=choice;
     const kit=kitFor(m.key);
     m.gear=choice||(typeof ElencoArticulado!=='undefined'?create(m.key).defaults:{id:kit?.weapon||'weapon_sword_iron',shield:kit?.shield||''});
     delete m.swapWeapon;
     m.attack=null;m.actor=null;m.lastCombat=-Infinity;
     delete m.quickTarget;delete m.quickUntil;
   }
 }
 return state.list;
}
const orders=['focus','protect','retreat'];
function specialty(gear){
 if(gear.shield)return 'guard';
 if(/^weapon_(bow|crossbow)_/.test(gear.id))return 'precision';
 if(gear.id.startsWith('weapon_staff_'))return 'healing';
 if(gear.id.startsWith('weapon_wand_'))return 'magic';
 return 'vanguard';
}
function training(s,m){
 const level=(globalThis.Grimorio||require('./grimorio.js')).allyLevel(s,m.key);
 return Math.min(1,(level-1)/60);
}
// Um único relógio de combate. A troca de andar encerra a ordem, sem renovar a recarga.
function orderState(s){
 const a=s.adv,d=s.village?.duel;
 if(!a||s.scene!=='cave'||a.dead||a.festivalMatch||!s.village?.party?.length||
    d?.chiefId&&d.run===a.run&&d.floor===a.floor)return null;
 const key=s.village.party[0],cmd=a.partyOrder;
 const stunned=Math.max(0,(a.partyStunnedUntil||0)-a.clock);
 const active=!stunned&&cmd?.key===key&&cmd.run===a.run&&cmd.floor===a.floor&&cmd.until>a.clock&&orders.includes(cmd.id);
 return {key,stunned,order:active?cmd.id:'',remaining:active?cmd.until-a.clock:0,
   cooldown:Math.max(0,(cmd?.ready||0)-a.clock)};
}
function order(s,id){
 const state=orderState(s);
 if(!state||!orders.includes(id)||state.cooldown>0||state.stunned)return false;
 const a=s.adv,m=members(s)[0],skill=training(s,m);
 a.partyOrder={key:m.key,id,run:a.run,floor:a.floor,target:id==='focus'?a.target||'':'',
   until:a.clock+6,ready:a.clock+12-skill*2,blocks:specialty(m.gear)==='guard'?3:1};
 if(id==='retreat'){m.attack=null;delete m.trail;}
 return true;
}
function intercept(s,damage){
 if(!damage||orderState(s)?.order!=='protect'||!s.adv.partyOrder.blocks)return damage;
 const m=members(s)[0];
 if(Math.hypot((m.x-s.x)*globalThis.PisoCaverna.width,(m.y-s.y)*globalThis.PisoCaverna.height)>105)return damage;
 const ratio=(m.gear.shield?.includes('tower') ? .5 : m.gear.shield ? .4 : .15)+.1*training(s,m);
 if(damage*ratio<1)return damage;
 m.lastCombat=s.adv.clock;
 s.adv.partyOrder.blocks--;
 return Math.ceil(damage*(1-ratio));
}
function advance(s,dt,scale,pass,battle){
 const list=members(s);
 if(!list.length||dt<=0)return '';
 const w=1536*scale,h=1024*scale,dist=(p,q)=>Math.hypot((q.x-p.x)*w,(q.y-p.y)*h);
 const clock=s.adv.clock;
 let report='';
 for(const m of list){
   if(m.arriving){
     m.arriving=false;
     for(const angle of [.4,2.65,-.55,1.5,3.4,4.1,5]){
       const p={x:s.x+Math.cos(angle)*36/w,y:s.y+Math.sin(angle)*36/h};
       if(pass(s,p)){Object.assign(m,p);break;}
     }
   }
   const face=p=>{m.dir=(Math.round(Math.atan2((p.y-m.y)*h,(p.x-m.x)*w)*4/Math.PI)+8)%8;};
   const id=m.gear.id,ranged=/^weapon_(bow|crossbow|staff|wand)_/.test(id);
   const touch=m.key==='npc_maelor'&&!(s.adv.rites?.echoes?.[m.key]>0)&&globalThis.Grimorio?.allyRank?.(s,m.key,'N1');
   const flank=m.key==='npc_yael'&&s.adv.slots?.includes(globalThis.Grimorio?.catalog?.C06?.action);
   const range=touch?35:flank?72:ranged?155:id.includes('spear')?44:31;
   const command=orderState(s),active=command?.order,focus=active==='focus',protect=active==='protect';
   if(command?.stunned)m.attack=null;
   const role=specialty(m.gear),skill=training(s,m);
   const priority=foe=>focus&&foe.id===s.adv.partyOrder.target?3:focus&&foe.boss?2:foe.id===s.adv.target?1:0;
   const target=battle&&command&&!command.stunned&&active!=='retreat'&&battle.foes.filter(e=>e.hp>0&&dist(s,e)<(protect?65:165)&&dist(m,e)<190&&battle.visible(m,e))
     .sort((a,b)=>priority(b)-priority(a)||dist(m,a)-dist(m,b))[0];
   // Apenas os sinais do próprio aliado renovam a pose, inclusive durante a recuperação.
   if(target||m.attack)m.lastCombat=clock;
   if(target&&role==='healing'&&battle.heal&&clock>=(s.adv.partyHealReady||0)&&battle.heal(.05+.04*skill)){
     s.adv.partyHealReady=clock+14;report='Apoio · cura do companheiro';
   }
   m.walk=false;
   if(m.attack){
     const a=m.attack,foe=battle?.foes.find(e=>e.id===a.id&&e.hp>0);
     if(foe&&(!a.done||a.ranged)){a.x=foe.x;a.y=foe.y;a.type=foe.type;}
     if(clock>=a.impact&&!a.done){
       a.done=true;
       if(foe&&dist(m,foe)<=range+8&&dist(s,foe)<195&&battle.visible(m,foe)){
         const focused=focus&&target?.id===foe.id;
         const before=foe.hp;
         const msg=battle.hit(m,foe,id,focused?{role,skill}:null);
         if(foe.hp<before&&!a.ranged)a.contactAt=clock;
         if(a.intent==='light'&&foe.hp<before){
           m.quickTarget=foe.id;m.quickUntil=clock+2;
         }
         if(msg)report=msg;
       }
     }
     if(clock<a.end)continue;
     m.attack=null;
   }
   if(target&&dist(m,s)<24){
     // Rodeia o alvo sem ficar sobre os pés do herói.
     const radius=ranged&&!touch?Math.min(120,range-2,Math.max(62,dist(m,target))):range-2;
     let best=null;
     for(let n=0;n<12;n++){
       const angle=n*Math.PI/6;
       const p={x:target.x+Math.cos(angle)*radius/w,y:target.y+Math.sin(angle)*radius/h};
       if(dist(s,p)<32||!pass(m,p)||!battle.visible(p,target))continue;
       if(!best||dist(m,p)<dist(m,best))best=p;
     }
     if(best){
       const k=Math.min(1,dt*125/dist(m,best));
       face(best);m.stride+=dist(m,best)*k;m.walk=true;
       m.x+=(best.x-m.x)*k;m.y+=(best.y-m.y)*k;continue;
     }
   }
   if(target&&dist(m,target)<=range){
     face(target);
     if(clock>=m.next){
       const bow=/^weapon_(bow|crossbow)_/.test(id);
       const charge=bow?1.05:ranged?.96:id.includes('hammer')?.92:.78;
       const intent=battle.intent?.(m,target,charge)||'light',heavy=intent==='heavy';
       delete m.quickTarget;delete m.quickUntil;
       const duration=heavy?charge+(ranged?.32:.43):ranged?.86:.66;
       const delay=heavy?charge:duration*(ranged?.84:.48);
       m.attack={id:target.id,x:target.x,y:target.y,ranged,intent,start:clock,impact:clock+delay,end:clock+duration,
         action:bow?'shot':heavy?'heavy':'light'};
       m.next=clock+((ranged?1.65:1.28)+(heavy?.45:0))*(1-.1*skill);
     }
     continue;
   }
   // Guarda o caminho do herói para contornar obstáculos.
   const leader=s;
   const moving=m.lastLeader&&dist(m.lastLeader,leader)>.05;
   m.lastLeader={x:leader.x,y:leader.y};
   m.rest=moving?0:(m.rest||0)+dt;
   const trail=m.trail??=[];
   if(!trail.length||dist(trail.at(-1),leader)>5)trail.push({x:leader.x,y:leader.y});
   if(trail.length>65)trail.shift();
   if(dist(m,s)>300){m.x=s.x;m.y=s.y;trail.length=0;}
   while(trail.length>1&&dist(m,trail[0])<5)trail.shift();
   const gap=dist(m,leader);
   let aim=target||leader,stop=target?range-3:30;
   // Deixe a formação se abrir enquanto o herói está parado.
   if(!target&&gap>26&&gap<43)continue;
   if(!target&&gap<24&&m.rest>.22){
     const angle=.42;
     aim={x:leader.x+Math.cos(angle)*31/w,y:leader.y+Math.sin(angle)*31/h};stop=1;
   }else if(!target&&gap>30&&trail.length&&!pass(m,leader)){aim=trail[0];stop=1;}
   const d=dist(m,aim),step=Math.min(d-stop,dt*(target?110:gap>65?215:140));
   if(step<=0)continue;
   const p={x:m.x+(aim.x-m.x)*step/d,y:m.y+(aim.y-m.y)*step/d};
   if(!pass(m,p)){
     if((m.stuck=(m.stuck||0)+dt)>1&&gap>64){m.x=leader.x;m.y=leader.y;m.stuck=0;trail.length=0;}
     continue;
   }
   m.stuck=0;face(p);m.x=p.x;m.y=p.y;m.walk=true;m.stride+=step;
 }
 return report;
}
let surface;
function draw(ctx,m,x,y,scale,img,time,protectPortrait=false){
 const sheet=img('arte/habitantes/'+sheetKey(m.key)+'.png');
 if(!sheet?.naturalWidth)return;
 const a=m.actor??=create(m.key);
 const swapping=m.swapWeapon&&m.swapUntil>time;
 a.gear=swapping?{...m.gear,id:m.swapWeapon,shield:''}:m.gear;a.views??=[];
 const dir=Piloto.dirs[m.dir],body=a.views[m.dir]??=ElencoArticulado.companion(m.key,dir,sheet);
 const action=swapping?(m.swapWeapon.includes('bow')?'shot':'light'):m.attack?.action||(m.walk?'walk':'idle');
 const shot=m.attack;
 const contact=shot?.type&&(globalThis.RigEmCampo?['axe','great','hammer','sword']:['axe','great']).includes(Tecnica.family(a.gear.id))&&!swapping;
 const elapsed=contact&&shot.contactAt!=null?CombateAnimado.contactAge({contactHold:.04,delaySeconds:shot.impact-shot.start,recovery:shot.end-shot.start},time-shot.start):shot?time-shot.start:0;
 let phase=m.attack?Math.min(1,elapsed/(m.attack.end-m.attack.start)):m.walk?m.stride/38%1:time/1.8%1;
 // Segura a corda na tensão máxima antes de lançar o projétil.
 if(shot?.intent==='heavy'&&action==='shot'&&!swapping){
   const release=shot.impact-shot.start-.18,wind=Piloto.profile(a.gear.id).wind;
   phase=elapsed<release?Math.min(elapsed/.46,1)*(wind-.02):
     wind+(1-wind)*(elapsed-release)/(shot.end-shot.start-release);
 }
 if(!surface)surface=Object.assign(document.createElement('canvas'),{width:400,height:320});
 const c=surface.getContext('2d'),opt=equipped(c,a,dir,action,null);
 if(!m.attack)opt.readiness=GestosEquipados.readiness(m.lastCombat+GestosEquipados.storeAfter-time);
 const frames=Piloto.frames(action,opt.id),frame=Math.max(0,Math.min(frames-1,Math.floor(phase*frames)));
 const z=body.height*scale/66*HabitantesAnimados.porte(m.key,'cave')/49,k=z*body.width;
 if(contact&&(!shot.done||shot.contactAt!=null)){
   opt.contactPhase=(shot.impact-shot.start)/(shot.end-shot.start);
   opt.contactPoint=[(shot.x-m.x)*1536/k,((shot.y-m.y)*1024-EscalaCriaturas.altura(shot.type)*.43/PisoCaverna.escala)/z];
 }
 Object.assign(opt,{sparkTime:time,worldX:x/k,worldY:y/z});
 c.setTransform(2,0,0,2,40,16);c.clearRect(-20,-8,200,160);
 opt.unitX=k;opt.unitY=z;
 const preview=!!globalThis.RigEmCampo;
 let grip;
 const behindHead=protectPortrait&&(m.key!=='npc_hess'||dir==='upleft');
 if(preview&&(shot||swapping||behindHead||time-m.lastCombat<1.5)){
   if(behindHead)opt.deferPortrait=paint=>{grip.addPortrait=paint};
   opt.protectGrip=(mask,x,y,w,h)=>{
     grip={mask,x,y,w,h,target:contact||Tecnica.family(opt.id)==='staff'?shot?.id:null};
   };
 }
 if(!preview)Oficina.paint(c,img('arte/personagem.png'),opt,frame);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#0b12174d';ctx.beginPath();ctx.ellipse(x,y,12*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 if(!preview||!RigEmCampo(ctx,img('arte/personagem.png'),x,y,42*scale,opt,frame,a,phase,a.gear.armor!==a.defaults.armor)){
   if(preview)Oficina.paint(c,img('arte/personagem.png'),opt,frame);
   ctx.drawImage(surface,x-100*k,y-112*z,200*k,160*z);
 }
 if(shot?.ranged&&time>=shot.impact-.18&&time<shot.impact){
   const t=1-(shot.impact-time)/.18;
   // Ao sul, sair pela lateral da mão. A cauda vertical nascia sobre o rosto.
   const dx=(shot.x-m.x)*1536,dy=(shot.y-m.y)*1024;
   const south=dir==='down'&&shot.intent==='skill';
   const startX=south?-15*scale:0,startY=south?9*scale:0;
   ctx.translate(x+startX*(1-t)+dx*t,y+startY*(1-t)+dy*t-scale*19);
   ctx.rotate(Math.atan2(dy-startY,dx-startX));
   ctx.fillStyle=shot.action==='shot'?'#f1d397':'#87cffa';
   ctx.fillRect(-10*scale,-scale,10*scale,2*scale);
   ctx.fillStyle='#fff8de';ctx.fillRect(-3*scale,-2*scale,4*scale,4*scale);
 }
 ctx.restore();
 return grip;
}
const workCache=new Map();
function drawWorker(ctx,actor,x,y,scale,img,time){
 const {key,job}=actor,sheet=img('arte/habitantes/'+sheetKey(key)+'.png');
 if(!sheet?.naturalWidth)return;
 let entry=workCache.get(key);
 if(entry?.job!==job||entry.sheet!==sheet){
   const canvas=Object.assign(document.createElement('canvas'),{width:192,height:192});
   entry={job,sheet,canvas,paint:ElencoArticulado.jobPortrait(key,job,sheet)};
   workCache.set(key,entry);
 }
 const tick=Math.floor(time*24);
 if(tick!==entry.tick){
   entry.paint(entry.canvas.getContext('2d'),tick*1000/24+key.length*67);entry.tick=tick;
 }
 const ratio=scale*28/66*HabitantesAnimados.porte(key,'farm')/49;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(entry.canvas,x-82*ratio,y-137*ratio,192*ratio,192*ratio);
 ctx.restore();
}
const api={active:s=>sessions.get(s)?.list[0],pilots,create,sheetKey,equipped,equip,valid,members,advance,draw,drawWorker,specialty,order,orderState,intercept};
globalThis.GrupoCampanha=api;
if(typeof module!=='undefined')module.exports=api;
})();
