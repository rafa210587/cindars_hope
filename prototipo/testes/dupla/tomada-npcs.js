globalThis.tomadaNpcs=async (load,dupla,s,mode)=>{
 const G=GrupoCampanha,skin=RigNpcs(dupla);
 const actors=await Promise.all(['npc_sael','npc_brumdar'].map(async key=>{
   const b=G.create(key);
   b.sheet=await load('arte/habitantes/'+key+'.png');
   b.views=Piloto.dirs.map(dir=>ElencoArticulado.companion(key,dir,b.sheet));
   return b;
 }));
 window.banco=()=>catalogoNpcs(s,actors,skin);
 return (j,dir,f,distance)=>{
   const dwarf=j>=2,b=actors[+dwarf],after=j%2===1;
   const work=mode==='trabalho',walk=mode==='andar',fight=mode==='luta';
   const action=walk?'walk':!fight?'idle':dwarf?(f<24?'light':'heavy'):(f<16?'aim':'shot');
   const opt=G.equipped(null,b,dir,action,null);
   let frame=0;
   if(walk||work){
     Object.assign(opt,{empty:true,inHand:false,carry:'back',hideStarter:true,net:walk&&!dwarf});
     if(walk){
       opt.walkPhase=distance/70%1;opt.walkDir=dir;frame=f;
       if(opt.net&&!after){
         const draw=opt.costume.draw;
         opt.costume={...opt.costume,draw(slot,p,d){
           draw?.(slot,p,d);
           if(slot==='maos')SaelCamadas.net(d.ctx,b.sheet,p.limbs[1].hand,p.back,p);
         }};
       }
     }else{
       const id='skill_crafting_quick_repair',t=f/32;
       const job=dwarf?OficioVisual.pose(id,dir,t*OficioVisual.actions[id].end):{action:'fish',age:f*50,t,dir};
       opt.gesture=GestosEquipados.gesture(job,dwarf?'hammer':'fish');
       frame=f%12;
     }
   }else if(fight){
     frame=dwarf?(f<24?f:f-24):f<16?f%Piloto.frames('aim',opt.id):Math.round((f-16)*(Piloto.frames('shot',opt.id)-1)/51);
   }
   if(after)skin(opt,b);
   const p=Piloto.pose(opt,frame);
   for(const l of p.limbs){
     const length=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
     if(![...l.hand,...l.foot,...l.elbow,...l.shoulder].every(Number.isFinite)||
       Math.abs(length(l.socket,l.joint)-10)>.001||Math.abs(length(l.joint,l.wrist)-10)>.001)throw Error('Junta inválida '+b.key+' '+dir+' '+f);
   }
   return {opt,p,frame,orc:dwarf};
 };
};
