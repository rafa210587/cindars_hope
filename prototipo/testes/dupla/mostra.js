// Cada tomada usa a câmera de mundo do protótipo e o mesmo instante para o par.
globalThis.mostraDupla=(cat,modo)=>{
 const skills=modo==='habilidades',arms=modo==='armas';
 if(modo==='pesos')return compararGolpes(cat,pairBank());
 const groups=[];
 for(const actor of skills?['hero','gurd']:['hero']){
   const items=cat.list.filter(c=>c.actor===actor&&(skills?c.kind==='habilidade':arms?
     c.kind==='arma'&&['heavy','shot','shovel'].includes(c.action):
     c.kind==='armadura'&&c.action==='walk'||c.kind==='escudo'&&c.action==='guard'));
   const step=skills?4:2;
   for(let i=0;i<items.length;i+=step){
     const batch=items.slice(i,i+step);
     const cols=skills?batch:batch.flatMap(c=>[c,cat.list.find(d=>d.actor==='gurd'&&d.action===c.action&&d.id===c.id)]);
     groups.push(cols);
   }
 }
 const plan=[];
 groups.forEach((cols,k)=>{
   const dir=[3,1,0,7,6,5,4,2][k%8],n=skills?Math.max(24,...cols.map(c=>c.frames)):32;
   for(let t=0;t<n;t++)plan.push({dir,cols,t,n});
 });
 const names=['Leste','Sudeste','Sul','Sudoeste','Oeste','Noroeste','Norte','Nordeste'];
 const render=(i,j)=>{
   const {cols,t,n,dir}=plan[i],c=cols[j];
   if(!c)return;
   const f=skills?Math.max(0,Math.min(c.frames-1,t-Math.floor((n-c.frames)/2))):Math.round(t*(c.frames-1)/(n-1));
   return {...cat.pose(c,Piloto.dirs[dir],f),orc:c.actor==='gurd'};
 };
 const panel=Object.assign(document.createElement('canvas'),{width:1250,height:440}),g=panel.getContext('2d');
 function label(i,cv){
   const {cols,dir}=plan[i];
   g.fillStyle='#151c22';g.fillRect(0,0,1250,440);g.drawImage(cv,0,60);
   g.textAlign='center';
   cols.forEach((c,j)=>{
     const x=160+j*310;
     const name=(skills?(Grimorio.catalog[c.id]||AventuraDados.skills[c.id]||AventuraDados.spells[c.id]):ForjaJogo.model(c.id))?.name||c.id;
     g.fillStyle='#ffcc78';g.font='bold 21px Segoe UI';g.fillText(name,x,37,292);
     g.fillStyle='#e7ebeb';g.font='18px Segoe UI';
     g.fillText((c.actor==='gurd'?'Gurd':'Herói')+'   ·   '+names[dir]+(skills&&c.id.length<5?'   ·   '+c.id:''),x,421);
   });
   return panel;
 }
 return {render,label,count:plan.length};
};

// Um relógio em segundos por coluna. O golpe curto retorna à guarda antes do pesado.
function compararGolpes(npc,pair){
 const plan=[],fps=20;
 globalThis.clipsPeso={};
 const names={hammer:'Martelo',axe:'Machado',sword:'Espada',great:'Espadão',dagger:'Adagas',
   spear:'Lança',mace:'Maça',flail:'Mangual',staff:'Cajado',wand:'Varinha'};
 for(const [family,title] of Object.entries(names)){
   const smith=family==='axe'||family==='hammer';
   const dirs=[0,7,6,5,4,3,2,1];
   const cols=[smith?'npc_brumdar':'hero','gurd'].flatMap(actor=>{
     const cat=actor==='npc_brumdar'?npc:pair;
     const id=smith?(family==='axe'?'weapon_axe_steel':actor==='gurd'?'weapon_hammer_steel':'weapon_hammer_bromecian'):
       cat.list.find(c=>c.kind==='arma'&&c.actor===actor&&c.action==='light'&&Tecnica.family(c.id)===family)?.id;
     return ['light','heavy'].map(action=>{
       const c=cat.list.find(c=>c.kind==='arma'&&c.actor===actor&&c.id===id&&c.action===action);
       if(!c)throw Error('Sem movimento '+actor+' '+family);
       return {cat,c,seconds:Piloto.duration(action,id)};
     });
   });
   const clip=clipsPeso[family]={start:plan.length,frames:0};
   for(const dir of dirs){
     const n=Math.ceil(fps*(Math.max(...cols.map(c=>c.seconds))+.22));
     clip.frames+=n;
     for(let i=0;i<n;i++)plan.push({title,cols,dir,t:i/fps});
   }
 }
 const panel=Object.assign(document.createElement('canvas'),{width:1250,height:440}),g=panel.getContext('2d');
 function render(i,j){
   const {cols,t,dir}=plan[i],{cat,c,seconds}=cols[j];
   const f=Math.round(Math.min(1,t/seconds)*(c.frames-1));
   return {...cat.pose(c,Piloto.dirs[dir],f),orc:c.actor==='gurd'};
 }
 function label(i,cv){
   const {cols,t,title,dir}=plan[i];
   g.fillStyle='#151c22';g.fillRect(0,0,1250,440);g.drawImage(cv,0,60);
   g.textAlign='center';
   cols.forEach(({c,seconds},j)=>{
     const x=160+j*310;
     g.fillStyle=j%2?'#ffcc78':'#a2dec9';g.font='bold 21px Segoe UI';
     g.fillText(title+' · '+(j%2?'Pesado':'Leve'),x,36);
     g.fillRect(x-125,52,250*Math.min(1,t/seconds),3);
     g.fillStyle='#eef1eb';g.font='18px Segoe UI';
     const actor={hero:'Herói',gurd:'Gurd',npc_brumdar:'Brumdar'}[c.actor];
     g.fillText(actor+'   ·   '+['L','SE','S','SO','O','NO','N','NE'][dir]+'   ·   '+seconds.toFixed(2).replace('.',',')+' s',x,420);
   });
   return panel;
 }
 return {render,label,count:plan.length};
}

// Diâmetro da trajetória projetada da ponta. Não mede dano ou colisão no mundo.
globalThis.medirGolpes=cat=>{
 const rows=[];
 for(const light of cat.list.filter(c=>c.kind==='arma'&&c.action==='light')){
   const {actor,id}=light,heavy=cat.list.find(c=>c.kind==='arma'&&c.actor===actor&&c.id===id&&c.action==='heavy');
   const durations=['light','heavy'].map(a=>Piloto.duration(a,id));
   if(!heavy||!(durations[1]>durations[0]&&durations[0]>0))throw Error('Par inválido '+actor+' '+id);
   for(const dir of Piloto.dirs){
     const spans=[light,heavy].map(c=>{
       const points=Array.from({length:c.frames},(_,i)=>{
         const {opt,p}=cat.pose(c,dir,i);
         const len=Piloto.weaponLength(Mostruario.slots.weapons[id])+(opt.stance?.gripEnd||0);
         return [0,1].map(k=>p.limbs[1].hand[k]+p.blade[k]*len-p.chest[k]);
       });
       const span=Math.max(...points.flatMap(([x,y])=>points.map(([a,b])=>Math.hypot(x-a,y-b))));
       if(!Number.isFinite(span)||span===0)throw Error('Movimento inválido '+[actor,id,dir,c.action]);
       return span.toFixed(2);
     });
     rows.push([actor,id,Tecnica.family(id),dir,...durations,...spans]);
   }
 }
 if(!rows.length)throw Error('Sem armas para medir');
 return rows;
};

// Amostrar os pontos que o desenho usou, já arredondados para a grade do sprite.
globalThis.medirFio=(npc,pair)=>{
 const g=document.createElement('canvas').getContext('2d'),rows=[];
 for(const [id,actor,cat] of [['weapon_axe_steel','npc_brumdar',npc],['weapon_axe_steel','gurd',pair],
    ['weapon_sword_blackstone','hero',pair],['weapon_sword_blackstone','gurd',pair]]){
   for(const dir of Piloto.dirs)for(const action of ['light','heavy']){
     const c=cat.list.find(r=>r.actor===actor&&r.kind==='arma'&&r.id===id&&r.action===action);
     const contact=action==='heavy'?29:13,points=[];
     for(let i=contact-4;i<=contact+1;i++){
       const {opt,p,frame}=cat.pose(c,dir,i);
       opt.contactSample=(edge,back)=>points.push({i,edge,back,blade:p.blade,chest:p.chest,dx:p.dx,dy:p.dy});
       Oficina.paint(g,null,opt,frame,'instrumento',p);
     }
     if(points.length!==6)throw Error('Amostra de contato ausente '+[actor,id,dir,action]);
     rows.push({actor,id,dir,action,points});
   }
 }
 return rows;
};
