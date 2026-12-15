'use strict';
// Cada cenário usa a mesma cópia de teste. Os comandos de ferramenta passam pelo controle real.
module.exports=async({load,viewport,evaluate,press,click,label,until,capture,assert,errors,sleep})=>{
  await viewport(1152,760);
  async function entrar(x,y,nova=false){
    await load();
    await evaluate(`(()=>{
      const s=${nova?'Estado.novo()':"Estado.carregar('teste')"};
      if(${nova})s.village.treeSeed=7;
      Object.assign(s,{x:${x}/1500,y:${y}/1000,intro:-1,tutorial:false});
      if(!Estado.salvar(s,'teste'))throw Error('Cópia não gravada.');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden && !!document.querySelector(".rural:not([hidden])")');
    await sleep(600);await press('t','KeyT');
  }
  const usar=async f=>{await click('[data-tool="'+f+'"]');await sleep(100);};
  const slot=()=>evaluate("Estado.carregar('teste')");
  await entrar(365,426,true);
  await usar('axe');
  // Amostrar preparo e contato no mesmo corte, inclusive em máquinas lentas.
  await evaluate(`(()=>{
    const raf=window.requestAnimationFrame;
    window.requestAnimationFrame=cb=>raf(t=>cb(window.quadroCorte??t));
    window.addEventListener('keydown',()=>{window.inicioCorte=performance.now();window.quadroCorte=inicioCorte+195;},{once:true,capture:true});
    const sample=GestosEquipados.sample;
    GestosEquipados.sample=(opt,input)=>{
      const result=sample(opt,input);
      if(opt.gesture?.kind==='axe')window.faseCorte=opt.gesture.t;
      return result;
    };
  })()`);
  await press('e','KeyE');
  await until('window.faseCorte>0 && faseCorte<.4');
  await capture('bosque-pinha-preparo','png');
  await evaluate('window.quadroCorte=inicioCorte+435');
  await until('window.faseCorte>.5 && faseCorte<.62');
  await capture('bosque-pinha-corte','png');
  await evaluate('delete window.quadroCorte');
  await sleep(1000);
  const antes=await slot();
  assert.equal(antes.bag.item_tree_pinecone,1);assert.equal(antes.bag.item_material_wood,4);
  await entrar(672,264);await usar('sapling');
  const opcoes=await evaluate(`(()=>{
    const select=document.querySelector('.rural-tip select');
    select.value='item_tree_pinecone';select.dispatchEvent(new Event('change'));
    return [...select.options].map(o=>o.value);
  })()`);
  assert.ok(opcoes.includes('')&&opcoes.includes('item_tree_pinecone')&&opcoes.includes('apple'));
  await sleep(130);await capture('bosque-pinha-escolha','png');
  await press('e','KeyE');await sleep(150);await capture('bosque-pinha-plantio','png');
  await sleep(900);await capture('bosque-pinha-muda','png');
  const depois=await slot();
  assert.equal(depois.gold,antes.gold);assert.equal(depois.bag.item_tree_pinecone,undefined);
  assert.ok(depois.village.orchard['muda-672-288']);
  assert.equal(await evaluate("document.querySelector('.rural-tip select').value"),'item_tree_pinecone');
  await entrar(451,416);await usar('axe');await press('e','KeyE');await sleep(1100);
  assert.equal((await slot()).bag.item_tree_apple_seed,1);
  await usar('shovel');await press('e','KeyE');await sleep(1000);
  assert.ok((await slot()).village.orchard['macieira-noroeste'].removed);
  await entrar(448,408);await usar('sapling');
  await evaluate(`(()=>{
    const select=document.querySelector('.rural-tip select');
    select.value='item_tree_apple_seed';select.dispatchEvent(new Event('change'));
  })()`);
  await sleep(150);await capture('bosque-macieira-copa','png');
  await press('e','KeyE');await sleep(150);await capture('bosque-macieira-plantio','png');
  await sleep(900);
  const pomar=await slot();
  assert.equal(pomar.gold,antes.gold);assert.equal(pomar.bag.item_tree_apple_seed,undefined);
  assert.equal(pomar.village.fruitTrees['farm-448-432'].kind,'apple');
  assert.deepEqual(errors,[]);
  console.log('PASS · pinheiro e macieira, recargas, escolha por item, replantio sem ouro e animações.');
};
