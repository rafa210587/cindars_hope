'use strict';
module.exports=async({load,evaluate,click,label,until,sleep,assert,errors,capture,c,viewport})=>{
  await viewport(1280,760);
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
    s.adv.grace=1000;Estado.salvar(s,'teste');
    const resume=Estado.carregar;
    Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
    window.poses=[];const pose=PersonagemAnimado.pose;
    PersonagemAnimado.pose=o=>{if(o.action&&o.age<.32)poses.push([o.action,o.dir]);return pose(o)};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.demo&&!document.querySelector(".ro-bar").hidden');
  await sleep(500);
  await evaluate('Aventura.rewardXp(demo,Aventura.nextXp(demo.level)-demo.xp);true');
  await sleep(230);await capture('subida-nivel');
  assert.ok(await evaluate('Aventura.promotion(demo)?.level===demo.level'));
  const key=(key,type)=>c('Input.dispatchKeyEvent',{key,code:'Key'+key.toUpperCase(),type});
  await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:1000,y:354});
  await key('f','keyDown');await key('f','keyUp');await key('a','keyDown');
  await sleep(260);await key('a','keyUp');
  const frames=await evaluate('poses.filter(([a])=>a.includes("arcana")||a==="cast")');
  assert.ok(frames.length&&frames.every(([,d])=>d.includes('right')),JSON.stringify(await evaluate('poses.slice(-10)')));
  await sleep(1200);
  const lines=await evaluate(`(()=>{
    const s=demo,a=s.adv,f=a.visited[a.run+'-'+a.floor];
    f.enemies=[];MiraControle.mouse(s,null);
    a.heading='right';a.right='weapon_sword_steel';a.durability[a.right]=100;
    f.sites.push({kind:'breakable',id:'box',hp:1,maxHp:2,x:s.x+33/PisoCaverna.width,y:s.y});
    Aventura.act(s,'av:light');Aventura.advanceWeapons(s,4);
    return Aventura.effects(s).findLast(e=>e.kind==='loot')?.lines;
  })()`);
  assert.ok(lines?.length);
  await capture('saque-caixa');
  assert.deepEqual(errors,[]);
};
