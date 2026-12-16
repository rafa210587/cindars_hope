'use strict';
// Reprodução isolada do painel, sem comandos de teste no cliente distribuído.
module.exports=async({fs,path,base,out,c,evaluate,until,viewport,click,press,sleep,assert,errors})=>{
 const {pathToFileURL}=require('node:url');
 const root=path.join(out,'telas-vale');fs.mkdirSync(root,{recursive:true});
 if(process.env.PROTO_TELAS_VALE==='galeria'){
   await viewport(1280,900);
   await c('Page.navigate',{url:pathToFileURL(path.join(out,'todas-as-telas.html')).href});
   await until('document.querySelector("main img")?.naturalWidth>0 && document.querySelector("#next")');
   const shot=async name=>{
     const pic=await c('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(root,name+'.png'),Buffer.from(pic.data,'base64'));
   };
   await shot('galeria');
   const record=await evaluate(`(async()=>{
     let count=0;const ids=new Set(),options=document.querySelector("select");
     for(let i=0;i<options.length;i++){
       ids.add(options.value);
       const photos=[...document.querySelectorAll('main img')];
       await Promise.all(photos.map(im=>im.decode()));
       count+=photos.length;
       document.querySelector('#next').click();
     }
     return [ids.size,count,options.value];
   })()`);
   console.log(record);
   assert.deepEqual(record,[92,172,'jardim']);
   await evaluate("document.querySelectorAll('nav button')[1].click()");
   await until('document.querySelectorAll("main img").length===2&&[...document.querySelectorAll("main img")].every(im=>im.naturalWidth)');
   await shot('galeria-heroi');
   await viewport(360,800);
   assert.ok(await evaluate('document.documentElement.scrollWidth<=360'));
   await evaluate("document.querySelector('main button').click()");
   await until('document.querySelector("dialog[open] img")?.naturalWidth>0');
   await evaluate("document.querySelector('dialog button').click()");
   await evaluate("document.querySelector('input').value='anotacoes';document.querySelector('input').dispatchEvent(new Event('input'))");
   assert.equal(await evaluate('document.querySelector("select").value'),'notes');
   assert.deepEqual(errors,[]);return;
 }
 const made=[];
 const key='amostra-'+process.pid;
 const page=path.join(base,key+'.html'),script=path.join(base,key+'.js');
 const fixture=function(){
   const fresh=()=>{const state=E.novo();state.tutorial=false;state.intro=-1;state.hour=12;
     state.village.homesBuilt.push('barn','coop','wine','cheese','greenhouse');
     state.bag.item_crop_wheat=8;Mochila.sync(state);return state;};
   window.auditNames=[...Object.keys(labels),'training','bagDiscard','registro','licenca','conversa','reservatorio'];
   window.review=id=>{
     const p=fresh();close(false);physicalStation=null;
     if(['market','tavern','residents','services','doors','festival'].includes(id)){p.scene='town';p.x=.51;p.y=.45;p.village.shop='shop_general_store';if(id==='festival')p.day=7}
     if(id==='interior'){p.scene='interior';p.house='House_Temple'}
     if(['battle','mine','descent','ascent','wanderingMerchant','caveChest','corpse','marks'].includes(id))Aventura.preset(p,'av-magic');
     if(id==='marks')Marcas.preset(p,'mark-depth');
     if(id==='corpse')Aventura.preset(p,'av-death');
     if(id==='wanderingMerchant'||id==='caveChest'){
       const a=p.adv,f=a.visited[a.run+'-'+a.floor];
       if(id==='wanderingMerchant'){
         for(let world=1;world<300;world++){
           const m=MercadorCaverna.firstVisit({...a,world},f,PisoCaverna);
           if(m){f.merchant=m;p.x=m.x;p.y=m.y;break;}
         }
       }else{
         const e=f.enemies[0];e.type='enemy_silence_warden';e.sealed=false;p.x=e.x;p.y=e.y;
       }
     }
     if(id==='farmhouse'||id==='domestic')CasaAmpliada.enter(p,'ground');
     if(id==='greenhouse')EstufaVisual.enter(p);
     if(id==='intro')p.intro=0;
     if(id==='history')E.nota(p,'Fazenda · Dia de Semeio');
     if(id==='reservatorio')EstufaVisual.enter(p);
     if(id==='conversa'){p.scene='interior';p.house='House_Temple';p.village.chosen='npc_corvus';}
     if(['registro','licenca'].includes(id)){p.scene='interior';p.house=id==='registro'?'House_Registry':'House_Tovin';}
     play(p,'campanha');
     if(id==='reservatorio')return open('well');
     if(id==='conversa'){physicalStation={area:'residents',id:'npc:'+s.village.chosen};return open('residents');}
     if(['registro','licenca'].includes(id)){
       physicalStation={area:'services',id:Aldeia.actions(s,'services').find(a=>a.documento).id};return open('services');
     }
     if(id==='bagDiscard'){const slot=s.pack.findIndex(x=>x?.id==='item_crop_wheat');s.selectedItemSlot=slot;bagDiscard=Mochila.beginDiscard(s,slot);}
     if(['farmhouse','greenhouse'].includes(id))return;
     open(id);
   };
 };
 const index=fs.readFileSync(path.join(base,'index.html'),'utf8').replace(/src="app\.js[^"]*"/,'src="'+key+'.js"');
 const client=fs.readFileSync(path.join(base,'app.js'),'utf8').replace('  function showNotes()',()=> '  ('+fixture.toString()+')();\n  function showNotes()');
 try{
   fs.writeFileSync(script,client,{flag:'wx'});made.push(script);
   fs.writeFileSync(page,index,{flag:'wx'});made.push(page);
   await viewport(1280,800);await c('Page.navigate',{url:pathToFileURL(page).href});await until('document.readyState==="complete"&&!!window.auditNames');
   if(process.env.PROTO_TELAS_VALE==='revisao'){
     const data=JSON.parse(fs.readFileSync(path.join(root,'indice.json')));
     for(const w of [1280,360]){
       const items=data.filter(o=>o.w===w), cols=w===1280?4:6,rows=w===1280?3:2;
       const wide=w===1280?320:155,height=w===1280?200:344;
       await viewport(cols*wide,rows*(height+20));
       for(let i=0;i<items.length;i+=cols*rows){
         const html=items.slice(i,i+cols*rows).map(o=>'<div>'+o.id+'<img style="display:block;width:'+wide+'px" src="evidencia/telas-vale/'+o.id+'-'+w+'.webp"></div>').join('');
         await evaluate('document.body.innerHTML='+JSON.stringify('<section style="display:grid;grid-template-columns:repeat('+cols+',1fr);font:15px/20px system-ui;color:white">'+html+'</section>'));
         await evaluate('Promise.all([...document.images].map(im=>im.decode())).then(()=>true)');
         const pic=await c('Page.captureScreenshot',{format:'jpeg',quality:83});
         fs.writeFileSync(path.join(root,'auditoria-'+w+'-'+i+'.jpg'),Buffer.from(pic.data,'base64'));
       }
     }
     return;
   }
   const names=await evaluate("Array.from(new Set(auditNames))");
   const results=[];
   for(const id of ['title',...names]){
     if(process.env.PAINEL&& !process.env.PAINEL.split(',').includes(id))continue;
     try{
       await viewport(1280,800);
       if(id!=='title')await evaluate('review('+JSON.stringify(id)+')');
       await sleep(['greenhouse','farmhouse','skills','training','travel','animation','market','residents','bestiary','title'].includes(id)?470:120);
       for(const w of [1280,360]){
         if(w!==1280){await viewport(w,800);await sleep(105)}
         const info=await evaluate(`(()=>{const b=document.querySelector('#shade').hidden?document.querySelector('main:not([hidden])'):document.querySelector('#panelBody');const title=b.id==='game'?document.getElementById('place').innerText:b.id==='title'?'Cindar’s Hope':document.querySelector('#panelTitle').innerText;
           return {title,area:b.id==='game'?'game':b.id==='title'?'title':b.dataset.area,over:b.scrollWidth-b.clientWidth,height:b.scrollHeight,preview:b.innerText.slice(0,110),count:b.childElementCount}})()`);
         const pic=await c('Page.captureScreenshot',{format:'webp',quality:90});
         fs.writeFileSync(path.join(root,id+'-'+w+'.webp'),Buffer.from(pic.data,'base64'));
         results.push({id,w,...info});
         if(info.over>2||!info.count||(info.area!==id&&!['game','well','services','residents'].includes(info.area))||info.preview.startsWith('Explore os'))console.log(id,w,info);
       }
     }catch(e){console.log('FALHA',id,e.message.slice(0,240));results.push({id,error:e.message.slice(0,200)});}
   }
   const file=path.join(root,'indice.json');
   if(process.env.PAINEL&&fs.existsSync(file))results.push(...JSON.parse(fs.readFileSync(file)).filter(a=>!process.env.PAINEL.split(',').includes(a.id)));
   fs.writeFileSync(file,JSON.stringify(results,null,2));
   console.log('Total',names.length+1,results.length,errors.slice(0,4));
   assert.equal(results.length,2*(names.length+1));
   assert.deepEqual(results.filter(r=>r.error||!r.count||r.over>2||r.preview.startsWith('Explore os')),[]);
   assert.deepEqual(errors,[]);
 }finally{for(const f of made)if(fs.existsSync(f))fs.unlinkSync(f)}
};
