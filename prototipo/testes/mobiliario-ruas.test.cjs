const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
const world=require('../mundo'),city=require('../cidade-componentes');
require('../modulos-cenario');
require('../bancas-modulares');
require('../mobiliario-vaalara');
const walk=(x,y)=>world.collision('town',x/1250,y/833);

test('a mesa tem apoio próprio e deixa as duas soleiras e o atendimento livres',()=>{
  for(const [x,y] of [[151,378],[189,381],[208,400]])assert.ok(walk(x,y));
  for(const x of [149,165,180,194])assert.equal(walk(x,400),false);
});

test('as duas entradas do Solar e as roupas ficam livres, os apoios ficam sólidos',()=>{
  for(const x of [704,739])assert.ok(walk(x,566));
  for(const [x,y] of [[683,567],[722,566],[751,564],[781,583],[831,583],[792,616],[826,626]])
    assert.equal(walk(x,y),false,x+','+y);
  assert.ok(walk(805,583));
  const post='varal-viela-poste-leste';
  try{
    assert.ok(city.editar(post,{x:801,y:548}));
    assert.equal(walk(805,583),false);
  }finally{city.editar(post,null);}
  assert.ok(walk(805,583));
});

test('a composição substitui todos os fragmentos antigos sem duplicar as cercas e preserva a folha do mercado',()=>{
  const gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{
    get:(target,key)=>target[key]??((...args)=>{
      for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(key));
    })
  });
  const original=global.document;
  global.document={createElement:()=>({getContext:()=>g})};
  try{
    const actors=[];
    for(const p of city.catalogo){
      if(!['banca','cerca'].includes(p.tipo)&&!p.id.startsWith('varal-')&&!['predio-mercado','porta-MarketHall'].includes(p.id))continue;
      for(let n=0;n<(p.tipo==='cerca'?6:1);n++)actors.push({componente:p,draw(){assert.fail(p.id);}});
    }
    const leaf=actors.find(a=>a.componente.id==='porta-MarketHall'),draw=leaf.draw;
    MobiliarioVaalara.compose(actors,1);
    assert.equal(leaf.draw,draw);
    assert.equal(actors.filter(a=>a.bancaModular).length,4);
    for(const [key,paths] of Object.entries(AvenidasCidade.fences)){
      const parts=actors.filter(a=>a.componente.id==='cerca-'+key);
      assert.equal(parts.length,paths.reduce((n,path)=>n+path.length-1,0),key);
    }
    for(const a of actors)if(a!==leaf)a.draw(g);
  }finally{global.document=original;}
});
