'use strict';
module.exports=async function({c,load,evaluate,viewport,click,label,until,record,assert,errors}){
  await viewport(480,760);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.foeRequests=[];const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
    Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(value){
      if(value.includes('arte/criaturas/'))foeRequests.push(value.split('/').pop());
      src.set.call(this,value);
    }});
  `});await load();
  const boot=await evaluate('foeRequests.length');
  assert.equal(boot,0,'o título não decodifica o bestiário');
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;Aventura.preview(s,'enemies','enemy_rot_beetle');
    const e=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies[0];
    s.x=e.x-.018/PisoCaverna.escala;s.y=e.y;s.adv.grace=0;e.next=s.adv.clock+.65;Estado.salvar(s,'teste');
    window.foeDraws=[];const draw=CanvasRenderingContext2D.prototype.drawImage;
    const frames=new WeakMap(),texture=CriaturasAnimadas.texture;
    CriaturasAnimadas.texture=(type,pose,dir,facing)=>{
      const tile=texture(type,pose,dir,facing);
      if(tile&&pose&&type==='enemy_rot_beetle')frames.set(tile,[pose[1],pose[0],dir]);
      return tile;
    };
    CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
      if(this.canvas.id==='world'&&frames.has(im)&&im.width===80&&args[0]===0&&args[1]===0)foeDraws.push(frames.get(im));
      return draw.call(this,im,...args);
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  try{await until('foeDraws.some(([i,r])=>i<8&&r>=4)');}
  catch(err){console.log(await evaluate('[foeDraws.length,foeDraws.slice(-3),foeRequests]'));throw err;}
  await until('foeDraws.some(([i,r])=>i>=8&&r>=4)');
  const loaded=await evaluate('foeRequests');
  assert.deepEqual(loaded,[]);
  assert.ok(await evaluate('foeDraws.every(([i,r,dir])=>!!dir)'));
  assert.deepEqual(errors,[]);
  console.log('Preparo e contato da mordida no canvas do jogo com poses direcionais e sem carregar atlas antigo.');
};
