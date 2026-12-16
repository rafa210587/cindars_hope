'use strict';
// A cópia isolada expõe somente o início de uma rota de chão e a leitura da posição.
// Cada passo, a câmera e as transições passam pelo loop normal, com relógio real.
module.exports=async({graphics,fs,path,base,out,c,evaluate,until,viewport,click,press,sleep,capture,assert,errors})=>{
 const dir=path.join(out,graphics?'caminhada-gpu':'caminhada');fs.mkdirSync(dir,{recursive:true});
 const id='passeio-'+process.pid,files=[];
 const routes=[
  ['jardim',1098,350],['estufa',1159,318],['remessas',1170,404],['ponte',1288,449],['estrada',1395,451],
  ['oficinas',1050,494],['norte-cais',989,551],['cais',999,664],['vinicola',899,741],['queijaria',790,744],
  ['celeiro',622,744],['galinheiro',497,717],['porteira',390,651],['pasto',253,607],['pasto-oeste',170,615],
  ['bosque',400,544],['fonte',255,460],['pomar',451,419],['atras',516,426],['frente',516,452],
  ['saida-pomar',586,373],['mina',348,152],['poco',620,282],['canteiros',625,362],['canal',714,462],
  ['sul-campo',724,585],['estrada-sul',688,752],
  ['moinho',112,156],['galpao',336,180],['estabulo',656,156],['viveiro',848,156],['forragem',748,297],
  ['terraco',830,490],['composto',432,300],['poco-sul',336,348],['apiario',112,300],['retorno',496,21],
  ['casa',1006,320]
 ];
 function instrument(){
   window.track=()=>{
     const s=state();
     return {x:Math.round(s.x*1500),y:Math.round(s.y*1000),south:south.active(s),busy:route.length,blocked:api.blocked()};
   };
   window.go=(x,y)=>{
     window.segment=null;
     requestAnimationFrame(start=>{
       const s=state(),area=nav(s),target={x:x/1500,y:y/1000};
       const begin=performance.now();
       route=path(area,s,target);arrival=null;
       const planned=performance.now()-begin;
       const slow=[];let last=start,stuck=0,bad=0,meters=0,px=s.x,py=s.y,gaps=[];
       function tick(t){
         const d=Math.hypot((s.x-px)*1500,(s.y-py)*1000);
         // O primeiro intervalo inclui o planejamento da rota, medido desde o comando.
         if(t-last>25)slow.push({frame:gaps.length,hour:s.hour,x:Math.round(s.x*1500),ms:+(t-last).toFixed(1),previous:window.lastCost});
         if(t>last)gaps.push(t-last);
         if(d<.001)stuck++;else stuck=0;
         meters+=d;px=s.x;py=s.y;last=Math.max(t,last);
         if(!collision(area,s.x,s.y))bad++;
         if(route.length&&stuck<55&&t-begin<26000)return requestAnimationFrame(tick);
         const dist=Math.hypot(x-s.x*1500,y-s.y*1000);
         window.segment={...track(),dist:+dist.toFixed(1),planned:+planned.toFixed(1),meters:Math.round(meters),bad,slow,gaps};
       }
       requestAnimationFrame(tick);
     });
   };
 }
 const inject=fs.readFileSync(path.join(base,'mundo.js'),'utf8')
   .replace('      ctx.setTransform(camera.scale,','      checkpoint();ctx.setTransform(camera.scale,')
   .replace('refreshBodies(s,now/1000,dt);','refreshBodies(s,now/1000,dt);checkpoint();')
   .replace('      renderActors(s,v,now','      checkpoint();renderActors(s,v,now')
   .replace('if(!anexo&&!inGlass)atmosphere','checkpoint();if(!anexo&&!inGlass)atmosphere')
   .replace('function frame(now){','function frame(now){window.lastCost=window.cost;const begin=performance.now();window.phase=[];const checkpoint=()=>window.phase.push(+(performance.now()-begin).toFixed(1));')
   .replace("if(range)ctx.restore();","if(range)ctx.restore();checkpoint();window.cost=window.phase;")
   .replace('    function movementInput()',()=> '    ('+instrument.toString()+')();\n    function movementInput()');
 const index=fs.readFileSync(path.join(base,'index.html'),'utf8').replace(/src="mundo\.js[^"]*"/,'src="'+id+'.js"');
 const url=require('node:url').pathToFileURL(path.join(base,id+'.html')).href;
 const stats=a=>{
   const n=a.length;if(!n)return {frames:n};
   a.sort((x,y)=>x-y);return {frames:n,fps:+(1000*n/a.reduce((x,y)=>x+y)).toFixed(2),p95:+a[Math.ceil(n*.95)-1].toFixed(1),max:+a[n-1].toFixed(1),over25:a.filter(t=>t>25).length};
 };
 try{
   for(const [ext,data] of [['js',inject],['html',index]]){
     const file=path.join(base,id+'.'+ext);fs.writeFileSync(file,data,{flag:'wx'});files.push(file);
   }
   await viewport(1280,800);
   await c('Page.navigate',{url});await until('document.readyState==="complete"&&!!window.Estado');
   assert.ok(await evaluate(`(()=>{const s=Estado.novo();s.hour=9;s.intro=-1;s.tutorial=false;
    s.village.homesBuilt.push('barn','coop','wine','cheese','greenhouse','expansion');
    s.village.buildingLevels.greenhouse=1;s.village.buildingLevels.southTerrace=1;
    return Estado.salvar(s,'campanha')})()`));
   await c('Page.navigate',{url});await until('document.readyState==="complete"&&!!window.Estado');await click('#start');
   await until('window.track&&track().x>0');await sleep(1900);
   const log=[],all=[],save=()=>fs.writeFileSync(path.join(dir,'trajeto.json'),JSON.stringify({graphics,stats:stats(all),log},null,2));
   console.log('Início',await evaluate('track()'));
   for(const [name,x,y] of routes){
     await evaluate('go('+x+','+y+')');await until('!!segment',380);
     const {gaps,...data}=await evaluate('segment');all.push(...gaps);
     const row={name,...data,...stats(gaps)};log.push(row);save();
     console.log(name,data.x,data.y,'erro',data.dist,'fps',row.fps,'max',row.max);
     if(['atras','frente','pasto','ponte','cais','estufa','galpao','casa','fonte','estrada-sul'].includes(name)||data.dist>3)await capture(path.basename(dir)+'/'+name,'png');
     if(name==='estrada-sul'||name==='retorno'){
       await press('e','KeyE');await until('track().south==='+String(name==='estrada-sul'),30);
     }
   }
   console.log(stats(all));assert.deepEqual(log.filter(v=>v.bad||v.busy||v.dist>3),[]);assert.deepEqual(errors,[]);
 }finally{for(const f of files)fs.unlinkSync(f);}
};