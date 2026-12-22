// Controle independente do enquadramento. Compara todo o recorte, inclusive
// chifres, tranças, barba e contorno alfa, descontando somente a translação.
// Diferença causal na composição final, já com casaco, arma e retrato.
globalThis.visibilidadeArco=async(load,dupla,s)=>{
 const take=await tomadaNpcs(load,dupla,s,'luta'),rows=[];
 const cv=document.createElement('canvas');cv.width=160;cv.height=144;
 const ctx=cv.getContext('2d',{willReadFrequently:true});
 for(const dir of Piloto.dirs)for(let i=0;i<68;i++){
   const {opt,p,frame}=take(1,dir,i,0);
   const arm=opt.costume.armArt;
   function pixels(hide){
     const costume={...opt.costume,armArt(c,l,...args){if(l.s!==hide)arm(c,l,...args)}};
     ctx.clearRect(0,0,160,144);
     Oficina.paint(ctx,null,{...opt,costume},frame,'all',p);
     return new Uint32Array(ctx.getImageData(0,0,160,144).data.buffer);
   }
   const all=pixels(0);
   const count=side=>pixels(side).reduce((n,v,k)=>n+(v!==all[k]),0);
   rows.push({dir,i,action:opt.action,bow:count(-1),string:count(1)});
 }
 return rows;
};
globalThis.fidelidadeNpcs=async (load,dupla,s)=>{
 const canvas=()=>{const cv=document.createElement('canvas');cv.width=480;cv.height=432;
   const g=cv.getContext('2d',{willReadFrequently:true});g.scale(3,3);return g};
 const g=canvas();
 function pixels({opt,p,frame},layer){
   g.clearRect(0,0,160,144);Oficina.paint(g,null,opt,frame,layer,p);
   const data=g.getImageData(0,0,480,432).data;
   let l=480,t=432,r=0,b=0;
   for(let j=3;j<data.length;j+=4)if(data[j]){
     const i=j>>2,x=i%480,y=Math.floor(i/480);
     l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b);
   }
   if(l<=0||t<=0||r>=479||b>=431||r<=l||b<=t)throw Error('Recorte vazio ou cortado');
   return g.getImageData(l,t,r-l+1,b-t+1);
 }
 const rows=[];
 for(const [mode,len] of Object.entries({andar:20,trabalho:32,luta:68,guarda:12})){
   const take=await tomadaNpcs(load,dupla,s,mode);
   for(const dir of Piloto.dirs)for(let j=0;j<4;j+=2){
     for(const layer of ['rosto','roupa','pernas']){
     const row={layer,actor:j?'Brumdar':'Sael',mode,dir,frames:len,changed:0,maxDelta:0,minAreaRatio:Infinity,maxAreaRatio:0};
     for(let i=0;i<len;i++){
       const before=pixels(take(j,dir,i,i*70/len),layer),after=pixels(take(j+1,dir,i,i*70/len),layer);
       const delta=Math.max(Math.abs(before.width-after.width),Math.abs(before.height-after.height));
       const ratio=after.width*after.height/(before.width*before.height);
       row.minAreaRatio=Math.min(row.minAreaRatio,ratio);
       row.maxAreaRatio=Math.max(row.maxAreaRatio,ratio);
       row.maxDelta=Math.max(row.maxDelta,delta);
       if(delta||before.data.some((v,k)=>v!==after.data[k]))row.changed++;
     }
     rows.push(row);
     }
   }
 }
 return rows;
};

// Testar as duas silhuetas antes da pintura do rosto. O teste do quadro
// composto sozinho deixa passar um cabo escondido por baixo da barba.
globalThis.impactos=(npc,pair,take)=>{
 const cv=document.createElement('canvas');cv.width=480;cv.height=432;
 const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.scale(3,3);
 const rows=[];
 // Renderizar cada braço por exclusão, incluindo a camada da ombreira.
 const small=document.createElement('canvas');small.width=160;small.height=144;
 const g=small.getContext('2d',{willReadFrequently:true});
 function armPixels(opt,p,frame){
   const c=opt.costume;
   function draw(hide){
     const costume={...c,armArt(ctx,l,...args){if(l.s!==hide)c.armArt(ctx,l,...args)},
       draw(slot,pose,art){
         const body=slot==='maos'?{...pose,limbs:pose.limbs.filter(l=>l.s!==hide)}:pose;
         c.draw?.(slot,body,art);
       }};
     g.clearRect(0,0,160,144);
     Oficina.paint(g,null,{...opt,costume},frame,'all',p);
     return new Uint32Array(g.getImageData(0,0,160,144).data.buffer);
   }
   const all=draw(0);
   const columns=new Set();
   const arms=[-1,1].map(s=>draw(s).reduce((n,v,k)=>{
     if(v===all[k])return n;
     const x=k%160-80-p.chest[0],y=Math.floor(k/160)-104-p.chest[1];
     if(s===1&&x>=-5&&x<=12&&y>=-16&&y<=13)columns.add(x);
     return n+1;
   },0));
   return {arms,forearm:columns.size};
 }
 for(const [cat,actor,ids] of [[npc,'npc_brumdar',['weapon_hammer_bromecian','weapon_axe_steel']],[pair,'gurd',['weapon_hammer_steel','weapon_axe_steel']]]){
  for(const id of ids)for(const dir of Piloto.dirs)for(const action of ['light','heavy']){
   const c=cat.list.find(r=>r.kind==='arma'&&r.actor===actor&&r.id===id&&r.action===action);
   for(let i=0;i<c.frames;i++){
    const {opt,p,frame}=cat.pose(c,dir,i);
    const [x,y]=opt.headCenter(p);
    function pixels(layer){
     ctx.clearRect(0,0,160,144);Oficina.paint(ctx,null,layer==='instrumento'?{...opt,level:0}:opt,frame,layer,p);
     return ctx.getImageData(Math.floor(3*(80+x-26)),Math.floor(3*(104+y-26)),156,156).data;
    }
    const h=pixels('rosto'),m=pixels('instrumento');
    let overlap=0,area=0,first;
    for(let j=3;j<h.length;j+=4)if(h[j]>=128){area++;if(m[j]>=128){overlap++;first??=[Math.floor((j>>2)%156/3)-26,Math.floor((j>>2)/468)-26]}}
    if(area<1000)throw Error('Máscara ausente');
    const len=Piloto.weaponLength(Mostruario.slots.weapons[id])+(opt.stance.gripEnd||0);
    const tip=[0,1,2].map(k=>p.limbs[1].hand[k]-p.chest[k]+len*p.blade[k]);
    const contact=Math.abs(i-Math.round((c.frames-1)*(action==='heavy'?.68:.56)))<=1;
    const crown=y-p.chest[1]-26+Math.floor(h.findIndex((v,j)=>j%4===3&&v>=128)/624)/3;
    const clearance=crown-tip[1];
    const {arms,forearm}=dir==='down'||dir==='up'?armPixels(opt,p,frame):{};
    const apex=i===(action==='heavy'?14:6);
    const miss=dir==='up'&&(
      (contact&&(-tip[2]<len*.8||tip[1]>-5||Math.abs(tip[0])>-tip[2]*.72))||
      (apex&&(clearance<8||Math.abs(tip[0])>17||p.blade[1]>-.9)));
    rows.push({actor,id,dir,action,i,overlap,first,miss,tip,contact,clearance,arms,forearm,hand:p.limbs[1].hand.map((v,k)=>v-p.chest[k]),head:p.head.map((v,k)=>v-p.chest[k])});
   }
  }
 }
 for(const dir of Piloto.dirs)for(let i=0;i<68;i++){
   const {p}=take(1,dir,i,0),[a,b]=p.limbs;
   const lane=l=>l.hand[0]-p.chest[0];
   const twist=dir==='upleft'&&p.raised>.7&&(lane(b)<-3||b.elbow[0]<b.hand[0]+3||a.hand[0]>a.elbow[0]);
   rows.push({actor:'sael',dir,i,twist,raised:p.raised,arms:p.limbs.map(l=>[l.shoulder,l.elbow,l.hand].map(pt=>pt.slice(0,2).map((v,k)=>v-p.chest[k])))});
 }
 return rows;
};
