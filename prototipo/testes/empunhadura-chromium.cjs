'use strict';
module.exports=async({load,evaluate,assert,errors,viewport,click,label,until,capture,press,sleep,c})=>{
 await viewport(1440,900);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.world=713;a.grace=1000;a.visited={};Aventura.view(s);
   Aventura.arrive(s,PisoCaverna.patamar('ascent'));
   a.visited[a.run+'-'+a.floor].enemies=[];Estado.salvar(s,'teste');
   window.legs=[];const draw=Piloto.pose;
   Piloto.pose=(opt,k)=>{
     const p=draw(opt,k);
     if(opt.action==='light'&&opt.walkPhase!=null)legs.push([k,opt.walkPhase,opt.walkDir,p.limbs[0].foot]);
     return p;
   };
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('document.querySelector("#shade").hidden');await sleep(400);
 const key=type=>c('Input.dispatchKeyEvent',{type,key:'d',code:'KeyD'});
 await key('keyDown');await sleep(150);await press('x','KeyX');await sleep(400);await key('keyUp');
 const frames=await evaluate('legs');console.log('Quadros de marcha durante o corte',frames.length);
 assert.ok(new Set(frames.map(f=>String(f[3]))).size>=3);
 await press('u','KeyU');await until('document.querySelector("#grimorio")?.contentWindow?.Grimorio?.grip!=null');
 await sleep(500);
 const frame='document.querySelector("#grimorio").contentWindow';
 await evaluate(frame+'.selectSkill("M05");true');await capture('afinidade-evocacao');
 await evaluate(frame+'.selectSkill("C06");true');await capture('empunhadura-dupla');
 assert.ok(await evaluate(frame+'.document.body.innerText.includes("Duas armas leves")'));
 assert.deepEqual(errors,[]);
};
