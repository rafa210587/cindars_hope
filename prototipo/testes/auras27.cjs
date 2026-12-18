'use strict';
// PROTO_AURAS27=1 node prototipo/testes/navegador.cjs
module.exports=async({c,load,click,press,sleep,viewport,evaluate,capture,until,assert,errors,path,base})=>{
 await c('Page.addScriptToEvaluateOnNewDocument',{source:"window.paintErrors=[];window.addEventListener('error',e=>paintErrors.push([e.filename,e.message,e.lineno]));"});
 await viewport(1100,1120);
 await c('Page.navigate',{url:require('url').pathToFileURL(path.join(base,'grimorio.html')).href});
 await until('document.readyState==="complete" && typeof paint==="function" && base.naturalWidth>0');
 console.log(await evaluate('paintErrors'));
 const count=await evaluate(`(()=>{
   document.documentElement.style.overflow='hidden';const sheet=document.createElement('canvas');sheet.width=1100;sheet.height=1120;
   sheet.style.cssText='position:fixed;inset:0;z-index:100000';document.body.append(sheet);
   const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#111521';g.fillRect(0,0,1100,1120);
   g.fillStyle='#ffda96';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('Vaalara   ✦   Proteções e efeitos temporários',550,38);
   const names={haste:'Prontidão',mirror:'Espelho',counter:'Contrafeitiço',temper:'Têmpera',holy:'Golpe sagrado',riposte:'Réplica',moonstep:'Passo lunar',blade:'Lâmina arcana',rift:'Fenda',dance:'Dança',flank:'Flanco'};
   const ids=EscolasEfeitos.auraIds;
   for(const [i,id] of ids.entries()){
     const x=(i%6)*180+100,y=170+Math.floor(i/6)*148;
     g.fillStyle=i%2?'#202a39':'#232634';g.fillRect(x-88,y-112,176,144);
     g.font='bold 13px Georgia';g.fillStyle='#ffda96';g.fillText(names[id]||Grimorio.catalog[id].name,x,y+18);
     g.save();g.translate(x,y);g.scale(1.45,1.45);
     g.save();g.translate(-80,-107);Oficina.paint(g,base,{id:'weapon_sword_steel',action:'idle',dir:'down',suit:'robe',carry:'back'},1);g.restore();
     EscolasEfeitos.preview(g,id,0,0,.35,3);g.restore();
   }
   return ids.length;
 })()`);
 assert.equal(count,42);
 await capture('auras27','png');
 await viewport(1080,720);await load();
 await evaluate(`(()=>{const s=Estado.novo();Aventura.preset(s,'av-cave');s.level=50;s.intro=-1;s.tutorial=false;
   const d=Grimorio.catalog.O24;s.adv.ranks[d.storage]=3;s.adv.slots[0]=d.action;
   return Estado.salvar(s,'campanha')})()`);
 await load();await click('#start');await sleep(600);
 await evaluate(`(()=>{const draw=EscolasEfeitos.fields;window.auraTime=0;EscolasEfeitos.fields=(ctx,s,w,h)=>{
    if(s.adv.vowUntil>s.adv.clock&&s.adv.grimVow?.id==='O24')auraTime=s.adv.clock;
    draw(ctx,s,w,h)}})()`);
 await press('1','Digit1');await until('auraTime>0');await sleep(1800);
 await capture('auras27-forja','png');
 console.log(await evaluate('paintErrors'));
 assert.deepEqual(errors,[]);console.log('PASS',count,'silhuetas e Forja Viva ativa em campanha');
};
