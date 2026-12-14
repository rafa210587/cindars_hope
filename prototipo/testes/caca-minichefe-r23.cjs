'use strict';

// Percorre o piso já visitado com teclas normais e aponta o alvo quando seu sprite aparece.
module.exports=function hunt(guardian=false){
 let seenId='',lastInput=-Infinity;
 function observe(){
  if(window.miniatureDraw)return;
  const draw=CombateAnimado.drawEnemy;window.miniatureDraw={};
  CombateAnimado.drawEnemy=function(ctx,s,v,t,e,x,y,...rest){
   if(e.hp>0&&(e.boss||AventuraDados.enemies[e.type]?.mini)){
    const m=ctx.getTransform(),cv=ctx.canvas,r=cv.getBoundingClientRect(),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;
    if(px>=12&&px<cv.width-12&&py>=22&&py<cv.height-4)miniatureDraw[e.id]={x:r.left+px*r.width/cv.width,y:r.top+(py-4)*r.height/cv.height,time:performance.now()};
   }
   return draw.call(this,ctx,s,v,t,e,x,y,...rest);
  };
 }
 return async function({s,evaluate,event,phase}){
  if(s.panel||(!guardian&&(s.floor<66||s.floor>70)))return false;
  await evaluate('('+observe.toString()+')()');
  const filter=guardian?'o.boss':'AventuraDados.enemies[o.type]?.mini&&o.id.includes(o.type)';
  const find="const s=ultimoEstadoObservado,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(o=>o.hp>0&&!o.sealed&&("+filter+"));";
  const target=await evaluate("(()=>{"+find+"return e?{id:e.id,type:e.type,hp:e.hp,x:e.x,y:e.y,distance:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)}:null})()");
  if(!target)return false;
  if(target.id!==seenId){seenId=target.id;event(guardian?'Guardião localizado para a marcha':'Minichefe errante localizado no piso',{run:s.run,floor:s.floor,...target});}
  if(performance.now()-lastInput<750)return true;
  lastInput=performance.now();
  const picked=await evaluate("(()=>{const p=miniatureDraw["+JSON.stringify(target.id)+"];if(!p||performance.now()-p.time>240)return false;document.querySelector('#world').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,pointerType:'mouse',clientX:p.x,clientY:p.y}));return true;})()");
  if(picked)return true;
  const step=await evaluate("(async()=>{"+find+`
    if(!e)return null;const key=a.run+'-'+a.floor;
    if(window.miniPathKey!==key){window.miniPathKey=key;window.miniPathGrid={nodes:f.nodes};}
    const dist=p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048),path=Mundo.path(miniPathGrid,s,e);
    const point=path.find(p=>dist(p)>20)||e,dx=(point.x-s.x)*3072,dy=(point.y-s.y)*2048;
    let keys=[...(Math.abs(dx)>Math.abs(dy)*.5?[dx>0?'ArrowRight':'ArrowLeft']:[]),...(Math.abs(dy)>Math.abs(dx)*.5?[dy>0?'ArrowDown':'ArrowUp']:[])];
    const free=(x,y,px)=>PisoCaverna.clear(s.x+x*px/3072,s.y+y*px/2048,f.nodes);
    let hold=Math.max(70,Math.min(400,Math.hypot(dx,dy)*8));
    const driveX=keys.includes('ArrowLeft')?-1:keys.includes('ArrowRight')?1:0,driveY=keys.includes('ArrowUp')?-1:keys.includes('ArrowDown')?1:0;
    if(!free(driveX,driveY,16)||window.miniStepStalled){
     // A célula seguinte pode estar logo após uma quina: alinhar também o eixo menor.
     const alternatives=[[Math.sign(dx),0,Math.abs(dx),dx>0?'ArrowRight':'ArrowLeft'],[0,Math.sign(dy),Math.abs(dy),dy>0?'ArrowDown':'ArrowUp']]
      .filter(([x,y,delta])=>delta>1&&free(x,y,Math.min(18,delta))).sort((u,v)=>v[2]-u[2]);
     if(alternatives.length){const choice=alternatives[0];keys=[choice[3]];hold=Math.max(65,Math.min(360,choice[2]*8));}
    }
    const input=type=>keys.forEach(key=>window.dispatchEvent(new KeyboardEvent(type,{key,code:key,bubbles:true,cancelable:true})));
    const x=s.x,y=s.y;input('keydown');try{await new Promise(ok=>setTimeout(ok,hold));}finally{input('keyup');}
    const moved=Math.hypot((x-s.x)*3072,(y-s.y)*2048);window.miniStepStalled=moved<2;return {keys,moved,distance:dist(e)};
   })()`);
  if(step&&step.moved>2)event(guardian?'Caminhada até o guardião':'Caminhada até o minichefe',{run:s.run,floor:s.floor,phase,target:target.id,...step});
  return !step||step.moved>1;
 };
};
