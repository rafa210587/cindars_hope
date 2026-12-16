'use strict';
// PROTO_PULO=1 node prototipo/testes/navegador.cjs
module.exports=async function({evaluate,until,assert,errors,press,walk,click,sleep}){
  await evaluate(`(()=>{
    const s=Estado.novo();s.intro=-1;Estado.salvar(s);
    const draw=HeroiEquipado.draw;
    window.pulos=[];
    HeroiEquipado.draw=(ctx,texture,x,y,h,a,input)=>{
      if(input.world)pulos.push({u:input.jumpPhase,x,y,walk:input.walking,dash:input.freeDash});
      return draw(ctx,texture,x,y,h,a,input);
    };
  })()`);
  await click('#start');
  await until('pulos.length>3');
  await press('b','KeyB');
  await until('pulos.some(p=>p.u!=null)');
  await walk('d',230);
  await until('pulos.at(-1).u===null');
  const frames=await evaluate('pulos.filter(p=>p.u!=null)');
  assert.ok(frames.some(p=>p.walk)&&frames.some(p=>p.x!==frames[0].x));
  assert.ok(frames.some(p=>p.u>.35&&p.u<.7));
  assert.ok(frames.every((p,i)=>p.u>=0&&p.u<1&&(!i||p.u>=frames[i-1].u)));
  await press('b','KeyB');
  await until('pulos.at(-1).u!=null');
  await press(' ','Space');
  await until('pulos.at(-1).dash');
  assert.equal(await evaluate('pulos.at(-1).u'),null);
  await sleep(400);
  await press('i','KeyI');
  await until('document.querySelector("#shade").dataset.panel==="inventory"');
  await evaluate('pulos.length=0');
  await press('b','KeyB');
  await press('Escape','Escape');
  await until('pulos.length>=3');
  assert.ok(await evaluate('pulos.every(p=>p.u===null)'));
  assert.deepEqual(errors,[]);
  console.log('PASS pulo livre com deslocamento, pouso, prioridade do impulso e bloqueio no inventário');
};
