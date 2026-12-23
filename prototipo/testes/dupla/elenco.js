// O mapa fornece o chão, a projeção e a textura da partida. Repetimos a mesma
// posição em oito rumos para comparar o equipamento, sem acionar IA ou dano.
globalThis.montarElenco=({s,a,floor,world,canvas,draw,advance})=>{
 const G=GrupoCampanha,{slots}=Mostruario,keys=[...Grimorio.kits.keys()];
 let width=192,height=176;
 const frame=document.createElement('canvas'),tile=document.createElement('canvas');
 frame.width=4*width;frame.height=2*height;tile.width=width;tile.height=height;
 const panel=frame.getContext('2d'),c=tile.getContext('2d',{willReadFrequently:true}),bg=document.createElement('canvas');
 bg.width=width;bg.height=height;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 world.zoomBy(4);floor.enemies=[];floor.nodes=[];floor.sites=[];a.target=null;
 floor.terrain={...floor.terrain,mine:{...floor.terrain.mine,rows:Array(64).fill('.'.repeat(96))},formations:[]};
 let m,gear,shot,entry,setup,expected;
 const paint=Oficina.paint;
 Oficina.paint=function(ctx,base,opt,f,...args){
   if(expected){
     const {key,dir,g}=expected;
     check(opt.rigKey===key&&opt.dir===dir&&opt.id===g.id&&!!opt.shield===!!g.shield,'Render incorreto '+key+' '+dir);
     if(g.armor!==gear[0].armor)check(opt.suit===slots.armor[g.armor].style,'Traje oculto '+key);
     if(entry.atlas){
       const own=g.armor===gear[0].armor;
       check(own?opt.costume?.atlasIndividual===key.slice(4):!opt.costume?.atlasIndividual&&opt.armorVariant===slots.armor[g.armor].variant,'Atlas ou variante incorreta '+key+' '+dir);
       entry.vistas[shot][dir]=(entry.vistas[shot][dir]||0)+1;
     }
     check(opt.portrait&&args[1]?.limbs?.length===2,'Identidade ausente '+key);
     expected=null;
   }
   return paint.call(this,ctx,base,opt,f,...args);
 };
 const order=[0,7,6,5,4,3,2,1];
 const change=(key,g)=>{
   check(G.equip(s.village,key,g),'Equipamento recusado '+JSON.stringify(g));
   m=G.members(s)[0];m.arriving=false;m.x=s.x-125/PisoCaverna.width;m.y=s.y;
   check(m.gear.id===g.id&&m.gear.armor===g.armor&&m.gear.shield===g.shield,'Troca perdida '+key);
 };
 async function prepare(key){
   const actor=G.create(key),base={...actor.defaults};
   s.village.party=[key];(s.village.companions??={})[key]=true;
   gear=[base,{...base,id:'weapon_sword_steel',armor:'item_armor_heavy_steel',shield:'item_shield_tower_steel',cape:'cape_2',element:''},
     {...base,id:'weapon_sword_blackstone',armor:'item_armor_medium_iron',shield:'',cape:'cape_5',element:''},
     {...base,id:'weapon_bow_steel',armor:'item_armor_light_leather',shield:'',cape:'',element:''}];
   if(Piloto.profile(base.id).family==='bow')gear[3].id='weapon_crossbow_steel';
   const alternates=['dagger_mithril','axe_steel','mace_steel','flail_iron','spear_steel','hammer_steel','staff_oak','wand_fire'];
   gear.push({...base,id:'weapon_'+alternates[keys.indexOf(key)%alternates.length],armor:'item_armor_robe_arcane',shield:'',cape:'',element:'frost'});
   const atlas=!['npc_gurd','npc_brumdar','npc_sael'].includes(key);
   width=atlas?256:192;height=atlas?240:176;
   frame.width=4*width;frame.height=2*height;tile.width=bg.width=width;tile.height=bg.height=height;
   if(atlas){
     if(base.armor===gear[1].armor)gear[1].armor='item_armor_heavy_blackstone';
     if(base.armor===gear[3].armor)gear[3].armor='item_armor_light_studded';
     check(new Set(gear.map(g=>g.armor)).size===5,'Conjunto repetido '+key);
   }
   change(key,base);
   const original=G.draw;
   setup=null;
   G.draw=(ctx,unit,x,y,scale,img)=>{
     if(unit!==m)return;
     const sheet=img('arte/habitantes/'+key+'.png');
     if(!sheet?.naturalWidth)return;
     const tr=ctx.getTransform(),p=tr.transformPoint({x,y});
     setup={x,y,scale,img,sheet,tr,p};
   };
   try{
     for(let i=0;i<80&&!setup;i++){advance(100);draw();if(!setup)await new Promise(ok=>setTimeout(ok,50))}
   }finally{G.draw=original}
   check(setup,'Textura ausente '+key);
   const {sheet,p,tr}=setup;
   const left=Math.round(p.x)-width/2,top=Math.round(p.y)-(atlas?156:128);
   check(left>=0&&top>=0&&left+width<=canvas.width&&top+height<=canvas.height,'Fora da câmera '+key);
   bg.getContext('2d').drawImage(canvas,left,top,width,height,0,0,width,height);
   tr.e-=left;tr.f-=top;
   actor.views=Piloto.dirs.map(dir=>ElencoArticulado.companion(key,dir,sheet));
   let cases=0;
   const inspect=(g,actions)=>{
     check(G.valid(g),'Inválido '+key+' '+JSON.stringify(g));
     actor.gear=g;
     for(const dir of Piloto.dirs)for(const action of actions){
       const o=G.equipped(null,actor,dir,action,null);
       const face=o.portrait;
       aplicarRigCompanheiro(o,actor,g.armor!==base.armor);
       check(o.rigKey===key&&o.id===g.id&&!!o.shield===!!g.shield,'Montagem '+key+' '+dir);
       if(!['npc_sael','npc_gurd','npc_brumdar'].includes(key))check(face===o.portrait,'Retrato trocado '+key);
       if(g.armor!==base.armor)check(o.suit===slots.armor[g.armor].style,'Armadura '+key);
       const n=Piloto.frames(action,g.id);
       for(const i of [0,Math.floor(n*.32),Math.floor(n*.67),n-1]){
         const pose=Piloto.pose(o,i);
         check([pose.head,pose.chest,pose.blade,...pose.limbs.flatMap(l=>[l.hand,l.elbow,l.shoulder])].flat().every(Number.isFinite),key+' '+action+' '+g.id);
       }
       cases++;
     }
   };
   for(const id of Object.keys(slots.weapons))inspect({...base,id,shield:''},Piloto.profile(id).family==='bow'?['aim','shot']:['light','heavy']);
   for(const armor of Object.keys(slots.armor))inspect({...base,armor},['idle','walk']);
   for(const shield of Object.keys(slots.shield))inspect({...gear[1],shield},['guard','light']);
   for(const cape of Object.keys(slots.cape))inspect({...base,cape},['walk']);
   check(!G.valid({...gear[2],shield:gear[1].shield}),'Escudo com espadão');
   entry={key,name:actor.fullName,gear,cases,atlas,width,height,bordas:[],frames:atlas?192:160,vistas:Array.from({length:6},()=>({}))};
   setup.fundo=new Uint32Array(bg.getContext('2d').getImageData(0,0,width,height).data.buffer);
   shot=-1;
   return entry;
 }
 function record(first){
   const strip=document.createElement('canvas');strip.width=frame.width*2;strip.height=frame.height*4;
   const output=strip.getContext('2d'),{tr,x,y,scale,img}=setup;
   for(let j=0;j<8;j++){
     const i=first+j,segment=Math.floor(i/32),slot=segment%5,f=i%32;
     if(segment!==shot){change(entry.key,gear[slot]);shot=segment}
     const ranged=Piloto.profile(m.gear.id).family==='bow';
     const action=slot===0?(ranged?'shot':'light'):slot===1?'light':slot===3?'shot':'heavy';
     const time=(i%160)/20;
     m.walk=f<6||f>=30;m.stride=(i%160)*2;m.lastCombat=time;
     m.attack=m.walk||f<8?null:{action,start:time-(f-8)/21,end:time+(29-f)/21,ranged,impact:time+(25-f)/20};
     for(const [col,d] of order.entries()){
       m.dir=d;
       if(m.attack){m.attack.x=m.x+80*Math.cos(d*Math.PI/4)/PisoCaverna.width;m.attack.y=m.y+80*Math.sin(d*Math.PI/4)/PisoCaverna.height;}
       c.resetTransform();c.drawImage(bg,0,0);c.setTransform(tr);
       // Margem para a ponta e o brilho sem reduzir a escala ou mover a câmera no meio do golpe.
       if(entry.atlas)c.setTransform(tr.a,tr.b,tr.c,tr.d,tr.e-Math.round(16*Math.cos(d*Math.PI/4)),tr.f-Math.round(10*Math.sin(d*Math.PI/4)));
       if(m.actor)m.actor.trails.clear();
       expected={key:m.key,dir:Piloto.dirs[d],g:gear[slot]};
       G.draw(c,m,x,y,scale,img,time);
       check(!expected,'Sem desenho '+m.key);
       if(entry.atlas){
         const px=new Uint32Array(c.getImageData(0,0,width,height).data.buffer);
         const edge=(k)=>px[k]!==setup.fundo[k];
         let cut='';
         for(let t=0;t<3;t++){
           for(let j=0;j<width;j++){
             if(edge(t*width+j))cut='topo';
             if(edge((height-1-t)*width+j))cut='base';
           }
           for(let j=0;j<height;j++){
             if(edge(j*width+t))cut='esquerda';
             if(edge((j+1)*width-1-t))cut='direita';
           }
         }
         if(cut)entry.bordas.push([i,col,cut]);
       }
       panel.drawImage(tile,(col%4)*width,Math.floor(col/4)*height);
     }
     output.drawImage(frame,(j%2)*frame.width,Math.floor(j/2)*frame.height);
   }
   return strip.toDataURL().split(',')[1];
 }
 function audit(){
   if(entry.atlas)for(const views of entry.vistas)check(Piloto.dirs.every(d=>views[d]===32),'Cobertura incompleta '+entry.key);
   return entry;
 }
 return {prepare,keys,record,audit};
};
