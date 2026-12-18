'use strict';
module.exports=async({load,evaluate,assert,errors,viewport,click,label,until,capture,sleep,c})=>{
 await viewport(960,910);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.world=713;a.grace=1000;a.visited={};Aventura.view(s);
   Aventura.arrive(s,PisoCaverna.patamar('ascent'));
   a.visited[a.run+'-'+a.floor].enemies=[];Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
   window.framesHero=[];const draw=Piloto.pose;
   Piloto.pose=(opt,k)=>{
     const p=draw(opt,k);
     if(opt.walkPhase!=null)framesHero.push([opt.dir,opt.walkDir,opt.walkPhase]);
     return p;
   };
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.demo&&document.querySelector("#shade").hidden');await sleep(400);
 assert.ok(await evaluate(`(()=>{
   const a=demo.adv;
   a.visited[a.run+'-'+a.floor].enemies=[{id:'bat',type:'enemy_cave_bat',hp:100,maxHp:100,x:demo.x+90/PisoCaverna.width,y:demo.y,stun:100}];
   return MiraControle.lock(demo);
 })()`));
 const key=type=>c('Input.dispatchKeyEvent',{type,key:'a',code:'KeyA'});
 await key('keyDown');await sleep(450);await key('keyUp');
 const frames=await evaluate('framesHero');console.log(frames.slice(-4));
 assert.ok(new Set(frames.filter(f=>f[0]==='right'&&f[1]==='left').map(f=>f[2])).size>=2);
 await evaluate(`(()=>{
   const a=demo.adv;
   a.rites={floor:a.floor,run:a.run,buffs:{},zones:[],echoes:{},summons:{
     hero:{id:'J3',rank:3,x:demo.x+72/PisoCaverna.width,y:demo.y,goal:{x:demo.x+1},target:'bat',next:a.clock+1,until:a.clock+5,power:10}
   }};
   window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
 })()`);
 await capture('sentinela-na-mina');
 const button=async(i,hold=130)=>{
   await evaluate('pad.buttons['+i+'].value=1');await sleep(hold);
   await evaluate('pad.buttons['+i+'].value=0');await sleep(180);
 };
 const page=()=>evaluate('document.querySelector(".folio-tabs [aria-current]")?.dataset.folio');
 await button(9);assert.equal(await page(),'inventory');
 await button(7,520);assert.equal(await page(),'character');
 await button(7);assert.equal(await page(),'skills');
 await until('document.querySelector("#grimorio")?.contentWindow?.Grimorio?.schools?.length===9');
 const tree=()=>evaluate('document.querySelector("#grimorio").contentDocument.querySelector("#nav .on").dataset.school');
 const initial=await tree();
 await button(0);await button(7);assert.notEqual(await tree(),initial);
 await button(6);assert.equal(await tree(),initial);
 await button(1);await button(6);assert.equal(await page(),'character');
 await button(1);
 await evaluate(`(()=>{
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=910;
   canvas.style='position:fixed;inset:0;z-index:999999;width:960px;height:910px';document.body.append(canvas);
   const g=canvas.getContext('2d');g.fillStyle='#191722';g.fillRect(0,0,960,910);
   g.scale(2,2);g.font='bold 10px Georgia';g.textAlign='center';
   const ids=['J1','J2','J3','J4','N4'];
   for(const [i,id] of ids.entries()){
     const x=70+i*91;g.fillStyle='#ffdfa8';g.fillText(Grimorio.catalog[id].name,x,19,87);
     for(let rank=1;rank<=3;rank++){
       const y=30+rank*77;
       g.fillText(['','I','II','III'][rank],16,y-17);
       EscolasEfeitos.fields(g,{scene:'cave',x:0,y:0,adv:{clock:1.2,rites:{summons:{hero:{id,rank,x,y,until:5,goal:{x:x+1}}}}}},1,1);
     }
   }
   for(const [i,id] of ['M05','M18','M08'].entries()){
     const x=94+i*150,y=id==='M08'?388:415;
     g.fillStyle='#ffdfa8';g.fillText(Grimorio.catalog[id].name+' III',x,445);
     GrimorioEfeitos.draw(g,{kind:'grimPulse',rank:3,art:Grimorio.catalog[id].action,x:x-60,y,tx:x,ty:y,radius:120000},id==='M05'?85:145,1,1);
   }
 })()`);await capture('patentes-senya','png');assert.deepEqual(errors,[]);
};
