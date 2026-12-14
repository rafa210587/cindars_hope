'use strict';
module.exports=async function({load,c,viewport,evaluate,click,label,until,assert,errors}){
  await viewport(448,760);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();
    Object.assign(s,{scene:'farm',x:665/1500,y:.38,intro:-1,tutorial:false,hour:10});
    Aldeia.init(s);Estado.salvar(s,'teste');
    const draw=PersonagemAnimado.draw;window.passosDoVale=[];
    PersonagemAnimado.draw=(ctx,img,x,y,h,...args)=>{
      const cv=ctx.canvas;
      passosDoVale.push({x,y,h,escala:ctx.getTransform().a,w:cv.width,alt:cv.height,t:document.timeline.currentTime});
      return draw(ctx,img,x,y,h,...args);
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('passosDoVale.length>5 && document.querySelector("#shade").hidden');
  for(const [key,axis] of [['d','x'],['s','y']]){
    const code='Key'+key.toUpperCase();await evaluate('passosDoVale.length=0');
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
    try{await until('passosDoVale.length>8');}
    finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
    const frames=await evaluate('passosDoVale');
    const f=frames.at(-1);
    assert.ok(f.escala*f.h>=46&&f.escala*f.h<=50,'personagem legível em retrato');
    assert.equal(f.h,21,'42 pixels físicos do protagonista em escala dupla');
    let medidas=0;
    for(let i=1;i<frames.length;i++){
      const delta=frames[i][axis]-frames[i-1][axis],dt=Math.min(.045,(frames[i].t-frames[i-1].t)/1000);
      if(delta<=0||dt<=0)continue;
      assert.ok(Math.abs(2*delta/dt-133)<2,'velocidade física no eixo '+axis);
      medidas++;
    }
    assert.ok(medidas>=4,'amostras de caminhada em '+axis);
  }
  for(const [w,h] of [[780,412],[1280,800]]){
    await viewport(w,h);
    await until(`passosDoVale.at(-1)?.w===${w}`);
    await until('passosDoVale.at(-1).escala*passosDoVale.at(-1).h>=46');
  }
  assert.deepEqual(errors,[]);console.log('PASS · câmera externa em retrato, paisagem e desktop; caminhada nos dois eixos');
};
