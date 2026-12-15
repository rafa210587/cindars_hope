'use strict';
// Partidas de ensaio descartáveis, sempre iniciadas com a entrega real da ferraria.
function trial(axe){
  const {frame,push,el}=yearTest;
  const read=()=>JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'));
  const start=read(),draw=ValeSul.draw;
  let pos,cam,steps=0;
  ValeSul.draw=function(g,s,t,c,...rest){
    pos={x:s.x*1500,y:s.y*1000};cam=c;
    return draw.call(this,g,s,t,c,...rest);
  };
  frame();document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}));push('Ir ao Vale Sul');
  while(!pos&&steps++<180)frame();
  if(!pos)throw Error('Estrada '+document.body.innerText.slice(-240));
  function move(axis,to,neg,positive){
    for(let i=0;i<130&&Math.abs(pos[axis]-to)>5;i++){
      const key=pos[axis]>to?neg:positive;
      window.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
      frame();steps++;
      window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
    }
    if(Math.abs(pos[axis]-to)>5)throw Error('Percurso '+axis+' '+to+' '+JSON.stringify(pos));
  }
  move('y',axe?492:468,'w','s');move('x',axe?466:208,'a','d');
  const canvas=el('world'),toggle=document.querySelector('.rural-switch'),tool=axe?'axe':'hoe';
  toggle.click();document.querySelector('[data-tool="'+tool+'"]').click();frame();
  const b=canvas.getBoundingClientRect(),x=axe?432:176,y=axe?492:468;
  const clientX=b.left+b.width*(x*1.024-cam.left)*cam.scale/canvas.width;
  const clientY=b.top+b.height*(y*1.024-cam.top)*cam.scale/canvas.height;
  const energy=()=>+el('meter-energy').children[1].textContent;
  const before=energy();
  canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0,clientX,clientY,bubbles:true}));
  for(let i=0;i<4;i++)frame();
  window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',button:0,clientX,clientY}));
  frame();frame();
  const s=read();
  return {day:start.day,tool,tier:start.village.tools[tool],steps,energy:before-energy(),
    plots:s.village.plots.length-start.village.plots.length,wood:s.bag.item_material_wood-start.bag.item_material_wood,
    delta:s.gold-start.gold,position:pos};
}
module.exports=async({evaluate,load,click,assert,errors,fs,path,out,capture})=>{
  const rows=[];
  for(const day of [114,116,119,122]){
    const raw=fs.readFileSync(path.resolve(out,'../../.tmp/ferramenta-'+day+'.json'),'utf8');
    await evaluate("localStorage.setItem('cindars-hope.web.v1.campanha',"+JSON.stringify(raw)+")");
    await load();await click('#start');
    const result=await evaluate('('+trial+')('+(day===122)+')');
    console.log(result);rows.push(result);
    if(day===119)await capture('enxada-cristal-vale');
    assert.equal(result.day,day+1);assert.equal(result.delta,0);assert.deepEqual(errors,[]);
  }
  assert.deepEqual(rows.map(r=>r.plots),[5,9,15,0]);
  assert.equal(rows.at(-1).wood,6);
  fs.writeFileSync(path.join(out,'ensaio-vale.json'),JSON.stringify(rows,null,2)+'\n');
};
