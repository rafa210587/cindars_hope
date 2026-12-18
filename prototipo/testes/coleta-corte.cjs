'use strict';
module.exports=async({load,evaluate,assert,errors,out,viewport,click,label,until,capture,press,sleep})=>{
 await viewport(1280,760);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.world=713;a.grace=1000;a.visited={};Aventura.view(s);
   Aventura.arrive(s,PisoCaverna.patamar('ascent'));
   const f=a.visited[a.run+'-'+a.floor];f.enemies=[];f.discoveries=[{kind:'discovery',type:'garden',x:s.x+6/PisoCaverna.width,y:s.y,used:false}];
   Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.mine=v;return v};
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.mine&&document.querySelector("#shade").hidden');
 await sleep(500);
 const png=await evaluate(`(async()=>{
   const base=new Image();base.src='arte/personagem.png';await base.decode();
   const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
   cv.width=1200;cv.height=864;ctx.fillStyle='#554b42';ctx.fillRect(0,0,1200,864);
   const a=mine.adv;a.right='weapon_sword_iron';
   for(const [j,dir] of Piloto.dirs.entries()){
     for(const [i,k] of [0,5,8,10,12,15,19,23].entries()){
       const comboStep=j%2?2:1;
       HeroiEquipado.draw(ctx,base,75+i*150,96+j*108,68,a,{dir,action:'sword',age:(k+.1)/24,recovery:1,time:k/50,comboStep,contactPhase:.43});
     }
   }
   return cv.toDataURL().split(',')[1];
 })()`);
 require('fs').writeFileSync(require('path').join(out,'corte-leve.png'),Buffer.from(png,'base64'));
 const qty=()=>evaluate('mine.bag.item_material_glowcap||0');
 const before=await qty();
 await press('e','KeyE');await sleep(150);
 assert.equal(await qty(),before+2);
 assert.ok(await evaluate('document.querySelector("#shade").hidden'));
 await capture('coleta-direta');
 await evaluate(`(()=>{const a=mine.adv,p=a.visited[a.run+'-'+a.floor].discoveries[0];p.type='crystal';p.used=false;mine.mana=20})()`);
 await press('e','KeyE');
 await until('!document.querySelector("#shade").hidden&&document.querySelector("#panelBody").textContent.includes("Extrair cristal")');
 assert.deepEqual(errors,[]);
};
