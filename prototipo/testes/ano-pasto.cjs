'use strict';
// Observa a câmera e a posição sem escrever no estado. Caminhada e gestos passam pelo canvas.
function observe(){
  const render=FazendaVisual.render;
  FazendaVisual.render=function(g,s,get,cam,...rest){
    window.fieldView={x:s.x*1500,y:s.y*1000,cam};
    return render.call(this,g,s,get,cam,...rest);
  };
  yearTest.frame();
}
function pasture({go,el,read,r,frame,sample}){
  go('Bosque');el('close').click();frame();
  const canvas=el('world'),toggle=document.querySelector('.rural-switch');
  const distance=(x,y)=>Math.hypot(fieldView.x-x,fieldView.y-y);
  const tap=(x,y)=>{
    const {cam}=fieldView,b=canvas.getBoundingClientRect();
    const px=(x*1.024-cam.left)*cam.scale/canvas.width,py=(y*1.024-cam.top)*cam.scale/canvas.height;
    if(px<0||px>1||py<0||py>1)return false;
    canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0,clientX:b.left+b.width*px,clientY:b.top+b.height*py,bubbles:true}));
    return true;
  };
  function approach(x,y){
    let t=0;
    for(let j=0;j<5&&distance(x,y)>15;j++){
      if(!el('shade').hidden){el('close').click();frame();}
      const step=Math.min(1,78/distance(x,y));
      if(!tap(fieldView.x+(x-fieldView.x)*step,fieldView.y+(y-fieldView.y)*step))break;
      for(let i=0;i<12;i++){frame();t++;if(distance(x,y)<10||!el('shade').hidden)break;}
    }
    if(!el('shade').hidden){el('close').click();frame();}
    if(t)r.route.push(['Pasto '+x+','+y,t]);
  }
  function use(tool,x,y){
    const s=read(),p=s.village.paddock;
    if((tool==='grass'?p?.grass:p?.cells)?.some(a=>a.x===x&&a.y===y))return true;
    if(distance(x,y)>49||sample()<42)return false;
    const before=sample();
    toggle.click();document.querySelector('[data-tool="'+tool+'"]').click();frame();
    tap(x,y);frame();frame();toggle.click();frame();
    const delta=before-sample();r.spent+=Math.max(0,delta);
    const v=read().village;
    return (tool==='grass'?v.paddock?.grass:v.paddock?.cells)?.some(a=>a.x===x&&a.y===y);
  }
  const home=read().village;
  if(!home.paddock?.grass?.some(g=>g.x===352&&g.y===624)){
    approach(342,610);use('grass',352,624);
  }
  if(!home.paddock?.grass?.some(g=>g.x===224&&g.y===624)){
    approach(240,610);use('grass',224,624);
  }
  if(home.homesBuilt.includes('expansion')){
    approach(272,552);
    const rows=(home.paddock?.cells.length||0)<4?[528]:[528,504,480];
    for(const y of rows){
      for(const x of [256,288]){
        if(use('fence',x,y))use('grass',x,y);
      }
      approach(272,y);
      for(const x of [224,320]){
        if(use('fence',x,y))use('grass',x,y);
      }
    }
  }
  r.grass=read().village.paddock?.grass?.length||0;
  r.point=[fieldView.x,fieldView.y].map(Math.round);
}
module.exports={observe,pasture};
