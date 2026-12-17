// Oficinas de Vaalara. O apoio e o alvo pertencem à planta da sala.
// As frentes e seus efeitos também servem de referência para GiroPecas.
(()=>{
 'use strict';
 const sheets={};
 function atlas(id,frames){
   const img=typeof Image==='function'?new Image():null;
   if(img)img.src='arte/exclusivos-oficios-'+id+'.png';
   sheets[id]={img,frames};
 }
 atlas('padaria',[
   [21,106,322,205],[390,90,305,209],[743,109,324,200],[1157,16,225,310],
   [29,369,303,348],[385,447,313,238],[787,365,238,350],[1107,438,319,260],
   [57,764,247,283],[370,798,345,239],[749,767,310,282],[1105,762,321,285]
 ]);
 atlas('botica',[
   [93,16,209,363],[380,125,331,224],[746,90,311,269],[1146,14,215,368],
   [72,482,252,188],[421,482,254,189],[750,380,302,333],[1154,411,198,296],
   [56,760,285,291],[428,721,235,332],[747,814,284,227],[1105,749,290,302]
 ]);
 atlas('forja',[
   [74,10,255,346],[434,166,187,193],[734,168,232,191],[1054,146,351,211],
   [68,392,250,280],[426,480,170,190],[675,474,326,202],[1075,378,321,295],
   [67,706,254,349],[401,718,225,331],[685,732,272,323],[998,785,429,263]
 ]);
 // Folha, recorte, largura no mundo, limite de altura, efeito.
 const catalog={
   AlchemyLab:{
     display_shelf:['botica',0,52,71],
     counter_npc_ozzra:['botica',1,85,55,'bell'],
     workbench:['botica',2,60,51],
     reagent_cabinet:['botica',3,58,72],
     decor_vials_01:['botica',4,40,26],
     decor_vials_02:['botica',5,35,22],
     Station_Alchemy:['botica',6,54,55,'brew'],
     service_ozzra_relic_identification:['botica',7,50,57,'crystal']
   },
   Blacksmith:{
     Station_Forge:['forja',0,71,79,'forge'],
     anvil:['forja',1,60,53],
     ore_store:['forja',2,46,44],
     counter_npc_brumdar:['forja',3,85,54,'bell'],
     decor_tools:['forja',4,35,46],
     decor_heat_zone:['forja',5,41,43],
     service_brumdar_repair_discount:['forja',6,62,50,'repair'],
     tool_display:['forja',7,51,43],
     tool_reserve:['forja',8,36,43]
   },
   CarvalhoTorto:{guard_rack:['forja',9,40,50],work_tool_store:['forja',10,40,50]},
   Fishery:{
     net_rack:['botica',8,77,71],
     rod_rack:['botica',9,75,68],
     basket_store:['botica',10,68,52],
     decor_mill_mechanism:['botica',11,55,47],
     cleaning_table:['forja',11,103,83,'fish']
   },
   Bakery:{
     counter_npc_mella:['padaria',0,81,49,'bell'],
     bread_display:['padaria',1,66,46],
     preparation_table:['padaria',2,77,45],
     bread_shelf:['padaria',3,55,74],
     oven:['padaria',4,80,78,'oven'],
     oven_02:['padaria',4,80,78,'oven'],
     flour_store:['padaria',5,43,36]
   },
   AnimalYard:{clean_equipment_store:['padaria',6,39,59],feed_store:['padaria',7,45,38]},
   Dagna:{mining_gear_niche:['padaria',8,42,51],decor_stone_samples:['padaria',9,50,38]},
   GateKeeper:{decor_gate_map:['padaria',10,47,44],equipment_rack:['padaria',11,49,47]}
 };
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function effect(g,key,t,u,id){
   if(key==='bell'&&u){
     const x=id==='forja'?-17:-24;
     g.fillStyle='#ffdb68';g.fillRect(x-6-u*3,-43-u*3,2,4);g.fillRect(x+6+u*3,-43-u*3,2,4);
   }
   if(key==='oven'||key==='forge'){
     const y=key==='oven'?-36:-27;
     const glow=g.createRadialGradient(0,y,0,0,y,17);
     glow.addColorStop(0,'#ffdf69');glow.addColorStop(1,'#ff902000');
     g.globalAlpha=.4+.2*Math.sin(t*5)+.4*u;g.fillStyle=glow;g.fillRect(-17,y-17,34,34);
   }
   if(!u||key==='bell'||key==='oven'||key==='fish')return;
   const [x,y,color]={
     forge:[0,-25,'#ffdb68'],brew:[-8,-35,'#b3ff90'],
     repair:[-16,-25,'#ffd977'],crystal:[0,-39,'#f1c4ff']
   }[key];
   g.globalAlpha=u;g.fillStyle=color;
   for(let k=0;k<6;k++){
     const phase=(t*1.5+k*.38)%1;
     const dx=(k%2?1:-1)*(4+phase*(k+7));
     const dy=key==='repair'?Math.sin(phase*Math.PI)*10:phase*20;
     const px=Math.round(x+dx),py=Math.round(y-dy);
     g.fillRect(px,py,2,2);
     if(key==='crystal'){g.fillRect(px-1,py,4,1);g.fillRect(px,py-2,1,5);}
     if(key==='brew'){g.strokeStyle=color;g.strokeRect(px-1,py-1,3,3);}
   }
 }
 // A travessa pende em torno do eixo. O pé da balança e a mesa ficam imóveis.
 function weigh(g,img,left,height,use){
   const frame=sheets.forja.frames[11],baseY=-height+25;
   g.save();g.beginPath();
   g.rect(left,baseY,103,height-25);
   g.rect(left, -height,17,25);g.rect(left+51,-height,52,25);
   g.clip();g.drawImage(img,...frame,left,-height,103,height);g.restore();
   g.drawImage(img,1149,881,12,8,left+17,baseY-2,34,2);
   g.save();g.translate(left+34,-height+9);g.rotate(use*.19);
   g.drawImage(img,1068,785,142,104,-17,-9,34,25);
   g.restore();
 }
 function draw(g,house,p,t=0,activity=0){
   const spec=catalog[house]?.[p.name];
   if(!spec)return false;
   const [id,i,w,h,key]=spec,{img,frames}=sheets[id];
   if(!img?.naturalWidth)return false;
   const frame=frames[i],scale=Math.min(w/frame[2],h/frame[3]);
   const width=Math.round(frame[2]*scale),height=Math.round(frame[3]*scale);
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(p.x),Math.round(p.y));
   const use=reduced?.matches?0:activity, left=-Math.round(width/2);
   g.fillStyle='#33190852';g.beginPath();g.ellipse(0,-2,key==='fish'?83:width*.49,3,0,0,Math.PI*2);g.fill();
   if(key==='fish'&&sheets.botica.img.naturalWidth){
     for(const x of [-86,48])g.drawImage(sheets.botica.img,...sheets.botica.frames[10],x,-31,38,30);
   }
   if(key==='fish')weigh(g,img,left,height,use);
   else if(key==='crystal'&&use){
     const [x,y,w,h]=frame,top=Math.round(height*136/h);
     g.drawImage(img,x,y,w,136,left,-height-Math.round(use*5),width,top);
     g.drawImage(img,x,y+136,w,h-136,left,-height+top,width,height-top);
   }else g.drawImage(img,...frame,left,-height,width,height);
   if(key)effect(g,key,reduced?.matches?0:t+(p.name==='oven_02'?.47:0),use,id);
   g.restore();return true;
 }
 const ready=()=>Object.values(sheets).every(({img})=>!!img?.naturalWidth);
 // Na recepção o tampo é o mesmo da casa. A amostra de trabalho
 // acompanha a pessoa que atende e o conjunto continua com dois assentos.
 const tampos={
   Dagna:[[392,808,303,174,-18,-39,36,15]],
   GateKeeper:[[805,821,200,139,-18,-36,30,11],[103,863,68,130,11,-47,11,21]],
   AnimalYard:[[837,589,72,73,-20,-43,16,17],[828,465,56,36,3,-36,15,10]]
 };
 function bancada(g,house,p){
   const itens=tampos[house],img=sheets.padaria.img;
   if(!itens||p.room==='domestic'||!img?.naturalWidth||!globalThis.MoveisVale?.dining?.naturalWidth)return false;
   if(!MoveisVale.interior(g,p))return false;
   g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(p.x),Math.round(p.y));
   for(const item of itens)g.drawImage(img,...item);
   g.restore();return true;
 }
 globalThis.ExclusivosOficios={draw,catalog,ready,bancada,effect};
})();
