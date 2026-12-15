'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const world=require('../mundo.js'),anexos=require('../interiores-fazenda.js'),farm=require('../fazenda-visual.js');

test('cada fachada sul é desenhada uma vez e ordenada pela base perto da porta',()=>{
  const s={scene:'farm',x:.5,y:.6,village:{plots:[],homesBuilt:['coop','barn','greenhouse','cheese','wine']}};
  const textures=new Map(),get=name=>{
    if(!textures.has(name))textures.set(name,{name,width:100,height:100});
    return textures.get(name);
  };
  const draws=[];
  const ctx=new Proxy({drawImage:im=>draws.push(im.name)},{get:(o,k)=>o[k]||(()=>{})});
  const actors=farm.render(ctx,s,get,{left:0,right:1536,top:0,bottom:1024},()=>{});
  for(const id of Object.keys(anexos.planos)){
    const tex='arte/fazenda/fachada-'+id+'.png',porta=farm.portaAnexo(id);
    const predios=actors.filter(a=>{draws.length=0;a.draw(ctx);return draws.includes(tex);});
    assert.equal(predios.length,1,id);
    assert.ok(predios[0].y<=porta.y*1024&&porta.y*1024-predios[0].y<30,id);
  }
});

test('portas do terreiro respeitam o estado da obra e levam à construção identificada',()=>{
  const state={scene:'farm',x:.5,y:.6,village:{plots:[],homesBuilt:[]}};
  function destino(id){return farm.spots(state,world.places.farm).find(p=>p.building===id);}
  for(const id of Object.keys(anexos.planos))assert.equal(destino(id).area,'buildings');
  state.village.homesBuilt.push(...Object.keys(anexos.planos));
  for(const id of Object.keys(anexos.planos)){
    const p=destino(id);
    assert.equal(p.area,'anexo:'+id);
    assert.ok(world.collision('farm',p.x,p.y),p.label);
  }
});

test('ninhos mostram apenas ovos disponíveis e voltam ao desenho vazio após a coleta',()=>{
  const nest=anexos.planos.coop.objetos.find(o=>o.posto==='collect');
  function draw(stock){
    const calls=[],ctx=new Proxy({fillRect:(...args)=>calls.push(args)},{get:(o,k)=>o[k]||(()=>{})});
    nest.desenhar(ctx,0,0,{village:{herd:{animal_chicken:{stock},animal_cow:{stock:3}}}});
    return calls;
  }
  const empty=draw(0),one=draw(1);
  assert.ok(one.length>empty.length);
  assert.ok(draw(2).length>one.length);
  assert.deepEqual(draw(0),empty);
});

test('operações de manejo e produção têm postos distintos, com a rota inicial no insumo',()=>{
  for(const p of Object.values(anexos.planos)){
    const postos=anexos.pontos(p).slice(0,-1);
    const [entrada,saida]=p.repouso?['feed','collect']:['process','finish'];
    assert.equal(postos[0].posto,entrada,p.nome);
    assert.ok(postos.some(o=>o.posto===saida),p.nome);
    assert.deepEqual([...new Set(postos.map(o=>o.posto))],p.id==='barn'?[entrada,saida,'shear']:[entrada,saida]);
    for(const o of postos){
      assert.equal(o.estacao,p.id);
      assert.ok(anexos.livre(p,o.x,o.y),o.label);
    }
  }
});

for(const planta of Object.values(anexos.planos))test(planta.nome+' tem acesso aos postos e retorno à soleira, com móveis sólidos',()=>{
  const pontos=anexos.pontos(planta),porta=pontos.at(-1),scene='anexo:'+planta.id;
  for(const obj of planta.objetos.filter(o=>o.base)){
    const base=anexos.ponto(planta,obj.x,obj.y-obj.base[1]/2);
    assert.equal(world.collision(scene,base.x,base.y),false,obj.nome||obj.sprite);
  }
  for(const posto of pontos.slice(0,-1))for(const [de,ate] of [[posto,porta],[porta,posto]]){
    const rota=world.path(scene,de,ate);
    assert.ok(rota.length,posto.label);
    const fim=rota.at(-1);
    assert.ok(Math.hypot((fim.x-ate.x)*1536,(fim.y-ate.y)*1024)<18,posto.label);
    let anterior=de;
    for(const p of [...rota,ate]){
      const dx=p.x-anterior.x,dy=p.y-anterior.y,n=Math.max(1,Math.ceil(Math.hypot(dx*1536,dy*1024)));
      for(let i=0;i<=n;i++)assert.ok(world.collision(scene,anterior.x+dx*i/n,anterior.y+dy*i/n),posto.label);
      anterior=p;
    }
  }
});
