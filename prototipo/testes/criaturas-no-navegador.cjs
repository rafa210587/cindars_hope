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
    CriaturasAnimadas.texture=function(...args){
      const [type,pose,dir,,action]=args;
      const tile=texture.apply(this,args);
      if(tile&&pose&&type==='enemy_rot_beetle')frames.set(tile,[pose[1],pose[0],dir,action,tile.width]);
      return tile;
    };
    CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
      if(this.canvas.id==='world'&&frames.has(im)&&[80,160].includes(im.width)&&
         args[0]===0&&args[1]===0&&args[2]===im.width&&args[3]===im.height)foeDraws.push(frames.get(im));
      return draw.call(this,im,...args);
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  try{await until('foeDraws.some(([i,r,,a])=>i<8&&r>=4&&a==="action_rot_beetle_melee")');}
  catch(err){console.log(await evaluate('[foeDraws.length,foeDraws.slice(-3),foeRequests]'));throw err;}
  await until('foeDraws.some(([i,r,,a])=>i>=8&&r>=4&&a==="action_rot_beetle_melee")');
  const loaded=await evaluate('foeRequests');
  assert.deepEqual(loaded,[]);
  assert.ok(await evaluate('foeDraws.every(([i,r,dir])=>!!dir)'));
  console.log('Texturas observadas no besouro',await evaluate('[...new Set(foeDraws.map(f=>f[4]))]'));
  // Mesmo espaçamento e enquadramento da auditoria do chefe goblin.
  await viewport(1100,740);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;s.tutorial=false;
    Aventura.preview(s,'enemies','enemy_goblin_warchief');
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies[0];
    f.trap=false;a.grace=0;a.heading='right';a.conflict=null;
    Object.assign(e,{x:s.x+18/3072,y:s.y,next:a.clock+1.6,pressureReady:1e5});
    Estado.salvar(s,'teste');
    const proto=CanvasRenderingContext2D.prototype,ellipse=proto.ellipse,draw=proto.drawImage;
    window.rims={hero:0,feet:new Set()};
    proto.ellipse=function(...args){
      const [,,radius,,,,end]=args;
      if(this.canvas.id==='world'&&Math.abs(end-(Math.PI-.24))<.001)rims.feet.add(radius);
      return ellipse.apply(this,args);
    };
    proto.drawImage=function(im,...args){
      if(this.canvas.id==='world'&&im.width===160&&im.height===144&&this.shadowBlur>0)rims.hero++;
      return draw.call(this,im,...args);
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('rims.hero>2&&rims.feet.has(7)&&rims.feet.has(11)');
  assert.equal(await evaluate(`(()=>{
    const ctx=document.createElement('canvas').getContext('2d');
    const active=CombateAnimado.heroRim(ctx,{x:.5,y:.5,hp:100,scene:'cave'},
      {enemies:[{type:'enemy_goblin_warchief',x:.6,y:.5}]},3072,2048);
    return !!active||ctx.shadowBlur!==0;
  })()`),false,'sem contorno fora de contato');
  const world=await evaluate(`(()=>{
    const r=document.querySelector('#world').getBoundingClientRect();
    return {x:r.left+r.width/2-205,y:r.top+r.height/2-210,width:410,height:320,scale:1};
  })()`);
  const shot=await c('Page.captureScreenshot',{format:'png',clip:world});
  require('node:fs').writeFileSync(require('node:path').join(__dirname,'../evidencia/goblin-contato.png'),Buffer.from(shot.data,'base64'));
  console.log('Chefe goblin · herói com contorno próximo, duas bases visíveis e contorno desligado à distância.');
  assert.deepEqual(errors,[]);
  console.log('Preparo e contato da mordida no canvas do jogo com poses direcionais e sem carregar atlas antigo.');
};
