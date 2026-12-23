// Preserve a arte completa de cada vista. Só o rig, as costuras e a profundidade mudam.
globalThis.RigNpcs=dupla=>(opt,b,armor=false)=>{
 const dwarf=b.key==='npc_brumdar',d=Piloto.dirs.indexOf(opt.dir);
 const original=b.views[d],portrait=original.opt.portrait;
 const costume=armor?opt.costume:original.native,suit=opt.suit;

 dupla(opt,dwarf,armor);
 opt.suit=suit;
 opt.stance={...opt.stance,span:dwarf?12:9,depth:dwarf?10:8};
 if(!dwarf&&opt.dir.startsWith('up')&&['aim','shot'].includes(opt.action)&&opt.id===b.defaults.id)
   opt.stance.rearGrip=true;
 if(!dwarf&&opt.gesture?.kind==='fish'){
   // Durante a preparação, levantar a vara por fora dos chifres.
   const g=opt.gesture;
   const lift=Math.max(0,Math.min(1,(g.pitch-.45)/1.25));
   g.pitch-=.63*lift;
   g.hand=[Math.max(g.hand[0],12*lift),g.hand[1]+5*lift,g.hand[2]-9*lift];
 }
 // Use o corte do atlas na escala nativa, mantendo tranças e barba.
 if(globalThis.atlasNpcs){
   opt.costume={...costume};estiloNpcs(atlasNpcs,opt,b,armor);return;
 }
 const offset=p=>[Math.round(p.dx*2-(p.head[0]-p.chest[0])*.5),
   dwarf?Math.round((p.chest[1]-p.head[1]-14)*.38):0];
 opt.headCenter=p=>[p.chest[0]+p.dx*2,p.chest[1]-(dwarf?15:19)];
 opt.portrait=(ctx,p)=>{
   ctx.save();ctx.translate(...offset(p));portrait(ctx,p);ctx.restore();
 };
 const c=opt.costume={...costume};
 c.draw=(slot,p,art)=>{
   costume.draw?.(slot,p,art);
   if(slot==='maos'&&opt.stance.rearGrip&&!armor&&costume.armArt){
     // A manga próxima e a ombreira ficam à frente do casaco. Mão e
     // antebraço continuam no mesmo plano da corda ou do cabo.
     const {ctx}=art;
     for(const l of p.limbs){
       if(Math.abs(p.dx)>.5&&l.s*p.dx<0)continue;
       const {shoulder,elbow}=l;
       const cap=art.between(shoulder,elbow,.24);
       ctx.save();ctx.beginPath();
       ctx.ellipse(cap[0],cap[1],dwarf?7.5:5.5,dwarf?9:7,
         -Math.atan2(elbow[0]-shoulder[0],elbow[1]-shoulder[1]),0,2*Math.PI);
       ctx.clip();costume.armArt(ctx,l,p,art);ctx.restore();
     }
   }
   if(!dwarf&&slot==='maos'&&opt.net)SaelCamadas.net(art.ctx,b.sheet,p.limbs[1].hand,p.back,p);
 };
 if(!armor&&costume.armArt){
   c.armArt=(ctx,limb,p,art)=>{
     // A ponta da manga cobre o cotovelo durante a passada sem puxar a mão.
     const elbow=p.walk?art.between(limb.elbow,art.between(limb.shoulder,limb.hand,.5),.27):limb.elbow;
     costume.armArt(ctx,{...limb,elbow},p,art);
   };
 }
};
