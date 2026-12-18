'use strict';
module.exports=async function({c,load,viewport,evaluate,click,label,until,sleep,assert,errors}){
  await viewport(412,780);
  await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(api){
      mundo=api;const mount=api.mount;api.mount=(cv,game)=>{window.partida=game.state;return mount(cv,game)};
    }});
  `});
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();Object.assign(s,{scene:'cave',intro:-1,tutorial:false});
    Aventura.preview(s,'enemies','enemy_cave_bat');
    const f=s.adv.visited[s.adv.run+'-'+s.adv.floor];f.enemies[0].hp=f.enemies[0].maxHp=800;
    s.adv.grace=10000;Estado.salvar(s,'teste');
    const draw=MiraControle.draw;
    MiraControle.draw=(ctx,state,w,h,...args)=>{
      const x=state.x*w,y=state.y*h;
      const cv=ctx.canvas,r=cv.getBoundingClientRect(),p=new DOMPoint(x,y).matrixTransform(ctx.getTransform());
      window.feet={x:r.left+p.x*r.width/cv.width,y:r.top+p.y*r.height/cv.height};
      return draw(ctx,state,w,h,...args);
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('partida().scene==="cave" && document.querySelector("#shade").hidden');
  const center=sel=>evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  const touch=(type,points)=>c('Input.dispatchTouchEvent',{type,touchPoints:points});
  const tap=async sel=>{await touch('touchStart',[await center(sel)]);await touch('touchEnd',[]);};
  const cmd=id=>'[data-touch-action="'+id+'"]';
  const layout=()=>evaluate(`(()=>{
    const rect=q=>document.querySelector(q).getBoundingClientRect(),deck=rect('#touchDeck'),stage=rect('#stage');
    return document.querySelector('#interact').parentElement.id==='touchActions' &&
      stage.height>100 && (innerWidth>innerHeight?deck.top>stage.top&&deck.bottom<=stage.bottom+1:deck.top>=stage.bottom-1) &&
      deck.bottom<=innerHeight &&
      [...document.querySelectorAll('#touchActions button')].filter(b=>b.getClientRects().length).every(b=>{const r=b.getBoundingClientRect();
        const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return b.contains(hit)&&r.height>=44 && r.width>=44 && r.left>=0 && r.right<=innerWidth;});
  })()`);
  assert.ok(await layout(),'áreas de toque em retrato');
  await touch('touchStart',[await center(cmd('light'))]);
  await until('partida().adv.cooldowns.weapon>0');
  await touch('touchEnd',[]);
  await tap(cmd('magic'));await until('partida().mana<100');
  await tap(cmd('block'));await until('partida().adv.guard>0');
  await tap(cmd('dodge'));await until('partida().adv.cooldowns.dodge>0');
  await tap('#touchActions [data-panel]');await until('!document.querySelector("#shade").hidden && document.querySelector("#panelBody").textContent.includes("Ataque pesado")');
  await tap('#close');
  // O dash acaba junto a um inimigo ou a uma parede em algumas sementes. Isole a prova
  // de movimento do direcional em um trecho caminhável do mesmo andar procedural.
  await evaluate(`(()=>{
    const s=partida(),floor=s.adv.visited[s.adv.run+'-'+s.adv.floor];
    for(let y=.2;y<.85;y+=.025)for(let x=.12;x<.86;x+=.018){
      if(floor.enemies.some(e=>Math.hypot((e.x-x)*3072,(e.y-y)*2048)<180))continue;
      if([0,8,16,24,32].every(px=>PisoCaverna.clear(x+px/3072,y,floor.nodes))){s.x=x;s.y=y;return;}
    }
    throw Error('Nenhum trecho livre para testar o direcional.');
  })()`);
  const pos=()=>evaluate('({x:partida().x,y:partida().y})');
  const start=await pos(),stick=await center('#moveStick');
  await touch('touchStart',[stick]);await touch('touchMove',[{x:stick.x+26,y:stick.y}]);
  await until('partida().x>'+start.x);await touch('touchEnd',[]);await sleep(80);
  const end=await pos();await sleep(180);assert.deepEqual(await pos(),end,'soltar interrompe o movimento');
  await evaluate(`(()=>{
    const s=partida(),e=PisoCaverna.escadas.find(p=>p.area==='descent');s.x=e.x;s.y=e.y+42/PisoCaverna.height;
  })()`);
  await until('document.querySelector("#near").textContent.toLowerCase().includes("desc")');
  await tap('#interact');await until('document.querySelector("#shade").dataset.panel==="descent" && !document.querySelector("#shade").hidden');
  await tap('#close');await sleep(250);
  const beforeTap=await pos(),walkTarget=await evaluate('({x:feet.x,y:feet.y+40})');
  await touch('touchStart',[walkTarget]);await touch('touchEnd',[]);
  await until('partida().y>'+beforeTap.y);
  await viewport(780,412);await until('innerWidth===780');assert.ok(await layout(),'áreas de toque em paisagem');
  await c('Emulation.setTouchEmulationEnabled',{enabled:false});
  await until('getComputedStyle(document.querySelector("#touchDeck")).display==="none" && document.querySelector("#interact").parentElement.classList.contains("world-foot")');
  assert.deepEqual(errors,[]);console.log('Controles por toque verificados em retrato e paisagem, com retorno ao desktop.');
};
