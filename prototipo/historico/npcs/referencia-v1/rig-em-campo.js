// Aparência padrão da partida. O relógio, o alvo e o equipamento vêm do jogo.
if(new URLSearchParams(location.search).get('articulados')!=='0'){
 globalThis.rigsProntos=(async()=>{
   const root='testes/dupla/';
   for(const id of ['dupla','npcs','estilo-npcs']){
     await new Promise((ok,fail)=>{
       const script=document.createElement('script');
       script.onload=ok;script.onerror=fail;script.src=root+id+'.js';
       document.head.append(script);
     });
   }
   const load=async id=>{const img=new Image();img.src=root+id+'.png';await img.decode();return img};
   const [corpos,membros,gurd,heroi,rostos,atlas]=await Promise.all(
     ['corpos','membros','gurd','heroi','rostos','sael-brumdar'].map(load));
   // A galeria usa as folhas PNG originais como paleta e retrato.
   const actors={};
   for(const key of ['npc_gurd','npc_brumdar','npc_sael']){
     const sheet=new Image();sheet.src='arte/habitantes/'+key+'.png';await sheet.decode();
     const views=Piloto.dirs.map(dir=>ElencoArticulado.companion(key,dir,sheet));
     // Altura pintada do atlas em unidades do rig, do apoio até a cabeça.
     const painted={npc_sael:76,npc_brumdar:69,npc_gurd:60};
     actors[key]={...GrupoCampanha.create(key),sheet,views,painted:painted[key]};
   }
   const dupla=Dupla(corpos,membros,gurd,heroi,rostos),smith=RigNpcs(dupla);
   globalThis.atlasNpcs=atlas;
   // Em outros corpos só transferir o movimento. Retrato e roupa pertencem à vista do NPC.
   globalThis.aplicarRigCompanheiro=(opt,actor,armor)=>{
     const key=actor.key;
     opt.rigKey=key;
     if(key==='npc_gurd')dupla(opt,true,armor);
     else if(key==='npc_brumdar'||key==='npc_sael'){
       const body={...actor,sheet:actors[key].sheet,views:actors[key].views};
       smith(opt,body,armor);
       opt.tintedAtlas=npcTints.get(body.sheet);
     }else{
       const {portrait,headCenter}=opt;
       dupla(opt,false,true);
       opt.portrait=portrait;opt.headCenter=headCenter;
       if(!opt.form&&['heavy','light'].includes(opt.action)&&
          ['hammer','axe'].includes(Tecnica.family(opt.id))&&opt.dir!=='up'){
         opt.gripCurve=undefined;
         opt.stance={...opt.stance,adjustGrip:golpeDeOmbro};
       }
     }
     if(key==='npc_brumdar'&&armor){
       // A barba e o elmo mantêm o tamanho original ao trocar o avental por placas.
       opt.costume={...opt.costume,chest:15,depth:12,waist:12,thigh:7,legScale:1.25,arm:6,forearm:5,hem:12};
       opt.stance={...opt.stance,span:13,spread:(opt.stance.spread||0)+1.5};
     }
     if(['shot','aim'].includes(opt.action)&&Tecnica.family(opt.id)==='bow'){
       const d=Piloto.dirs.indexOf(opt.dir);
       opt.stance={...opt.stance,bowArm:true,bowLane:[0,12,-12,-5,0,-7,-13,15][d],drawOutside:d===5};
     }
     if(key==='npc_hund'&&opt.dir.startsWith('up'))opt.neckHeight=-3;
     // A escala reduzida do corpo não deve encurtar também o cabo do martelo.
     if(['npc_pip','npc_renko','npc_tibbet','npc_ozzra'].includes(key)&&Tecnica.family(opt.id)==='sword'){
       opt.stance={...opt.stance,shaftExtra:16};
     }
     if((key==='npc_tovin'||key==='npc_nimble')&&Tecnica.family(opt.id)==='hammer'){
       opt.stance={...opt.stance,shaftExtra:key==='npc_tovin'?16:14};
     }
     if(!actors[key]&&key!=='npc_gurd'&&opt.dir==='up'&&Tecnica.family(opt.id)==='hammer'&&['light','heavy'].includes(opt.action)){
       opt.gripCurve=undefined;
       opt.stance={...opt.stance,rearGrip:true,twoHandFront:false,highLift:true,adjustGrip:dupla.rearGrip};
       opt.foregroundGrip=false;
     }
     if(key==='npc_dagna'){
       const panel=opt.costume.panel;
       opt.costume={...opt.costume,hem:11};
       if(panel)opt.costume.panel=(ctx,p,art)=>panel(ctx,{...p,compactHem:true},art);
       opt.stance={...opt.stance,spread:(opt.stance.spread||0)+2};
     }
   };
   const surface=document.createElement('canvas');
   surface.width=600;surface.height=510;
   const g=surface.getContext('2d');
   const mask=surface.cloneNode().getContext('2d');
   // Duas armas, ferramentas e técnicas usam a composição por camadas do herói.
   globalThis.aplicarVisualHeroi=(opt,armor)=>{
     dupla(opt,false,armor);
     opt.rigKey='hero';
   };
   // Estes três moradores têm folhas próprias. Preserve as mãos e os objetos
   // da rotina civil em vez de equipar a arma de campanha.
   const civilByKey=new Map(Object.keys(actors).map(key=>[key,(opt,work,a)=>{
     if(work&&(a.activity==='fish'||a.activity==='craft')){
       const t=(a.sinceStop??a.clock)/HabitantesAnimados.period(a.activity)%1;
       const fish=a.activity==='fish',id='skill_crafting_quick_repair',dir=opt.dir;
       const pose=fish?{action:'fish',age:t*1600,t,dir}:OficioVisual.pose(id,dir,t*OficioVisual.actions[id].end);
       opt.gesture=GestosEquipados.gesture(pose,fish?'fish':'hammer');
       opt.oficioRevisto=true;
       opt.hideStarter=true;
       opt.stance={...opt.stance,hands:[null,null]};
     }
     const civil=opt.costume.draw,stance=opt.stance;
     aplicarRigCompanheiro(opt,actors[key],false);
     opt.stance=stance;
     const draw=opt.costume.draw;
     opt.costume.draw=(slot,p,art)=>{
       draw?.(slot,p,art);
       if(work&&!opt.gesture&&slot===(p.back?'costas':'maos'))civil(slot,p,art);
     };
   }]));
   globalThis.visualCivilEspecial=key=>civilByKey.get(key);
   globalThis.RigEmCampo=(ctx,base,x,y,height,opt,frame,actor,phase,armor)=>{
     if(opt.form||opt.gesture||opt.empty)return false;
     return pintar(ctx,base,x,y,height,opt,frame,actor,phase,armor);
   };
   // A prévia de ofício usa o mesmo acabamento, mantendo o gesto civil.
   globalThis.PreviaOficioCompanheiro=(ctx,base,height,opt,frame,actor)=>
     pintar(ctx,base,0,0,height,opt,frame,actor,0,false);
   function pintar(ctx,base,x,y,height,opt,frame,actor,phase,armor){
     const key=actor?.key||'hero';
     const orc=key==='npc_gurd';
     if(actor){
       if(actors[key]&&!opt.empty)Object.assign(opt,GrupoCampanha.equipped(null,{...actor,views:actors[key].views},opt.dir,opt.action,null));
       aplicarRigCompanheiro(opt,actor,armor);
     }
     else dupla(opt,orc,armor);
     const attacking=['heavy','light'].includes(opt.action)&&(actor?['axe','great','hammer','sword']:['axe','great']).includes(Tecnica.family(opt.id));
     if(attacking){
       opt.inHand=true;opt.carry='hand';
       const hit=opt.action==='heavy'?29:13,last=Piloto.frames(opt.action,opt.id)-1;
       const at=opt.contactPhase||hit/last;
       frame=Math.round(phase<=at?hit*phase/at:hit+(last-hit)*(phase-at)/(1-at));
       opt.contactPhase=hit/(last+1);
     }
     const native=actor&&!actors[key];
     // Mesma proporção entre porte e altura visível que nos corpos nativos.
     const z=native?opt.unitY:actor
       ?height/42*HabitantesAnimados.porte(key,'cave')*.76/actors[key].painted
       :height/66*1.08;
     const k=native?opt.unitX:z*(orc?1.17:key==='npc_brumdar'?1.15:.96);
     const [sx,sy]=Piloto.rootStep(opt,frame);
     const px=x+sx*k,py=y+(sy-(opt.lift||0))*z;
     opt.rigKey=key;
     opt.rigScale=[k,z];opt.worldX=px/k;opt.worldY=py/z;
     if(opt.contactPoint){
       opt.contactPoint=[opt.contactPoint[0]*opt.unitX/k-sx,opt.contactPoint[1]*opt.unitY/z-sy];
       if(actor&&Tecnica.family(opt.id)==='hammer'){
         if(opt.dir==='up')opt.contactPoint[0]-=key==='npc_dagna'||key==='npc_brumdar'?7:14;
         if(opt.dir==='upleft')opt.contactPoint[0]-=5;
       }
     }
     g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,600,510);
     g.setTransform(3,0,0,3,60,48);
     if(actor&&opt.protectGrip){
       opt.gripMask=mask;
       opt.protectGrip(mask.canvas,px-100*k,py-120*z,200*k,170*z);
     }
     Oficina.paint(g,base,opt,frame,'all',Piloto.pose(opt,frame));
     ctx.save();ctx.imageSmoothingEnabled=false;
     ctx.drawImage(surface,px-100*k,py-120*z,200*k,170*z);ctx.restore();
     return true;
   };
   return true;
 })();
}
