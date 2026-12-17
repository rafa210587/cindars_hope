'use strict';
// PROTO_MOVEIS=mouse|pad|touch node prototipo/testes/navegador.cjs
// Perfil descartável. Posições iniciais e recursos preparados. Obras via Estado, edição e uso pela interface.
module.exports=async({c,load,viewport,evaluate:e,press,sleep,until,assert,errors})=>{
 const mode=process.env.PROTO_MOVEIS,pad=mode==='pad';
 const mouse=mode==='mouse';
 await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:mouse?'no-preference':'reduce'}]});
 await viewport(...(pad||mouse?[1280,800]:[390,844]));
 if(!pad&&!mouse)await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`
   let engine;
   Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
     engine=value;const mount=value.mount;
     value.mount=(cv,api)=>{window.partida=api.state;window.painelTeste=api.open;return mount(cv,api)};
   }});
   if(${pad}){
     window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
     Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
   }`});
 const frame=()=>e('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1))))');
 async function btn(i){
   for(const on of [true,false]){await e('pad.buttons['+i+'].pressed='+on);await frame()}
 }
 const touch=(type,x,y)=>c('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x,y}]});
 const select=async name=>{
 const b=name.startsWith('#')||name.startsWith('[')?'document.querySelector('+JSON.stringify(name)+')':'[...document.querySelectorAll("#panelBody button")].find(b=>b.textContent.trim().startsWith('+JSON.stringify(name)+'))';
 await until('('+b+')?.matches(":enabled")',15);
 for(let i=0;i<42;i++){
 if(pad){if(await e(b+'===document.activeElement')){await btn(0);return}await btn(5);continue}
 const {x,y,hit}=await e('(()=>{const b='+b+',r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,hit:b.contains(document.elementFromPoint(x,y))}})()');
 if(hit){if(mouse){for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})}else{await touch('Start',x,y);await touch('End')}await sleep(120);return}
 const d=y>422?1:-1;
 if(mouse)await c('Input.dispatchMouseEvent',{type:'mouseWheel',x:640,y:420,deltaX:0,deltaY:d*220});
 else{for(let j=0;j<=6;j++){await touch(j?'Move':'Start',190,425+d*(90-28*j));await sleep(45)}await touch('End')}
 await sleep(260)
 }
 throw Error('Inacessível '+name)
 };
 const interact=async()=>{if(pad)await btn(0);else if(mouse)await press('e','KeyE');else await select('#interact');await sleep(160)};
 const close=async()=>{if(await e('!document.querySelector("#shade").hidden')){if(pad)await btn(1);else if(mouse)await press('Escape','Escape');else await select('#close');await sleep(180)}};
 const play=async()=>{await load();await sleep(320);await select('#start');await until('!!partida() && document.querySelector("#shade").hidden',35);await sleep(450)};
 const state=expr=>e('(()=>{const s=partida(),v=s.village,h=v.home,g=PlantaCabana.grade(s);'+expr+'})()');
 const layout=()=>state('return [g.leito,...h.items].map(o=>[o.kind||"bed",o.c-g.door[0],o.r===0?"wall":o.r-g.door[1],o.use,o.on,o.turn,o.facing])');
 const save=async()=>{const prev=await layout();assert.ok(await state('return Estado.salvar(s,"campanha")'));await play();assert.deepEqual(await layout(),prev);console.log(mode,'reload OK',prev.length)};
 const expand=async(id,n,conflict=false)=>{
   const extra=id.startsWith('house'),prev=await layout();
   const balance=()=>state('return [s.gold,s.bag.item_material_wood,v.construction]');
   const before=await balance();
   const panel=extra?'home':'buildings';
   const sel=extra?'[data-action-text^="'+await e('CasaAmpliada.projects["'+id+'"][0]')+' ·"]':'[data-project="'+id+'"]';
   // A comparação entre duas renderizações não identifica uma peça ausente nas duas.
   await e(`(()=>{
     if(!window.pecasDesenhadas){
       const draw=CanvasRenderingContext2D.prototype.drawImage;
       CanvasRenderingContext2D.prototype.drawImage=function(image,x,y){
         if(image===MoveisVale.kitchen&&this.canvas.hasAttribute('aria-label')&&this.canvas.id!=='world'){
           if(x===84)pecasDesenhadas.push('bancada');
           if(x===111)pecasDesenhadas.push('despensa');
         }
         if(image===MoveisVale.bedding&&this.canvas.hasAttribute('aria-label')&&this.canvas.id!=='world')pecasDesenhadas.push('bed');
         if(image===MoveisVale.sheet&&this.canvas.hasAttribute('aria-label')&&this.canvas.id!=='world'){
           const entry=Object.entries(QuadrosMundo).find(([,frames])=>frames[0]?.[0]===1&&frames[0][1]===x&&frames[0][2]===y);
           if(entry)pecasDesenhadas.push(entry[0]);
         }
         return draw.apply(this,arguments);
       };
     }
     window.pecasDesenhadas=[];
   })()`);
   await e('painelTeste("'+panel+'")');
   await select(sel);
   await until('document.querySelectorAll(".cabana-comparar canvas[data-ready]").length===2',45);
   assert.deepEqual(await balance(),before);
   const drawing=await e('document.querySelectorAll(".cabana-comparar canvas")[1].toDataURL()');
   const key={expansion:'bed',kitchen:'bancada',pantry:'despensa',houseLibrary:'cupboard',
     houseCellar:'barrel_keyart_v4',houseVeranda:'bench',houseSuite:'rug'}[id];
   assert.ok(await e('pecasDesenhadas.includes("'+key+'")'),'Faltou desenhar '+key);
   if(process.env.PROTO_FOTO_OBRA)require('node:fs').writeFileSync('Library/interior-'+mode+'-'+id+'.png',Buffer.from(drawing.split(',')[1],'base64'));
   if(conflict){
     await until('document.querySelector("#panelBody").innerText.includes("Baú → coluna")',15);
     if(process.env.PROTO_FOTO_OBRA){
       const shot=await c('Page.captureScreenshot',{format:'png'});
       require('node:fs').writeFileSync('Library/previa-obra-'+mode+'.png',Buffer.from(shot.data,'base64'));
     }
   }
   await select('#cab-cancel');
   assert.deepEqual(await balance(),before);
   assert.deepEqual(await layout(),prev);
   await select(sel);
   await select('#cab-confirm');
   const paid=await balance();
   assert.equal(paid[2]?.id,id);
   assert.ok(paid[0]<before[0]&&paid[1]<before[1]);
   await close();
   const built=await state('for(let i=0;i<'+n+';i++)Estado.dispatch(s,"v:bed:sleep");return v.homesBuilt');
   assert.ok(built.includes(id),JSON.stringify(built));
   if(conflict){
     const [bed,chest,lamp]=await layout();
     assert.deepEqual(bed,prev[0]);assert.deepEqual(lamp,prev[2]);
     assert.equal(Math.abs(chest[1]-prev[1][1])+Math.abs(chest[2]-prev[1][2]),1);
   }else assert.deepEqual(await layout(),prev);
   const delivered=await state('const cv=document.createElement("canvas");Mundo.housePreview(cv,s,"'+(extra?id:'ground')+'");return cv.toDataURL()');
   assert.ok(delivered===drawing,'Prévia diferente da entrega em '+id);
   console.log(mode,id,'prévia, cancelamento, contratação e entrega OK');await save();
 };
 const near=async kind=>{
 await close();
 const label=await state('const p=PlantaCabana.alvos(s).find(p=>'+(['bed','cabEdit','domestic'].includes(kind)?'p.itemIndex==null&&p.area==="'+kind+'"':'h.items[p.itemIndex]?.kind==="'+kind+'"')+');if(!p||!PlantaCabana.livre(s,p.x*1500,p.y*1000,true))throw Error("alvo inválido '+kind+'");s.x=p.x;s.y=p.y;return p.label');
 await sleep(350);await until('document.querySelector("#near").textContent==='+JSON.stringify(label),18);await interact()
 };
 const move=async(title,dir,solid=true)=>{
 await select('Mover · '+title);
 for(const orientation of ['Esquerda','Costas','Direita','Frente']){
   await select('Girar');
   await until('[...document.querySelectorAll("#panelBody button")].some(b=>b.textContent.startsWith("Girar")&&b.textContent.includes('+JSON.stringify(orientation)+'))',18);
 }
 await select(dir);
 if(solid){const detail=()=>e('[...document.querySelectorAll("button")].find(b=>b.textContent.startsWith("Mudar ponto")).textContent');const from=await detail();await select('Mudar ponto');assert.notEqual(await detail(),from)}
 await select('Mover · '+title);console.log(mode,'move',title)
 };
 const use=async(stage)=>{
 if(stage){
   await near('domestic');
   await until('document.querySelector("#panelTitle").textContent==="Geladeira"&&!!document.querySelector("#panelBody .info canvas")',18);
   const fridge=await e('document.querySelector("#panelBody").textContent');
   assert.match(fridge,/Preparar ·/);assert.doesNotMatch(fridge,/Servir /);await close();
 }
 for(const k of ['lamp','chair','wardrobe','table','chest','bed']){
 const before=await state('return {on:!!h.items.find(o=>o.kind==="lamp")?.on,day:s.day,bread:s.bag.item_consumable_food_bread}');
 if(k==='table')await state('s.hunger=55');
 await near(k);
 if(k==='lamp')assert.notEqual(await state('return !!h.items.find(o=>o.kind==="lamp").on'),before.on);
 if(k==='chair'){await until('document.querySelector("#near").textContent==="Levantar"',15);await interact();await until('document.querySelector("#near").textContent==="Sentar"',15)}
 if(k==='wardrobe'){await select('Guardar conjunto atual');assert.ok(await state('return !!v.cabana.outfit'));await select('Vestir conjunto')}
 if(k==='table'){
   await until('document.querySelector("#panelTitle").textContent==="Servir à mesa"&&!!document.querySelector("#panelBody .info canvas")',18);
   assert.doesNotMatch(await e('document.querySelector("#panelBody").textContent'),/Preparar ·|Geladeira/);
   await select('Servir ');await until('partida().bag.item_consumable_food_bread==='+ (before.bread-1),24)
 }
 if(k==='chest'){const side=stage===0?'bag':'chest';const sel='[data-chest-side="'+side+'"]';const item=await e('document.querySelector('+JSON.stringify(sel)+').dataset.item');await select(sel+' button');await select('#chest-transfer-confirm');await until('!!partida().village.chest['+JSON.stringify(item)+']==='+(!stage),20)}
 if(k==='bed'){await select('Dormir até amanhã');await until('partida().day==='+ (before.day+1),30)}
 console.log(mode,'use',stage,k);await close();
 }
 };
 try{
 await load();
 assert.ok(await e('(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;Aventura.init(s);s.gold=5000;s.bag.item_material_wood=90;s.bag.item_consumable_food_bread=10;Mochila.sync(s);CasaAmpliada.enter(s,"ground");return Estado.salvar(s,"campanha")})()'));
 await play();
 if(process.env.PROTO_CONFLITO_OBRA){
   await state('v.homesBuilt.push("expansion","kitchen");CasaAmpliada.dawn(s);h.items=[{room:"ground",kind:"chest",c:2,r:5,use:2},{room:"ground",kind:"lamp",c:2,r:4,on:true}];CasaAmpliada.enter(s,"ground");');
   await expand('pantry',3,true);
   await near('chest');await until('!!document.querySelector("#chest-transfer-confirm")',20);
   assert.deepEqual(errors,[]);console.log(mode,'conflito PASS');return;
 }
 await near('cabEdit');await move('Cama velha','←');await close();await save();
 await near('bed');await select('Dormir até amanhã');await until('partida().day===2',30);await close();
 await expand('expansion',2);
 await state('v.cabana.restaurada=true');await near('cabEdit');await move('Cama restaurada','←');await close();
 await state('h.items=[["wardrobe",5,0],["art",3,0],["table",3,3],["chair",6,3],["lamp",7,4],["chest",0,5],["rug",1,5]].map(([kind,c,r])=>({kind,c,r,room:"ground"}));h.revision++;if(!MobiliaCabana.check(g,h.items))throw Error("fixture");');
 await near('cabEdit');
 for(const name of ['Armário','Quadro','Mesa','Cadeira','Luminária','Baú','Tapete'])await move(name,['Tapete','Baú'].includes(name)?'→':'←',!['Quadro','Tapete'].includes(name));
 await close();console.log(mode,await layout());await save();
 await use(0);await save();await expand('kitchen',3);await expand('pantry',3);
 for(const id of ['houseVeranda','houseLibrary','houseCellar','houseSuite']){
   const days=await state('s.gold=9000;s.bag.item_material_wood=64;Mochila.sync(s);if(!v.homesBuilt.includes("wine")){v.homesBuilt.push("wine");v.buildingLevels.wine=1}return CasaAmpliada.quote(s,"'+id+'").ready-s.day');
   await expand(id,days);
 }
 await state('s.bag.item_consumable_food_bread=4;Mochila.sync(s)');
 await use(1);await save();assert.deepEqual(errors,[]);console.log(mode,'PASS')
 }catch(err){console.log(await e('({focus:document.activeElement?.outerHTML.slice(0,100),near:document.querySelector("#near").textContent,text:document.body.innerText.slice(-520)})'),errors.slice(0,2));throw err}
};
