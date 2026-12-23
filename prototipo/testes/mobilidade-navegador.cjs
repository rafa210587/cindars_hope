'use strict';
module.exports=async function({c,evaluate,until,assert,errors,press,click,label,sleep,fs,path,out}){
  await evaluate(`(()=>{
    const s=Estado.novo();Aventura.preview(s,'nodes','ranged_capstone_eagle_focus');
    const a=s.adv;s.scene='cave';a.floor=1;a.heading='right';s.energy=100;
    const f=a.visited[a.run+'-1'],W=PisoCaverna.width,H=PisoCaverna.height;
    const spot=f.terrain.mine.rail.map(([x,y])=>({x:x*PisoCaverna.escala/W,y:y*PisoCaverna.escala/H})).find(p=>[-64,-32,0,32,64].every(dx=>PisoCaverna.clear(p.x+dx/W,p.y,f.nodes)));
    if(!spot)throw Error('sem posição adequada');
    Object.assign(s,spot);f.enemies=[];f.trap=false;
    if(!Estado.salvar(s,'teste'))throw Error('save de controle');
    const draw=HeroiEquipado.draw,dispatch=Estado.dispatch;
    window.framesTeste=[];window.acoes=[];
    HeroiEquipado.draw=(ctx,texture,x,y,h,a,input)=>{
      if(input.world)framesTeste.push({age:input.age,dash:input.freeDash,aim:input.aim,before:input.before});
      return draw(ctx,texture,x,y,h,a,input);
    };
    Estado.dispatch=(s,id)=>{
      window.partidaMovimento=s;
      const x=s.x,y=s.y,energia=s.energy,rumo=s.adv.heading;
      const msg=dispatch(s,id);
      acoes.push({id,rumo,dx:s.x-x,dy:s.y-y,custo:energia-s.energy,msg});
      return msg;
    };
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('framesTeste.length>3');
  async function shot(name){
    await sleep(75);
    const shot=await c('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,'mobilidade-'+name+'.png'),Buffer.from(shot.data,'base64'));
  }
  const key=(type,key,code,modifiers=0)=>c('Input.dispatchKeyEvent',{type,key,code,modifiers});
  await key('keyDown','Control','ControlLeft',2);
  await key('keyDown','c','KeyC',2);await key('keyUp','c','KeyC',2);
  await key('keyUp','Control','ControlLeft');
  assert.equal(await evaluate('acoes.some(a=>a.id==="av:dash")'),false);
  await key('keyDown','Control','ControlLeft',2);await key('keyUp','Control','ControlLeft');
  await shot('impulso');
  await sleep(370);
  await press(' ','Space');await shot('recuo');
  await sleep(1750);
  await key('keyDown','w','KeyW');await key('keyDown','d','KeyD');
  await press(' ','Space');await key('keyUp','w','KeyW');await key('keyUp','d','KeyD');
  await shot('diagonal');
  const moves=await evaluate('acoes.filter(a=>["av:dodge","av:dash"].includes(a.id))');
  console.log(moves,errors);
  assert.equal(moves.length,3);
  assert.ok(moves[0].dx>0&&moves[0].custo===await evaluate('AventuraDados.mobilityStamina.dash'));
  assert.ok(moves[1].dx<0&&moves[1].rumo==='left');
  assert.equal(moves[2].rumo,'upright');
  assert.ok(await evaluate('framesTeste.some(f=>f.dash===true)&&framesTeste.some(f=>f.dash===false&&f.aim==="left")'));
  // Impacto real contra o jogador na área livre já percorrida acima.
  await evaluate(`(()=>{
    const s=window.partidaMovimento,a=s.adv,piso=a.visited[a.run+'-'+a.floor];
    const bat={id:'bat-mob',type:'enemy_cave_bat',hp:100,maxHp:100,phase:1,next:0,x:s.x+32/PisoCaverna.width,y:s.y};
    piso.enemies.push(bat);a.heading='right';a.cooldowns.dodge=0;s.energy=100;
    for(let n=0;n<50&&!bat.pending;n++)Aventura.tick(s,.1);
    if(!bat.pending)throw Error('mordida indisponível');
    const dt=bat.pending.at-a.clock-.10;
    Aventura.tick(s,dt/2);Aventura.tick(s,dt/2);
    Aventura.act(s,'av:dodge');Aventura.tick(s,.101);
    if(!Aventura.reactionReady(s))throw Error('sem resposta');
  })()`);
  await until('document.querySelector("#comboHud").innerText.includes("+25%") && !!document.querySelector("#touchActions .resposta")');
  await shot('resposta');
  await until('!document.querySelector("#touchActions .resposta")');
  assert.deepEqual(errors,[]);
  console.log('PASS mobilidade pelo teclado, atalho preservado e poses de impulso e esquiva');
};
