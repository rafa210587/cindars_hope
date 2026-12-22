'use strict';
module.exports=async function({c,load,viewport,evaluate,press,click,label,until,sleep,fs,path,out,assert,errors}){
  await viewport(412,780);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(api){
      mundo=api;const mount=mundo.mount;
      mundo.mount=(cv,game)=>{window.partida=game.state;return mount(cv,game);};
    }});
  `});
  await load();
  const initial=await evaluate(`(()=>{
    const s=Estado.novo();Object.assign(s,{scene:'cave',intro:-1,tutorial:false});
    Object.assign(s.adv,{world:713,grace:10000});Aventura.view(s);
    const e=PisoCaverna.escadas.find(p=>p.area==='descent');
    s.x=e.x;s.y=e.y+42/PisoCaverna.height;
    const f=s.adv.visited['1-1'];f.sites[0].seen=true;
    Estado.salvar(s,'teste');
    const draw=HeroiEquipado.draw,world=document.querySelector('#world'),screen=world.getContext('2d');
    const blit=screen.drawImage;
    let layer,feet,painted,drawingHero=false;
    window.amostra=[];
    screen.drawImage=function(source,l,top,...args){
      if(source===layer){
        const r=world.getBoundingClientRect();
        window.pesNaTela={x:r.left+(l+feet.x)*r.width/world.width,y:r.top+(top+feet.y)*r.height/world.height};
        if(window.medir&&amostra.length<4&&painted)amostra.push(painted);
        painted=null;
      }
      return blit.call(this,source,l,top,...args);
    };
    const basic=PersonagemAnimado.draw;
    const paint=Oficina.paint;
    Oficina.paint=function(ctx,...args){
      if(drawingHero&&window.falhaInterna){
        ctx.translate(5000,5000);
        throw new ReferenceError('opt is not defined (pintura simulada)');
      }
      return paint.call(this,ctx,...args);
    };
    PersonagemAnimado.draw=function(ctx,...args){
      const result=basic.call(this,ctx,...args);
      if(ctx.canvas===layer)painted='base';
      return result;
    };
    HeroiEquipado.draw=(ctx,img,x,y,...rest)=>{
      layer=ctx.canvas;feet=new DOMPoint(x,y).matrixTransform(ctx.getTransform());
      if(window.falhar){
        window.falhar=false;
        ctx.translate(5000,5000);
        throw new ReferenceError('opt is not defined (simulação)');
      }
      drawingHero=true;
      try{
        if(draw(ctx,img,x,y,...rest)){painted='equipado';return true;}
        return false;
      }finally{drawingHero=false;}
    };
    return f.terrain;
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.pesNaTela&&document.querySelector("#shade").hidden');
  await evaluate('window.medir=true');
  await until('amostra.length===4');
  const normal=await evaluate('amostra.slice()');
  await evaluate('amostra.length=0;window.falhar=true');
  await until('amostra.length===4');
  const recovery=await evaluate('amostra.slice()');
  console.log('Camadas exibidas',normal,recovery);
  assert.deepEqual(normal,Array(4).fill('equipado'));
  assert.deepEqual(recovery,['base','equipado','equipado','equipado']);
  async function position(area){
    return evaluate(`(()=>{const s=partida(),e=PisoCaverna.escadas.find(p=>p.area==='${area}'),f=s.adv.visited[s.adv.run+'-'+s.adv.floor];
      return {x:(s.x-e.x)*PisoCaverna.width,y:(s.y-e.y)*PisoCaverna.height,free:PisoCaverna.clear(s.x,s.y,f.nodes)};
    })()`);
  }
  async function walk(key,ms){
    const event={key,code:'Key'+key.toUpperCase()};
    await c('Input.dispatchKeyEvent',{...event,type:'keyDown'});
    try{await sleep(ms);}finally{await c('Input.dispatchKeyEvent',{...event,type:'keyUp'});}
  }
  async function photo(){
    const clip=await evaluate(`(()=>{
      for(const child of [...document.querySelector('#stage').children,document.querySelector('#toast')])
        if(child.id!=='world')child.style.visibility='hidden';
      const {x,y}=pesNaTela;
      return {x:Math.round(Math.max(0,Math.min(innerWidth-236,x-118))),y:Math.round(y-122),width:236,height:160,scale:1};
    })()`);
    try{return (await c('Page.captureScreenshot',{format:'png',clip})).data;}
    finally{await evaluate("for(const el of [...document.querySelector('#stage').children,document.querySelector('#toast')])el.style.removeProperty('visibility')");}
  }
  const photos=[];
  for(const [area,action,next] of [['descent','Descer ao andar 2',2],['ascent','Subir ao andar 1',1]]){
    await sleep(400);
    const arrived=await position(area);
    assert.ok(arrived.free&&Math.abs(arrived.x)<35&&arrived.y>=0&&arrived.y<70,'patamar '+area+JSON.stringify(arrived));
    await walk('s',180);
    const before=await position(area);
    await walk('w',950);
    const stopped=await position(area);
    assert.ok(stopped.free&&stopped.y>=0&&stopped.y<=before.y-6,'contato frontal '+JSON.stringify(stopped));
    await walk('w',350);
    assert.ok(Math.abs((await position(area)).y-stopped.y)<.2,'permaneceu na borda de '+area);
    await walk('s',110);await walk('d',165);await sleep(200);
    photos.push(await photo());
    await press('e','KeyE');
    await until(`document.querySelector('#shade').dataset.panel==='${area}'&&!document.querySelector('#shade').hidden`);
    const choices=await evaluate("Array.from(document.querySelectorAll('#panelBody button'),b=>b.firstChild?.textContent.trim())");
    assert.ok(!choices.some(name=>area==='ascent'?name.startsWith('Descer ao andar'):name.startsWith('Subir ao andar')||name==='Sair para a fazenda'),choices.join(' · '));
    await label(action);await until('partida().adv.floor==='+next);
    await until('document.querySelector("#shade").hidden');
  }
  const final=await position('descent');
  assert.ok(final.free&&Math.abs(final.x)<35&&final.y>=0&&final.y<70,'patamar da volta '+JSON.stringify(final));
  assert.deepEqual(await evaluate("partida().adv.visited['1-1'].terrain"),initial);
  assert.equal(await evaluate("partida().adv.visited['1-1'].sites[0].seen"),true);
  const sheet=await evaluate(`(async()=>{
    const cv=document.createElement('canvas');cv.width=472;cv.height=728;const g=cv.getContext('2d');
    g.fillStyle='#172021';g.fillRect(0,0,cv.width,cv.height);g.imageSmoothingEnabled=false;
    for(const [i,src] of ${JSON.stringify(photos)}.entries()){
      const img=new Image();img.src='data:image/png;base64,'+src;await img.decode();
      g.fillStyle='#efe5ca';g.font='600 22px system-ui';g.fillText(i?'Subida ao andar 1':'Descida ao andar 2',14,i*364+30);
      g.drawImage(img,0,i*364+44,472,320);
    }
    return cv.toDataURL('image/webp',.95).split(',')[1];
  })()`);
  fs.mkdirSync(path.join(out,'biomas'),{recursive:true});
  await evaluate('amostra.length=0;window.falhaInterna=true');
  await walk('s',150);
  await until("amostra.includes('base')");
  fs.writeFileSync(path.join(out,'biomas','heroi-pose-reserva.png'),Buffer.from(await photo(),'base64'));
  await evaluate('window.falhaInterna=false;amostra.length=0');
  await until("amostra.length===4&&amostra.every(p=>p==='equipado')");
  fs.writeFileSync(path.join(out,'biomas','escadas-subida-descida.webp'),Buffer.from(sheet,'base64'));
  assert.deepEqual(errors,[]);console.log('PASS · contato frontal, E, descida, subida, retorno seguro e estado restaurado em 412 px.');
};
