'use strict';
// PROTO_COZINHA_CABANA=pad|touch node prototipo/testes/navegador.cjs
// Perfil descartável. Insumos e posição são pré-condições, ações da cozinha passam pela interface.
module.exports=async({c,load,viewport,evaluate:e,sleep,until,assert,errors,out,fs,path})=>{
 const mode=process.env.PROTO_COZINHA_CABANA,pad=mode==='pad';
 assert.ok(pad||mode==='touch');
 await viewport(...(pad?[1280,800]:[390,844]));
 if(!pad)await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await c('Page.addScriptToEvaluateOnNewDocument',{source:`
   let engine;
   Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
     engine=value;const mount=value.mount;
     value.mount=(cv,api)=>{window.partida=api.state;return mount(cv,api)};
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
 async function choose(sel){
   const b='document.querySelector('+JSON.stringify(sel)+')';
   await until(b+'?.matches(":enabled")',35);
   for(let i=0;i<(pad?60:14);i++){
     if(pad){
       if(await e(b+'===document.activeElement'))return btn(0);
       await btn(5);
     }else{
       const {x,y,hit}=await e(`(()=>{const b=${b},r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,hit:b.contains(document.elementFromPoint(x,y))}})()`);
       if(hit){await touch('Start',x,y);await touch('End');await sleep(210);return}
       const d=y>422?1:-1;
       for(let j=0;j<=6;j++){await touch(j?'Move':'Start',190,425+d*(100-32*j));await sleep(45)}
       await touch('End');await sleep(360);
     }
   }
   throw Error('Inacessível: '+sel);
 }
 const basic=['recipe_bread','recipe_egg_breakfast','recipe_grilled_fish','recipe_pumpkin_soup'];
 const advanced='recipe_festival_cake';
 const snapshot=()=>e('({bag:partida().bag,jobs:partida().village.jobs,day:partida().day})');
 async function cook(id){
   const before=await snapshot(),r=await e('AldeiaDados.recipes['+JSON.stringify(id)+']');
   await choose('[data-recipe-id="'+id+'"]');
   await choose('#craft-confirm');
   await until('partida().village.jobs.some(j=>j.id==="'+id+'")',30);
   await choose('[data-craft-job]');
   await until('partida().village.jobs.length===0',30);
   const after=await snapshot();
   assert.equal(after.bag[r.output],(before.bag[r.output]||0)+r.qty);
   for(const [k,n] of Object.entries(r.ingredients))assert.equal(after.bag[k]||0,before.bag[k]-n);
   console.log(mode,after.day,id,'recolhido');
 }
 try{
   await load();
   for(const stage of [0,1,2]){
     const setup=await e(`(()=>{
       const s=${stage?'partida()':'Estado.novo()'},v=s.village;
       if(!${stage}){
         s.intro=-1;s.tutorial=false;s.gold=1200;s.bag.item_material_wood=40;
         for(const id of ${JSON.stringify([...basic,advanced])})for(const [k,n] of Object.entries(AldeiaDados.recipes[id].ingredients))s.bag[k]=(s.bag[k]||0)+n;
         Mochila.sync(s);
       }else{
         Estado.dispatch(s,'v:buildings:'+(${stage}===1?'expansion':'kitchen'));
         for(let i=0;i<${stage+1};i++)Estado.dispatch(s,'v:bed:sleep');
       }
       const p=FazendaVisual.innerTarget(${stage===2?"'kitchen'":"'oldStove'"},s);
       if(!p)throw Error(JSON.stringify([v.homesBuilt,v.construction]));
       s.x=p.x;s.y=p.y;FazendaVisual.openHouse(s,true);
       return [Estado.salvar(s,'campanha'),s.day,v.homesBuilt];
     })()`);
     console.log(mode,setup);
     assert.deepEqual(setup,[true,[1,3,6][stage],['expansion','kitchen'].slice(0,stage)]);
     await load();await sleep(300);await choose('#start');await until('!!partida() && document.querySelector("#shade").hidden',50);
     await sleep(650);
     if(pad)await btn(0);else await choose('#interact');
     await until('!!document.querySelector(".craft-card")',35);
     const ids=await e('Array.from(document.querySelectorAll(".craft-card"),b=>b.dataset.recipeId)');
     if(stage<2)assert.deepEqual(ids.sort(),basic.slice().sort());
     else assert.deepEqual(ids.sort(),await e('Object.keys(AldeiaDados.recipes).filter(id=>AldeiaDados.recipes[id].station===3).sort()'));
     console.log(mode,'cardápio',ids.length);
     if(!stage)for(const id of basic)await cook(id);
     if(stage===2)await cook(advanced);
     if(pad)await btn(1);else await choose('#close');
     await sleep(220);
   }
   assert.deepEqual(errors,[]);
 }catch(err){
   console.log(await e('({focus:document.activeElement?.outerHTML.slice(0,100),texto:document.body.innerText.slice(-480)})'),errors.slice(0,2));
   fs.writeFileSync(path.join(out,'cozinha-erro-'+mode+'.png'),Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));throw err;
 }
};
