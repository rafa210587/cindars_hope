// Mundo real, com o renderizador e o dano da partida. O peso do ataque aliado é controlado abaixo.
globalThis.criarDuelo=({s,a,e,nativeHp,floor,start,draw,canvas,world,now,advance,epoch})=>{
 const {width:W,height:H}=PisoCaverna;
 world.zoomBy(4);
 let origin,standard=false;
 const original=structuredClone(e),hero=HeroiEquipado.draw,enemy=CombateAnimado.drawEnemy,paint=Oficina.paint;
 const mask=document.createElement('canvas');mask.width=960;mask.height=560;
 const g=mask.getContext('2d',{willReadFrequently:true});
 const dirs=['right','upright','up','upleft','left','downleft','down','downright'];
 let pos,weapon,foe,layer,ally,member;
 let gripLayer,restored,portraitPass,cycleFrame;
 const drawAlly=GrupoCampanha.draw;
 GrupoCampanha.draw=function(ctx,m,x,y,scale,...rest){
   if(m!==member)return drawAlly.call(this,ctx,m,x,y,scale,...rest);
   layer=null;pos={x,y,m:ctx.getTransform(),ally:true};
   origin=pos.m.transformPoint({x,y});
   try{
     const grip=drawAlly.call(this,ctx,m,x,y,scale,...rest);
     gripLayer=grip?.mask;
     if(grip?.addPortrait){
       const drawPortrait=grip.addPortrait;
       grip.addPortrait=()=>{drawPortrait();portraitPass=true};
     }
     return grip;
   }finally{pos=null}
 };
 const blit=canvas.getContext('2d'),copy=blit.drawImage;
 blit.drawImage=function(img,...args){
   if(img===layer&&weapon&&args.length===2){
     for(const pt of [weapon.edge,weapon.back,...weapon.surface]){pt[0]+=args[0];pt[1]+=args[1]}
     layer=null;
   }
   if(img===gripLayer&&cycleFrame?.painted){
     const b=cycleFrame.before;
     b.setTransform(this.getTransform());b.imageSmoothingEnabled=false;b.drawImage(img,...args);
   }
   if(img===gripLayer&&restored&&origin){
     const area=[Math.round(origin.x)-100,Math.round(origin.y)-125,200,160];
     const old=this.getImageData(...area).data;
     copy.call(this,img,...args);
     const now=this.getImageData(...area).data;
     let pixels=0;
     for(let n=0;n<now.length;n+=4){
       if(Math.max(Math.abs(old[n]-now[n]),Math.abs(old[n+1]-now[n+1]),Math.abs(old[n+2]-now[n+2]))>=12)pixels++;
     }
     restored.push(pixels);
     return;
   }
   return copy.call(this,img,...args);
 };
 HeroiEquipado.draw=function(ctx,base,x,y,h,...args){
   if(ally)return hero.call(this,ctx,base,x,y,h,...args);
   layer=ctx.canvas;pos={x,y,k:h/66,m:ctx.getTransform()};
   return hero.call(this,ctx,base,x,y,h,...args);
 };
 Oficina.paint=function(ctx,base,opt,frame,...rest){
   if(globalThis.validarAtlas27&&opt.rigKey===ally&&(opt.costume?.atlasIndividual||opt.atlasIndividual)!==ally.slice(4))
     throw Error('Sprite incorreta em combate '+ally);
   if(standard&&pos&&member&&['light','shot','heavy'].includes(opt.action)){
     if(opt.rigKey!==ally||(opt.id!==member.gear.id&&opt.id!==member.swapWeapon)||!opt.portrait||rest[1]?.limbs.length!==2)throw Error('Rig ou arma incorreto '+ally);
     const atlas=new Set(),image=ctx.drawImage;
     ctx.drawImage=function(img,...args){
       const file=img===opt.tintedAtlas?'sael-brumdar.png':img.src?.split('/').pop()?.split('?')[0];
       if(file)atlas.add(file);
       return image.call(this,img,...args);
     };
     let sample;
     if(globalThis.inspecionarPegada){
       const canvas=document.createElement('canvas');canvas.width=720;canvas.height=340;
       const c=canvas.getContext('2d');c.fillStyle='#364446';c.fillRect(0,0,720,340);
       c.translate(-40,52);c.scale(2,2);
       const view={...opt,trails:new Map(),sparkTime:0};
       paint.call(this,c,base,view,frame,...rest);
       c.translate(120,0);
       paint.call(this,c,base,{...view,portrait:()=>{}},frame,...rest);
       c.translate(120,0);
       for(const layer of ['costas','bracos','frente'])paint.call(this,c,base,{...view,portrait:()=>{}},frame,layer,rest[1]);
       for(const x of [0,240,480]){
         const pixels=c.getImageData(x,0,240,340).data;
         if(!pixels.some((v,i)=>i%4===0&&v!==54))throw Error('Camada vazia '+ally);
       }
       globalThis.pegadaIsolada=canvas.toDataURL();
     }
     if(!member.attack?.ranged){
       const [k,z]=opt.rigScale;
       const point=v=>{
         const p=pos.m.transformPoint({x:(opt.worldX+v[0])*k,y:(opt.worldY+v[1])*z});
         return [p.x,p.y];
       };
       opt={...opt,contactSample:(edge,back,surface)=>sample={surface:surface.map(point),edge:point(edge),back:point(back)}};
     }
     try{return paint.call(this,ctx,base,opt,frame,...rest)}finally{
       ctx.drawImage=image;
       weapon={...sample,rig:opt.rigKey,dir:opt.dir,action:opt.action,id:opt.id,frame,atlas:[...atlas],p:rest[1]};
     }
   }
   if(pos&&['light','heavy'].includes(opt.action)&&opt.id===(ally?member.gear.id:a.right)){
     if(opt.rigKey!==(ally||'hero')||!opt.costume?.armArt||!opt.portrait)throw Error('Rig diferente da galeria '+opt.rigKey);
     const ref=Piloto.pose({...opt,contactPoint:null},frame),actual=rest[1];
     const hit=opt.action==='heavy'?29:13;
     const joints=p=>[p.chest,p.head,p.limbs[1].hand,...(Math.abs(frame-hit)>=7?[p.blade,p.limbs[0].hand]:[])];
     if(JSON.stringify(joints(ref))!==JSON.stringify(joints(actual)))throw Error('Desvio de pose '+frame);
     const atlas=new Set(),image=ctx.drawImage;
     ctx.drawImage=function(img,...args){
       const file=img===opt.tintedAtlas?'sael-brumdar.png':img.src?.split('/').pop();
       if(file)atlas.add(file);
       return image.call(this,img,...args);
     };
     const {m}=pos,[k,z]=opt.rigScale,x=opt.worldX*k,y=opt.worldY*z;
     const point=v=>{const p=m.transformPoint({x:x+v[0]*k,y:y+v[1]*z});return [p.x,p.y]};
     opt={...opt,contactSample:(edge,back,surface)=>weapon={surface:surface.map(point),edge:point(edge),back:point(back),frame,rig:opt.rigKey,dir:opt.dir}};
     try{return paint.call(this,ctx,base,opt,frame,...rest)}finally{
       ctx.drawImage=image;
       if(weapon)weapon.atlas=[...atlas];
     }
   }
   return paint.call(this,ctx,base,opt,frame,...rest);
 };
 CombateAnimado.drawEnemy=function(ctx,state,v,t,unit,...rest){
   if(unit.id!==e.id)return enemy.call(this,ctx,state,v,t,unit,...rest);
   foe=false;const orig=ctx.drawImage;
   g.resetTransform();g.clearRect(0,0,960,560);
   ctx.drawImage=function(...args){
     g.setTransform(ctx.getTransform());g.drawImage(...args);foe=true;
     return orig.apply(ctx,args);
   };
   try{return enemy.call(this,ctx,state,v,t,unit,...rest)}finally{ctx.drawImage=orig}
 };
 function gap([x,y]){
   const r=96,w=2*r,alpha=g.getImageData(Math.round(x)-r,Math.round(y)-r,w,w).data;
   let best=Infinity;
   for(let i=3;i<alpha.length;i+=4)if(alpha[i]>=128){
     const k=i>>2,u=k%w-r,v=Math.floor(k/w)-r;
     best=Math.min(best,u*u+v*v);
   }
   return Math.round(Math.sqrt(best)*10)/10;
 }
 const initial=structuredClone(a);
 return async (index,video,free,key,kit=false,mode='')=>{
   const cycle=mode.startsWith('ciclo-');
   if(cycle)mode='fx-'+mode.slice(6);
   const sampling=mode.startsWith('fx-');
   if(sampling)mode=mode.slice(3);
   const ai=mode.startsWith('ai-');
   const heavy=mode==='heavy',skill=mode&&!heavy&&!ai?mode:null;
   if(mode){
     const saved=structuredClone(initial);
     Object.assign(floor,saved.visited['1-1']);
     saved.visited['1-1']=floor;
     for(const prop of Object.keys(a))delete a[prop];
     Object.assign(a,saved);
     s.scene='cave';s.village.companionXp={[key]:120000};
   }
   standard=kit;
   if(key&&index===0){
     // A textura de mundo pode ser a variante HD. Aguardar o próprio cache do mapa.
     s.village.party=[key];
     const unit=GrupoCampanha.members(s)[0];
     Object.assign(unit,start,{arriving:false});
     for(let n=0;n<80&&!unit.actor;n++){
       draw();
       if(!unit.actor)await new Promise(resolve=>setTimeout(resolve,50));
     }
     if(!unit.actor)throw Error('Textura de aliado ausente '+key);
   }
   ally=key;
   const dir=dirs[index%8],angle=-(index%8)*Math.PI/4,baseId=kit?Grimorio.kits.get(ally).weapon:index<16?'weapon_axe_steel':'weapon_sword_blackstone';
   const id=heavy&&!/^weapon_(sword|hammer)_/.test(baseId)?'weapon_sword_steel':baseId;
   const ranged=kit&&/^weapon_(bow|staff|wand|crossbow)_/.test(id);
   let action=heavy?'heavy':kit&&/^weapon_(bow|crossbow)_/.test(id)?'shot':index%16<8?'light':'heavy',cmd='av:'+action;
   const date=Date.now,perf=performance.now;
   Date.now=()=>Math.round(epoch+now());performance.now=now;
   try{
     Object.assign(s,start,{energy:100,hp:100});
     a.right=id;a.durability[id]=100;a.heading=dir;a.cooldowns.weapon=0;a.grace=0;
     for(const k of Object.keys(e))delete e[k];
     const range=Aventura.stats(s).find(x=>x.id==='reach').value;
     const d=sampling?29:(skill||ai)&&ally==='npc_maelor'?29:ai&&ranged?64:ranged?76:ally?29:range-2;
     if(ally){
       s.village.party=[ally];
       s.village.outfits=kit&&id===baseId?{}:{[ally]:{...GrupoCampanha.create(ally).defaults,id,shield:''}};
       a.allyTactics={[ally]:{run:a.run,floor:a.floor,ready:a.clock+10,last:{},arrows:12,charges:6}};
       if(ai)delete a.allyTactics[ally];
       if(skill){
         const t=a.allyTactics[ally];t.ready=0;
         t.last=Object.fromEntries(Grimorio.kits.get(ally).ids.filter(x=>x!==skill).map(x=>[x,a.clock+10]));
       }
       member=GrupoCampanha.members(s)[0];
       delete member.lastTechnique;
       if(ai||sampling){delete member.swapWeapon;delete member.swapUntil;delete member.quickTarget;delete member.quickUntil;}
       Object.assign(member,start,{next:0,arriving:false,dir:(8-index%8)%8,attack:null});
       a.right='weapon_sword_iron';
     }
     floor.nodes=[];floor.sites=[];
     floor.terrain={...floor.terrain,mine:{...floor.terrain.mine,rows:Array(64).fill('.'.repeat(96))},formations:[]};
     Object.assign(e,original,free?{hp:nativeHp,maxHp:nativeHp}:{hp:200,maxHp:200,next:a.clock+6},{x:s.x+d*Math.cos(angle)/W,y:s.y+d*Math.sin(angle)/H});
     if(ally){
       // O herói mantém o kobold ocupado. Só o aliado ataca.
       if(skill){e.maxHp=e.hp=200;s.hp=24;}
       const guard=!sampling&&kit&&!ranged?46:28;
       s.x=e.x-guard*Math.sin(angle)/W;s.y=e.y+guard*Math.cos(angle)/H;
     }
     e.postX=e.x;e.postY=e.y;floor.enemies=[e];a.target=e.id;
     if(sampling){
       // Mesmo cenário de simular-tecnicas-caverna. Restringir a escolha,
       // delegar o lançamento e a resolução à simulação.
       a.clock=30;e.next=a.clock+10;s.hp=s.energy=10;a.durability[a.right]=1;
       const tactics=a.allyTactics[ally],tick=()=>{advance(50);Aventura.tick(s,.05)};
       if(cycle){
         e.next=a.clock+120;
         const film=filmarCiclo({advanceCamera:()=>{advance(2000);draw();advance(100)},s,a,e,member,canvas,skill,ally,dir,draw,tick,tactics,dirs,
           setFrame:f=>{cycleFrame=f;origin=null;foe=null;restored=null;gripLayer=null;portraitPass=false},
           status:()=>({origin,foe,portraitPass})});
         try{return film(launch)}finally{cycleFrame=null}
       }
       function launch(wanted){
         tactics.last=Object.fromEntries(Grimorio.kits.get(ally).ids.filter(x=>x!==wanted).map(x=>[x,a.clock+10]));
         for(let i=0;i<40;i++){
           tick();
           const q=a.grimCasts?.find(q=>q.ally===ally&&q.id===wanted);
           if(!q)continue;
           if(member.lastTechnique!==wanted||dirs[(8-member.dir)%8]!==dir)break;
           return q;
         }
         throw Error([ally,dir,wanted,member.lastTechnique].join(' '));
       }
       if(skill==='N2'||skill==='N4'){
         launch('N1');member.next=tactics.ready;
         while(a.clock+.05<tactics.ready)tick();
       }
       const q=launch(skill),at=a.clock;
       for(let i=0;i<4;i++)tick();
       portraitPass=false;restored=[];origin=null;foe=null;draw();
       if(!origin||!foe)throw Error('Ator ausente '+[ally,dir,skill]);
       const sample=document.createElement('canvas');sample.width=160;sample.height=144;
       sample.getContext('2d').drawImage(canvas,Math.round(origin.x+14*Math.cos(angle))-80,Math.round(origin.y-14*Math.sin(angle))-96,160,144,0,0,160,144);
       return {photo:sample.toDataURL().split(',')[1],log:{ally,dir,skill,chosen:q.id,at,ms:Math.round((a.clock-at)*1000),portraitPass,pixels:restored.at(-1)||0}};
     }
     advance(3000);a.clock+=3;draw();advance(300);draw();a.heading=dir;
     if(ai){
       e.maxHp=e.hp=200;
       if(mode!=='ai-skill'){
         e.recoverUntil=a.clock+(mode==='ai-heavy'?1.42:.50);
         e.next=e.recoverUntil;
       }
     }
     const hp=e.hp;let ev;
     if(ally){
       advance(10);Aventura.tick(s,.01);
       const attack=member.attack;
       if(ai&&attack)action=attack.action;
       if(!attack||attack.id!==e.id||attack.action!==(kit&&!heavy?action:'light')||member.gear.id!==id)throw Error('IA sem golpe '+index);
       // A IA inicia leves. Exercitar também a carga sem alterar a regra de dano.
       if(!ai&&action==='heavy'){
         attack.action=action;
         attack.end=attack.start+Piloto.duration(action,id);
         attack.impact=attack.start+(attack.end-attack.start)*(index<16?.65:.63);
       }
       if(!ai&&(!kit||mode))member.next=attack.start+3;
       ev={delaySeconds:attack.impact-attack.start,recovery:attack.end-attack.start};
     }else{
       const msg=Aventura.act(s,cmd);if(msg)throw Error(JSON.stringify({index,msg,range,hp,dir,head:a.heading,x:e.x,y:e.y,dist:Math.hypot((s.x-e.x)*W,(s.y-e.y)*H),sight:Aventura.sight(s,s,e),reach:Aventura.weaponTargetInReach(s,e.id)}));
       world.effect(cmd);
       ev=Aventura.effects(s).findLast(q=>q.kind===action);
     }
     const log={enemy:e.type,actor:ally||'hero',id,dir,action,hp,d,nativeHp,delay:ev.delaySeconds,recovery:ev.recovery,frames:[]};
     if(ai)log.intent=member.attack.intent;
     const sheet=document.createElement('canvas');sheet.width=8*200;const height=mode||ranged?208:160;sheet.height=(ai?3:kit?4:6)*height;
     const c=sheet.getContext('2d');
     const stride=ai?6:mode?6:4;
     let cast;
     for(let step=0;step<(ai?24*stride:kit?32*stride:189);step++){
       const ms=step*10,i=step/stride;
       if(step){advance(10);Aventura.tick(s,.01);if(e.hp<hp&&log.damageMs==null)log.damageMs=ms}
       if((skill||ai)&&!cast){
         cast=a.grimCasts?.find(q=>q.ally===ally&&(ai||q.id===skill));
         if(cast)Object.assign(log,{technique:cast.id,at:ms,target:cast.target,name:Grimorio.catalog[cast.id].name});
       }
       if(ai&&step%stride&&ms!==log.damageMs&&ms!==log.at)continue;
       if(step%stride&&Math.abs(ms-ev.delaySeconds*1000)>60&&ms!==log.damageMs)continue;
       if(ai)globalThis.inspecionarPegada=index===2&&Math.abs(ms-ev.delaySeconds*1000)<10.01&&ms>=ev.delaySeconds*1000-.001;
       gripLayer=null;portraitPass=false;restored=ai?[]:null;
       pos=weapon=foe=null;draw();
       if(ai)globalThis.inspecionarPegada=false;
       if(!ai&&ally&&member.lastTechnique&&member.lastTechnique!==skill)throw Error('Técnica substituiu o ataque');
       if(i===0)log.hero=pos&&[pos.x,pos.y,pos.k,pos.m.a,pos.m.e,pos.m.f];
       const row={ms,i,hp:e.hp,h:s.hp,dist:Math.round(Math.hypot(((ally?member:s).x-e.x)*W,((ally?member:s).y-e.y)*H)),foe,point:weapon?.edge?.map(Math.round),frame:weapon?.frame,rig:weapon?.rig,atlas:weapon?.atlas,dir:weapon?.dir};
       if(ai){
         row.portraitPass=portraitPass;
         row.gripPasses=restored.length;
         row.enemyPixels=restored.length>1?restored[0]:0;
         row.effectPixels=restored.at(-1)||0;
       }
       if(kit&&weapon){
         const p=weapon.p;
         row.action=weapon.action;row.id=weapon.id;
         row.joints=[p.head,p.chest,p.hip,...p.limbs.flatMap(l=>[l.shoulder,l.elbow,l.hand,l.foot])].map(pt=>pt.slice(0,2).map(Math.round));
         if(row.joints.flat().some(n=>!Number.isFinite(n)))throw Error('Articulação inválida '+ally);
       }
       if(weapon?.surface&&foe&&(!kit||ms===log.damageMs)){
         row.gap=gap(weapon.edge);row.back=gap(weapon.back);
         const alpha=g.getImageData(0,0,960,560).data;
         let best=Infinity;
         for(const [px,py] of weapon.surface){
           const x=Math.round(px),y=Math.round(py);
           for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
             if(alpha[4*((y+j)*960+x+k)+3]>=128)best=Math.min(best,k*k+j*j);
           }
         }
         row.contact=best<=1;row.margin=Number.isFinite(best)?Math.sqrt(best):null;
         row.point=weapon.edge.map(Math.round);
       }
       log.frames.push(row);
       if(step%stride===0&&(video||index===0)){
         const offset=kit?d*.74:18;
         const cx=ally?origin.x+offset*Math.cos(angle):480;
         const cy=ally?origin.y-27+offset*Math.sin(angle):282;
         c.drawImage(canvas,Math.round(cx)-100,Math.round(cy)-height/2,200,height,(i%8)*200,Math.floor(i/8)*height,200,height);
       }
     }
     if(skill||ai)Object.assign(log,{steps:cast?.step,chosen:member.lastTechnique,remaining:e.hp,barrier:a.barrier,heroHp:s.hp});
     return {log,photo:video||index===0?sheet.toDataURL().split(',')[1]:null};
   }finally{Date.now=date;performance.now=perf}
 };
};
