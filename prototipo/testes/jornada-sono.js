// Roteiro acelerado do piloto. Cada passo equivale a 40 ms de jogo ativo.
((waits,retreat,seed)=>{
 const E=Estado,A=Aventura,log=[],trace=[],rand=Math.random;

 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const s=E.novo(),a=s.adv,initial=structuredClone(s);
 let frame=0,panel='',attacks=0,extracted=0;
 performance.now=()=>frame*40;
 const act=id=>{
   const msg=E.dispatch(s,id);
   trace.push([frame,id,msg]);if(id==='av:light')attacks++;
   if(id.startsWith('av:mine')&&/Veio extraído/.test(msg))extracted++;
 };
 function enter(){
   A.land(s,'cave');
   const [p,q]=A.view(s).terrain.mine.rail,len=Math.hypot(q[0]-p[0],q[1]-p[1]);
   A.arrive(s,{x:(p[0]+68*(q[0]-p[0])/len)/1536,y:(p[1]+68*(q[1]-p[1])/len)/1024});
   s.village.visitedCave=true;
 }
 const world=Mundo.mount(document.querySelector('#world'),{state:()=>s,blocked:()=>false,open:id=>panel=id,action:act,travel:enter,
   notice:m=>trace.push([frame,m]),near(){},save(){},atStation:(id,cmd)=>{if(cmd?.startsWith('av:mine:'))act(cmd);else panel=id;}});
 const row=label=>log.push({
   label,seconds:frame/25,day:s.day,time:Math.round(s.hour*60),awake:Math.round(a.awakeHours*60),
   scene:s.scene,floor:a.floor,level:s.level,hp:s.hp,energy:Math.round(s.energy),limit:A.limits(s).energy,
   kills:Object.values(a.kills).reduce((x,y)=>x+y,0),extracted,panel,weapon:a.right,reduction:A.sleepStatus(s).reduction
 });
 function step(){
   world.update(s,.04,false);
   frame++;
   E.relogio(s,.04);
   if(frame%2===0)A.tick(s,.08);
   if(frame%4===0)Mochila.sync(s,true);
   if(a.dead)throw Error('KO');
 }
 const walk=id=>{panel='';trace.push([frame,'walk',id,s.x,s.y]);return world.walkTo(id)};
 function reach(id){
   if(!walk(id))throw Error('sem rota '+id);
   for(let j=0;j<750&&!panel;j++)step();
   row(id);
   if(panel!==id)throw Error('não chegou '+id+' · '+panel);
 }
 try{
   for(const wait of waits){
     row('início');
     for(let i=0;i<wait;i++)act('v:bed:wait');
     walk('>cave');
     for(let j=0;j<750&&s.scene==='farm';j++)step();
     if(s.scene!=='cave')throw Error('entrada');
     panel='';row('mina');
     let next=0,prev='',stuck=0;
     for(let j=0;j<3500&&s.hp>retreat;j++){
       if(j>=next){
         const f=a.visited[a.run+'-'+a.floor];
         const foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.neutral);
         const here=[s.x,s.y,attacks,extracted].join();
         stuck=prev===here?stuck+1:0;prev=here;
         if(stuck>=3||(!foes.length&&!walk('mine'))){
           reach('descent');act('av:down');panel='';row('descida');stuck=0;
         }else if(foes.length&&(j%800>=320||!walk('mine')))walk('battle');
         next=j+40;
       }
       step();
       if(j%12===0){
         const e=a.visited[a.run+'-'+a.floor].enemies.find(e=>e.hp>0&&!e.neutral&&A.weaponTargetInReach(s,e.id));
         if(e){if(a.target!==e.id)act('av:target:'+e.id);act('av:light');}
       }
     }
     row('volta');reach('ascent');act('av:surface');
     if(s.scene!=='farm')throw Error('saída');
     reach('bed');
     for(let k=0;k<18&&a.awakeHours<14&&s.hour>=4&&s.hour<20;k++)act('v:bed:wait');
     row('dormir');
     const now=Aldeia.actions(s,'bed').find(x=>x.id==='v:bed:sleepNow'&&!x.disabled);
     act(now?.id||'v:bed:sleep');row('acordar');
   }
 } catch(e){if(!a.dead)throw e;row('KO');}
 finally{delete performance.now;world.stop();Math.random=rand;}
 return {waits,retreat,initial,log,trace,s};
})
