'use strict';
module.exports=async({load,evaluate,click,label,until,sleep,assert,errors,capture,viewport,press,c})=>{
 await viewport(1280,760);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.world=713;a.grace=1000;a.visited={};Aventura.view(s);
   Aventura.arrive(s,PisoCaverna.patamar('ascent'));
   const d=Grimorio.catalog.J1;a.ranks[d.storage]=3;
   Aventura.act(s,'av:equipSkill:0:'+d.action);
   a.visited[a.run+'-'+a.floor].enemies=[];Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.demo&&!document.querySelector(".ro-bar").hidden');
 await evaluate(`(()=>{
   const a=demo.adv;
   window.bat={id:'bat',type:'enemy_cave_bat',x:demo.x+95/PisoCaverna.width,y:demo.y,hp:2000,maxHp:2000,postureStun:1000};
   a.visited[a.run+'-'+a.floor].enemies=[bat];
   window.strikes=()=>Aventura.effects(demo).filter(e=>e.code==='J1'&&e.familiarStrike).length;
 })()`);
 await press('1','Digit1');await until('strikes()>=3');
 await capture('lobo-ataque');
 assert.ok(await evaluate('bat.hp<2000'));
 const key=type=>c('Input.dispatchKeyEvent',{type,key:'a',code:'KeyA'});
 await key('keyDown');await sleep(1250);await key('keyUp');
 await until('Math.abs(demo.x-bat.x)*PisoCaverna.width>215&&Math.abs(demo.x-demo.adv.rites.summons.hero.x)*PisoCaverna.width<50');
 await capture('lobo-retorno');
 await press('u','KeyU');await until('document.querySelector("#grimorio")?.contentWindow?.Grimorio?.schools?.length===9');
 assert.ok(await evaluate(`(()=>{
   const w=document.querySelector('#grimorio').contentWindow;
   for(const id of ['J1','J2','J3','J4','N4']){
     w.selectSkill(id);
     for(let rank=1;rank<=3;rank++){
       w.compare(rank);
       if(!w.document.body.textContent.includes('Duração base'))return false;
     }
   }
   return true;
 })()`));
 assert.deepEqual(errors,[]);
};
