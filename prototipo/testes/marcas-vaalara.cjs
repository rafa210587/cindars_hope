'use strict';
module.exports=async({c,sleep,load,viewport,evaluate,click,press,capture,assert,errors,frameIntervals})=>{
 await viewport(1280,800);
 const shot=async name=>{await capture('marcas-'+name,'png');console.log(name);assert.deepEqual(errors,[])};
 if(['galeria','galeria-vale'].includes(process.env.PROTO_MARCAS)){
   const vale=process.env.PROTO_MARCAS==='galeria-vale',count=vale?15:37;
   const url=require('url').pathToFileURL(require('path').resolve(__dirname,vale?'../evidencia/caderno-do-vale.html':'../evidencia/vaalara-em-jogo.html')).href;
   await c('Page.navigate',{url});await sleep(1200);
   for(let i=0;i<count;i++){
     const result=await evaluate("(async()=>{const el=document.querySelector('img:not([hidden])');await el.decode();return [el.naturalWidth,el.naturalHeight,document.querySelector('b').textContent]})()");
     assert.equal(result[1],800);assert.ok(result[2].startsWith((i+1)+' / '+count));await click('#next');
   }
   assert.deepEqual(errors,[]);console.log(count+' imagens decodificadas e navegação validada');return;
 }
 await load();await shot('inicio');
 const visit=async(name,scene,x,y,extra='',hour=12,day=1)=>{
  await evaluate(`(()=>{const s=Estado.novo();s.scene='${scene}';s.village.homesBuilt.push('coop','barn','greenhouse','wine','cheese');${extra}
   s.hour=${hour};s.day=${day};s.x=${x};s.y=${y};
   if(s.scene==='cave'){
     const {rows,lake}=Aventura.view(s).terrain.mine;
     wall:for(let j=2;j<rows.length;j++)for(let i=0;i<=rows[j].length-4;i++){
       if(!rows[j].startsWith('....',i)||rows[j-1].slice(i,i+4).includes('.')||rows[j-2].slice(i,i+4).includes('.'))continue;
       if(lake&&Math.abs(i*16+32-lake.x)<lake.rx*1.18+28&&Math.abs(j*16-16-lake.y)<lake.ry*1.18+12)continue;
       s.x=(i+1)/96;s.y=(j+.85)/64;break wall;
     }
   }
   s.intro=-1;s.tutorial=false;s.adv.grace=1000;Estado.salvar(s,'campanha')})()`);
  await load();await click('#start');await sleep(650);await shot(name);
 };
 if(process.env.PROTO_MARCAS==='templo'){
   await visit('templo','interior',606/1536,627/1024,"s.house='House_Temple';");
   await visit('fonte-escolhas','farm',.17,.45,"s.adv.fragments=['water','memory','life','hope'];s.adv.gate=true;");
   await press('e','KeyE');await click('.source-choice summary');
   assert.equal(await evaluate("document.querySelectorAll('.source-choice button:not(.blocked)').length"),3);
   await click('.source-choice button');
   assert.ok(await evaluate("document.querySelector('.source-choice').open"));
   await click('.source-choice button:last-child');
   assert.ok(await evaluate("!Estado.carregar('campanha').adv.ending"));return;
 }
 if(process.env.PROTO_MARCAS==='vale'){
   await visit('jardim','farm',1024/1500,362/1000);
   for(const [id,x,y] of [['shrine',.17,.45],['shipping',.78,.418],['buildings',.779,.333]]){
     await visit('local-'+id,'farm',x,y,"s.bag.item_crop_wheat=8;Mochila.sync(s);");
     await press('e','KeyE');
     assert.equal(await evaluate('document.querySelector("#shade").dataset.panel'),id);
     if(id==='shipping')await evaluate("(()=>{const sel=document.querySelector('#manifest-item');sel.value='item_crop_wheat';sel.dispatchEvent(new Event('change'))})()");
     for(const w of [1280,360,320]){
       await viewport(w,800);await shot(id+'-'+w);
       const dims=await evaluate("(()=>{const b=document.querySelector('#panelBody');return [b.clientWidth,b.scrollWidth]})()");
       assert.ok(dims[1]<=dims[0]+1,id+' '+dims);
     }
     await viewport(1280,800);
     if(id==='shrine'){
       await click('.divine-marks summary');
       await evaluate("document.querySelector('.divine-marks').scrollIntoView({block:'center'})");
       assert.equal(await evaluate("document.querySelectorAll('.divine-seals img').length"),11);
       await shot('deuses');
       assert.ok(await evaluate("Array.from(document.querySelectorAll('.divine-seals img')).every(img=>img.naturalWidth>0)"));
       await click('.source-choice summary');
       assert.equal(await evaluate("document.querySelectorAll('.source-choice .action.blocked').length"),3);
       await click('.source-choice summary');
       await click('.source-rites [data-patron=Thandra]');
       assert.equal(await evaluate("Estado.carregar('campanha').bag.item_crop_wheat"),7);
     }
   }
   for(const [n,x,y,h] of [['templo',606,675,'Temple'],['mercado',677,683,'MarketHall'],['forja',885,706,'Blacksmith']])await visit(n,'interior',x/1536,y/1024,"s.house='House_"+h+"';");
   await visit('praca','town',.5744,.448);
   return;
 }
 if(process.env.PROTO_MARCAS==='praca'){
   await visit('praca','town',.5744,.448);
   await sleep(1500);
   for(let i=1;i<=3;i++)await frameIntervals('Praça '+i);
   return;
 }
 await visit('fonte','farm',.17,.45,'Object.assign(s.village.tools,{hoe:4,water:3,axe:2});');
 await press('e','KeyE');await shot('santuario');await press('Escape','Escape');
 await press('t','KeyT');await shot('ferramentas');await press('t','KeyT');
 await click('.calendar');await shot('calendario');assert.equal(await evaluate("document.querySelectorAll('.lunar-almanac li').length"),4);await press('Escape','Escape');
 for(const [key,name] of [['k','ficha'],['i','mochila'],['m','atlas'],['j','diario'],['u','talentos']]){
   await press(key,'Key'+key.toUpperCase());await sleep(280);
   console.log(name,await evaluate('document.querySelector("#shade").dataset.panel'));
   await shot(name);await press('Escape','Escape');
 }
 await visit('remessas','farm',.78,.418);
 await press('e','KeyE');await shot('manifesto');
 assert.ok(await evaluate("parseInt(getComputedStyle(document.querySelector('.manifest-header h3')).color.slice(4))>160"));await press('Escape','Escape');
 await visit('projetos','farm',.779,.333);
 await press('e','KeyE');await shot('obras');await press('Escape','Escape');
 await visit('celeiro','farm',.36,.753);
 for(const id of ['barn','cheese','wine','coop'])await visit(id,'farm',.5,.58,"s.village.anexo='"+id+"';");
 for(const [n,x,y,b] of [['gelo',.375,.375,2],['ruinas',.375,.4375,4],['pedra',.65625,.390625,0]]){
   await visit(n,'cave',x,y,"Aventura.preset(s,'av-bioma-"+b+"');");
 }
 for(const [n,x,y,h] of [['templo',606,675,'Temple'],['mercado',677,683,'MarketHall'],['forja',885,706,'Blacksmith']]){
   await visit(n,'interior',x/1536,y/1024,"s.house='House_"+h+"';");
 }
 await visit('feira','town',.256,.516);
 await visit('praca','town',.5744,.448);
 await frameIntervals('praça');
 for(const [name,day] of [['alihana',7],['senya',42],['nyx',77],['inverno',91]]){
   await visit(name,'town',.553,.449,'',22,day);
   await visit('lago-'+name,'farm',.71,.70,'',22,day);
 }
 await viewport(360,800);await click('.calendar');await shot('almanaque');await press('Escape','Escape');await press('k','KeyK');await shot('retrato');
};
