(()=>{
 'use strict';
 const catalog={
 path:['Terra batida',2],board:['Tábuas',0,1],stone:['Laje',0,0,1],fence:['Cerca',0,1],gate:['Porteira',0,3],
 lamp:['Lampião',45,2],bench:['Banco',30,3],pot:['Vaso',15],box:['Jardineira',25,2],tree:['Ipê ornamental',55]};
 const wood='item_material_wood',rock='item_material_stone',cursor=new WeakMap(),fx=new WeakMap();
 const floor=k=>['path','board','stone'].includes(k);
 const solid=d=>!floor(d.kind)&&!(d.kind==='gate'&&d.open);
 function prepare(s){const v=s.village;v.landscape??=[];v.decorStock??={};v.decorRevision??=0;}
 function cells(d){
   const list=[d];
   if(['bench','box'].includes(d.kind))list.push({...d,x:d.x+(d.vertical?0:32),y:d.y+(d.vertical?24:0)});
   if(d.kind==='tree')for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)list.push({...d,x:d.x+i*32,y:d.y+j*24});
   return list;
 }
 const at=(v,x,y,area=v.farmArea)=>v.landscape?.find(d=>d.area===area&&cells(d).some(p=>p.x===x&&p.y===y));
 const blocked=(v,x,y)=>v.landscape?.some(d=>d.area==='farm'&&solid(d)&&(d.kind==='tree'?[d]:cells(d)).some(p=>Math.abs(x-p.x)<17&&Math.abs(y-p.y)<11));
 function valid(v){
   const seen=new Set();
   return (!v.decorStock||Object.entries(v.decorStock).every(([k,n])=>Object.hasOwn(catalog,k)&&Number.isSafeInteger(n)&&n>=0))&&
    (!v.landscape||Array.isArray(v.landscape)&&v.landscape.every(d=>{
     if(!d||!Object.hasOwn(catalog,d.kind)||!['south','farm'].includes(d.area)||typeof d.open!=='boolean'||typeof d.vertical!=='boolean')return false;
     return cells(d).every(({x,y})=>{
       const key=d.area+':'+x+':'+y,south=d.area==='south';
       if(seen.has(key)||!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1||x>(south?1024:1500)||y>(south?576:1000)||x%32!==(south?16:0)||y%24!==(south?12:0))return false;
       seen.add(key);return true;
     });
    }));
 }
 const land=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
 function target(s){
   const area=s.village.farmArea,p=cursor.get(s);
   if(p?.area===area)return p;
   const grid=area==='south'?ValeSul.grid:land().grid;
   return {...grid(s.x*1500,s.y*1000),area,vertical:false,n:1};
 }
 const body=(s,p)=>Math.abs(s.x*1500-p.x)<22&&Math.abs(s.y*1000-p.y)<15;
 function plan(s,kind){
   const v=s.village,t=target(s),list=[],returned=[],[name,g,w=0,r=0]=catalog[kind],n=floor(kind)||kind==='fence'?t.n:1;
   const buy=Math.max(0,n-(v.decorStock[kind]||0)),cost=g*buy,mats=w*buy,stones=r*buy;
   let reason='';
   for(let i=0;i<n;i++){
     const d={kind,x:t.trail?.[i]?.x??t.x+(t.vertical?0:i*32),y:t.trail?.[i]?.y??t.y+(t.vertical?i*24:0),area:t.area,vertical:t.vertical,open:false};
     list.push(d);
     for(const p of cells(d)){
       const old=at(v,p.x,p.y);
       if(old&&floor(old.kind)&&floor(kind)&&old.kind!==kind)returned.push(old);
       else if(old||!land().openSoil(s,p.x,p.y)&&!(floor(kind)&&p.area==='south'&&p.x>16&&p.x<1008&&p.y>12&&p.y<564&&ValeSul.road(p.x>>5,Math.floor(p.y/24))&&!MudancasRurais.reserved(v,p.x,p.y)))reason='Solo ocupado ou reservado.';
       if(solid(d)&&body(s,p))reason='Saia do espaço da peça.';
       if(p.area==='farm'&&solid(d)&&v.landscape.some(a=>a.area==='farm'&&solid(a)&&Math.abs(a.x-p.x)<64&&Math.abs(a.y-p.y)<48&&a.kind!=='gate'&&kind!=='gate'&&kind!=='fence'))reason='Deixe uma passagem entre as peças.';
     }
   }
   const landscape=v.landscape.filter(d=>!returned.includes(d)).concat(list);
   if(!reason&&t.area==='south'&&!MudancasRurais.routes({...v,landscape}))reason='Esta posição bloqueia uma saída.';
   if(!reason&&(cost>s.gold||mats>(s.bag[wood]||0)||stones>(s.bag[rock]||0)))reason='Faltam recursos.';
   return {reason,list,detail:[n-buy&&n-buy+' do depósito',cost&&cost+' ouro',mats&&mats+' madeira',stones&&stones+' pedra',returned.length&&'guardar piso antigo'].filter(Boolean).join(' · '),
    apply(){
     if(reason)return reason;
     s.gold-=cost;if(mats)s.bag[wood]-=mats;if(stones)s.bag[rock]-=stones;
     v.decorStock[kind]=(v.decorStock[kind]||0)-n+buy;for(const d of returned)store(v,d);
     v.landscape=landscape;v.decorRevision++;fx.set(s,{list,time:performance.now()});return name+' ×'+n+' instalado.';
    }};
 }
 function store(v,d){v.decorStock[d.kind]=(v.decorStock[d.kind]||0)+1;}
 function actions(s){
   const v=s.village,t=target(s),out=[],old=at(v,t.x,t.y);
   if(v.anexo||globalThis.FazendaVisual?.room(s))return [];
   const opt=(id,label,detail,disabled,run)=>out.push({id:'v:decor:'+id,label,detail,disabled,run});
   if(old){
     if(old.kind==='gate')opt('gate',old.open?'Fechar porteira':'Abrir porteira','',old.open&&body(s,old)?'Passagem ocupada.':'',()=>{old.open=!old.open;
       if(!old.open&&t.area==='south'&&!MudancasRurais.routes(v)){old.open=true;return 'A porteira precisa ficar aberta para preservar a saída.';}
       v.decorRevision++;return old.open?'Aberta.':'Fechada.';});
     opt('store','Guardar '+catalog[old.kind][0],'Volta ao depósito','',()=>{store(v,old);v.landscape.splice(v.landscape.indexOf(old),1);v.decorRevision++;return 'Peça guardada.';});
   }
   for(const [id,dx,dy] of [['←',-32,0],['↑',0,-24],['↓',0,24],['→',32,0]])opt(id,id+' Deslocar','','',()=>{cursor.set(s,{...t,trail:null,x:t.x+dx,y:t.y+dy});return 'Alvo deslocado.';});
   opt('rotate','Girar · '+(t.vertical?'vertical':'horizontal'),'Banco, jardineira e linhas','',()=>{cursor.set(s,{...t,trail:null,vertical:!t.vertical});return 'Orientação alterada.';});
   opt('length','Extensão · '+t.n,'Pisos e cercas · 1 a 10','',()=>{cursor.set(s,{...t,trail:null,n:t.n%10+1});return 'Extensão alterada.';});
   for(const [k,[label]] of Object.entries(catalog)){
     const q=plan(s,k);
     opt('place:'+k,label+' ×'+q.list.length,q.detail,q.reason,q.apply);
   }
   if(!v.homesBuilt.includes('southTerrace'))opt('terrace','Abrir mirante · 60 células brutas','1.800 ouro · 30 madeiras · 3 noites',v.construction?'Outra obra em andamento.':s.gold<1800||(s.bag[wood]||0)<30?'Faltam recursos.':'',()=>{
     s.gold-=1800;s.bag[wood]-=30;v.construction={id:'southTerrace',name:'Mirante',target:1,ready:s.day+3};return 'Terreno demarcado.';
   });
   return out;
 }
 function draw(g,s,t){
   const v=s.village;if(!v?.landscape?.length)return;
   const night=s.hour>=18||s.hour<6,a=fx.get(s),age=a?(performance.now()-a.time)/650:2;
   for(const d of v.landscape){
     if(d.area!==v.farmArea)continue;
     const k=d.kind;
     g.save();g.translate(d.x,d.y);
     const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
     if(floor(k)){
       const c=k==='path'?['#976035','#c38d4b']:k==='board'?['#67402b','#b77844']:['#64564c','#aa9d86'];
       r(c[0],-16,-12,32,24);
       for(let i=0;i<3;i++){r(c[1],-16,i*8-12,32,7);r('#e3ba77',-13+i*6,i*8-12,8,1);if(k==='stone')r(c[0],i%2?6:-8,i*8-12,1,8);}
     }else{
       r('#2d1d2b66',-12,-3,24,8);
       if(k==='lamp'||k==='tree'){
         r('#492829',-3,-30,7,33);r('#b67b49',-2,-29,2,30);
         if(k==='lamp'){
           if(night){const halo=g.createRadialGradient(0,-23,1,0,-23,42);halo.addColorStop(0,'#ffe788a8');halo.addColorStop(1,'#ffc45b00');r(halo,-42,-65,84,84);}
           r('#402934',-7,-33,15,14);r(night?'#fff6b5':'#d29454',-5,-31,11,10);r('#905034',-9,-35,19,4);r('#dc9142',-5,-38,11,3);
         }else for(let i=0;i<17;i++){let x=Math.round(17*Math.sin(i*4)+Math.sin(t+i)),y=-37+Math.round(12*Math.cos(i*3));r('#743f48',x-8,y-5,16,14);r(i%2?'#ef9160':'#f4ba49',x-7,y-7,14,12);r('#ffe485',x-5,y-7,7,3);}
       }else if(k==='gate'||k==='fence'){
         for(let x of [-15,11]){r('#543023',x,-18,5,21);r('#ffcf78',x,-19,5,3);}
         for(let y of [-13,-6]){r('#683726',-14,y,d.open?7:29,5);r('#dfa658',-14,y,d.open?7:29,2);}
         if(k==='gate')r('#ffdb78',d.open?-11:7,-11,4,5);
       }else{
         if(d.vertical&&k!=='pot')g.rotate(Math.PI/2);
         const w=k==='pot'?16:54,x=k==='pot'?-8:-11;
         r('#663326',x,-12,w,15);r('#c36c42',x+2,-10,w-4,10);r('#f1ac64',x-1,-13,w+2,3);
         if(k==='bench'){r('#88462c',x,-21,w,6);r('#eba955',x,-21,w,2);}
         else for(let i=x+4;i<x+w;i+=7){const y=Math.round(Math.sin(t+i)*2)-19;r('#638236',i,y,3,6);r(i%2?'#ffb5aa':'#fff1b4',i-2,y-3,6,5);r('#ed8728',i,y-2,2,2);}
       }
     }
     if(age<1&&a.list.includes(d))for(let j=0;j<8;j++)r('#ffe9a4',Math.round(Math.sin(j*5)*age*20),-Math.round(age*12+j%3),2,2);
     g.restore();
   }
 }
 function panel(body,s,refresh,run){
   const t=target(s),canvas=document.createElement('canvas');canvas.width=288;canvas.height=120;canvas.style.cssText='width:100%;max-width:432px;image-rendering:pixelated;touch-action:none';
   const g=canvas.getContext('2d'),selector=document.createElement('select');
   selector.setAttribute('aria-label','Peça para prévia');
   for(const [k,[name]] of Object.entries(catalog))selector.add(new Option(name,k));
   selector.value=t.selected||'path';selector.onchange=()=>{cursor.set(s,{...t,selected:selector.value});refresh();};
   const q=plan(s,selector.value),confirm=document.createElement('button');
   confirm.type='button';confirm.className='action';confirm.style.cssText='min-height:44px;width:100%;padding:8px;background:#385543;color:#fff0b8;border:1px solid #b09561;border-radius:6px;font-weight:bold';confirm.textContent=q.reason||'Confirmar ×'+q.list.length+' · '+q.detail;confirm.disabled=!!q.reason;
   confirm.onclick=()=>run('v:decor:place:'+selector.value);body.append(selector);
   for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
     const x=t.x+i*32,y=t.y+j*24,d=at(s.village,x,y);
     g.fillStyle=d?'#9d733d':land().openSoil(s,x,y)?'#617738':'#382f2b';g.fillRect(128+i*32,48+j*24,31,23);
     g.fillStyle='#fff3ac';g.fillText(d?catalog[d.kind][0].slice(0,4):bodyAt(x,y)?'Eu':'',131+i*32,63+j*24);
   }
   function bodyAt(x,y){return Math.abs(x-s.x*1500)<=16&&Math.abs(y-s.y*1000)<=12;}
   function mark(p,bad){
     const x=129+p.x-t.x,y=49+p.y-t.y;
     g.fillStyle=bad?'#e6524270':'#faef983b';g.fillRect(x,y,29,21);
     g.strokeStyle='#fff3ae';g.lineWidth=2;g.strokeRect(x,y,29,21);
     if(bad)for(let i=2;i<28;i+=5)g.fillRect(x+i,y+2,2,17);
   }
   for(const d of q.list)for(const p of cells(d))mark(p,q.reason);
   let trail=[];
   function point(e){
     const b=canvas.getBoundingClientRect(),x=t.x+(Math.floor(9*(e.clientX-b.left)/b.width)-4)*32,y=t.y+(Math.floor(5*(e.clientY-b.top)/b.height)-2)*24;
     if(Math.abs(x-t.x)>128||Math.abs(y-t.y)>48)return;
     extend(x,y);
   }
   function extend(x,y){
     if(trail.length&&!(floor(selector.value)||selector.value==='fence'))trail=[];
     const last=trail.at(-1)||{x,y};let u=last.x,v=last.y;
     do{
       if(u!==x)u+=Math.sign(x-u)*32;else if(v!==y)v+=Math.sign(y-v)*24;
       if(trail.length<10&&!trail.some(p=>p.x===u&&p.y===v)){trail.push({x:u,y:v});mark({x:u,y:v},false);}
     }while(u!==x||v!==y);
   }
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);trail=[];point(e);};
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e);};
   function preview(){
     if(!trail.length)return;
     cursor.set(s,{...t,...trail[0],n:trail.length,trail,selected:selector.value});refresh();
   }
   canvas.onpointerup=preview;
   canvas.onpointercancel=()=>{trail=[];refresh();};
   const group=document.createElement('div');group.append(canvas);body.append(group);
   if(floor(selector.value)||selector.value==='fence'){
     const trace=document.createElement('button');
     trace.id='decor-trace';trace.type='button';trace.className='action';
     trace.textContent='Traçar por pontos · direcional ou setas';
     function label(){trace.textContent=trail.length+'/10 · A ou Enter para prévia · B ou Esc para cancelar';}
     function command(cmd,step){
       if(cmd==='b'){refresh();return;}
       if(cmd==='a'){preview();return;}
       if(!step||trail.length>=10)return;
       const last=trail.at(-1),x=last.x+step[0]*32,y=last.y+step[1]*24;
       if(Math.abs(x-t.x)>128||Math.abs(y-t.y)>48)return;
       if(trail.some(p=>p.x===x&&p.y===y))return;
       extend(x,y);label();
     }
     trace.onclick=()=>{
       if(trace.hasAttribute('data-pad-cursor')){preview();return;}
       trace.setAttribute('data-pad-cursor','');extend(t.x,t.y);label();
       canvas.scrollIntoView({block:'nearest'});
     };
     trace.addEventListener('padcursor',({detail:{cmd,step}})=>command(cmd,step));
     trace.onkeydown=e=>{
       if(!trace.hasAttribute('data-pad-cursor'))return;
       const step={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
       if(step||e.key==='Escape'){e.preventDefault();e.stopPropagation();command(step?'':'b',step);}
     };
     group.append(trace);
   }
   group.append(confirm);
 }
 const api={prepare,valid,actions,plan,selection:s=>target(s).selected||'path',cells,occupied:at,blocked,drawFarm:draw,drawSouth:draw,panel,cancel:s=>cursor.delete(s),info:s=>['Toque na grade para posicionar. Escolha uma peça para instalar.','Depósito · '+(Object.entries(s.village.decorStock).filter(([,n])=>n).map(([k,n])=>catalog[k][0]+' ×'+n).join(', ')||'vazio')]};
 globalThis.PaisagismoRural=api;if(typeof module!=='undefined')module.exports=api;
})();
