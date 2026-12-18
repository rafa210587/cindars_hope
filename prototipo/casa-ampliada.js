// A casa reaproveita as plantas locais, as estações e a fila de obras da fazenda.
(()=>{
 'use strict';
 const suite='houseSuite',library='houseLibrary',cellar='houseCellar',garden='houseVeranda';
 const projects={
   houseSuite:['Suíte',1200,30,3,'Cama opcional e banho diário','pantry',18,12],
   houseLibrary:['Biblioteca',2400,48,4,'Receitas e seis expositores','pantry',20,12],
   houseCellar:['Porão',1800,36,4,'Quatro barris de maturação, até doze','pantry',20,12],
   houseVeranda:['Varanda',900,20,2,'Jardim ornamental e bancos','kitchen',18,8]
 };
 const furniture={
   chair:['Cadeira',25,1,1,'body'],table:['Mesa',90,3,2,'body'],rug:['Tapete',45,3,2,'floor'],
   lamp:['Luminária',55,1,1,'body'],art:['Quadro',75,1,1,'wall']
 };
 const dimensions={hall:[14,8],...Object.fromEntries(Object.entries(projects).map(([id,p])=>[id,p.slice(-2)]))};
 const wood='item_material_wood',names={ground:'Térreo',hall:'Hall',...Object.fromEntries(Object.entries(projects).map(([id,p])=>[id,p[0]]))};
 const owned=(v,id)=>v.homesBuilt.includes(id);
 const unlocked=(v,id)=>id==='ground'||(id==='hall'?Object.keys(projects).some(k=>owned(v,k)):Object.hasOwn(projects,id)&&owned(v,id));
 const village=()=>globalThis.Aldeia||require('./aldeia');
 const annex=()=>globalThis.AnexosFazenda||require('./interiores-fazenda');
 const original=()=>globalThis.FazendaVisual||require('./fazenda-visual');
 const decor=()=>globalThis.MobiliaCabana||require('./mobilia-cabana');
 const sideDoors={[suite]:2,[library]:5,[cellar]:9,[garden]:12};
 const vapor=new WeakMap(),served=new WeakMap();
 function trophy(v,i){
   const day=[7,21,63,112][i];
   return day&&Object.hasOwn(v.fair?.awards||{},day)?v.fair.awards[day]:null;
 }
 function prepare(s){
   const v=s.village;
   v.cellarSlots??=owned(v,cellar)?4:0;
   v.home??={version:1,roomId:'ground',returnDoor:'ground',bedId:'ground',bathDay:0,barrelCount:v.cellarSlots,
     records:{},displays:[],items:[],stock:{},finishes:{},revision:0};
   decor().restore(s);
 }
 function dawn(s){
   const v=s.village,h=v.home;
   decor().restore(s);
   if(owned(v,cellar)&&!v.cellarSlots)v.cellarSlots=h.barrelCount=4;
 }
 const rooms=s=>Object.keys(names).filter(id=>unlocked(s.village,id));
 function enter(s,id,x,y){
   const v=s.village,h=v.home;
   if(!unlocked(v,id)||s.scene!=='farm'||v.anexo&&!Object.hasOwn(dimensions,v.anexo)||v.farmArea==='south')return false;
   delete v.inGreenhouse;
   const from=h.roomId;
   h.roomId=id;h.returnDoor=from;
   if(id==='ground'){
     delete v.anexo;original().openHouse(s,true);
     const destination=v.cabana&&!v.cabana.legacy&&original().innerTarget(from==='hall'?'homeDoor:hall':'bed',s);
     s.x=(x??(destination?destination.x*1500:954))/1500;s.y=(y??(destination?destination.y*1000:206))/1000;
   }else{
     v.anexo=id;
     const p=plan(s),back=id==='hall'&&sideDoors[from];
     Object.assign(s,annex().ponto(p,x??(back?back*16:p.largura/2),y??(back?38:p.profundidade-18)));
   }
   return true;
 }
 function route(s,target){
   if(!unlocked(s.village,target))return [];
   const from=s.village.home.roomId;
   if(from===target)return [];
   return from==='hall'||target==='hall'?[target]:['hall',target];
 }
 function bedAnchor(s){
   if(s.village.home.bedId===suite&&owned(s.village,suite))return {id:suite,x:64,y:98};
   const p=s.village.cabana&&!s.village.cabana.legacy&&original().innerTarget('bed',s);
   return p?{id:'ground',x:p.x*1500,y:p.y*1000}:{id:'ground',x:907,y:227};
 }
 function wake(s){
   const v=s.village;
   if(s.scene!=='farm'||!owned(v,suite)||v.anexo!==suite&&original().room(s)!=='farmhouse')return;
   const b=bedAnchor(s);enter(s,b.id,b.x,b.y);
   if(b.id===suite&&!v.home.familyDay)v.home.familyDay=s.day;
 }
 function quote(s,id){
   const v=s.village,[name,gold,logs,days,benefit,need]=projects[id];
   const cost=village().projectPrice(s,id,gold);
   const disabled=owned(v,id)?'Já construído.':v.construction?'Outra obra está em andamento.':
     !owned(v,need)?'Construa a '+(need==='pantry'?'despensa':'cozinha')+'.':
     id===cellar&&!owned(v,'wine')&&!owned(v,'cheese')?'Construa a queijaria ou a vinícola.':
     s.gold<cost?'Faltam '+(cost-s.gold)+' de ouro.':!(s.bag[wood]>=logs)?'Falta madeira.':'';
   return {name,cost,logs,benefit,ready:s.day+days,disabled};
 }
 // O corredor central, o retorno sul e as faixas dos equipamentos não recebem sólidos.
 function size(kind,facing=0){
   const [,,a,b,layer]=furniture[kind];
   return facing%2?[b,a,layer]:[a,b,layer];
 }
 function position(id,kind,c,r,facing){
   if(!Number.isInteger(facing)||facing<0||facing>3)return false;
   if(!Object.hasOwn(dimensions,id)||!Object.hasOwn(furniture,kind)||!Number.isInteger(c)||!Number.isInteger(r))return false;
   const [w,h]=dimensions[id],[a,b,layer]=size(kind,facing);
   if(c<1||c+a>w-1||r<0||r+b>h-1)return false;
   if(layer==='wall')return !r&&id!=='hall'&&id!==garden&&Math.abs(c+.5-w/2)>1;
   if(r<1)return false;
   if(layer==='floor')return true;
   if(c<w/2+2&&c+a>w/2-2||r<h/2+1&&r+b>h/2-1)return false;
   if(id==='hall')return r>=5;
   if(id===suite)return r>=7&&c>=1;
   if(id===library||id===garden)return r>=h/2+1;
   return false;
 }
 function fits(items,id,kind,c,r,facing=0){
   if(!position(id,kind,c,r,facing))return false;
   const [a,b,layer]=size(kind,facing);
   return !items.some(o=>{
     // O térreo tem catálogo próprio. Apenas móveis deste cômodo ocupam sua grade.
     if(o.room!==id)return false;
     const [w,h,k]=size(o.kind,o.facing);
     return layer===k&&c<o.c+w&&c+a>o.c&&r<o.r+h&&r+b>o.r;
   });
 }
 function valid(v){
   const h=v.home;if(h===undefined)return true;
   if(!h||h.version!==1||!unlocked(v,h.roomId)||!unlocked(v,h.returnDoor)||
      !['ground',suite].includes(h.bedId)||!unlocked(v,h.bedId)||
      !Number.isSafeInteger(h.bathDay)||h.bathDay<0||h.bathDay>v.lastDay||
      !Number.isSafeInteger(h.revision)||h.revision<0||!Number.isSafeInteger(v.cellarSlots)||
      h.barrelCount!==v.cellarSlots||(owned(v,cellar)?v.cellarSlots<4||v.cellarSlots>12:v.cellarSlots!==0))return false;
   if(h.roomId!=='ground'?(v.anexo!==h.roomId||v.farmArea==='south'):Object.hasOwn(dimensions,v.anexo))return false;
   if(!Array.isArray(h.items)||!h.stock||!h.finishes||!Array.isArray(h.displays)||h.displays.length>6)return false;
   if(h.familyDay!==undefined&&(!Number.isSafeInteger(h.familyDay)||h.familyDay<1||h.familyDay>v.lastDay))return false;
   if(!decor().valid(v))return false;
   if(!Object.entries(h.finishes).every(([id,n])=>Object.hasOwn(dimensions,id)&&unlocked(v,id)&&[1,2,3].includes(n)))return false;
   return h.items.every((o,i)=>o.room==='ground'||unlocked(v,o.room)&&fits(h.items.slice(0,i),o.room,o.kind,o.c,o.r,o.facing));
 }
 function pay(s,n,gold){
   s.gold-=gold;s.bag[wood]-=n;if(!s.bag[wood])delete s.bag[wood];
 }
 function actions(s){
   const v=s.village,h=v.home,here=h.roomId,rows=[];
   const add=(key,label,detail,disabled,run)=>rows.push({id:'v:home:'+key,label,detail,disabled,run});
   const blocked=v.farmArea==='south'||v.anexo&&here==='ground'?'Retorne à sede.':'';
   for(const id of rooms(s)){
     if(id===here&&id!=='ground')continue;
     const path=route(s,id);
     add('visit:'+id,'Ir · '+names[id],path.map(k=>names[k]).join(' → ')||'Entrada da casa',blocked,()=>{
       for(const k of path.length?path:[id])enter(s,k);
       return names[id];
     });
   }
   if(owned(v,suite)){
     const next=h.bedId===suite?'ground':suite;
     add('wake:'+next,'Despertar · '+names[next],'Atual · '+names[h.bedId],blocked,()=>{h.bedId=next;return 'Ao acordar · '+names[next];});
     if(here===suite){
       const early=village().earlyBed(s);
       if(early)add('sleepNow','Dormir agora','8 a 10 horas de sono','',()=>village().rest(s,true));
       add('sleep',early?'Dormir até amanhã':'Dormir agora',early?'Deitar às 22h e acordar entre 6h e 8h':'8 a 10 horas de sono','',()=>village().rest(s));
     }
   }
   for(const id of Object.keys(projects)){
     if(owned(v,id))continue;
     const q=quote(s,id);
     add('build:'+id,q.name+' · '+q.cost+' ouro · '+q.logs+' madeiras','Dia '+q.ready+' · hall · '+q.benefit,q.disabled,()=>{
       const now=quote(s,id);if(now.disabled)return now.disabled;
       pay(s,now.logs,now.cost);v.construction={id,name:now.name,ready:now.ready,target:1};
       return now.name+' · entrega no dia '+now.ready;
     });
   }
   if(here===cellar){
     if(v.cellarSlots<12)add('barrel','Instalar barril '+(v.cellarSlots+1),'100 ouro · 4 madeiras · imediato',
       s.gold<100||!(s.bag[wood]>=4)?'Faltam materiais ou ouro.':'',()=>{
         pay(s,4,100);h.barrelCount=++v.cellarSlots;return 'Barris · '+v.cellarSlots+'/12';
       });
   }
   if(here==='ground')return rows;
   const [w,d]=dimensions[here],c=Math.floor(((s.x-.5)*1536+w*8)/16),r=Math.floor(((s.y-.5)*1024+d*8)/16);
   // Seleção pelo quadrado à frente. O jogador permanece fora da área instalada.
   for(const [kind,[name,cost,a,b,layer]] of Object.entries(furniture)){
     const x=c-Math.floor(a/2),y=layer==='wall'?0:r-b,stored=h.stock[kind]>0;
     add('place:'+kind+':'+x+':'+y,name+' · '+(stored?'depósito':cost+' ouro'),
       a+' × '+b+' · '+(layer==='wall'?'parede ao norte':'à sua frente, ao norte')+' · '+(x+1)+', '+(y+1),
       !fits(h.items,here,kind,x,y)?'Deixe livres o corredor, as portas e os postos.':!stored&&s.gold<cost?'Ouro insuficiente.':'',()=>{
         if(stored)h.stock[kind]--;else s.gold-=cost;
         h.items.push({room:here,kind,c:x,r:y});h.revision++;return name+' · instalado';
       });
   }
   h.items.forEach((o,i)=>{
     if(o.room!==here)return;
     const facing=((o.facing||0)+1)%4;
     const [a,b,layer]=size(o.kind,facing);
     const other=h.items.filter(item=>item!==o);
     const free=(x,y)=>fits(other,here,o.kind,x,y,facing)&&
       (layer!=='body'||annex().livre({largura:w*16,profundidade:d*16,
         objetos:[{x:(x+a/2)*16,y:(y+b)*16,base:[a*16-4,b*16-4]}]},s.x,s.y));
     const [oldW,oldH]=size(o.kind,o.facing);
     // O giro conserva o canto ou a borda oposta, sem avançar sobre o personagem.
     const place=[[o.c,o.r],[o.c,o.r+oldH-b],[o.c+oldW-a,o.r],[o.c+oldW-a,o.r+oldH-b]].find(([x,y])=>free(x,y));
     add('rotate:'+i,'Girar · '+furniture[o.kind][0],'Posição '+(o.c+1)+', '+(o.r+1)+' · '+90*facing+'°',
       place?'':'Sem espaço livre para girar.',()=>{
         if(!place||h.items[i]!==o)return 'Posição indisponível.';
         Object.assign(o,{facing,c:place[0],r:place[1]});h.revision++;
         return 'Orientação alterada.';
       });
     add('store:'+i,'Guardar · '+furniture[o.kind][0],'Posição '+(o.c+1)+', '+(o.r+1)+' · sem reembolso','',()=>{
       h.items.splice(i,1);h.stock[o.kind]=(h.stock[o.kind]||0)+1;h.revision++;return 'No depósito.';
     });
   });
   for(const [bit,title] of [[1,'Piso de nogueira'],[2,'Papel de parede azul']]){
     if((h.finishes[here]||0)&bit)continue;
     add('finish:'+bit,title+' · 120 ouro',names[here],s.gold<120?'Ouro insuficiente.':'',()=>{
       s.gold-=120;h.finishes[here]=(h.finishes[here]||0)|bit;return 'Acabamento instalado.';
     });
   }
   return rows;
 }
 function info(s){
   const v=s.village,h=v.home,rows=[names[h.roomId]+' · '+s.gold+' ouro · '+(s.bag[wood]||0)+' madeiras'];
   if(h.familyDay===s.day)rows.push('Uma carta de casa · “A janela nova dá para o vale inteiro. Deixamos flores na sua cabeceira.”');
   if(h.roomId===cellar)rows.push(v.cellarSlots+'/12 barris · toque em um barril e escolha o lote pelo número.');
   if(h.roomId===library){
     for(const [i,title] of ['Plantio','Caravana','Colheita','Ano Novo'].entries()){
       const score=trophy(v,i);
       if(score!==null)rows.push('Expositor '+(i+1)+' · '+title+' · '+score+' pontos');
     }
   }
   if(h.roomId!=='ground')rows.push('Para decorar, fique logo abaixo do lugar desejado. Tapetes aceitam móveis por cima.');
   return rows;
 }
 const dark='#36222b',oak='#85442c',copper='#c97939',gold='#f1b957',ivory='#ffedb3',blue='#327780',leaf='#6b9c39',rose='#be5155';
 const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
 function frame(g,c,x,y,w,h,shine=gold){
   box(g,dark,x,y,w,h);box(g,c,x+1,y+1,w-2,h-2);box(g,shine,x+1,y+1,w-2,1);
 }
 const phase=s=>s.housePreview||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:performance.now()/1000;
 function flowers(g,s,x,y){
   const season=Math.floor((s.day-1)/28)%4;
   MoveisVale.sprite(g,'ground_deck',x,y,11,23);
   for(const dx of [-12,8])frame(g,oak,x+dx,y-11,4,11);
   frame(g,copper,x-13,y-13,27,5);
   if(season!==3){
     for(const dx of [-7,0,7])MoveisVale.sprite(g,'crop_5',x+dx,y-12,dx===0?21:18);
     if(season)for(const dx of [-7,0,7]){
       box(g,[rose,ivory,gold][season],x+dx-1,y-(dx===0?30:27),3,3);
     }
     return;
   }
   for(let i=-3;i<=3;i++){
     const top=y-19-(i+3)%3*3,dx=x+i*3+Math.sin(phase(s)*2+i)*1.5;
     box(g,oak,dx,top,2,y-top-12);
     box(g,copper,dx-2,top+2,5,2);
   }
 }
 function lamp(g,x,y){
   g.save();g.translate(x,y);MoveisVale.paint(g,null,{kind:'lamp',on:true},true,1,1);g.restore();
 }
 function barrel(g,i,s){
   const v=s.village,j=v.stationJobs['cellar:'+i];
   for(const dx of [-15,8])frame(g,'#623119',dx,-9,7,12,'#a36534');
   frame(g,'#56321e',-16,-5,32,8);
   MoveisVale.sprite(g,'ground_deck',0,1,5,30);
   for(const dx of [-14,10])frame(g,'#957243',dx,-5,4,8);
   if(i>=v.cellarSlots){box(g,gold,-4,-2,9,2);box(g,gold,-1,-5,3,8);return;}
   MoveisVale.sprite(g,'barrel_keyart_v4',0,0,33);
   if(!j)return;
   const left=Math.max(0,j.ready-s.day);
   frame(g,left?rose:gold,-6,-16,12,10,ivory);
   if(left){
     frame(g,dark,-10,-45,20,13);
     g.fillStyle=ivory;g.font='bold 9px "Segoe UI", system-ui, sans-serif';g.textAlign='center';g.fillText(String(left),0,-35);
   }else{
     box(g,ivory,-1,-15,2,8);box(g,ivory,-4,-12,8,2);
   }
 }
 function decorate(g,p,s){
   const v=s.village,h=v.home,w=p.largura,d=p.profundidade,id=p.id,style=h.finishes[id]||0;
   if(style&1)box(g,'#52292e88',0,0,w,d);
   if(style&2){
     box(g,'#244a5eab',0,-32,w,32);
     for(let i=6;i<w;i+=9)for(let j=-29;j<0;j+=8)box(g,'#95d6c457',i,j,2,2);
   }
   if(id==='hall'){
     frame(g,'#763d3a',12,14,w-24,35);frame(g,'#98473f',16,18,w-32,27,ivory);
     for(let i=0;i<12;i++){
       const x=24+i*16;
       box(g,gold,x,28,2,8);box(g,gold,x-3,31,8,2);
     }
     for(const [key,tile] of Object.entries(sideDoors)){
       const x=tile*16,open=owned(v,key);
       frame(g,open?dark:oak,x-17,-31,34,36);
       if(!open){MoveisVale.sprite(g,'door_wood',x,4,35,26);continue;}
       for(let i=0;i<4;i++)frame(g,key===cellar?'#756659':oak,x-14,i*4-7,28,5);
       const c=key===garden?leaf:key===suite?rose:key===library?blue:gold;
       frame(g,c,x-11,-26,22,16);
       if(key===garden)flowers(g,s,x,0);
       else if(key===library){
         for(let i=-1;i<=1;i++){box(g,ivory,x+4*i-1,-22,3,9);box(g,copper,x+4*i-1,-20+i,3,1);}
       }else if(key===cellar){
         frame(g,oak,x-6,-25,13,13,ivory);for(const yy of [-22,-16])box(g,gold,x-6,yy,13,2);
       }else{
         box(g,ivory,x-8,-20,16,6);box(g,ivory,x-8,-23,2,10);box(g,rose,x-1,-20,9,5);
       }
     }
   }else if(id===garden){
     box(g,s.hour>=18?'#2a3a42':'#597c41',0,-33,w,39);
     for(let x=0;x<w;x+=12){
       frame(g,oak,x,-22,5,29);box(g,leaf,x,-26+Math.sin(phase(s)+x)*2,10,4);
     }
     frame(g,copper,0,-16,w,6);frame(g,copper,0,1,w,6);
   }else if(id!==cellar){
     const x=w/2;
     MoveisVale.sprite(g,'window_wood',x,-4,28,46);
     if(s.hour>=18||v.weather==='Chuva')box(g,s.hour>=18?'#1423479e':'#527c9061',x-10,-29,20,22);
     if(['Chuva','Tempestade'].includes(v.weather))for(let i=0;i<6;i++)box(g,'#e7f2fc',x-13+i*5,-28+(phase(s)*24+i*7)%18,1,4);
   }
   if(id===suite){
     for(let x=192;x<w;x+=16)for(let y=0;y<96;y+=16){
       box(g,'#475154',x,y,16,16);box(g,(x+y)%32?'#96aa9a':'#bec4a5',x+1,y+1,15,15);
       box(g,'#eff2cf',x+1,y+1,14,1);
     }
     MoveisVale.sprite(g,'rug',64,108,49,76);
   }
   if(id===cellar){
     box(g,'#3a1a344f',0,0,w,d);
     for(const x of [16,160,304])lamp(g,x,2);
     for(let i=0;i<6;i++)for(const row of [0,1]){
       const x=40+48*i,y=46+84*row;
       frame(g,oak,x-17,y+7,34,12);g.fillStyle=ivory;g.font='bold 9px "Segoe UI", system-ui, sans-serif';g.textAlign='center';g.fillText(String(1+i+row*6),x,y+16);
     }
   }
   for(const o of h.items.filter(a=>a.room===id)){
     const x=o.c*16,y=o.r*16;
     if(o.kind==='rug'||o.kind==='art'){
       const [u,l]=size(o.kind,o.facing);
       g.save();g.translate(x+u*8,o.kind==='rug'?y+l*16:-4);
       MoveisVale.paint(g,s,{...o,turn:!!(o.facing%2)},false,u,l);g.restore();
     }
   }
 }
 const cache=new WeakMap();
 function plan(s){
   const v=s.village,h=v.home,id=h.roomId;
   if(!Object.hasOwn(dimensions,id))return null;
   const key=[id,h.revision,v.homesBuilt.length,v.cellarSlots].join(':');
   if(cache.get(s)?.key===key)return cache.get(s).p;
   const [a,b]=dimensions[id],w=a*16,d=b*16;
   const p={id,nome:names[id],home:true,largura:w,profundidade:d,piso:id===cellar?'pedra':'madeira',objetos:[]};
   p.decorar=g=>decorate(g,p,s);
   function obj(x,y,bw,bd,art,nome,acao){
     const o={x,y,base:bw?[bw,bd]:null,nome,acao,h:48,interacao:[x,y+13]};
     if(typeof art==='string')o.sprite=art;
     else o.desenhar=g=>{g.save();g.translate(x,y);art(g);g.restore();};
     p.objetos.push(o);return o;
   }
   if(id==='hall'){
     for(const [name,c] of Object.entries(sideDoors))if(owned(v,name))obj(c*16,8,0,0,()=>{},names[name],'homeDoor:'+name);
   }else if(id===suite){
     const bed=obj(64,82,50,40,'bed','Cama da suíte','home');bed.h=62;
     obj(111,61,18,15,g=>{if(h.familyDay)flowers(g,s,0,0);else lamp(g,0,0);}).sombraPropria=!h.familyDay;
     obj(240,74,72,45,g=>{
       // Banheira de aduelas com dois aros, apoiada na faixa de ladrilhos.
       const oval=(c,y,w,h)=>{g.fillStyle=c;g.beginPath();g.ellipse(0,y,w,h,0,0,Math.PI*2);g.fill();};
       oval(dark,-10,35,12);
       for(let x=-35;x<35;x++){
         const arc=Math.round(Math.sqrt(1-x*x/1225)*11);
         box(g,['#452315','#c88c4a','#ad6738','#914527','#844321','#6d321a'][(x+36)%6],x,-29+arc,1,18);
         for(const y of [-26,-16]){
           box(g,dark,x,y+arc,1,4);box(g,'#8c7560',x,y+arc+1,1,2);
           if(x%6===0)box(g,gold,x,y+arc+1,1,1);
         }
       }
       oval(dark,-30,37,13);oval('#efbc75',-30,36,12);
       oval('#653718',-30,33,10);oval('#28757d',-28,32,9);oval('#53a5a6',-27,29,7);
       for(let i=0;i<7;i++)box(g,'#e5f5dc',i*4-18,-26+Math.sin(phase(s)*2+i),3,3);
       for(let i=0;i<8;i++)box(g,'#8dd4d5',-30+i*7,-23+3*Math.sin(phase(s)*2+i),5,2);
       frame(g,oak,19,-48,5,19);box(g,gold,11,-48,9,3);
       if(vapor.get(s)>performance.now()&&phase(s))for(let i=0;i<9;i++)box(g,'#fffcde99',i*6-25,-36-(phase(s)*16+i*5)%23,4,5);
     },'Banho','domestic');
     obj(185,69,8,68,g=>{
       frame(g,oak,-3,-83,6,83);box(g,'#ac743b',-2,-81,1,80);
       for(const yy of [-81,-6])frame(g,'#62442e',-4,yy,8,5);
       frame(g,oak,-2,-73,19,4);frame(g,'#e2c593',0,-73,13,32,ivory);
       for(const dx of [2,6,10])box(g,ivory,dx,-72,2,29);
       for(const yy of [-49,-46])box(g,blue,1,yy,11,2);
       for(let dx=1;dx<12;dx+=2)box(g,ivory,dx,-42,1,3);
     });
   }else if(id===cellar){
     for(let i=0;i<12;i++)obj(40+48*(i%6),46+Math.floor(i/6)*84,29,22,g=>barrel(g,i,s),
       i<v.cellarSlots?'Barril '+(i+1):'Base '+(i+1),i<v.cellarSlots?'industry':'home');
   }else if(id===library){
     for(const x of [54,266])obj(x,33,69,20,g=>{
       for(const cx of [-17,17])MoveisVale.sprite(g,'cupboard',cx,0,56,35);
       for(const cx of [-17,17])for(const top of [-42,-29]){
         box(g,'#301a13',cx-13,top,26,11);
         for(let j=0;j<6;j++){
           const u=cx-12+j*4,h=7+Math.abs(x+cx+top+j*7)%5;
           box(g,[blue,rose,copper,leaf][(x+cx+j+top+64)%4],u,top+11-h,3,h);
           box(g,gold,u,top+9,3,1);box(g,'#fff1d988',u,top+12-h,1,h-3);
         }
       }
     },'Álbum e livros','domestic');
     for(let i=0;i<6;i++)obj(40+48*i,79,20,14,g=>{
       MoveisVale.sprite(g,'crate',0,0,20,20);
       frame(g,'#68371d',-12,-22,24,6);
       box(g,'#973d3a',-7,-21,14,12);
       for(const dx of [-6,5])box(g,gold,dx,-21,1,12);
       for(let j=-4;j<5;j+=2)box(g,'#cf9649',j,-9,1,2);
       box(g,gold,-2,-16,5,1);box(g,gold,0,-18,1,5);
       const score=trophy(v,i);
       if(score!==null){
         if(score<30){
           frame(g,oak,-7,-36,14,14);box(g,ivory,-4,-31,8,2);box(g,ivory,-2,-28,4,1);
         }else{
           const metal=score>=75?gold:score>=55?'#b5ccde':copper;
           frame(g,metal,-6,-38,12,10,ivory);
           for(const x of [-9,6])frame(g,metal,x,-37,4,7);
           box(g,metal,-2,-29,4,6);box(g,metal,-6,-24,12,2);
           box(g,ivory,-4,-36,2,5);box(g,ivory,-1,-32,3,2);
         }
         box(g,[leaf,blue,rose,gold][i],-6,-17,12,5);
       }else if(h.displays[i]){frame(g,gold,-7,-35,14,14,ivory);box(g,ivory,-2,-32,4,7);}
     },'Expositor '+(i+1),'domestic');
   }else if(id===garden){
     for(let i=0;i<4;i++)obj(35+i*73,28,26,12,g=>flowers(g,s,0,0));
     for(const x of [12,w-12])obj(x,41,8,7,g=>lamp(g,0,0)).sombraPropria=true;
     for(const x of [76,212])obj(x,56,50,12,g=>{
       MoveisVale.sprite(g,'bench',0,0,37,50);
     });
   }
   for(const o of h.items.filter(o=>o.room===id&&furniture[o.kind][4]==='body')){
     const [u,l]=size(o.kind,o.facing);
     const item=obj((o.c+u/2)*16,(o.r+l)*16,u*16-4,l*16-4,g=>MoveisVale.paint(g,s,{...o,turn:!!(o.facing%2),on:true},true,u,l));
     item.sombraPropria=true;
     item.h=u===1?22:32;
   }
   cache.set(s,{key,p});return p;
 }
 function facade(g,s,x,y,k){
   const v=s.village;
   if(!v?.home)return;
   g.save();g.translate(x,y);g.scale(k,k);
   const night=s.hour>=18||s.hour<6;
   function window(x,y){
     frame(g,night?gold:'#8cbece',x-9,y-13,19,16,ivory);
     box(g,oak,x,y-12,1,14);box(g,oak,x-8,y-6,17,1);
     box(g,ivory,x-6,y-10,3,2);
   }
   if(owned(v,library)){
     for(const dx of [83,125]){
       frame(g,oak,dx-12,44,25,21);window(dx,60);
       for(let i=0;i<9;i++){
         box(g,dark,dx-i*2,37+i,4*i+1,4);
         box(g,copper,dx-i*2+1,37+i,Math.max(1,4*i-1),2);
       }
     }
   }
   if(owned(v,suite)){
     window(55,113);
     for(const dx of [40,65])frame(g,blue,dx,100,6,16);
     box(g,oak,38,120,33,1);box(g,ivory,50,120,11,9);box(g,blue,50,126,11,1);
   }
   if(owned(v,cellar)){
     frame(g,'#65544b',147,133,23,14,'#af9c88');
     for(let i=0;i<5;i++)box(g,dark,150+4*i,136,2,9);
   }
   if(owned(v,garden)){
     for(let i=0;i<8;i++)frame(g,oak,13+i*6,133,4,16);
     frame(g,copper,10,132,51,5);flowers(g,s,25,137);
     if(night)lamp(g,55,142);
   }
   g.restore();
 }
 function fridge(g,x,y,s){
   g.save();g.translate(Math.round(x),Math.round(y));
   // Caixa de gelo em carvalho, com ferragens externas e esmalte azul no congelador.
   MoveisVale.sprite(g,'cupboard',0,0,36,24);
   for(const [top,height] of [[-30,10],[-20,16]]){
     frame(g,'#633b23',-11,top,22,height,'#c9914a');
     const freezer=top===-30;
     box(g,freezer?'#345052':'#a46530',-9,top+2,18,height-4);
     for(let i=0;i<4;i++){
       box(g,freezer?'#6eaaa3':'#814725',-8+i*4,top+2,1,height-4);
       box(g,freezer?'#aacbc1':'#bc803c',-7+i*4,top+2,1,height-5);
     }
     for(const yy of [top+2,top+height-4]){
       box(g,dark,6,yy,6,3);box(g,'#b98234',7,yy,4,2);box(g,ivory,9,yy,1,1);
     }
     frame(g,'#9a6426',-11,top+2,4,height-4,ivory);
     box(g,gold,-10,top+3,1,height-6);
   }
   box(g,'#2b555c',-4,-28,9,6);
   for(const d of [-2,0,2])box(g,ivory,d,-28+Math.abs(d)/2,1,5-Math.abs(d));
   box(g,ivory,-3,-26,7,1);
   frame(g,'#f1c982',-4,-17,9,10,'#bf5241');
   const n=Math.min(3,Object.keys(s.village.chest||{}).length);
   for(let i=0;i<n;i++)box(g,blue,-1,-14+2*i,5,1);
   g.restore();
 }
 function dinner(g,x,y,s){
   if(!served.has(s))return;
   const age=(performance.now()-served.get(s))/1000;
   if(age>2.6){served.delete(s);return;}
   const t=phase(s)?age:0;
   g.save();g.translate(Math.round(x),Math.round(y));
   for(const [col,w,h] of [[dark,10,5],[ivory,9,4],['#aecac0',7,3]]){
     g.fillStyle=col;g.beginPath();g.ellipse(0,0,w,h,0,0,Math.PI*2);g.fill();
   }
   for(let i=0;i<3;i++){
     if(t>.65+i*.7)continue;
     const a=Math.max(0,t-.2-i*.7);
     box(g,[leaf,copper,rose][i],-6+i*4,-3-12*a,5,4);
     box(g,gold,-6+i*4,-3-12*a,4,1);
   }
   if(t<2)for(let i=0;i<3;i++)box(g,'#fff5c5c0',-5+i*4+Math.sin(t*7+i),-6-(t*8+i*3)%8,2,3);
   g.restore();
 }
 const api={prepare,dawn,actions,valid,info,rooms,route,enter,wake,bedAnchor,quote,plan,projects,fits,facade,fridge,dinner,
   steam:s=>vapor.set(s,performance.now()+5500),serve:s=>served.set(s,performance.now())};
 globalThis.CasaAmpliada=api;if(typeof module!=='undefined')module.exports=api;
})();
