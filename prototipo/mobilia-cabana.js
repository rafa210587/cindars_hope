/* Térreo da cabana. Grade local medida da parede norte, com a porta como
   âncora entre obras. Apenas posições confirmadas pertencem à campanha. */
(()=>{
 'use strict';
 const wood='item_material_wood',copper='item_material_copper_ore';
 const catalog={
   chair:['Cadeira',25,3,1,1,'Sentar e levantar'],
   table:['Mesa',90,10,3,2,'Servir comida com uma cadeira ao lado'],
   chest:['Baú',60,7,2,1,'Acesso ao estoque compartilhado'],
   lamp:['Luminária',55,4,1,1,'Acender e apagar a luz'],
   wardrobe:['Armário',100,12,2,1,'Guardar e vestir um conjunto'],
   bed:['Cama restaurada',150,15,2,3,'Restaurar a cama e acordar aqui'],
   rug:['Tapete',45,0,3,2,'Piso livre para passagem'],
   art:['Quadro',75,0,1,1,'Parede norte']
 };
 const planta=()=>globalThis.PlantaCabana||require('./planta-cabana');
 const drafts=new WeakMap(),grid=s=>planta().grade(s);
 const ground=h=>h.items.filter(o=>o.room==='ground');
 const hasChest=s=>!!s.village.cabana?.legacy||!!s.village.home?.items.some(o=>o.room==='ground'&&o.kind==='chest');
 const size=o=>o.turn?[catalog[o.kind][4],catalog[o.kind][3]]:catalog[o.kind].slice(3,5);
 const solid=o=>!['art','rug'].includes(o.kind);
 const steps=[[0,1],[-1,0],[1,0],[0,-1]];
 const cell=(x,y)=>x+32*y;
 function around(o){
   const [w,h]=size(o),out=[];
   for(let c=o.c;c<o.c+w;c++)out.push([c,o.r+h],[c,o.r-1]);
   for(let r=o.r;r<o.r+h;r++)out.push([o.c-1,r],[o.c+w,r]);
   return out;
 }
 function covers(o,x,y){
   const [w,h]=size(o);
   return x>=o.c&&x<o.c+w&&y>=o.r&&y<o.r+h;
 }
 function hasTable(s){
   const all=ground(s.village.home);
   return all.some(o=>o.kind==='table'&&around(o).some(([x,y])=>all.some(a=>a.kind==='chair'&&a.c===x&&a.r===y)));
 }
 function check(g,items){
   if(!g)return null;
   const taken=new Set(g.blocked.map(([c,r])=>cell(c,r))),floor=new Set(),wall=new Set();
   for(const o of items){
     if(!o||!Object.hasOwn(catalog,o.kind)||o.kind==='bed'||![o.c,o.r].every(Number.isInteger)||
        (o.turn!==undefined&&(typeof o.turn!=='boolean'||o.turn&&!['table','rug','chair'].includes(o.kind)))||
        (o.on!==undefined&&(o.kind!=='lamp'||typeof o.on!=='boolean')))return null;
     const [w,h]=size(o),layer=o.kind==='art'?wall:o.kind==='rug'?floor:taken;
     if(o.c<0||o.r<0||o.c+w>g.w||o.r+h>g.h||['art','wardrobe'].includes(o.kind)&&o.r!==0)return null;
     if(o.kind==='art'&&items.some(a=>a.kind==='wardrobe'&&covers(a,o.c,0)))return null;
     for(let x=o.c;x<o.c+w;x++)for(let y=o.r;y<o.r+h;y++){
       const k=cell(x,y);if(layer.has(k)||!solid(o)&&taken.has(k)&&g.blocked.some(([c,r])=>c===x&&r===y))return null;
       layer.add(k);
     }
   }
   const free=(x,y)=>x>=0&&y>=0&&x<g.w&&y<g.h&&!taken.has(cell(x,y));
   if(!free(...g.door))return null;
   const queue=[g.door],reached=new Set([cell(...g.door)]);
   for(const [x,y] of queue)for(const [dx,dy] of steps){
     const a=x+dx,b=y+dy,k=cell(a,b);
     if(free(a,b)&&!reached.has(k)){reached.add(k);queue.push([a,b]);}
   }
   const access=([x,y])=>free(x,y)&&reached.has(cell(x,y));
   if(!g.targets.every(access))return null;
   const targets=new Map(),occupied=new Set(g.targets.map(([x,y])=>cell(x,y)));
   // As escolhas manuais reservam a célula antes de calcular os alvos automáticos.
   for(const o of items.filter(solid).sort((a,b)=>Number(a.use==null)-Number(b.use==null))){
     const point=around(o).find(([x,y],i)=>(o.use===undefined||o.use===i)&&access([x,y])&&!occupied.has(cell(x,y)));
     if(!point)return null;
     occupied.add(cell(...point));
     targets.set(o,point);
   }
   return {targets,access};
 }
 function plan(s,g,o){
   const items=ground(s.village.home),draft={...o};
   const bed=o.kind==='bed',index=items.indexOf(o.original);
   delete draft.original;
   if(!bed){
     if(o.original&&index<0)return;
     if(index>=0)items[index]=draft;else items.push(draft);
   }
   const choices=bed&&o.use===undefined?[2,0,8,9,6,7,4,5,1,3]:[o.use];
   const c=Math.floor((s.x*1500-g.x)/g.step),r=Math.floor((s.y*1000-g.y)/g.step);
   for(const use of choices){
     const q=bed?planta().comCama(g,{...draft,use}):g;
     const test=check(q,items);
     if(!test?.access([c,r]))continue;
     const point=bed?q.bed:test.targets.get(draft);
     if(bed)draft.use=use;
     return {draft,point};
   }
 }
 // A porta ancora o piso. Cabeceiras, quadros e armários acompanham a parede norte.
 function* candidates(g,o,atOrigin){
   const wall=['art','wardrobe'].includes(o.kind)||o.kind==='bed'&&!o.r;
   const [w,h]=size(o),spots=[];
   if(atOrigin)spots.push(o);
   else{
     for(let r=0;r<=(wall?0:g.h-h);r++)for(let c=0;c<=g.w-w;c++)
       if(c!==o.c||r!==o.r)spots.push({...o,c,r});
     const distance=p=>Math.abs(p.c-o.c)+Math.abs(p.r-o.r);
     spots.sort((a,b)=>distance(a)-distance(b));
   }
   for(const spot of spots){
     yield spot;
     if(spot.use!=null)for(let use=0;use<2*(w+h);use++)
       if(use!==spot.use)yield {...spot,use};
   }
 }
 function restore(s,changes=[]){
   const v=s.village,h=v.home,b=v.cabana;
   if(!b||b.legacy)return;
   let g=grid(s);if(!g)return;
   const [x,y]=g.door;
   const mudou=b.anchor&&(b.anchor[0]!==x||b.anchor[1]!==y);
   const shift=o=>({...o,c:o.c+x-b.anchor[0],r:['art','wardrobe'].includes(o.kind)||o.kind==='bed'&&!o.r?0:o.r+y-b.anchor[1]});
   const report=(o,p)=>{
     const name=o.kind==='bed'&&!b.restaurada?'Cama velha':catalog[o.kind][0];
     if(!p)changes.push(name+' → depósito');
     else{
       const moved=o.c!==p.c||o.r!==p.r,access=o.use!==p.use;
       if(moved||access)changes.push(name+' → coluna '+(p.c+1)+', linha '+(p.r+1)+(access?' · novo acesso':''));
     }
   };
   if(mudou&&b.bedPlace){
     const next=shift({kind:'bed',...b.bedPlace});
     delete b.bedPlace;
     const base=grid(s);
     bedSearch:for(const here of [true,false])for(const candidate of candidates(base,next,here)){
       if(check(planta().comCama(base,candidate),[])){
         const {c,r,use}=candidate;
         b.bedPlace={c,r,use};break bedSearch;
       }
     }
     g=grid(s);
     report(next,g.leito);
   }
   const instalar=g.stove&&!b.fogao;
   if(instalar&&s.scene==='farm'&&v.farmHouseDoor&&s.x*1500>=g.x+g.stove[0]*16-4&&
      s.x*1500<g.x+g.w*16&&s.y*1000>=g.y&&s.y*1000<g.y+18){
     s.x=(g.x+g.stove[0]*16+8)/1500;s.y=(g.y+g.stove[1]*16+8)/1000;
   }
   if(instalar)b.fogao=true;
   if(mudou||instalar&&!check(g,ground(h))){
     const proposed=h.items.map(o=>mudou&&o.room==='ground'?shift(o):o);
     const kept=proposed.map(o=>o.room==='ground'?null:o);
     const fits=(i,o)=>{
       kept[i]=o;
       if(check(g,kept.filter(p=>p?.room==='ground')))return true;
       kept[i]=null;return false;
     };
     // Reservar primeiro as posições válidas, inclusive os acessos escolhidos.
     proposed.forEach((o,i)=>{if(!kept[i])fits(i,o);});
     if(mudou)for(const here of [true,false])proposed.forEach((o,i)=>{
       if(!kept[i])for(const p of candidates(g,o,here))if(fits(i,p))break;
     });
     proposed.forEach((o,i)=>{
       if(!kept[i])h.stock[o.kind]=(h.stock[o.kind]||0)+1;
       report(o,kept[i]);
     });
     h.items=kept.filter(Boolean);h.revision++;drafts.delete(s);
     if(changes.length)b.aviso='Obra concluída · '+changes.join(' · ');
   }
   b.anchor=[x,y];
 }
 function project(s,id){
   const v=s.village,h=v.home,changes=[];
   const village={...v,homesBuilt:[...v.homesBuilt,id],cabana:{...v.cabana},
     home:{...h,items:h.items.slice(),stock:{...h.stock}}};
   const after={...s,village};
   restore(after,changes);
   return {after,changes};
 }
 function valid(v){
   const b=v.cabana,h=v.home;
   if(!Object.entries(h.stock).every(([k,n])=>Object.hasOwn(catalog,k)&&Number.isSafeInteger(n)&&n>=0))return false;
   if(!h.items.every(o=>o&&typeof o==='object'))return false;
   const items=ground(h);
   if(!b||b.legacy)return !items.length;
   if(b.anchor&&(!Array.isArray(b.anchor)||b.anchor.length!==2||!b.anchor.every(Number.isInteger)))return false;
   if(b.outfit&&(!b.outfit.worn||typeof b.outfit.worn!=='object'||Array.isArray(b.outfit.worn)||
     ![b.outfit.right,b.outfit.left,...Object.values(b.outfit.worn)].every(k=>k==null||typeof k==='string'&&/^[a-zA-Z0-9_]+$/.test(k))))return false;
   const g=grid({village:v});
   if(b.bedPlace!==undefined&&(!b.bedPlace||!planta().comCama(g,b.bedPlace)))return false;
   if(check(g,items))return true;
   // A planta anterior precisa passar na validação antes da migração em restore.
   return !!(g.stove&&b.fogao===undefined&&check({...g,
     blocked:g.blocked.filter(([c,r])=>r!==0||c!==g.stove[0]),
     targets:g.targets.filter(p=>p!==g.stove)},items));
 }
 function outfit(s){
   const a=s.adv;
   return {right:a.right??null,left:a.left??null,worn:{...a.worn}};
 }
 function equip(s,desired){
   const game=globalThis.Aventura,copy=JSON.parse(JSON.stringify(s)),a=copy.adv;
   if(!game||!desired||!a)return false;
   a.worn??={};
   a.left??=null;
   function act(key){
     const id='av:'+key;
     if(!game.actions(copy,'characterEquipment').some(row=>row.id===id&&!row.disabled))return false;
     game.act(copy,id);return true;
   }
   if(a.left!==desired.left&&a.left&&!act('unhand'))return false;
   if(a.right!==desired.right&&!act('right:'+desired.right))return false;
   if(desired.left&&a.left!==desired.left&&!act('left:'+desired.left))return false;
   for(const slot of Object.keys(a.worn))if(!desired.worn[slot]&&!act('takeOff:'+slot))return false;
   for(const [slot,id] of Object.entries(desired.worn))if(a.worn[slot]!==id&&!act((slot==='ring2'?'wear2:':'wear:')+id))return false;
   if(a.right!==desired.right||a.left!==desired.left||Object.entries(desired.worn).some(([k,id])=>a.worn[k]!==id))return false;
   if(globalThis.Mochila&&!Mochila.sync(copy))return false;
   Object.assign(s,copy);return true;
 }
 function actions(s,mode){
   const v=s.village,h=v.home,b=v.cabana,out=[];
   const add=(id,label,detail,disabled,fn)=>{
     let used=false;
     out.push({id:'mob:'+mode+':'+id,label,detail,disabled,run(){
       if(disabled||used)return disabled||'Ação já realizada.';
       used=true;
       return fn();
     }});
   };
   if(mode==='wardrobe'){
     add('remember','Guardar conjunto atual','Memoriza o equipamento em uso.',s.adv?'':'Equipamento indisponível.',()=>{
       b.outfit=outfit(s);return 'Conjunto memorizado.';
     });
     add('equip','Vestir conjunto','Usa apenas peças disponíveis.',b.outfit?'':'Guarde um conjunto primeiro.',()=>
       equip(s,b.outfit)?'Conjunto vestido.':'Faltam peças disponíveis ou espaço na mochila.');
     return out;
   }
   if(mode==='buy'||mode==='craft'){
     const craft=mode==='craft';
     for(const [kind,[title,cost,n,w,d,use]] of Object.entries(catalog)){
       if((craft&&!n)||(b.legacy&&['chest','bed','wardrobe'].includes(kind)))continue;
       const disabled=()=>kind==='bed'&&(b.restaurada||h.stock.bed)?'Cama já adquirida.':craft?
         (s.bag[wood]||0)<n?'Faltam madeiras.':kind==='lamp'&&!s.bag[copper]?'Falta minério de cobre.':'':s.gold<cost?'Falta ouro.':'';
       const price=craft?n+' madeiras'+(kind==='lamp'?' + 1 minério de cobre':''):cost+' ouro';
       add(kind,title+' · '+price,w+' × '+d+' · '+use+' · depósito '+(h.stock[kind]||0),disabled(),()=>{
         const reason=disabled();if(reason)return reason;
         if(craft){
           const p=globalThis.Procedencia||require('./procedencia');
           p.reconcile(s);
           for(const [id,qty] of [[wood,n],...(kind==='lamp'?[[copper,1]]:[])]){
             p.take(s,'bag',id,qty);if(!(s.bag[id]-=qty))delete s.bag[id];
           }
         }else s.gold-=cost;
         h.stock[kind]=(h.stock[kind]||0)+1;
         return 'No depósito da casa · '+title;
       });
     }
     return out;
   }
   const g=grid(s);if(!g)return out;
   const draft=drafts.get(s);
   if(draft){
     const [w,d]=size(draft),ok=plan(s,g,draft),moving=draft.kind==='bed'||draft.original;
     add('place',(moving?'Mover · ':'Instalar · ')+(draft.kind==='bed'&&!b.restaurada?'Cama velha':catalog[draft.kind][0]),'Coluna '+(draft.c+1)+' · linha '+(draft.r+1),ok?'':'Deixe livres as passagens, os postos e seus pés.',()=>{
       const next=plan(s,grid(s),draft);
       if(drafts.get(s)!==draft||!next||!moving&&!h.stock[draft.kind])return 'Posição indisponível.';
       if(draft.kind==='bed')b.bedPlace={c:draft.c,r:draft.r,use:next.draft.use};
       else if(draft.original)h.items[h.items.indexOf(draft.original)]=next.draft;
       else{h.stock[draft.kind]--;h.items.push(next.draft);}
       h.revision++;drafts.delete(s);
       return moving?'Móvel reposicionado.':'Móvel instalado.';
     });
     steps.forEach(([dx,dy],i)=>{
       const x=draft.c+dx,y=draft.r+dy;
       add(i,['↓ Abaixo','← Esquerda','→ Direita','↑ Acima'][i],'Mover uma célula',x<0||y<0||x+w>g.w||y+d>g.h?'Limite do cômodo.':'',()=>{draft.c=x;draft.r=y;delete draft.use;return 'Posição atualizada.';});
     });
     if(['table','rug','chair'].includes(draft.kind))add('turn','Girar','Alternar orientação.','',()=>{
       delete draft.use;draft.turn=!draft.turn;draft.c=Math.min(draft.c,g.w-d);draft.r=Math.min(draft.r,g.h-w);return 'Orientação alterada.';
     });
     if(solid(draft)){
       const spots=around(draft),start=ok?.point?spots.findIndex(([x,y])=>x===ok.point[0]&&y===ok.point[1]):-1;
       let next;
       for(let i=1;i<spots.length;i++){
         const use=(start+i)%spots.length;
         if(plan(s,g,{...draft,use})){next=use;break;}
       }
       add('use','Mudar ponto de uso',ok?'Usar na coluna '+(ok.point[0]+1)+' · linha '+(ok.point[1]+1):'Escolha uma posição livre.',
         next===undefined?'Sem outra passagem disponível.':'',()=>{draft.use=next;return 'Ponto de uso atualizado.';});
     }
     add('cancel','Cancelar',moving?'Manter no lugar anterior.':'Manter a peça no depósito.','',()=>{drafts.delete(s);return 'Instalação cancelada.';});
     return out;
   }
   for(const [kind,n] of Object.entries(h.stock))if(n>0){
     const [title,,,,,use]=catalog[kind];
     add(kind,title+' × '+n,use,'',()=>{
       if(!h.stock[kind])return 'Depósito vazio.';
       if(kind==='bed'){h.stock.bed--;b.restaurada=true;h.bedId='ground';h.revision++;return 'Cama restaurada. Você acordará aqui.';}
       const o={kind,room:'ground',c:0,r:0};
       // Priorizar a lateral livre da cama, sem esconder a almofada no primeiro dia.
       const columns=Array.from({length:g.w},(_,i)=>(i+g.door[0])%g.w);
       outer:for(let y=0;y<g.h;y++)for(const x of columns){
         o.c=x;o.r=y;
         if(plan(s,g,o))break outer;
       }
       if(!plan(s,g,o))o.c=o.r=0;
       drafts.set(s,o);return 'Escolha o lugar e confirme.';
     });
   }
   add('move:bed','Mover · '+(b.restaurada?'Cama restaurada':'Cama velha'),'Escolher posição e lado de acesso.','',()=>{
     drafts.set(s,{kind:'bed',...g.leito});return 'Escolha o lugar da cama.';
   });
   h.items.forEach((o,i)=>{
     if(o.room!=='ground')return;
     add('move:'+i,'Mover · '+catalog[o.kind][0],'Coluna '+(o.c+1)+' · linha '+(o.r+1),'',()=>{
       drafts.set(s,{...o,original:o});return 'Escolha o lugar e confirme.';
     });
     add('store:'+i,'Guardar · '+catalog[o.kind][0],'Coluna '+(o.c+1)+' · linha '+(o.r+1),'',()=>{
       if(h.items[i]!==o)return 'Peça já guardada.';
       h.items.splice(i,1);h.stock[o.kind]=(h.stock[o.kind]||0)+1;h.revision++;return 'Peça guardada no depósito.';
     });
   });
   if(!out.length)add('empty','Depósito vazio','Compre na oficina de Nimble ou fabrique na bancada.','Sem móveis guardados.');
   return out;
 }
 function apontar(s,canvas,e){
   const d=drafts.get(s),g=grid(s);if(!g)return false;
   const rect=canvas.getBoundingClientRect();
   if(!d){
     const x=Math.floor((e.clientX-rect.left)*g.w/rect.width),y=Math.floor((e.clientY-rect.top)*g.h/rect.height);
     const bed={kind:'bed',...g.leito};
     if(covers(bed,x,y))drafts.set(s,bed);
     else{
       const original=ground(s.village.home).sort((a,b)=>+solid(b)-+solid(a)).find(o=>covers(o,x,y));
       if(!original)return false;
       drafts.set(s,{...original,original});
     }
     return true;
   }
   const [w,h]=size(d);
   delete d.use;
   d.c=Math.max(0,Math.min(g.w-w,Math.floor((e.clientX-rect.left)*g.w/rect.width)));
   d.r=Math.max(0,Math.min(g.h-h,Math.floor((e.clientY-rect.top)*g.h/rect.height)));
   return true;
 }
 function preview(s,canvas,building=false){
   const g=grid(s);if(!g)return;
   const z=40,d=!building&&drafts.get(s);
   canvas.width=g.w*z;canvas.height=g.h*z;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.fillStyle='#39232a';ctx.fillRect(0,0,canvas.width,canvas.height);
   const tile=(x,y,w,h,col)=>{
     ctx.fillStyle=col;ctx.fillRect(x*z+1,y*z+1,w*z-2,h*z-2);
   };
   for(let c=0;c<g.w;c++)for(let r=0;r<g.h;r++)tile(c,r,1,1,'#99623f');
   const bed=d?.kind==='bed',next=d&&plan(s,g,d);
   for(const p of g.targets)if(!bed||p!==g.bed)tile(...p,1,1,'#47745d');
   for(const [c,r] of g.blocked.slice(6))tile(c,r,1,1,'#503237');
   const all=ground(s.village.home).filter(o=>o!==d?.original).sort((a,b)=>+solid(a)-+solid(b));
   if(!bed)all.push({kind:'bed',...g.leito});
   for(const o of d?[...all,d]:all){
     const [w,h]=size(o);
     tile(o.c,o.r,w,h,o===d?(next?'#3b955f':'#a03036'):'#6a4937');
     const scale=Math.min((z*h-5)/heights[o.kind],(z*w-5)/(w*16+5));
     ctx.save();ctx.translate((o.c+w/2)*z,(o.r+h)*z-3);ctx.scale(scale,scale);
     if(o.kind==='bed')planta().cama(ctx,-16,0,s.village.cabana.restaurada);
     else art(ctx,s,o,false);
     ctx.restore();
   }
   const points=building?[g.bed,...check(g,ground(s.village.home)).targets.values()]:next?.point?[next.point]:[];
   for(const [c,r] of points){
     ctx.save();ctx.translate((c+.5)*z,(r+.5)*z);ctx.rotate(Math.PI/4);
     ctx.fillStyle='#382318';ctx.fillRect(-10,-10,20,20);
     ctx.fillStyle='#ffe291';ctx.fillRect(-8,-8,16,16);ctx.restore();
   }
   if(building)return;
   const x=s.x*1500-g.x,y=s.y*1000-g.y;
   ctx.fillStyle='#fff7bf';ctx.beginPath();ctx.arc(x/g.step*z,y/g.step*z,4,0,Math.PI*2);ctx.fill();
 }
 function toggle(s,index){
   const o=s.village.home.items[index];
   if(o?.kind!=='lamp'||o.room!=='ground')return 'Luminária indisponível.';
   o.on=!o.on;return o.on?'Luz acesa.':'Luz apagada.';
 }
 const heights={chair:29,table:46,chest:28,lamp:29,wardrobe:49,bed:48,rug:48,art:18};
 function miniatura(s,id,canvas){
   if(!Object.hasOwn(catalog,id))return;
   canvas.width=canvas.height=72;
   const ctx=canvas.getContext('2d'),w=catalog[id][3]*16,h=heights[id];
   const scale=Math.min(2.5,64/Math.max(w,h));
   ctx.imageSmoothingEnabled=false;
   ctx.save();ctx.translate(36,36+Math.round(h*scale/2));ctx.scale(scale,scale);
   if(id==='bed')globalThis.PlantaCabana.cama?.(ctx,-16,0,true);
   else art(ctx,s,{kind:id,on:true},false);
   ctx.restore();
 }
 function bloqueado(s,x,y){
   const g=grid(s);if(!g)return false;
   const u=x-g.x,v=y-g.y;
   return s.village.home?.items.some(o=>{
     if(o.room!=='ground'||!solid(o))return false;
     const [w,h]=size(o);
     return u>o.c*g.step-3&&u<(o.c+w)*g.step+3&&v>o.r*g.step-1&&v<(o.r+h)*g.step+1;
   });
 }
 function alvos(s){
   const g=grid(s),h=s.village.home;
   if(!g||!h)return [];
   const result=check(g,ground(h));if(!result)return [];
   const spots=[];
   for(const [o,[c,r]] of result.targets){
     const area={lamp:'cabLamp',table:'domestic',wardrobe:'cabWardrobe',chair:'seat',chest:'chest'}[o.kind];
     const label={lamp:o.on?'Apagar luz':'Acender luz',table:'Servir à mesa',wardrobe:'Armário · conjuntos',chair:'Sentar',chest:'Baú da casa'}[o.kind];
     const point={area,label,x:(g.x+(c+.5)*g.step)/1500,y:(g.y+(r+.5)*g.step)/1000,itemIndex:h.items.indexOf(o)};
     if(o.kind==='chair')point.seat={x:(g.x+(o.c+.5)*g.step)*1.024,y:(g.y+(o.r+1)*g.step)*1.024,lado:o.turn?1:-1};
     spots.push(point);
   }
   return spots;
 }
 function alvo(s,px,py){
   const g=grid(s);
   if(!g||!s.village.home)return;
   let best=-Infinity,hit;
   for(const p of alvos(s)){
     const o=s.village.home.items[p.itemIndex],[w,h]=size(o);
     const x=g.x+(o.c+w/2)*g.step,y=g.y+(o.r+h)*g.step;
     if(y>=best&&Math.abs(px-x)<=w*g.step/2&&py>=y-heights[o.kind]&&py<=y+1){
       best=y;hit={...p,cabana:true};
     }
   }
   if(!hit&&Math.abs(px-g.x-(g.leito.c+1)*16)<=13&&py>=g.y+g.leito.r*16&&py<=g.y+(g.leito.r+3)*16)return planta().alvos(s).find(p=>p.area==='bed');
   return hit;
 }
 function art(ctx,s,o,live){
   const [w,h]=size(o);
   const pic=(key,height)=>globalThis.InterioresJogo?.houseItem(ctx,key,0,0,height,0);
   const rect=(color,x,y,width,height)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height);};
   switch(o.kind){
     case 'lamp':
       if(o.on&&live){
         const glow=ctx.createRadialGradient(0,-18,1,0,-18,40);
         glow.addColorStop(0,'#ffe099bd');glow.addColorStop(1,'#ffac3000');rect(glow,-40,-58,80,80);
       }
       rect('#3d2222',-6,-4,12,4);rect('#a96732',-4,-4,8,2);rect('#36242c',-2,-15,4,12);
       rect('#493032',-6,-26,12,15);rect('#bc7835',-5,-25,10,13);rect(o.on?'#fff2a2':'#613f32',-4,-24,8,10);
       rect('#e99642',-1,-24,1,10);rect('#492a26',-7,-27,14,3);rect('#a65928',-4,-29,8,3);
       break;
     case 'table':
       if(o.turn)ctx.scale(.68,1.15);
       pic('table',40);if(live)globalThis.CasaAmpliada?.dinner(ctx,0,-24,s);break;
     case 'chair':
       if(o.turn)ctx.scale(-1,1);pic('chair',29);break;
     case 'chest':pic('chest_closed',28);break;
     case 'wardrobe':pic('cupboard',49);break;
     case 'rug':
       for(const [i,c] of ['#421e25','#e2a257','#813344','#af4e43','#fecc73','#772733'].entries())
         rect(c,-8*w+i,-16*h+i,16*w-2*i,16*h-2*i);
       for(let i=-7;i<=7;i++)for(const j of [-1,1])rect('#efb562',i,-8*h+j*(7-Math.abs(i)),1,2);
       break;
     case 'art':
       rect('#3b2326',-8,-18,16,14);rect('#df9f47',-7,-17,14,12);rect('#476884',-6,-16,12,10);
       rect('#ffe8a6',1,-15,3,3);rect('#437445',-6,-10,12,4);rect('#274736',-4,-12,3,6);
       break;
   }
 }
 function atores(s,actors){
   const g=grid(s);if(!g||!s.village.home)return;
   for(const o of ground(s.village.home)){
     const [w,h]=size(o),x=(g.x+(o.c+w/2)*g.step)*1.024,y=(g.y+(o.r+(o.kind==='art'?0:h))*g.step)*1.024;
     actors.push({x,y,height:62,depthY:solid(o)?y:(g.y-1)*1.024,draw(ctx){
       ctx.save();ctx.translate(x,y);ctx.scale(1.024,1.024);art(ctx,s,o,true);ctx.restore();
     }});
   }
 }
 const api={actions,preview,project,miniatura,apontar,alvo,alvos,atores,bloqueado,hasChest,hasTable,toggle,valid,restore,check};
 globalThis.MobiliaCabana=api;if(typeof module!=='undefined')module.exports=api;
})();
