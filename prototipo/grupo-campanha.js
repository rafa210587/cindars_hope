'use strict';
(()=>{
const pilots={
 npc_alaric:['Alaric','Vigia da entrada','sword_steel','heavy_steel','ocean','cape_5','item_shield_round_iron','kanthor','',.84],
 npc_brumdar:['Brumdar','Ferreiro','hammer_bromecian','medium_bromecian','wine','','','kanthor','fire',1.02],
 npc_sylveth:['Sylveth','Cultivadora','bow_steel','light_study2','pine','cape_3','','senya','venom',.77],
 npc_liora:['Liora','Musicista','wand_simple','robe_study1','ivory','cape_2','','nyx','storm',.95]
};
const sheetKey=key=>key;
const kitFor=key=>(globalThis.Grimorio||(typeof require==='function'?require('./grimorio.js'):null))?.kits?.get(key);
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
function wardrobe(c,a,p){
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
function equipped(c,a,dir,action,motion){
 const {slots}=Mostruario,dirs=Piloto.dirs;
 const g=a.gear,armor=slots.armor[g.armor],model=slots.weapons[g.id];
 const own=g.armor===a.defaults.armor;
 const body=a.views[dirs.indexOf(dir)];

 // O traje inicial dos moradores conserva as mangas e painéis próprios.
 const costume=own&&(!pilots[a.key]||a.key==='npc_brumdar')?body.native:body.opt.costume;
 return {...body.opt,costume,id:g.id,dir,action:motion?'idle':action,gesture:motion,metalPalette:own&&a.key==='npc_alaric'?['#121e29','#1b2d40','#34495d','#566e83','#a3baca']:null,
  livery:own&&!a.dye?body.opt.livery:own&&a.key==='npc_sylveth'?['#1f2815','#354817','#4c6920','#769a30','#baca53']:null,
  insignia:own&&a.key==='npc_liora'?(_,p)=>wardrobe(c,a,p):null,shield:!!g.shield&&!model.two,shieldType:g.shield.includes('tower')?'tower':'round',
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
     if(foe){a.x=foe.x;a.y=foe.y;}
     if(clock>=a.impact&&!a.done){
       a.done=true;
       if(foe&&dist(m,foe)<=range+8&&dist(s,foe)<195&&battle.visible(m,foe)){
         const focused=focus&&target?.id===foe.id;
         const msg=battle.hit(m,foe,id,focused?{role,skill}:null);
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
       const duration=ranged?.86:.66;
       m.attack={id:target.id,x:target.x,y:target.y,ranged,start:clock,impact:clock+duration*(ranged?.84:.48),end:clock+duration,
         action:/^weapon_(bow|crossbow)_/.test(id)?'shot':'light'};
       m.next=clock+(ranged?1.65:1.28)*(1-.1*skill);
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
function draw(ctx,m,x,y,scale,img,time){
 const sheet=img('arte/habitantes/'+sheetKey(m.key)+'.png');
 if(!sheet?.naturalWidth)return;
 const a=m.actor??=create(m.key);
 const swapping=m.swapWeapon&&m.swapUntil>time;
 a.gear=swapping?{...m.gear,id:m.swapWeapon,shield:''}:m.gear;a.views??=[];
 const dir=Piloto.dirs[m.dir],body=a.views[m.dir]??=ElencoArticulado.companion(m.key,dir,sheet);
 const action=swapping?(m.swapWeapon.includes('bow')?'shot':'light'):m.attack?.action||(m.walk?'walk':'idle');
 const phase=m.attack?Math.min(1,(time-m.attack.start)/(m.attack.end-m.attack.start)):m.walk?m.stride/38%1:time/1.8%1;
 if(!surface)surface=Object.assign(document.createElement('canvas'),{width:400,height:320});
 const c=surface.getContext('2d'),opt=equipped(c,a,dir,action,null);
 if(!m.attack)opt.readiness=GestosEquipados.readiness(m.lastCombat+GestosEquipados.storeAfter-time);
 const frames=Piloto.frames(action,opt.id),frame=Math.max(0,Math.min(frames-1,Math.floor(phase*frames)));
 const z=body.height*scale/66*HabitantesAnimados.porte(m.key,'cave')/49,k=z*body.width;
 Object.assign(opt,{sparkTime:time,worldX:x/k,worldY:y/z});
 c.setTransform(2,0,0,2,40,16);c.clearRect(-20,-8,200,160);
 Oficina.paint(c,img('arte/personagem.png'),opt,frame);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#0b12174d';ctx.beginPath();ctx.ellipse(x,y,12*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(surface,x-100*k,y-112*z,200*k,160*z);
 const shot=m.attack;
 if(shot?.ranged&&time>=shot.impact-.18&&time<shot.impact){
   const t=1-(shot.impact-time)/.18;
   ctx.translate(x+(shot.x-m.x)*1536*t,y+(shot.y-m.y)*1024*t-scale*19);
   ctx.rotate(Math.atan2((shot.y-m.y)*1024,(shot.x-m.x)*1536));
   ctx.fillStyle=shot.action==='shot'?'#f1d397':'#87cffa';
   ctx.fillRect(-10*scale,-scale,10*scale,2*scale);
   ctx.fillStyle='#fff8de';ctx.fillRect(-3*scale,-2*scale,4*scale,4*scale);
 }
 ctx.restore();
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
const api={pilots,create,sheetKey,equipped,equip,valid,members,advance,draw,drawWorker,specialty,order,orderState,intercept};
globalThis.GrupoCampanha=api;
if(typeof module!=='undefined')module.exports=api;
})();
