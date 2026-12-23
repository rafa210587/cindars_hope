/* Smoke por DevTools Pipe. Usa somente Node e um Chrome/Edge instalado. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(fs.existsSync);
if(!exe)throw Error('Defina CHROME_PATH para um navegador Chromium.');
const base=path.resolve('prototipo'),out=path.resolve('Library/video-frames');
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,'cindar-piloto-'));


const proc=spawn(exe,['--headless','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--disable-sync','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
const waiting=new Map(),errors=[];let counter=0,buf=Buffer.alloc(0),session,stderr='';
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-3000));
proc.on('exit',()=>{for(const f of waiting.values()){clearTimeout(f.timer);f.reject(Error('Navegador encerrou. '+stderr));}waiting.clear();});
proc.stdio[4].on('data',d=>{
  buf=Buffer.concat([buf,d]);let end;
  while((end=buf.indexOf(0))>=0){const msg=JSON.parse(buf.subarray(0,end));buf=buf.subarray(end+1);
    if(msg.id){const cb=waiting.get(msg.id);if(cb){waiting.delete(msg.id);clearTimeout(cb.timer);if(msg.error)cb.reject(Error(msg.error.message));else cb.resolve(msg.result);}}
    if(msg.method==='Network.loadingFailed'&&msg.params.type==='Script')console.log(msg.params.errorText);
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text);
  }
});
function c(method,params={},sid=session){const id=++counter;return new Promise((resolve,reject)=>{
  const timeout=method==='Runtime.evaluate'&&(process.argv.includes('--companhia')||process.argv.includes('--limpeza'))?720000:90000;
  waiting.set(id,{resolve,reject,timer:setTimeout(()=>{waiting.delete(id);reject(Error('Timeout '+method+' '+stderr));},timeout)});
  proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0');
});}
async function evaluate(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
async function until(expr,maxChecks=160){for(let i=0;i<maxChecks;i++){if(await evaluate(expr))return;await sleep(75);}throw Error('Condição ausente · '+expr+' · '+await evaluate('document.body.innerText.slice(-400)')+' · '+errors.join('\n'));}
const viewport=(w,h)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});

let server;
async function battleUrl(){
  server=require('node:http').createServer((req,res)=>{
    let file;
    try{file=path.resolve(base,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));}catch{}
    if(!file||!file.startsWith(base+path.sep)||req.method!=='GET')return res.writeHead(403).end();
    const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
    fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(source(file,data)));
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  return 'http://127.0.0.1:'+server.address().port+'/index.html';
}
const estilo=process.argv.includes('--estilo'),npcs=estilo||process.argv.includes('--npcs'),pair=process.argv.includes('--dupla'),variant=npcs&&!process.argv.includes('--catalogo')?(estilo?'estilo':'npcs'):pair?'dupla':'final',mode=process.argv[2];assert(['andar','trabalho','luta',...(pair?['equipar','machado','guarda']:[])].includes(mode));
const root=path.resolve('Library/EstilosGurd'),dest=path.join(root,variant+'-'+mode);fs.mkdirSync(dest,{recursive:true});
function source(file,data){
 let name=path.basename(file);
 if(pair&&name==='piloto-arte.js')return data.toString().replace("if(layer==='secundaria')","if(layer==='rosto'){face();ctx.restore();return;} if(layer==='escudo'){if(mount)shield(mount);ctx.restore();return;} if(layer==='instrumento'){if(g?.tool||g?.kind==='shovel')accessory();else if(onBack&&!opt.hideStarter)carry();else held();if(p.dual&&!onBack)offhand();ctx.restore();return;} if(layer==='secundaria')");
 if(name==='app.js')return data.toString().replace('  setInterval(()=>{','  void (()=>{').replace('  function play(state,kind){','  window.jogar=play;window.ler=()=>s;window.controle=()=>world;function play(state,kind){');
 if(name==='mundo.js')return data.toString().replace('mostrarPose=guardarPose(x,y,h,pintarHeroi);','pintarHeroi(ctx);').replace('if(!active)return;raf=requestAnimationFrame(frame);','if(!active)return;window.avancar=frame;').replace('raf=requestAnimationFrame(frame);','window.avancar=frame;window.info=()=>({W,H,zoom,dir,stride,walk,blocked:api.blocked(),camera:{scale:camera?.scale,left:camera?.left,top:camera?.top},p:[state()?.x*W,state()?.y*H],b:occupants.find(a=>a.key===window.targetKey)});');
 return data;
}
async function main(){
 const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await c('Runtime.enable');await c('Page.enable');await viewport(1440,900);
 if(process.argv.includes('--elenco-visual')){
   const atlas=process.argv.includes('--atlas27'),folder=atlas?'atlas27':'elenco-campo';
   const hashes=JSON.parse(fs.readFileSync(path.join(base,'evidencia/'+folder+'/fontes.json')));
   for(const [file,expected] of Object.entries(hashes))
     assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(base,file))).digest('hex'),expected,'Recapturar após mudança em '+file);
   const url=require('node:url').pathToFileURL(path.resolve(base,'elenco.html')).href;
   await viewport(1260,1700);await c('Page.navigate',{url:url+'?oficios=1&comparar=1'+(atlas?'&atlas27=1':'')});
   await until("document.readyState==='complete'&&document.querySelectorAll('.card').length==="+(atlas?27:30));
   if(process.argv.includes('--grupo30')){
     await evaluate("group30.open=true;true");
     for(let i=0;i<5;i++){
       await evaluate("actions30["+i+"].click();true");
       await until("video30.readyState>=2&&video30.videoWidth===1200&&video30.videoHeight===1212&&Math.abs(video30.duration-11.52)<.02");
       await evaluate("video30.pause();true");
       for(let d=0;d<8;d++){
         await evaluate("$('directions30').children["+d+"].click();true");
         await until("!video30.seeking&&Math.abs(video30.currentTime-"+d*1.44+")<.02");
       }
     }
     await evaluate("group30.open=false;true");
     console.log('5 filmes do elenco, 40 atalhos');
   }
   for(const action of ['work','walk']){
     await evaluate("document.getElementById('"+action+"').click()");
     await evaluate('paused=true');
     if(action==='work')assert(await evaluate("compare&&mode==='oficio'&&cards.every(c=>periodosOficio[c.a.key]>0)"));
     for(const d of [0,1,2,3,4,5,7,6]){
       await evaluate("$('dirs').children["+d+"].click();true");
       await until("cards.every(c=>c.pic.complete&&new URL(c.pic.src).pathname.endsWith('/"+folder+"/'+c.a.key+'-'+mode+'-'+dir+'.png')&&c.pic.naturalWidth===2688&&c.pic.naturalHeight===448&&(!atlas&&mode!=='oficio'||(c.prev.complete&&c.prev.naturalWidth===2688&&c.ctx.canvas.width===368&&c.prev.src.includes('-'+mode+'-'+dir+'.png'))))");
     }
     if(action==='work'){
       assert(await evaluate("cards.every(c=>c.pic.naturalHeight===c.prev.naturalHeight)"));
       const height=await evaluate("Math.ceil(document.querySelector('footer').getBoundingClientRect().bottom+28)");
       const shot=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1260,height,scale:1}});
       fs.writeFileSync(path.join(base,'evidencia/'+folder+'/oficios.png'),Buffer.from(shot.data,'base64'));
     }
     await evaluate("$('step').click();true");
     assert.equal(await evaluate("frame===1&&dir===6&&cards.every(c=>c.b.querySelector('canvas').clientWidth>0)"),true);
   }
   const height=await evaluate("Math.ceil(document.querySelector('footer').getBoundingClientRect().bottom+28)");
   const shot=await c('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1260,height,scale:1}});
   fs.writeFileSync(path.join(base,'evidencia/'+folder+'/companheiros.png'),Buffer.from(shot.data,'base64'));
   await evaluate("$('search').value='hess';filter();true");
   assert.equal(await evaluate("cards.filter(c=>!c.b.hidden).length"),1);
   await evaluate("$('search').value='';filter();cards[0].b.click();true");
   if(atlas)await until("!$('atlasSheet').hidden&&$('atlasSheet').naturalWidth===2944&&movie.hidden");
   for(const action of ['combat','gear','ai']){
     await evaluate("$('"+action+"').click();true");await until('movie.readyState>=2');
   }
   assert(await evaluate("cards.every(c=>ciclosFilmados[c.a.key].length===12)"));
   assert(await evaluate(`(async()=>{
     movie.pause();
     for(const card of cards){
       openActor(card.a);movie.pause();
       const image=new Image();image.src=$('sheet').href;await image.decode();
       if(!image.src.includes('/'+card.a.key+'.png')||image.naturalWidth!==(renovado(card.a.key)?2944:1616)||image.naturalHeight!==(renovado(card.a.key)?1220:960))return false;
     }
     return true;
   })()`));
   if(atlas&&process.argv.includes('--armaduras')){
     for(let n=0;n<27;n++){
       const result=await evaluate(`(async()=>{
         const a=cards[${n}].a;
         openActor(a);showVideo('gear');movie.pause();
         const wait=async ok=>{
           for(let i=0;i<400;i++){
             if(movie.error)throw Error(movie.src);
             if(movie.readyState>=2&&!movie.seeking&&ok())return;
             await new Promise(r=>setTimeout(r,20));
           }
           throw Error('Traje '+a.key+' '+movie.currentTime);
         };
         await wait(()=>movie.currentSrc.includes('/elenco-rig/'+a.key+'.mp4'));
         if(movie.videoWidth!==2048||movie.videoHeight!==1050||Math.abs(movie.duration-9.6)>.01||jumps.hidden)return false;
         const buttons=[...jumps.children].filter(b=>!b.hidden);
         for(const [i,b] of buttons.entries()){
           b.click();await wait(()=>Math.abs(movie.currentTime-1.6*i)<.01);
         }
         return buttons.length===6&&buttons[5].textContent==='Retorno';
       })()`);
       assert(result,'Conjunto '+n);
     }
     console.log('27 vídeos e 162 atalhos de armadura');
   }
   if(atlas&&process.argv.includes('--videos27')||!atlas&&process.argv.includes('--ciclos30')){
     const results=[];
     for(let index=0;index<(atlas?27:30);index++){
       const res=await evaluate(`(async()=>{
         const a=cards[${index}].a;
         openActor(a);
         const once=(event)=>new Promise((resolve,reject)=>{
           const done=()=>{movie.removeEventListener('error',fail);resolve()};
           const fail=()=>{movie.removeEventListener(event,done);reject(Error('Falha '+movie.src))};
           movie.addEventListener(event,done,{once:true});movie.addEventListener('error',fail,{once:true});
         });
         let check=0;
         for(const clip of (atlas?[null,...ciclosFilmados[a.key]]:ciclosFilmados[a.key])){
           if(clip)$('tech').value=clip.id;
           showVideo(clip?'combat':'ai');movie.pause();
           await once('loadeddata');
           const src=clip?'ciclos-finais30/'+a.key+'-'+clip.id:'atlas27/ataques/'+a.key;
           const duration=clip?clip.frames/10:11.52;
           if(!movie.src.includes('/'+src+'.mp4')||Math.abs(movie.duration-duration)>.06||movie.videoWidth!==(clip?840:800)||movie.videoHeight!==(clip?500:972)||jumps.hidden)
             throw Error(src+' duração '+movie.duration+' / '+duration);
           for(let d=7;d>=0;d--){
             const ready=once('seeked');jumps.children[d].click();await ready;
             if(Math.abs(movie.currentTime-(clip?clip.starts[d]/10:d*1.44))>.01)throw Error(src+' rumo '+d);
             check++;
           }
         }
         return [a.key,check];
       })()`);
       assert.equal(res[1],atlas?104:96);results.push(res);
       console.log(res.join(' '));
     }
     fs.writeFileSync(path.join(base,atlas?'evidencia/atlas27/saltos.json':'evidencia/ciclos-finais30/saltos.json'),JSON.stringify(results,null,2));
   }
   await evaluate("$('next').click();$('prev').click();$('close').click();true");
   assert.deepEqual(errors,[]);console.log(atlas?'27 personagens · 432 pares': '30 personagens · 480 folhas · 8 direções · filtro e vídeos OK');return;
 }
 if(process.argv.includes('--galeria')){
   const url=require('node:url').pathToFileURL(path.resolve(base,'personagens.html')).href;
   for(const [key,at] of Object.entries({npc_brumdar:2.881,npc_gurd:2.881,npc_vaalara_wanderer_01:9.001,npc_nimble:9.001,npc_savra:7.561,npc_thalindra:5.281})){
     await c('Page.navigate',{url:url+'?oclusao='+key});
     await until(`document.readyState==='complete'&&document.querySelector('#membro')?.value==='${key}'&&
       document.querySelector('#luta')?.src.endsWith('/oclusao-elenco/${key}.mp4')&&
       !document.querySelector('#limitesComparacao').hidden&&!document.querySelector('#luta').seeking&&
       document.querySelector('#parecer').textContent.length>25&&
       Math.abs(document.querySelector('#luta').currentTime-${at})<.01`);
     if(key==='npc_vaalara_wanderer_01')await until("!document.querySelector('#cabecaPeregrino').hidden&&document.querySelector('#cabecaPeregrino img').naturalWidth===1216");
   }
   if(process.argv.includes('--cortes')){
     for(const [key,dir] of Object.entries({npc_hess:3,npc_orlan:5,npc_mella:0,npc_sylveth:0,npc_renko:3,npc_zrix:7})){
       await c('Page.navigate',{url:url+'?cortes='+key});
       await until(`document.readyState==='complete'&&document.querySelector('#membro')?.value==='${key}'&&
         document.querySelector('#luta')?.src.endsWith('/cortes-elenco/${key==='npc_hess'?'prisma/':key==='npc_mella'?'flexao/':key==='npc_orlan'?'acabamento/':''}${key}.mp4')&&
         !document.querySelector('#luta').seeking&&
         Math.abs(document.querySelector('#luta').currentTime-${dir*1.44+(key==='npc_hess'?.781:.301)})<.01`);
     }
     console.log('6 atalhos de cabeça e corpo conferidos');
   }
   if(process.argv.includes('--atalhos')){assert.deepEqual(errors,[]);console.log('6 atalhos conferidos');return;}
   await c('Page.navigate',{url});await until("!location.search&&document.readyState==='complete'&&!!document.querySelector('#filme')");
   await evaluate(fs.readFileSync('prototipo/testes/dupla/galeria.js','utf8')+';true');
   if(process.argv.includes('--trajes-atuais')){
     const keys=await evaluate('elencoEquipado.map(a=>a.key)');
     assert.equal(keys.length,30);
     for(const key of keys)await evaluate('conferirTrajes("'+key+'")');
     assert.deepEqual(errors,[]);console.log('30 vídeos · 150 conjuntos e 27 retornos conferidos');return;
   }
   if(process.argv.includes('--ciclos')){
     const keys=await evaluate('Object.keys(ciclosFilmados)');assert.equal(keys.length,30);
     const only=process.argv.find(x=>x.startsWith('--tecnica='))?.slice(10);
     let total=0;
     for(const key of keys){
       const jumps=await evaluate('conferirCiclos("'+key+'",'+JSON.stringify(only||null)+')');
       if(!only)assert.equal(jumps,96);total+=jumps;
     }
     assert(total>0);console.log({videos:total/8,jumps:total});
     for(const [key,id] of [['npc_gurd','O18'],['npc_thalindra','M05'],['npc_maelor','N6'],['npc_hess','S06']]){
       await c('Page.navigate',{url:url+'?ciclo='+key+'&tecnica='+id});
       await until("document.querySelector('#membro')?.value==='"+key+"'&&document.querySelector('#escolherCiclo')?.value==='"+id+"'&&document.querySelector('#luta')?.readyState>=2&&Math.abs(document.querySelector('#luta').currentTime-ciclosFilmados."+key+".find(i=>i.id==='"+id+"').focus/10)<.01");
     }
     console.log('4 atalhos de ciclo conferidos');
     assert.deepEqual(errors,[]);return;
   }
   console.log(await evaluate("conferirComparacoes('fx')"));
   if(process.argv.includes('--efeitos')){
     for(const [key,frame] of Object.entries({npc_sael:88,npc_thalindra:88,npc_nimble:10,npc_mella:159})){
       await c('Page.navigate',{url:url+'?efeitos='+key});
       await until("document.querySelector('#membro')?.value==='"+key+"'&&Math.abs(document.querySelector('#luta').currentTime-"+frame+"*.06)<.01");
     }
     assert.deepEqual(errors,[]);console.log('4 atalhos de efeitos conferidos');return;
   }
   console.log(await evaluate('conferirComparacoes(true)'));
   if(process.argv.includes('--cortes')){assert.deepEqual(errors,[]);return;}
   console.log(await evaluate('conferirComparacoes()'));
   const checked=await evaluate('conferirGaleria()');console.table(checked);
   if(errors.length)throw Error(errors.join('\n'));
   return;
 }
 await c('Page.navigate',{url:await battleUrl()});await until('window.avancar&&window.jogar&&document.readyState==="complete"');

 for(const f of pair?['../dupla/dupla',...(npcs?['../dupla/npcs','../dupla/estilo-npcs','../dupla/fidelidade','../dupla/catalogo-npcs','../dupla/tomada-npcs']:[]),'../dupla/auditar','../dupla/mostra','../dupla/catalogo',...(fs.existsSync('prototipo/testes/dupla/habilidades.js')?['../dupla/habilidades']:[])]:['gurd-heroi','heroi-detalhe','estilos'])await evaluate(fs.readFileSync('prototipo/testes/estilos-gurd/'+f+'.js','utf8')+'\n;true');
 async function setup(mode,hd,pair,npcs,estilo){
 const load=async src=>{const im=new Image;im.src=src;await im.decode();return im};
 const [atlas,sheet]=await Promise.all([load(hd),load('arte/habitantes/npc_gurd.png')]);
 const skin=pair?Dupla(...await Promise.all(['corpos','membros','gurd','heroi','rostos','heroi','rostos'].map(n=>load('testes/dupla/'+n+'.png')))):null;
 const equip=mode==='equipar';
 const s=Estado.novo();s.intro=-1;s.tutorial=false;s.hour=9;s.scene='farm';s.x=.47;s.y=.589;s.village.weather='Sol';
 Aventura.init(s);
 const guard=mode==='guarda',fight=guard||mode==='luta'||mode==='machado',walk=mode==='andar'||equip;
 if(!walk){
 s.scene='cave';Object.assign(s.adv,{world:713,floor:20,grace:0,heading:'right',left:null});
 Aventura.view(s);s.adv.visited['1-20'].enemies=[];s.x=60.5/96;s.y=18.5/64;
 }
 const G=GrupoCampanha,b=G.create('npc_gurd');
 if(mode==='machado')b.gear.id='weapon_axe_steel';
 b.views=Piloto.dirs.map(dir=>ElencoArticulado.companion(b.key,dir,sheet));
  if(pair)window.banco=()=>catalogoDupla(s,b,skin);if(pair)window.overlaps=()=>auditarDupla(skin,s,b);
  if(estilo)window.atlasNpcs=await load('testes/dupla/sael-brumdar.png');
 if(npcs)window.fidelity=()=>fidelidadeNpcs(load,skin,s);
 if(estilo)window.armCheck=()=>visibilidadeArco(load,skin,s); const npcTake=npcs?await tomadaNpcs(load,skin,s,mode):null;
 if(estilo)window.pairBank=()=>catalogoDupla(s,b,skin);
 if(estilo)window.impactCheck=()=>impactos(banco(),catalogoDupla(s,b,skin),npcTake); if(pair&&fight&&!npcs){
   window.audit=[];
   for(const id of ['weapon_hammer_steel','weapon_axe_steel'])for(const dir of Piloto.dirs)for(const action of ['light','heavy']){
     const opt={...G.equipped(null,b,dir,action,null),id,inHand:true,carry:'hand'};
     skin(opt,true);
     for(let frame=0;frame<Piloto.frames(action,id);frame++){
       const p=Piloto.pose(opt,frame);
       window.audit.push({id,dir,action,frame,gripEnd:opt.stance.gripEnd||0,center:opt.headCenter(p),chest:p.chest,blade:p.blade,limbs:p.limbs,grip:p.gripDistance});
     }
   }
 }
 const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const buf=make(600,510),g=buf.getContext('2d'),crop=make(1250,330);
 let i=0,pt,metrics;
 const orig=HeroiEquipado.draw;
 HeroiEquipado.draw=function(ctx,base,x,y,h,a,input){
 if(!input.world)return orig(...arguments);
 const m=ctx.getTransform();pt=m.transformPoint({x,y});
 const len=walk?20:guard?12:fight?68:npcs?32:pair?18:36;
 const d=(pair||walk?[2,1,0,7,6,5,4,3]:fight?[1,0,7,3]:[1,0,5,3])[Math.floor(i/len)%8];
 const dir=Piloto.dirs[d],f=i%len,phase=f%18/18,action=guard?'idle':f<24?'light':'heavy';
 const actor={...HabitantesAnimados.gait(b.key,d,0),key:b.key,sector:d};
 metrics=[pt.x,pt.y,h*m.a,dir,[]];
 for(let j=0;j<(pair?4:5);j++){
 const take=window.mostra?mostra.render(i,j):npcTake?.(j,dir,f,input.distance);
 if(window.mostra&&!take)continue;
 const orc=take?take.orc:pair?j>=2:j>0&&j<4;
 const armor=equip&&i>=20&&i<140;
 if(equip){
   b.gear.armor=armor?'item_armor_heavy_steel':b.defaults.armor;
   b.gear.id=armor?'weapon_axe_steel':b.defaults.id;
 }
 let opt,frame;
 if(take)({opt,frame}=take);else{
 opt=orc?G.equipped(g,b,dir,'idle',null):HeroiEquipado.look(armor?{...a,worn:{...a.worn,armor:'item_armor_heavy_steel'}}:a,{dir,rural:!fight,id:armor?'weapon_axe_steel':'weapon_sword_iron'});
 opt.costume={...opt.costume};
 if(!orc&&(pair||j===0))delete opt.costume;
 
 if(fight){
 Object.assign(opt,{action,carry:'hand',inHand:true,hideStarter:false});frame=f<24?f:f-24;
 }else{
 opt.hideStarter=true;opt.inHand=false;
 frame=HeroiEquipado.motion(opt,{dir,time:i/20,walking:walk,distance:input.distance,remaining:-Infinity,
 ...walk?{}:{pose:{action:'pick',dir,t:phase,age:phase*.9},outcrop:true,tool:'pick',action:'pick',age:phase*.9}});
 }
 if(pair&&(j===1||j===2))skin(opt,orc,armor);
 if(!pair&&(j===1||j===2))GurdHeroi(opt,actor,sheet,j===2);
 if(!pair&&(j===2||j===3))GurdAtlas(opt,actor,atlas,j===2);
 if(armor)opt.hideStarter=false;
 }
 const p=take?.p||Piloto.pose(opt,frame);
 if(j===4)HeroiDetalhe(opt,base,p);
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,600,510);g.setTransform(3,0,0,3,60,48);
 Oficina.paint(g,base,opt,frame,'all',p);
 const z=h/66*(npcs?(orc?.98:1.08):orc?1.13:1),k=z*(npcs?(orc?1.17:.96):orc?1.09:1),[sx,sy]=Piloto.rootStep(opt,frame);
 // Reservar espaço à frente da lança durante toda a tomada, sem mudar o zoom.
 const lance=window.mostra&&Tecnica.family(opt.id)==='spear';
 const xx=x+(pair?(j-1.5)*310:(j-2)*250)/m.a-(lance?31*k*p.dx:0);
 const ground=y-(lance?36*z*Math.max(0,p.dy):0);
 if(!walk&&!fight&&!npcs){
   const side=Math.cos(d*Math.PI/4),down=Math.sin(d*Math.PI/4);
   ctx.save();ctx.translate(xx+(pair&&d===6?24:side*46)*k,y+down*(pair?(d===6?19:22):29)*z);ctx.scale(k,z);
   ArteAfloramentos.draw(ctx,{id:'copper',copper:true,x:0,y:0,hits:1},i/20);ctx.restore();
 }
 ctx.save();ctx.fillStyle="rgba(29,17,13,.27)";ctx.beginPath();ctx.ellipse(xx+sx*k,ground+sy*z,17*k,4*z,0,0,Math.PI*2);ctx.fill();ctx.restore();if(pair)ctx.imageSmoothingEnabled=!take&&(j===0||j===3);ctx.drawImage(buf,xx+(sx-100)*k,ground+(sy-120)*z,200*k,170*z);
 metrics[4].push([opt.action,frame,p.head,opt.gesture?.tool,...pair?[opt.id,opt.suit,p.limbs.map(l=>[l.hand,l.foot,l.shoulder]),opt.headCenter?.(p),p.chest,p.blade,p.limbs.map(l=>l.wrist),p.gripDistance,opt.stance?.gripEnd||0]:[]]);
 }
 return true;
 };
 jogar(s,'teste');controle().zoomBy(walk?3:7);const cv=document.querySelector('#world');
 window.tick=t=>{avancar(t);return metrics};
 window.lastCrop=crop;window.shot=(n,lossless=false)=>{i=n;pt=null;if(walk){const angle=(2-Math.floor(i/20))*Math.PI/4;controle().steer(Math.cos(angle),Math.sin(angle))}tick(10140+n*(walk?20:50));if(!pt)throw Error('sem ator');
 crop.getContext('2d').drawImage(cv,Math.round(625-pt.x),Math.round(240-pt.y));
 metrics.push(info().stride,info().dir,info().walk);return {metrics,photo:(window.mostra?.label(i,crop)||crop).toDataURL(lossless?'image/png':'image/webp',.995).split(',')[1]}};
 tick(10000);
 }
 const hd=pair?'testes/dupla/corpos.png':'data:image/png;base64,'+fs.readFileSync('Assets/_Game/Resources/NpcWalkSprites/npc_gurd_walk.png').toString('base64');
 await evaluate('('+setup.toString()+')('+JSON.stringify(mode)+','+JSON.stringify(hd)+','+pair+','+npcs+','+estilo+')');await sleep(1300);
 for(const t of [10040,10080,10120]){await evaluate('tick('+t+')');await sleep(350)}
 if(pair&&mode==='luta'&&process.argv.includes('--extremos')){
   const cv=await evaluate(`(()=>{
     const out=document.createElement('canvas');out.width=1000;out.height=960;
     const ctx=out.getContext('2d');
     [0,5,9,13,272,275,277,279,281,283,285,290,303,311,321,325].forEach((n,j)=>{
       shot(n);
       ctx.drawImage(window.lastCrop,${estilo?968:658},0,250,240,j%4*250,Math.floor(j/4)*240,250,240);
     });return out.toDataURL().split(',')[1]})()`);
   fs.writeFileSync(path.join(dest,'extremos.png'),Buffer.from(cv,'base64'));return;
 }
 if(npcs&&mode==='guarda'&&process.argv.includes('--quadros')){
   const folder='prototipo/evidencia/dupla/';
   for(let i=0;i<8;i++){
     const photo=await evaluate('shot('+(i*12)+',true).photo');
     fs.writeFileSync(folder+(estilo?'estilo-':'guarda-')+i+'.png',Buffer.from(photo,'base64'));
   }
   return;
 }
 if(estilo&&mode==='luta'&&process.argv.includes('--impactos')){   const rows=await evaluate('impactCheck()');   fs.writeFileSync(path.join(dest,'impactos.json'),JSON.stringify(rows));   assert.equal(rows.length,2720);
   const bad=rows.filter(r=>r.overlap||r.miss||r.twist);
   const csv=['ator,arma,direcao,acao,quadro,intersecao,contato,erroDirecao,cotoveloInvalido,pontaX,pontaY,profundidade,alturaSobreCabelo,pixelsEsquerdo,pixelsDireito',
     ...rows.map(r=>[r.actor,r.id||'weapon_bow_steel',r.dir,r.action||(r.i<16?'aim':'shot'),r.i,r.overlap,
       r.contact,r.miss,r.twist,...(r.tip||[null,null,null]),r.clearance,...(r.tip&&r.arms||[null,null])].join(','))];
   fs.writeFileSync('prototipo/evidencia/dupla/impactos.csv',csv.join('\n')+'\n');   console.log(rows.length,bad.length);   assert.equal(bad.length,0);return; } if(estilo&&process.argv.includes('--arco')){   const rows=await evaluate('armCheck()');   fs.writeFileSync(path.join(dest,'arco.json'),JSON.stringify(rows));   for(const dir of new Set(rows.map(r=>r.dir))){     const group=rows.filter(r=>r.dir===dir);     console.log(dir,...['bow','string'].map(k=>Math.min(...group.map(r=>r[k]))));   }   assert.equal(rows.length,544);assert(rows.every(r=>r.bow>=75&&r.string>=10));return; } if(npcs&&process.argv.includes('--fidelidade')){   const rows=await evaluate('fidelity()');
   const headers=Object.keys(rows[0]);
   fs.writeFileSync('prototipo/evidencia/dupla/'+(estilo?'camadas':'fidelidade')+'.csv',[headers.join(','),...rows.map(r=>Object.values(r).join(','))].join('\n')+'\n');
   console.log(rows.length,rows.reduce((a,r)=>a+r.frames,0),rows.filter(r=>r.changed).slice(0,5));
   assert.equal(rows.length,192);assert(rows.every(r=>estilo&&r.layer!=='rosto'?r.changed===r.frames:r.changed===0));return;
 }
 if(estilo&&process.argv.includes('--fio')){
   const rows=await evaluate('medirFio(banco(),pairBank())');
   fs.writeFileSync(path.join(dest,'fio.json'),JSON.stringify(rows));
   console.log(rows.length,'ciclos de contato');
   return;
 }
 if(pair&&process.argv.includes('--tempos')){
   const rows=await evaluate('medirGolpes(banco())');
   fs.writeFileSync('prototipo/evidencia/dupla/tempos.csv',
     ['ator,arma,familia,direcao,leveSegundos,pesadoSegundos,cursoLeve,cursoPesado',...rows.map(r=>r.join(','))].join('\n')+'\n');
   console.log(rows.length,'pares',new Set(rows.map(r=>r[1])).size,'modelos',new Set(rows.map(r=>r[2])).size,'famílias');
   return;
 }
 if(pair&&process.argv.includes('--mostra')){
   const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(x=>x.endsWith('.exe'));
   for(const modeName of ['armas','protecao','habilidades','pesos']){
     if(modeName==='pesos'?process.argv[3]!=='pesos':process.argv[3]!=='todos'&&process.argv[3]!==modeName)continue;
     const folder=path.join(dest,modeName);fs.mkdirSync(folder,{recursive:true});
     const n=await evaluate('window.mostra=mostraDupla(banco(),"'+modeName+'");mostra.count');
     if(modeName==='pesos'){
       const clips=await evaluate('clipsPeso');
       fs.writeFileSync(path.join(folder,'clips.json'),JSON.stringify(clips));
       if(process.argv.includes('--amostra')){
         for(const [family,{start,frames}] of Object.entries(clips)){
           if(['hammer','axe'].includes(family))continue;
           const data=await evaluate(`(()=>{
             const panel=document.createElement('canvas');panel.width=1000;panel.height=760;
             const g=panel.getContext('2d');
             [0,2,6,7].forEach((d,y)=>[.18,.36,.55,.76].forEach((p,x)=>{
               shot(${start}+Math.floor((d+p)*${frames}/8));
               g.drawImage(lastCrop,345,0,240,330,x*250,y*190,125,187);
               g.drawImage(lastCrop,970,0,240,330,x*250+125,y*190,125,187);
             }));
             return panel.toDataURL().split(',')[1];
           })()`);
           fs.writeFileSync(path.join(folder,family+'.png'),Buffer.from(data,'base64'));
         }
         return;
       }
     }
     const only=process.argv.find(arg=>arg.startsWith('--familia='))?.slice(10);
     const segments=only&&modeName==='pesos'?await evaluate(JSON.stringify(only.split(','))+'.map(f=>clipsPeso[f])'):[{start:0,frames:n}];
     for(const segment of segments)for(let j=segment.start;j<segment.start+segment.frames;j++){
       const photo=await evaluate('shot('+j+').photo');
       fs.writeFileSync(path.join(folder,String(j).padStart(4,'0')+'.webp'),Buffer.from(photo,'base64'));
     }
     require('child_process').execFileSync(ff,['-loglevel','error','-y','-framerate','20','-i',folder+'/%04d.webp','-frames:v',String(n),'-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart','prototipo/evidencia/dupla/'+modeName+'.mp4']);
     if(modeName==='pesos'){
       const clips=JSON.parse(fs.readFileSync(path.join(folder,'clips.json')));
       for(const [family,{start,frames}] of Object.entries(clips)){
         assert.equal(frames%8,0);
         require('child_process').execFileSync(ff,['-loglevel','error','-y','-framerate','20',
           '-start_number',String(start),'-i',folder+'/%04d.webp','-frames:v',String(frames),
           '-c:v','libx264','-preset','fast','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',
           'prototipo/evidencia/dupla/pesos-'+family+'.mp4']);
       }
     }
     console.log(modeName,n,errors);
   }
   return;
 }
 if(pair&&!npcs&&mode==='luta')fs.writeFileSync(path.join(dest,'poses.json'),JSON.stringify(await evaluate('audit'))); if(pair&&process.argv.includes('--catalogo')){
  const meta=await evaluate('window.cat=banco();({aliases:cat.aliases,list:cat.list.map(c=>[c.kind,c.id,c.actor,c.frames,c.action])})');
  const rows=[],scope=process.argv[3];
  const file=path.join(dest,'catalogo-'+(estilo?(scope==='todos'?'estilo':'estilo-'+scope):npcs?(scope==='kits'?'kits':'npcs'):scope)+'.json');
  for(let i=0;i<meta.list.length;i+=8){
    const indices=meta.list.slice(i,i+8).map((c,j)=>i+j).filter(j=>scope==='espada'&&meta.list[j][1]==='weapon_sword_blackstone'&&['light','heavy'].includes(meta.list[j][4])||scope==='golpes'&&meta.list[j][0]==='arma'&&['light','heavy'].includes(meta.list[j][4])&&!/^weapon_(axe|hammer)_/.test(meta.list[j][1])||scope==='todos'||scope==='kits'&&(
      meta.list[j][0]==='habilidade'||meta.list[j][0]==='armadura'||
      meta.list[j][2]==='npc_sael'&&/^weapon_bow_/.test(meta.list[j][1])||      meta.list[j][2]==='npc_brumdar'&&/^weapon_(hammer|axe)_/.test(meta.list[j][1])
    )||scope===meta.list[j][0]||scope==='itens'&&meta.list[j][0]!=='habilidade');
    if(!indices.length)continue;
    rows.push(...await evaluate('('+JSON.stringify(indices)+').flatMap(i=>cat.audit(i))'));
    if(i%80===0)console.log(i,meta.list.length);
  }
  fs.writeFileSync(file,JSON.stringify({meta,rows}));console.log(file,rows.length);return;
 }
 if(pair&&process.argv.includes('--auditar')){
  fs.writeFileSync(path.join(dest,'sobreposicoes.json'),JSON.stringify(await evaluate('overlaps()')));return;
 }
 const log=[];
 const count={guarda:96,andar:160,equipar:160,trabalho:npcs?256:144,machado:544,luta:pair?544:272}[mode];
 for(let i=0;i<count;i+=Number(process.argv[3])||1){
 const r=await evaluate('shot('+i+')');if(!i)console.log(r.metrics);log.push(r.metrics);
 fs.writeFileSync(path.join(dest,String(i).padStart(3,'0')+'.webp'),Buffer.from(r.photo,'base64'))}
 fs.writeFileSync(path.join(dest,'log.json'),JSON.stringify(log));console.log(log.length,errors.slice(-2))
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server?.closeAllConnections();server?.close();proc.kill();setTimeout(()=>process.exit(process.exitCode||0),200)})



















