// Cenários independentes por modelo. O inventário é consultado sem gravar no save.
globalThis.catalogoDupla=(s,b,skin,elenco=null)=>{
 const atores=elenco||{hero:null,gurd:b};
 const {weapons,armor,shield}=Mostruario.slots;
 const aliases={}, shields=new Set(Object.keys(shield));
 for(const k of Object.keys(AventuraDados.items)){
   const model=ForjaJogo.model(k);
   if(!model||!['weapons','shield','armor'].includes(model.group))continue;
   if(model.group==='shield')shields.add(model.id);
   if(k!==model.id)aliases[k]=model.id;
 }
 const list=[],dirs=Piloto.dirs;
 function load(actor,id,armorId,shieldId,dir,action){
   const aliado=atores[actor],shovel=id==='weapon_tool_shovel';
   const worn={...s.adv.worn,armor:armorId,shield:shieldId};
   const gear=aliado&&{...aliado.gear,id:shovel?aliado.defaults.id:id,armor:armorId||aliado.defaults.armor,shield:shieldId||''};
   const opt=aliado?GrupoCampanha.equipped(null,{...aliado,gear},dir,action,null):HeroiEquipado.look({...s.adv,worn},{id,dir});
   Object.assign(opt,{action,carry:'hand',inHand:true,hideStarter:false});
   if(shovel){opt.inHand=false;opt.id=id;opt.shovel=true;opt.empty=true;opt.hideStarter=true}
   if(armorId&&opt.suit!==armor[armorId].style)throw Error('Armadura divergente '+armorId);
   if(shieldId&&!opt.shield)throw Error('Escudo ausente '+shieldId);
   return opt;
 }
 function add(actor,kind,key,id,action,n,armorId='',shieldId=''){
   list.push({actor,kind,id:key,action,frames:n||Piloto.frames(action,id),armorId,shieldId,pose(dir,i){
    const opt=load(actor,id,armorId,shieldId,dir,action);
    let frame=i;
    if(opt.shovel)frame=HeroiEquipado.motion(opt,{action:'sword',dir,age:i*.6/n,recovery:.6,remaining:.6-i*.6/n});
    return {opt,frame};
   }});
 }
 for(const actor of Object.keys(atores)){
   for(const [id,model] of Object.entries(weapons)){
     const ranged=['bow','crossbow'].includes(model.family);
     for(const action of ['idle','walk','draw',...(ranged?['aim','shot']:['light','heavy','guard']),'store'])add(actor,'arma',id,id,action);
   }
   add(actor,'arma','weapon_tool_shovel','weapon_tool_shovel','shovel',18);
   for(const key of shields)for(const action of ['walk','guard','light','heavy'])add(actor,'escudo',key,'weapon_sword_iron',action,0,'',key);
   for(const key of Object.keys(armor))for(const action of ['idle','walk','light'])add(actor,'armadura',key,actor==='hero'?'weapon_sword_iron':'weapon_hammer_steel',action,0,key);
 }
 for(const c of globalThis.casosHabilidades?.(s,b,elenco)||[])list.push({...c,kind:'habilidade',action:c.id});
 function pose(c,dir,i){
   const {opt,frame}=c.pose(dir,i);
   skin(opt,elenco?atores[c.actor]:c.actor==='gurd',!!c.armorId);
   const p=Piloto.pose(opt,frame);
   return {opt,p,frame};
 }
 const canvas=()=>{const cv=document.createElement('canvas');cv.width=160;cv.height=144;return cv.getContext('2d',{willReadFrequently:true})};
 const head=canvas(),item=canvas(),body=canvas();
 function audit(index){
   const c=list[index],cases=[];
   for(const dir of dirs){
    const row={actor:c.actor,kind:c.kind,id:c.id,action:c.action,dir,frames:c.frames,touch:0,core:0,max:0,peak:-1,gap:0,arm:0,shield:0,empty:0,visible:0};
    for(let i=0;i<c.frames;i++){
     const {opt,p,frame}=pose(c,dir,i);
     const [x,y]=opt.headCenter(p);
     const radius=globalThis.atlasNpcs?25:16,width=2*radius;
     const box=[Math.round(80+x)-radius,Math.round(104+y)-radius,width,width];
     if(![x,y,frame,...p.blade,...p.limbs.flatMap(l=>[...l.shoulder,...l.elbow,...l.hand,...l.foot])].every(Number.isFinite))throw Error('Pose inválida '+JSON.stringify(row));
     const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
     for(const l of p.limbs)row.arm=Math.max(row.arm,Math.abs(dist(l.wrist,l.joint)-10),Math.abs(dist(l.socket,l.joint)-10));
     if(c.actor==='hero'&&c.id==='weapon_sword_iron'&&dir==='downleft'&&c.action==='light'&&i===10){
       const {shoulder,hand}=p.limbs[0];
       if(Math.abs(hand[0]-shoulder[0])>9||hand[1]-shoulder[1]<13)throw Error('Braço livre esticado no sudoeste');
     }
     if(p.joined)row.gap=Math.max(row.gap,Math.abs(dist(p.limbs[0].wrist,p.limbs[1].wrist)-p.gripDistance));
     head.clearRect(0,0,160,144);item.clearRect(0,0,160,144);
     Oficina.paint(head,null,opt,frame,'rosto',p);
     Oficina.paint(item,null,opt,frame,'instrumento',p);
     const h=head.getImageData(...box).data,m=item.getImageData(...box).data;
     let hits=0,central=false,area=0;
     for(let k=0;k<width*width;k++)if(h[k*4+3]>=128){
       area++;
       if(m[k*4+3]>=128){hits++;if(((k%width)-radius)**2+(Math.floor(k/width)-radius)**2<64)central=true}
     }
     if(area<120)throw Error('Sem cabeça '+JSON.stringify(row));
     if(hits)row.touch++;
     if(central)row.core++;
     if(hits>row.max){row.max=hits;row.peak=i}
     if(opt.shield){
       if(!p.buckler)throw Error('Sem encaixe '+JSON.stringify(row));
       item.clearRect(0,0,160,144);Oficina.paint(item,null,opt,frame,'escudo',p);
       const shield=item.getImageData(...box).data;
       for(let j=3;j<h.length;j+=4)if(h[j]>=128&&shield[j]>=128){row.shield++;break}
     }
     {
       body.clearRect(0,0,160,144);Oficina.paint(body,null,opt,frame,'all',p);
       const final=body.getImageData(...box).data;
       if(!final.some((v,j)=>j%4===3&&v>128))row.empty++;
       for(let j=0;j<h.length;j+=4)if(h[j+3]===255&&
         (h[j]!==final[j]||h[j+1]!==final[j+1]||h[j+2]!==final[j+2])){row.visible++;break}
     }
    }
    cases.push(row);
   }
   return cases;
 }
 return {list,aliases,audit,pose};
};
