'use strict';
module.exports=async function({evaluate:e,until,stored,assert,errors}){
  await e(`const panel=PaisagismoRural.panel;PaisagismoRural.panel=(body,s,...args)=>{window.decorState=s;return panel(body,s,...args)};
    window.pad={index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});true`);
  async function key(i){
    for(const on of [true,false])await e('new Promise(ok=>{pad.buttons['+i+'].pressed='+on+';requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))})');
  }
  async function choose(selector,text=''){
    for(let i=0;i<60;i++){
      if(await e('document.activeElement.matches('+JSON.stringify(selector)+')&&document.activeElement.innerText.includes('+JSON.stringify(text)+')')){
        await key(0);return i;
      }
      await key(5);
    }
    throw Error('Não alcançou '+selector+' '+text);
  }
  for(let i=0;i<5;i++)await key(0);
  await key(10);
  await choose('#atlas-pin');await key(15);await key(1);
  assert.ok(!(await stored()).mapDestination);
  await choose('#atlas-pin');await key(15);await key(0);
  const s=await stored();
  assert.ok(Math.abs(s.mapDestination.x-s.x-.05)<.001);
  await choose('.city-inspector summary');
  const x=()=>e('FazendaComponentes.porId.get(document.querySelector(".city-inspector select").value).x');
  const before=await x();
  await choose('.city-piece-actions button:first-child');await key(15);await key(1);
  assert.equal(await x(),before);
  await choose('.city-piece-actions button:first-child');await key(2);await key(15);await key(0);
  assert.equal(await x(),before+1);
  await choose('.city-piece-actions button:last-child');assert.equal(await x(),before);
  await key(1);await key(10);
  await choose('summary','Fazenda · organizar');await choose('button','Organizar · pisos');
  await choose('#decor-trace');await key(15);await key(13);await key(0);
  const coords=await e('PaisagismoRural.plan(decorState,"path").list.map(p=>[p.x,p.y])');
  const [a,b]=coords[0];
  assert.deepEqual(coords,[[a,b],[a+32,b],[a+32,b+24]]);
  assert.deepEqual(errors,[]);
  console.log('PASS · destino, cancelamento, ajuste fino, restauração e prévia em L');
};
